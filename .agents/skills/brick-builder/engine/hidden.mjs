import { ANY_COLOR_KEY, getLegoColor } from './colors.mjs';
import { getOccupiedVoxels, getPieceShape, occupiesGridVoxels } from './pieces.mjs';

function isTransparentPiece(piece) {
  return Boolean(
    getLegoColor(piece?.color).transparent || getLegoColor(piece?.originalColor).transparent
  );
}

function hasValidGridIntegers(piece) {
  return (
    Number.isInteger(piece?.x) &&
    Number.isInteger(piece?.y) &&
    Number.isInteger(piece?.z) &&
    Number.isInteger(piece?.w) &&
    Number.isInteger(piece?.d) &&
    Number.isInteger(piece?.h) &&
    piece.w > 0 &&
    piece.d > 0 &&
    piece.h > 0
  );
}

// Solid rectangular classic slabs act as opaque walls/floors in the exterior-air flood fill,
// while only standard rectangular blocks and side-stud bricks can qualify as "Any color" interior pieces.
// Hinge plates (bar/clip cutouts) and Technic pin bricks (through-holes) stay non-opaque so hidden
// interior bricks are never falsely hidden behind open mechanical holes or hinge clearances.
const SOLID_CLASSIC_BLOCKER_SHAPES = new Set([
  'block',
  'side_stud',
  'tile',
  'turntable',
]);

function isAnyColorCandidate(piece) {
  if (piece?.subassembly) return false;
  if (!hasValidGridIntegers(piece) || !occupiesGridVoxels(piece)) return false;
  if (isTransparentPiece(piece)) return false;
  const shape = getPieceShape(piece);
  return shape === 'block' || shape === 'side_stud';
}

// Solid rectangular box pieces block exterior air. Slopes, inverted slopes, rounds (including
// barrels and tapered cones), wheel holders, wheels, hinge plates, Technic pin bricks, curved/wedge/canopy
// parts, rotated subassemblies, and transparent bricks stay open air so visible bricks stay exposed.
function isOpaqueBlocker(piece) {
  if (piece?.subassembly) return false;
  if (!hasValidGridIntegers(piece) || !occupiesGridVoxels(piece)) return false;
  if (isTransparentPiece(piece)) return false;
  const shape = getPieceShape(piece);
  return SOLID_CLASSIC_BLOCKER_SHAPES.has(shape);
}

// Runs a deterministic 3D BFS exterior-air flood fill on the finished model's voxel grid, seeded
// 1 voxel outside the full bounding box on all 6 faces (including z = minZ - 1 underneath).
// Returns a Set of 0-based indices into `pieces` whose occupied voxels have zero 6-connected
// orthogonal neighbors in reachable exterior air.
export function findHiddenInteriorPieces(pieces) {
  const hidden = new Set();
  if (!Array.isArray(pieces) || pieces.length === 0) return hidden;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let hasOpaque = false;

  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    if (p?.subassembly || !hasValidGridIntegers(p)) continue;
    if (isOpaqueBlocker(p)) hasOpaque = true;
    if (p.x < minX) minX = p.x;
    if (p.x + p.w - 1 > maxX) maxX = p.x + p.w - 1;
    if (p.y < minY) minY = p.y;
    if (p.y + p.d - 1 > maxY) maxY = p.y + p.d - 1;
    if (p.z < minZ) minZ = p.z;
    if (p.z + p.h - 1 > maxZ) maxZ = p.z + p.h - 1;
  }

  if (!hasOpaque) return hidden;

  const gx0 = minX - 1;
  const gy0 = minY - 1;
  const gz0 = minZ - 1;
  const nx = maxX - minX + 3;
  const ny = maxY - minY + 3;
  const nz = maxZ - minZ + 3;
  const strideY = nx;
  const strideZ = nx * ny;
  const total = nx * ny * nz;

  // Cell states: 0 = unvisited air, 1 = opaque box voxel, 2 = reachable exterior air.
  const grid = new Uint8Array(total);
  const indexOf = (x, y, z) => (x - gx0) + (y - gy0) * strideY + (z - gz0) * strideZ;

  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    if (!isOpaqueBlocker(p)) continue;
    for (const [vx, vy, vz] of getOccupiedVoxels(p)) {
      grid[indexOf(vx, vy, vz)] = 1;
    }
  }

  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueue = (idx) => {
    if (grid[idx] === 0) {
      grid[idx] = 2;
      queue[tail] = idx;
      tail += 1;
    }
  };

  // Seed all 6 exterior boundary faces, including iz = 0 (z = minZ - 1 underneath the model).
  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let iy = 0; iy < ny; iy += 1) {
      const yzOff = zOff + iy * strideY;
      if (iz === 0 || iz === nz - 1 || iy === 0 || iy === ny - 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          enqueue(yzOff + ix);
        }
      } else {
        enqueue(yzOff);
        enqueue(yzOff + nx - 1);
      }
    }
  }

  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix > 0) enqueue(cur - 1);
    if (ix + 1 < nx) enqueue(cur + 1);
    if (iy > 0) enqueue(cur - strideY);
    if (iy + 1 < ny) enqueue(cur + strideY);
    if (iz > 0) enqueue(cur - strideZ);
    if (iz + 1 < nz) enqueue(cur + strideZ);
  }

  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    if (!isAnyColorCandidate(p)) continue;

    let exposed = false;
    for (const [vx, vy, vz] of getOccupiedVoxels(p)) {
      const cur = indexOf(vx, vy, vz);
      if (
        grid[cur - 1] === 2 ||
        grid[cur + 1] === 2 ||
        grid[cur - strideY] === 2 ||
        grid[cur + strideY] === 2 ||
        grid[cur - strideZ] === 2 ||
        grid[cur + strideZ] === 2
      ) {
        exposed = true;
        break;
      }
    }

    if (!exposed) hidden.add(i);
  }

  return hidden;
}

// Returns a shallow-frozen model copy whose strictly sealed interior pieces use ANY_COLOR_KEY
// (preserving originalColor) without mutating the input model or any piece object.
export function applyAnyColorToHiddenPieces(model) {
  if (!model || typeof model !== 'object') return model;

  const sourcePieces = Array.isArray(model.pieces) ? model.pieces : [];
  const hiddenIndices = findHiddenInteriorPieces(sourcePieces);

  const pieces = Object.freeze(
    sourcePieces.map((p, idx) => {
      if (!hiddenIndices.has(idx)) return p;
      return Object.freeze({
        ...p,
        originalColor: p.originalColor ?? p.color,
        color: ANY_COLOR_KEY,
      });
    })
  );

  const nextModel = {
    ...model,
    pieces,
  };

  if (hiddenIndices.size > 0 && Array.isArray(model.colorOrder)) {
    nextModel.colorOrder = model.colorOrder.includes(ANY_COLOR_KEY)
      ? Object.freeze([...model.colorOrder])
      : Object.freeze([...model.colorOrder, ANY_COLOR_KEY]);
  }

  return Object.freeze(nextModel);
}
