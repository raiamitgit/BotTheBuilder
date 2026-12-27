import {
  ANY_COLOR_KEY,
  LEGO_COLORS,
  PLATE_HEIGHT_RATIO,
  getBrickMetrics,
  isAnyColor,
} from './colors.mjs';
import { findHiddenInteriorPieces } from './hidden.mjs';
import {
  ALLOWED_BALL_JOINT_SIZES,
  ALLOWED_CLIP_UP_SIZES,
  ALLOWED_CURVED_SLOPE_SIZES,
  ALLOWED_HINGE_BRICK_SIZES,
  ALLOWED_HINGE_SIZES,
  ALLOWED_SLOPE_SIZES,
  ALLOWED_TECHNIC_BRICK_SIZES,
  ALLOWED_TECHNIC_LIFTARM_SIZES,
  ALLOWED_TECHNIC_PLATE_SIZES,
  ALLOWED_TILE_SIZES,
  ALLOWED_WEDGE_SIZES,
  CORNER_FACING_SET,
  DRAGON_FIN_RISE_PLATES,
  DRAGON_FIN_SWEEP_STUDS,
  ENERGY_BLADE_VARIANTS,
  HOLDER_FACING_SET,
  PIECE_SHAPE_SET,
  ROUND_VARIANT_SET,
  SIDE_FACING_SET,
  SLOPE_VARIANT_SET,
  SUBASSEMBLY_JOINT_TYPE_SET,
  TECHNIC_AXLE_VARIANTS,
  TECHNIC_BRICK_VARIANTS,
  TECHNIC_GEAR_RADIUS_PLATES,
  TECHNIC_HOLE_Z_OFFSET,
  TECHNIC_WHEEL_SPECS,
  TILE_VARIANT_SET,
  WHEEL_HEIGHT_PLATES,
  ballJointEdgeOverlap,
  ballJointMatches,
  buildSubassemblyTransforms,
  energyBladeMatchesMount,
  facingOffset,
  getBallJointCenter,
  getBallJointFacingCells,
  getBottomTubeCells,
  getClutchFamily,
  getEnergyBladeBounds,
  getGroundFootprintPoints,
  getGroundFootprintPointsWorld,
  getHingeFacingCells,
  getHingeJointInfo,
  getOccupiedVoxels,
  getPieceMassInfo,
  getPieceShape,
  getPieceVisualBounds,
  getPieceWorldObb,
  getPieceWorldVisualBounds,
  getSideHostCoords,
  getSideStudTarget,
  getSidewaysRoundClearanceZ,
  getTechnicAxleInfo,
  getTechnicGearInfo,
  getTechnicKickstandInfo,
  getTechnicPieceHoles,
  getTechnicPlateHoles,
  getTechnicWheelInfo,
  getTopStudCells,
  getWedgeCells,
  getWheelGeometryInfo,
  getWheelHolderLowestZ,
  getWheelHolderPinZ,
  hingeBrickMatches,
  hingeEdgeMatches,
  hingeEdgeOverlap,
  isBallJoint,
  isBallJointPiece,
  isBallSocket,
  isClipUp,
  isEnergyBlade,
  isFrontWheelFork,
  isHingeBar,
  isHingeBrickPiece,
  isHingeClip,
  isHingePiece,
  isSidewaysRound,
  isTechnicAxle,
  isTechnicBrick,
  isTechnicGear,
  isTechnicKickstandGroundedWorld,
  isTechnicLiftarm,
  isTechnicPlate,
  isTechnicWheel,
  isTechnicWheelGrounded,
  isTechnicWheelGroundedWorld,
  isWedge,
  isWheel,
  isWheelHolder,
  occupiesGridVoxels,
  technicAxleMatchesBrick,
  technicAxleMatchesPlate,
  technicGearMatchesAxle,
  technicPodMatchesAxle,
  technicWheelMatchesAxle,
  wheelMatchesHolder,
} from './pieces.mjs';

export { findHiddenInteriorPieces };

export const ALLOWED_BASIC_SIZES = new Set([
  '1x1',
  '1x2',
  '1x3',
  '1x4',
  '1x6',
  '1x8',
  '1x10',
  '1x12',
  '2x2',
  '2x3',
  '2x4',
  '2x6',
  '2x8',
  '2x10',
  '4x4',
  '4x6',
  '4x8',
  '4x10',
  '6x6',
  '6x8',
  '6x10',
  '8x8',
  '8x10',
]);

export const ALLOWED_LARGE_PLATE_SIZES = new Set([
  '2x12',
  '2x16',
  '4x12',
  '6x12',
  '6x16',
  '8x12',
  '8x16',
  '16x16',
]);

const ALLOWED_HEIGHTS = new Set([1, 3]);
const HTML_TAG_RX = /<[a-z/!][^>]*>/i;
const MIN_COM_MARGIN = 0.5;
const NO_FLOOR_Z = -999999;
const PIN_JOINT_TOL_MM = 0.1;
const HINGE_BALL_TOL_MM = 0.15;
const BALL_JOINT_MAX_CONE_DEG = 45;
const HINGE_CLICK_MAX_DEG = 90;
const SUBASSEMBLY_MIN_Z_PLATES = -0.08;
const OBB_SAT_INSET_STUDS = 0.02;

const COORD_BIAS = 1024;
const COORD_LIMIT = 2048;
const FAM_CODE = Object.freeze({ classic: 0 });
const PAIR_STRIDE = 67108864;
const EMPTY_CELLS = Object.freeze([]);

function gridKeyOf(piece) {
  return piece && typeof piece.subassembly === 'string' && piece.subassembly.length > 0
    ? piece.subassembly
    : 'main';
}

function formatGridCellKey(grid, x, y, z) {
  return grid === 'main' ? `${x},${y},${z}` : `${grid}|${x},${y},${z}`;
}

function packGridCellKey(gridId, x, y, z) {
  const ux = x + COORD_BIAS;
  const uy = y + COORD_BIAS;
  const uz = z + COORD_BIAS;
  if (
    (ux | uy | uz) < 0 ||
    ux >= COORD_LIMIT ||
    uy >= COORD_LIMIT ||
    uz >= COORD_LIMIT ||
    gridId >= 262144
  ) {
    return `${gridId}|${x},${y},${z}`;
  }
  return gridId * 8589934592 + uz * 4194304 + uy * 2048 + ux;
}

function packClutchKey(gridId, famId, x, y, z) {
  const ux = x + COORD_BIAS;
  const uy = y + COORD_BIAS;
  const uz = z + COORD_BIAS;
  if (
    (ux | uy | uz) < 0 ||
    ux >= COORD_LIMIT ||
    uy >= COORD_LIMIT ||
    uz >= COORD_LIMIT ||
    gridId >= 65536
  ) {
    return `${gridId}|${famId}|${x},${y},${z}`;
  }
  return (gridId * 4 + famId) * 8589934592 + uz * 4194304 + uy * 2048 + ux;
}

function pairKeyOf(a, b) {
  const lo = a < b ? a : b;
  const hi = a < b ? b : a;
  return hi < PAIR_STRIDE ? lo * PAIR_STRIDE + hi : `${lo}:${hi}`;
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function sub3(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function len3(v) {
  return Math.hypot(v[0], v[1], v[2]);
}

function pointToLineDist(pt, linePt, lineDir) {
  const d = sub3(pt, linePt);
  const proj = dot3(d, lineDir);
  return Math.hypot(
    d[0] - proj * lineDir[0],
    d[1] - proj * lineDir[1],
    d[2] - proj * lineDir[2]
  );
}

function toWorldStudsInGrid(ptLego, gridId, transforms, ph) {
  if (gridId === 'main' || !transforms || !transforms.has(gridId)) {
    return [ptLego[0], ptLego[1], ptLego[2] * ph];
  }
  return transforms.get(gridId).toWorldStuds(ptLego);
}

function rotateDirInGrid(dirStuds, gridId, transforms) {
  if (gridId === 'main' || !transforms || !transforms.has(gridId)) {
    return [dirStuds[0], dirStuds[1], dirStuds[2]];
  }
  return transforms.get(gridId).rotateDir(dirStuds);
}

function getWorldAxleSegment(axle, transforms, ph) {
  const ai = getTechnicAxleInfo(axle);
  if (!ai) return null;
  const g = gridKeyOf(axle);
  let p0Lego;
  let p1Lego;
  let uLocal;
  if (ai.axis === 'x') {
    p0Lego = [ai.x0, ai.cy, ai.zCenter];
    p1Lego = [ai.x1, ai.cy, ai.zCenter];
    uLocal = [1, 0, 0];
  } else if (ai.axis === 'y') {
    p0Lego = [ai.cx, ai.y0, ai.zCenter];
    p1Lego = [ai.cx, ai.y1, ai.zCenter];
    uLocal = [0, 1, 0];
  } else {
    p0Lego = [ai.cx, ai.cy, ai.z0];
    p1Lego = [ai.cx, ai.cy, ai.z1];
    uLocal = [0, 0, 1];
  }
  return {
    p0: toWorldStudsInGrid(p0Lego, g, transforms, ph),
    p1: toWorldStudsInGrid(p1Lego, g, transforms, ph),
    u: rotateDirInGrid(uLocal, g, transforms),
  };
}

function getWorldHoleSegment(piece, hole, transforms, ph) {
  const g = gridKeyOf(piece);
  return {
    center: toWorldStudsInGrid(hole.centerLego, g, transforms, ph),
    p0: toWorldStudsInGrid(hole.segStartLego, g, transforms, ph),
    p1: toWorldStudsInGrid(hole.segEndLego, g, transforms, ph),
    u: rotateDirInGrid(hole.axisDir, g, transforms),
    hole,
  };
}

function axleMatchesWorldHole(axleSeg, holeW, mmPerStud) {
  if (!axleSeg || !holeW) return false;
  if (Math.abs(dot3(axleSeg.u, holeW.u)) < 0.9999) return false;
  const perpMm = pointToLineDist(holeW.center, axleSeg.p0, axleSeg.u) * mmPerStud;
  if (perpMm > PIN_JOINT_TOL_MM + 1e-6) return false;
  const sP0 = dot3(sub3(axleSeg.p0, holeW.center), holeW.u);
  const sP1 = dot3(sub3(axleSeg.p1, holeW.center), holeW.u);
  const sH0 = dot3(sub3(holeW.p0, holeW.center), holeW.u);
  const sH1 = dot3(sub3(holeW.p1, holeW.center), holeW.u);
  const pMin = Math.min(sP0, sP1);
  const pMax = Math.max(sP0, sP1);
  const hMin = Math.min(sH0, sH1);
  const hMax = Math.max(sH0, sH1);
  return pMin <= hMin + 0.02 && pMax >= hMax - 0.02;
}

// Exact 15-axis 3D Oriented Bounding Box Separating Axis Theorem (SAT) overlap test.
// Insets each OBB face by `inset` studs (0.02 studs = 0.16 mm) so flush touching faces never false-positive.
function obbsOverlapSAT(obbA, obbB, inset = OBB_SAT_INSET_STUDS) {
  const ea0 = Math.max(0.005, obbA.halfExtents[0] - inset);
  const ea1 = Math.max(0.005, obbA.halfExtents[1] - inset);
  const ea2 = Math.max(0.005, obbA.halfExtents[2] - inset);
  const eb0 = Math.max(0.005, obbB.halfExtents[0] - inset);
  const eb1 = Math.max(0.005, obbB.halfExtents[1] - inset);
  const eb2 = Math.max(0.005, obbB.halfExtents[2] - inset);
  const t = sub3(obbB.center, obbA.center);
  const aAxes = obbA.axes;
  const bAxes = obbB.axes;

  const separated = (L) => {
    const lsq = L[0] * L[0] + L[1] * L[1] + L[2] * L[2];
    if (lsq < 1e-10) return false;
    const dist = Math.abs(dot3(t, L));
    const rA =
      ea0 * Math.abs(dot3(aAxes[0], L)) +
      ea1 * Math.abs(dot3(aAxes[1], L)) +
      ea2 * Math.abs(dot3(aAxes[2], L));
    const rB =
      eb0 * Math.abs(dot3(bAxes[0], L)) +
      eb1 * Math.abs(dot3(bAxes[1], L)) +
      eb2 * Math.abs(dot3(bAxes[2], L));
    return dist >= rA + rB;
  };

  for (let i = 0; i < 3; i += 1) {
    if (separated(aAxes[i])) return false;
    if (separated(bAxes[i])) return false;
  }
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      if (separated(cross3(aAxes[i], bAxes[j]))) return false;
    }
  }
  return true;
}

function obbToInsetPoly(obb, inset = OBB_SAT_INSET_STUDS) {
  const e0 = Math.max(0.005, obb.halfExtents[0] - inset);
  const e1 = Math.max(0.005, obb.halfExtents[1] - inset);
  const e2 = Math.max(0.005, obb.halfExtents[2] - inset);
  const [ax, ay, az] = obb.axes;
  const c = obb.center;
  const verts = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        verts.push([
          c[0] + sx * e0 * ax[0] + sy * e1 * ay[0] + sz * e2 * az[0],
          c[1] + sx * e0 * ax[1] + sy * e1 * ay[1] + sz * e2 * az[1],
          c[2] + sx * e0 * ax[2] + sy * e1 * ay[2] + sz * e2 * az[2],
        ]);
      }
    }
  }
  return { verts, normals: obb.axes, edgeDirs: obb.axes };
}

// Exact 3D SAT overlap test between two convex polyhedra (used when a piece is a 45-degree slope prism).
function polyhedraOverlapSAT(polyA, polyB) {
  const separated = (L) => {
    const lsq = L[0] * L[0] + L[1] * L[1] + L[2] * L[2];
    if (lsq < 1e-10) return false;
    let minA = Infinity;
    let maxA = -Infinity;
    for (let i = 0; i < polyA.verts.length; i += 1) {
      const p = dot3(polyA.verts[i], L);
      if (p < minA) minA = p;
      if (p > maxA) maxA = p;
    }
    let minB = Infinity;
    let maxB = -Infinity;
    for (let i = 0; i < polyB.verts.length; i += 1) {
      const p = dot3(polyB.verts[i], L);
      if (p < minB) minB = p;
      if (p > maxB) maxB = p;
    }
    return maxA <= minB || maxB <= minA;
  };
  for (let i = 0; i < polyA.normals.length; i += 1) {
    if (separated(polyA.normals[i])) return false;
  }
  for (let i = 0; i < polyB.normals.length; i += 1) {
    if (separated(polyB.normals[i])) return false;
  }
  for (let i = 0; i < polyA.edgeDirs.length; i += 1) {
    for (let j = 0; j < polyB.edgeDirs.length; j += 1) {
      if (separated(cross3(polyA.edgeDirs[i], polyB.edgeDirs[j]))) return false;
    }
  }
  return true;
}

// Builds the exact inset 5-face convex prism (10 vertices, 4 unique face normals, 4 edge directions)
// for a 45-degree slope or slope_inv so empty air above/under the ramp never false-collides.
function buildSlopeCollisionPrism(piece, tr, ph, inset = OBB_SAT_INSET_STUDS) {
  const shape = getPieceShape(piece);
  const facing = piece.facing;
  if (!SIDE_FACING_SET.has(facing)) return null;
  const bh = piece.h * ph;
  const isFB = facing === 'front' || facing === 'back';
  const span = isFB ? piece.d : piece.w;
  const across = isFB ? piece.w : piece.d;
  const toeH = 0.2;
  const flatSpan = Math.min(span - 0.5, 1.0);
  const run = span - flatSpan;
  const rise = bh - toeH;
  const slopeLen = Math.hypot(run, rise);
  if (slopeLen < 1e-6) return null;

  const uLo = Math.min(span / 2 - 0.005, inset);
  const uHi = Math.max(span / 2 + 0.005, span - inset);
  const vLo = Math.min(across / 2 - 0.005, inset);
  const vHi = Math.max(across / 2 + 0.005, across - inset);
  const zLo = Math.min(bh / 2 - 0.005, inset);
  const zHi = Math.max(bh / 2 + 0.005, bh - inset);

  let nu;
  let nz;
  let profile2D;
  let rampEdgeUZ;
  if (shape === 'slope_inv') {
    nu = rise / slopeLen;
    nz = -run / slopeLen;
    const rhs = nu * flatSpan - inset;
    const uAtBot = Math.max(uLo, Math.min(uHi, (rhs - nz * zLo) / nu));
    const zAtFront = Math.max(zLo, Math.min(zHi, (rhs - nu * uHi) / nz));
    profile2D = [
      [uLo, zLo],
      [uAtBot, zLo],
      [uHi, zAtFront],
      [uHi, zHi],
      [uLo, zHi],
    ];
    rampEdgeUZ = [run / slopeLen, rise / slopeLen];
  } else {
    nu = rise / slopeLen;
    nz = run / slopeLen;
    const rhs = nu * span + nz * toeH - inset;
    const zAtFront = Math.max(zLo, Math.min(zHi, (rhs - nu * uHi) / nz));
    const uAtTop = Math.max(uLo, Math.min(uHi, (rhs - nz * zHi) / nu));
    profile2D = [
      [uLo, zLo],
      [uHi, zLo],
      [uHi, zAtFront],
      [uAtTop, zHi],
      [uLo, zHi],
    ];
    rampEdgeUZ = [run / slopeLen, -rise / slopeLen];
  }

  let uDirLocal;
  let vDirLocal;
  let originLocal;
  const z0Studs = piece.z * ph;
  if (facing === 'front') {
    uDirLocal = [0, 1, 0];
    vDirLocal = [1, 0, 0];
    originLocal = [piece.x, piece.y, z0Studs];
  } else if (facing === 'back') {
    uDirLocal = [0, -1, 0];
    vDirLocal = [1, 0, 0];
    originLocal = [piece.x, piece.y + piece.d, z0Studs];
  } else if (facing === 'right') {
    uDirLocal = [1, 0, 0];
    vDirLocal = [0, 1, 0];
    originLocal = [piece.x, piece.y, z0Studs];
  } else {
    uDirLocal = [-1, 0, 0];
    vDirLocal = [0, 1, 0];
    originLocal = [piece.x + piece.w, piece.y, z0Studs];
  }
  const zDirLocal = [0, 0, 1];
  const mapPt = (u, v, zS) => {
    const pt = [
      originLocal[0] + u * uDirLocal[0] + v * vDirLocal[0],
      originLocal[1] + u * uDirLocal[1] + v * vDirLocal[1],
      originLocal[2] + zS,
    ];
    return tr ? tr.toWorldStudsFromStuds(pt) : pt;
  };
  const mapDir = (d) => (tr ? tr.rotateDir(d) : d);

  const verts = [];
  for (const v of [vLo, vHi]) {
    for (let i = 0; i < profile2D.length; i += 1) {
      verts.push(mapPt(profile2D[i][0], v, profile2D[i][1]));
    }
  }
  const uW = mapDir(uDirLocal);
  const vW = mapDir(vDirLocal);
  const zW = mapDir(zDirLocal);
  const rampNormalW = [
    nu * uW[0] + nz * zW[0],
    nu * uW[1] + nz * zW[1],
    nu * uW[2] + nz * zW[2],
  ];
  const rampEdgeW = [
    rampEdgeUZ[0] * uW[0] + rampEdgeUZ[1] * zW[0],
    rampEdgeUZ[0] * uW[1] + rampEdgeUZ[1] * zW[1],
    rampEdgeUZ[0] * uW[2] + rampEdgeUZ[1] * zW[2],
  ];
  return {
    verts,
    normals: [uW, vW, zW, rampNormalW],
    edgeDirs: [uW, vW, zW, rampEdgeW],
  };
}

// Decomposes cutaway wedge plates into exact row-strip sub-OBBs and attaches exact 5-face
// convex prisms to 45-degree slopes so bricks/plates in empty cutaways or above ramps do not
// trigger false rectangular-box collisions.
function getPieceCollisionObbs(piece, transforms, brickSystem = 'classic') {
  const broad = getPieceWorldObb(piece, transforms, brickSystem);
  const shape = getPieceShape(piece);
  if (shape === 'slope' || shape === 'slope_inv') {
    const { plateHeightRatio: ph } = getBrickMetrics(brickSystem);
    const tr = piece?.subassembly && transforms ? transforms.get(piece.subassembly) : null;
    const prism = buildSlopeCollisionPrism(piece, tr, ph, OBB_SAT_INSET_STUDS);
    return prism ? [{ ...broad, prism }] : [broad];
  }
  if (!isWedge(piece)) return [broad];
  const cells = getWedgeCells(piece);
  if (cells.length === 0) return [broad];
  const { plateHeightRatio: ph } = getBrickMetrics(brickSystem);
  const byY = new Map();
  for (const [wx, wy] of cells) {
    if (!byY.has(wy)) byY.set(wy, [wx, wx]);
    else {
      const span = byY.get(wy);
      if (wx < span[0]) span[0] = wx;
      if (wx > span[1]) span[1] = wx;
    }
  }
  const tr = piece?.subassembly && transforms ? transforms.get(piece.subassembly) : null;
  const axes = broad.axes;
  const hz = (piece.h * ph) / 2;
  const czS = (piece.z + piece.h / 2) * ph;
  const subObbs = [];
  for (const [wy, [xMin, xMax]] of byY.entries()) {
    const lc = [(xMin + xMax + 1) / 2, wy + 0.5, czS];
    const center = tr ? tr.toWorldStudsFromStuds(lc) : lc;
    subObbs.push({
      center,
      axes,
      halfExtents: [(xMax - xMin + 1) / 2, 0.5, hz],
    });
  }
  return subObbs;
}

function clipPolyAgainstPlaneU(poly, bound, keepGreater) {
  if (poly.length === 0) return [];
  const out = [];
  const inside = (p) => (keepGreater ? p[0] >= bound - 1e-9 : p[0] <= bound + 1e-9);
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const inA = inside(a);
    const inB = inside(b);
    if (inA && inB) {
      out.push(b);
    } else if (inA && !inB) {
      const denom = b[0] - a[0];
      const t = Math.abs(denom) > 1e-12 ? (bound - a[0]) / denom : 0;
      out.push([bound, a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]);
    } else if (!inA && inB) {
      const denom = b[0] - a[0];
      const t = Math.abs(denom) > 1e-12 ? (bound - a[0]) / denom : 0;
      out.push([bound, a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]);
      out.push(b);
    }
  }
  return out;
}

function poly2DCloserThan(polyVW, radius) {
  const n = polyVW.length;
  if (n === 0) return false;
  const rSq = radius * radius;
  for (let i = 0; i < n; i += 1) {
    const a = polyVW[i];
    const b = polyVW[(i + 1) % n];
    const abx = b[0] - a[0];
    const aby = b[1] - a[1];
    const abSq = abx * abx + aby * aby;
    const t = abSq > 1e-12 ? Math.max(0, Math.min(1, -(a[0] * abx + a[1] * aby) / abSq)) : 0;
    const px = a[0] + t * abx;
    const py = a[1] + t * aby;
    if (px * px + py * py < rSq) return true;
  }
  if (n >= 3) {
    let pos = 0;
    let neg = 0;
    for (let i = 0; i < n; i += 1) {
      const a = polyVW[i];
      const b = polyVW[(i + 1) % n];
      const cr = (b[0] - a[0]) * -a[1] - (b[1] - a[1]) * -a[0];
      if (cr > 1e-9) pos += 1;
      else if (cr < -1e-9) neg += 1;
    }
    if (pos === 0 || neg === 0) return true;
  }
  return false;
}

// Exact necessary-and-sufficient cylinder-vs-OBB clearance test (catches corners, edges,
// faces, and enclosing solids without false positives on adjacent fork arms outside [-halfW, +halfW]).
function cylinderClipsObb(cylLocal, cylTr, solidObbWorld) {
  let cLoc = solidObbWorld.center;
  let axesLoc = solidObbWorld.axes;
  if (cylTr) {
    const r = cylTr.rotMat3;
    const t = cylTr.translationStuds;
    const rotT = (v) => [
      r[0] * v[0] + r[3] * v[1] + r[6] * v[2],
      r[1] * v[0] + r[4] * v[1] + r[7] * v[2],
      r[2] * v[0] + r[5] * v[1] + r[8] * v[2],
    ];
    cLoc = rotT([cLoc[0] - t[0], cLoc[1] - t[1], cLoc[2] - t[2]]);
    axesLoc = axesLoc.map(rotT);
  }
  const mapPt =
    cylLocal.axis === 'x'
      ? (p) => [p[0] - cylLocal.cx, p[1] - cylLocal.cy, p[2] - cylLocal.czStuds]
      : (p) => [p[1] - cylLocal.cy, p[0] - cylLocal.cx, p[2] - cylLocal.czStuds];
  const mapVec =
    cylLocal.axis === 'x' ? (v) => [v[0], v[1], v[2]] : (v) => [v[1], v[0], v[2]];

  const c0 = mapPt(cLoc);
  const ax = axesLoc.map(mapVec);
  const he = solidObbWorld.halfExtents;
  const { halfW, clearR } = cylLocal;

  const uSpan = he[0] * Math.abs(ax[0][0]) + he[1] * Math.abs(ax[1][0]) + he[2] * Math.abs(ax[2][0]);
  if (c0[0] + uSpan <= -halfW || c0[0] - uSpan >= halfW) return false;
  const vSpan = he[0] * Math.abs(ax[0][1]) + he[1] * Math.abs(ax[1][1]) + he[2] * Math.abs(ax[2][1]);
  const wSpan = he[0] * Math.abs(ax[0][2]) + he[1] * Math.abs(ax[1][2]) + he[2] * Math.abs(ax[2][2]);
  const dV = Math.max(0, Math.abs(c0[1]) - vSpan);
  const dW = Math.max(0, Math.abs(c0[2]) - wSpan);
  if (Math.hypot(dV, dW) >= clearR) return false;

  // Test 1: Does cylinder centerline segment [-halfW, 0, 0] -> [+halfW, 0, 0] enter the OBB?
  let near = 0;
  let far = 1;
  let axisHitsObb = true;
  const segStart = [-halfW - c0[0], -c0[1], -c0[2]];
  const segRun = 2 * halfW;
  for (let i = 0; i < 3; i += 1) {
    const oProj = dot3(segStart, ax[i]);
    const dProj = segRun * ax[i][0];
    if (Math.abs(dProj) < 1e-9) {
      if (oProj < -he[i] || oProj > he[i]) {
        axisHitsObb = false;
        break;
      }
    } else {
      const t1 = (-he[i] - oProj) / dProj;
      const t2 = (he[i] - oProj) / dProj;
      near = Math.max(near, Math.min(t1, t2));
      far = Math.min(far, Math.max(t1, t2));
      if (near > far) {
        axisHitsObb = false;
        break;
      }
    }
  }
  if (axisHitsObb) return true;

  // Test 2: Clip each of the 6 OBB faces to the axial slab [-halfW, +halfW] and measure 2D radial distance.
  const quadSigns = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let fAxis = 0; fAxis < 3; fAxis += 1) {
    const uIdx = (fAxis + 1) % 3;
    const vIdx = (fAxis + 2) % 3;
    const fA = ax[fAxis];
    const fU = ax[uIdx];
    const fV = ax[vIdx];
    const hf = he[fAxis];
    const hu = he[uIdx];
    const hv = he[vIdx];
    for (const side of [-1, 1]) {
      const face = quadSigns.map(([su, sv]) => [
        c0[0] + side * hf * fA[0] + su * hu * fU[0] + sv * hv * fV[0],
        c0[1] + side * hf * fA[1] + su * hu * fU[1] + sv * hv * fV[1],
        c0[2] + side * hf * fA[2] + su * hu * fU[2] + sv * hv * fV[2],
      ]);
      const clipped = clipPolyAgainstPlaneU(
        clipPolyAgainstPlaneU(face, -halfW, true),
        halfW,
        false
      );
      if (clipped.length > 0) {
        const poly2d = clipped.map((p) => [p[1], p[2]]);
        if (poly2DCloserThan(poly2d, clearR)) return true;
      }
    }
  }
  return false;
}

function isGroundedAtBase(piece, baseZ = 0) {
  return piece.z === baseZ && (getBottomTubeCells(piece).length > 0 || isTechnicLiftarm(piece));
}

function countStructuralAxles(brickIdx, maps, pieces, requiredSet = null) {
  const axles = maps.brickToAxles.get(brickIdx);
  if (!axles) return 0;
  let count = 0;
  for (const aIdx of axles) {
    const v = pieces[aIdx]?.variant;
    if (v === 'pod' || v === 'kickstand') continue;
    if (requiredSet && !requiredSet.has(aIdx)) continue;
    count += 1;
  }
  return count;
}

function piecesCanClutch() {
  return true;
}

function checkCleanText(label, text, errors) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    errors.push(`${label} must be a non-empty string`);
    return;
  }
  if (text.includes('\u2014') || text.includes('\u2013')) {
    errors.push(`${label} must not contain em or en dashes: "${text}"`);
  }
  if (text.includes('&')) {
    errors.push(`${label} must not contain ampersands: "${text}"`);
  }
  if (HTML_TAG_RX.test(text)) {
    errors.push(`${label} must not contain raw HTML tags: "${text}"`);
  }
}

function hasValidGridIntegers(p) {
  return (
    Number.isInteger(p?.x) &&
    Number.isInteger(p?.y) &&
    Number.isInteger(p?.z) &&
    Number.isInteger(p?.w) &&
    Number.isInteger(p?.d) &&
    Number.isInteger(p?.h) &&
    p.w > 0 &&
    p.d > 0 &&
    p.h > 0
  );
}

function isMechanicallyMounted(p) {
  return (
    isWheel(p) ||
    isSidewaysRound(p) ||
    isTechnicAxle(p) ||
    isTechnicWheel(p) ||
    isTechnicGear(p) ||
    isEnergyBlade(p)
  );
}

// Builds and incrementally updates exact stud, anti-stud, side-stud, wheel-holder, hinge,
// ball-joint, Technic, and blade clutch maps plus optional undirected adjacency graph.
// Clutch maps are namespaced by subassembly gridId and clutch family so local grids never
// cross-couple except through explicitly validated subassembly joints and coaxial Technic pins/axles.
function createClutchState(pieces, brickSystem, crossSub, meta, gridIds) {
  const axleLinks = crossSub && Array.isArray(crossSub.axleLinks) ? crossSub.axleLinks : null;
  const joints = crossSub && Array.isArray(crossSub.joints) ? crossSub.joints : null;
  return {
    brickSystem,
    pieces,
    meta,
    gridIds,
    topStuds: new Map(),
    botTubes: new Map(),
    sideStudByHostPos: new Map(),
    hostBySideDot: new Map(),
    wheelToHolder: new Map(),
    holderToWheels: new Map(),
    hingePartners: new Map(),
    hingeEdges: [],
    ballJointPartners: new Map(),
    ballJointEdges: [],
    axleToBricks: new Map(),
    brickToAxles: new Map(),
    wheelToAxle: new Map(),
    axleToWheels: new Map(),
    gearToAxle: new Map(),
    axleToGears: new Map(),
    podToAxle: new Map(),
    bladeToHost: new Map(),
    crossJointEdges: [],
    placedSet: new Set(),
    holderIndices: [],
    unmatchedWheels: [],
    unmatchedSideDots: [],
    hingeBarIndices: [],
    hingeClipIndices: [],
    hingeBrickBaseIndices: [],
    hingeBrickTopIndices: [],
    ballJointIndices: [],
    ballSocketIndices: [],
    technicBrickIndices: [],
    technicPlateIndices: [],
    technicAxleIndices: [],
    unmatchedTechWheels: [],
    unmatchedTechGears: [],
    unmatchedPods: [],
    clipUpIndices: [],
    unmatchedBlades: [],
    crossAxleLinks: axleLinks,
    addedCrossAxleLinks: axleLinks ? new Uint8Array(axleLinks.length) : null,
    crossJoints: joints,
    addedCrossJoints: joints ? new Uint8Array(joints.length) : null,
    overwritten: false,
  };
}

function addAdjEdge(adj, a, b, w) {
  if (a === b) return;
  const la = adj[a];
  const lb = adj[b];
  if (!la || !lb) return;
  for (let k = 0; k < la.length; k += 2) {
    if (la[k] === b) {
      la[k + 1] += w;
      for (let j = 0; j < lb.length; j += 2) {
        if (lb[j] === a) {
          lb[j + 1] += w;
          return;
        }
      }
      return;
    }
  }
  la.push(b, w);
  lb.push(a, w);
}

function addIndicesToClutchState(state, newIndices, adj = null) {
  const {
    pieces,
    meta,
    topStuds,
    botTubes,
    sideStudByHostPos,
    hostBySideDot,
    wheelToHolder,
    holderToWheels,
    hingePartners,
    hingeEdges,
    ballJointPartners,
    ballJointEdges,
    axleToBricks,
    brickToAxles,
    wheelToAxle,
    axleToWheels,
    gearToAxle,
    axleToGears,
    podToAxle,
    bladeToHost,
    crossJointEdges,
    placedSet,
    holderIndices,
    unmatchedWheels,
    unmatchedSideDots,
    hingeBarIndices,
    hingeClipIndices,
    hingeBrickBaseIndices,
    hingeBrickTopIndices,
    ballJointIndices,
    ballSocketIndices,
    technicBrickIndices,
    technicPlateIndices,
    technicAxleIndices,
    unmatchedTechWheels,
    unmatchedTechGears,
    unmatchedPods,
    clipUpIndices,
    unmatchedBlades,
  } = state;

  const newValid = [];
  const newValidSet = new Set();
  const newHolders = [];
  const newSideDots = [];
  const newWheels = [];
  const newBars = [];
  const newClips = [];
  const newHingeBrickBases = [];
  const newHingeBrickTops = [];
  const newBalls = [];
  const newSockets = [];
  const newTechBricks = [];
  const newTechPlates = [];
  const newAxles = [];
  const newTechWheels = [];
  const newTechGears = [];
  const newClipUps = [];
  const newBlades = [];
  let addedSideStud = false;

  for (let ni = 0; ni < newIndices.length; ni += 1) {
    const idx = newIndices[ni];
    const m = meta[idx];
    if (!m.valid) continue;
    const p = pieces[idx];
    newValid.push(idx);
    newValidSet.add(idx);
    placedSet.add(idx);
    if (adj && !adj[idx]) adj[idx] = [];

    const gridId = m.gridId;
    const famId = m.famId;
    const zTop = p.z + p.h;
    const topCells = m.topStuds;
    for (let c = 0; c < topCells.length; c += 1) {
      const cell = topCells[c];
      const k = packClutchKey(gridId, famId, cell[0], cell[1], zTop);
      if (topStuds.has(k)) state.overwritten = true;
      topStuds.set(k, idx);
    }
    const botCells = m.botTubes;
    for (let c = 0; c < botCells.length; c += 1) {
      const cell = botCells[c];
      const k = packClutchKey(gridId, famId, cell[0], cell[1], p.z);
      if (botTubes.has(k)) state.overwritten = true;
      botTubes.set(k, idx);
    }
    const shape = m.shape;
    if (shape === 'side_stud' && SIDE_FACING_SET.has(p.facing)) {
      const k = packGridCellKey(gridId, p.x, p.y, p.z);
      if (sideStudByHostPos.has(k)) state.overwritten = true;
      sideStudByHostPos.set(k, idx);
      addedSideStud = true;
    }
    if (shape === 'wheel_holder') {
      newHolders.push(idx);
      holderIndices.push(idx);
      holderToWheels.set(idx, new Set());
    } else if (shape === 'wheel') {
      newWheels.push(idx);
    } else if (m.isSideDot) {
      newSideDots.push(idx);
    }
    if (shape === 'hinge_bar') {
      newBars.push(idx);
    } else if (shape === 'hinge_clip') {
      newClips.push(idx);
    } else if (shape === 'hinge_brick_base') {
      newHingeBrickBases.push(idx);
    } else if (shape === 'hinge_brick_top') {
      newHingeBrickTops.push(idx);
    } else if (shape === 'ball_joint') {
      newBalls.push(idx);
    } else if (shape === 'ball_socket') {
      newSockets.push(idx);
    } else if (shape === 'technic_brick') {
      newTechBricks.push(idx);
      brickToAxles.set(idx, new Set());
    } else if (shape === 'technic_plate') {
      newTechPlates.push(idx);
      brickToAxles.set(idx, new Set());
    } else if (shape === 'technic_axle') {
      newAxles.push(idx);
      axleToBricks.set(idx, new Set());
      axleToWheels.set(idx, new Set());
      axleToGears.set(idx, new Set());
    } else if (shape === 'technic_wheel') {
      newTechWheels.push(idx);
    } else if (shape === 'technic_gear') {
      newTechGears.push(idx);
    } else if (shape === 'clip_up') {
      newClipUps.push(idx);
    } else if (shape === 'energy_blade') {
      newBlades.push(idx);
    }
  }

  const updateAdj = adj !== null && !state.overwritten;

  if (updateAdj) {
    for (let ni = 0; ni < newValid.length; ni += 1) {
      const idx = newValid[ni];
      const m = meta[idx];
      const topCells = m.topStuds;
      for (let c = 0; c < topCells.length; c += 1) {
        const cell = topCells[c];
        const above = getAboveClutchedIdx(pieces[idx], cell[0], cell[1], state, idx);
        if (above !== undefined && above !== idx) {
          addAdjEdge(adj, idx, above, 1);
        }
      }
      const botCells = m.botTubes;
      for (let c = 0; c < botCells.length; c += 1) {
        const cell = botCells[c];
        const below = getBelowClutchedIdx(pieces[idx], cell[0], cell[1], state, idx);
        // Same-step pairs are already counted by the lower piece's topStuds loop above.
        if (below !== undefined && below !== idx && !newValidSet.has(below)) {
          addAdjEdge(adj, below, idx, 1);
        }
      }
    }
  }

  const tryMatchSideDot = (dotIdx) => {
    const dp = pieces[dotIdx];
    const hostCoords = getSideHostCoords(dp);
    if (!hostCoords) return false;
    const hostIdx = sideStudByHostPos.get(
      packGridCellKey(meta[dotIdx].gridId, hostCoords.x, hostCoords.y, hostCoords.z)
    );
    if (hostIdx !== undefined && pieces[hostIdx].facing === hostCoords.facing) {
      hostBySideDot.set(dotIdx, hostIdx);
      if (updateAdj) addAdjEdge(adj, dotIdx, hostIdx, 1);
      return true;
    }
    return false;
  };
  if (addedSideStud && unmatchedSideDots.length > 0) {
    let write = 0;
    for (let i = 0; i < unmatchedSideDots.length; i += 1) {
      const dotIdx = unmatchedSideDots[i];
      if (!tryMatchSideDot(dotIdx)) {
        unmatchedSideDots[write] = dotIdx;
        write += 1;
      }
    }
    unmatchedSideDots.length = write;
  }
  for (let i = 0; i < newSideDots.length; i += 1) {
    if (!tryMatchSideDot(newSideDots[i])) unmatchedSideDots.push(newSideDots[i]);
  }

  const tryMatchWheel = (wIdx, candidates) => {
    const wp = pieces[wIdx];
    const wGrid = meta[wIdx].gridId;
    for (let i = 0; i < candidates.length; i += 1) {
      const hIdx = candidates[i];
      if (meta[hIdx].gridId === wGrid && wheelMatchesHolder(wp, pieces[hIdx])) {
        wheelToHolder.set(wIdx, hIdx);
        holderToWheels.get(hIdx).add(wIdx);
        if (updateAdj) addAdjEdge(adj, wIdx, hIdx, 2);
        return true;
      }
    }
    return false;
  };
  if (newHolders.length > 0 && unmatchedWheels.length > 0) {
    let write = 0;
    for (let i = 0; i < unmatchedWheels.length; i += 1) {
      const wIdx = unmatchedWheels[i];
      if (!tryMatchWheel(wIdx, newHolders)) {
        unmatchedWheels[write] = wIdx;
        write += 1;
      }
    }
    unmatchedWheels.length = write;
  }
  for (let i = 0; i < newWheels.length; i += 1) {
    if (!tryMatchWheel(newWheels[i], holderIndices)) unmatchedWheels.push(newWheels[i]);
  }

  const pairHinges = (bars, clips) => {
    for (let bi = 0; bi < bars.length; bi += 1) {
      const bIdx = bars[bi];
      const bp = pieces[bIdx];
      const bGrid = meta[bIdx].gridId;
      for (let ci = 0; ci < clips.length; ci += 1) {
        const cIdx = clips[ci];
        if (meta[cIdx].gridId !== bGrid) continue;
        const overlap = hingeEdgeOverlap(bp, pieces[cIdx]);
        if (overlap >= 1) {
          if (!hingePartners.has(bIdx)) hingePartners.set(bIdx, new Set());
          if (!hingePartners.has(cIdx)) hingePartners.set(cIdx, new Set());
          hingePartners.get(bIdx).add(cIdx);
          hingePartners.get(cIdx).add(bIdx);
          hingeEdges.push({ barIdx: bIdx, clipIdx: cIdx, overlap });
          if (updateAdj) addAdjEdge(adj, bIdx, cIdx, Math.max(2, overlap * 2));
        }
      }
    }
  };
  if (newClips.length > 0 && hingeBarIndices.length > 0) pairHinges(hingeBarIndices, newClips);
  if (newBars.length > 0 && hingeClipIndices.length > 0) pairHinges(newBars, hingeClipIndices);
  if (newBars.length > 0 && newClips.length > 0) pairHinges(newBars, newClips);
  for (let i = 0; i < newBars.length; i += 1) hingeBarIndices.push(newBars[i]);
  for (let i = 0; i < newClips.length; i += 1) hingeClipIndices.push(newClips[i]);

  const pairHingeBricks = (bases, tops) => {
    for (let bi = 0; bi < bases.length; bi += 1) {
      const bIdx = bases[bi];
      const bp = pieces[bIdx];
      const bGrid = meta[bIdx].gridId;
      for (let ti = 0; ti < tops.length; ti += 1) {
        const tIdx = tops[ti];
        if (meta[tIdx].gridId !== bGrid) continue;
        if (hingeBrickMatches(bp, pieces[tIdx])) {
          if (!hingePartners.has(bIdx)) hingePartners.set(bIdx, new Set());
          if (!hingePartners.has(tIdx)) hingePartners.set(tIdx, new Set());
          hingePartners.get(bIdx).add(tIdx);
          hingePartners.get(tIdx).add(bIdx);
          hingeEdges.push({ barIdx: bIdx, clipIdx: tIdx, overlap: 2 });
          if (updateAdj) addAdjEdge(adj, bIdx, tIdx, 2);
        }
      }
    }
  };
  if (newHingeBrickTops.length > 0 && hingeBrickBaseIndices.length > 0) {
    pairHingeBricks(hingeBrickBaseIndices, newHingeBrickTops);
  }
  if (newHingeBrickBases.length > 0 && hingeBrickTopIndices.length > 0) {
    pairHingeBricks(newHingeBrickBases, hingeBrickTopIndices);
  }
  if (newHingeBrickBases.length > 0 && newHingeBrickTops.length > 0) {
    pairHingeBricks(newHingeBrickBases, newHingeBrickTops);
  }
  for (let i = 0; i < newHingeBrickBases.length; i += 1) hingeBrickBaseIndices.push(newHingeBrickBases[i]);
  for (let i = 0; i < newHingeBrickTops.length; i += 1) hingeBrickTopIndices.push(newHingeBrickTops[i]);

  const pairBalls = (joints, sockets) => {
    for (let ji = 0; ji < joints.length; ji += 1) {
      const jIdx = joints[ji];
      const jp = pieces[jIdx];
      const jGrid = meta[jIdx].gridId;
      for (let si = 0; si < sockets.length; si += 1) {
        const sIdx = sockets[si];
        if (meta[sIdx].gridId !== jGrid) continue;
        const overlap = ballJointEdgeOverlap(jp, pieces[sIdx]);
        if (overlap >= 1) {
          if (!ballJointPartners.has(jIdx)) ballJointPartners.set(jIdx, new Set());
          if (!ballJointPartners.has(sIdx)) ballJointPartners.set(sIdx, new Set());
          ballJointPartners.get(jIdx).add(sIdx);
          ballJointPartners.get(sIdx).add(jIdx);
          ballJointEdges.push({ jointIdx: jIdx, socketIdx: sIdx, overlap });
          if (updateAdj) addAdjEdge(adj, jIdx, sIdx, Math.max(2, overlap * 2));
        }
      }
    }
  };
  if (newSockets.length > 0 && ballJointIndices.length > 0) pairBalls(ballJointIndices, newSockets);
  if (newBalls.length > 0 && ballSocketIndices.length > 0) pairBalls(newBalls, ballSocketIndices);
  if (newBalls.length > 0 && newSockets.length > 0) pairBalls(newBalls, newSockets);
  for (let i = 0; i < newBalls.length; i += 1) ballJointIndices.push(newBalls[i]);
  for (let i = 0; i < newSockets.length; i += 1) ballSocketIndices.push(newSockets[i]);

  const linkAxleHost = (aIdx, hIdx) => {
    const aSet = axleToBricks.get(aIdx);
    if (!aSet.has(hIdx)) {
      aSet.add(hIdx);
      brickToAxles.get(hIdx).add(aIdx);
      if (updateAdj) addAdjEdge(adj, aIdx, hIdx, 2);
    }
  };
  const pairAxlesWithHosts = (axles, hosts, isPlate) => {
    for (let ai = 0; ai < axles.length; ai += 1) {
      const aIdx = axles[ai];
      const ap = pieces[aIdx];
      const aGrid = meta[aIdx].gridId;
      for (let hi = 0; hi < hosts.length; hi += 1) {
        const hIdx = hosts[hi];
        if (meta[hIdx].gridId !== aGrid) continue;
        const ok = isPlate
          ? technicAxleMatchesPlate(ap, pieces[hIdx])
          : technicAxleMatchesBrick(ap, pieces[hIdx]);
        if (ok) linkAxleHost(aIdx, hIdx);
      }
    }
  };
  if (newTechBricks.length > 0 && technicAxleIndices.length > 0) {
    pairAxlesWithHosts(technicAxleIndices, newTechBricks, false);
  }
  if (newTechPlates.length > 0 && technicAxleIndices.length > 0) {
    pairAxlesWithHosts(technicAxleIndices, newTechPlates, true);
  }
  if (newAxles.length > 0 && technicBrickIndices.length > 0) {
    pairAxlesWithHosts(newAxles, technicBrickIndices, false);
  }
  if (newAxles.length > 0 && technicPlateIndices.length > 0) {
    pairAxlesWithHosts(newAxles, technicPlateIndices, true);
  }
  if (newAxles.length > 0 && newTechBricks.length > 0) {
    pairAxlesWithHosts(newAxles, newTechBricks, false);
  }
  if (newAxles.length > 0 && newTechPlates.length > 0) {
    pairAxlesWithHosts(newAxles, newTechPlates, true);
  }
  for (let i = 0; i < newTechBricks.length; i += 1) technicBrickIndices.push(newTechBricks[i]);
  for (let i = 0; i < newTechPlates.length; i += 1) technicPlateIndices.push(newTechPlates[i]);
  for (let i = 0; i < newAxles.length; i += 1) technicAxleIndices.push(newAxles[i]);
  for (let i = 0; i < newClipUps.length; i += 1) clipUpIndices.push(newClipUps[i]);

  if (state.crossAxleLinks) {
    const links = state.crossAxleLinks;
    const added = state.addedCrossAxleLinks;
    for (let k = 0; k < links.length; k += 1) {
      if (added[k]) continue;
      const link = links[k];
      if (placedSet.has(link.axleIdx) && placedSet.has(link.hostIdx)) {
        added[k] = 1;
        if (axleToBricks.has(link.axleIdx) && brickToAxles.has(link.hostIdx)) {
          linkAxleHost(link.axleIdx, link.hostIdx);
        }
      }
    }
  }
  if (state.crossJoints) {
    const joints = state.crossJoints;
    const added = state.addedCrossJoints;
    for (let k = 0; k < joints.length; k += 1) {
      if (added[k]) continue;
      const j = joints[k];
      if (!placedSet.has(j.anchorIdx) || !placedSet.has(j.childIdx)) continue;
      if (j.requiredAxles && j.requiredAxles.length > 0) {
        let hasAxle = false;
        for (let a = 0; a < j.requiredAxles.length; a += 1) {
          if (placedSet.has(j.requiredAxles[a])) {
            hasAxle = true;
            break;
          }
        }
        if (!hasAxle) continue;
      }
      added[k] = 1;
      crossJointEdges.push(j);
      if (updateAdj) addAdjEdge(adj, j.anchorIdx, j.childIdx, j.weight || 2);
    }
  }

  const tryMatchTechWheel = (wIdx, candidates) => {
    const wp = pieces[wIdx];
    const wGrid = meta[wIdx].gridId;
    for (let i = 0; i < candidates.length; i += 1) {
      const aIdx = candidates[i];
      if (meta[aIdx].gridId === wGrid && technicWheelMatchesAxle(wp, pieces[aIdx])) {
        wheelToAxle.set(wIdx, aIdx);
        axleToWheels.get(aIdx).add(wIdx);
        if (updateAdj) addAdjEdge(adj, wIdx, aIdx, 2);
        return true;
      }
    }
    return false;
  };
  if (newAxles.length > 0 && unmatchedTechWheels.length > 0) {
    let write = 0;
    for (let i = 0; i < unmatchedTechWheels.length; i += 1) {
      const wIdx = unmatchedTechWheels[i];
      if (!tryMatchTechWheel(wIdx, newAxles)) {
        unmatchedTechWheels[write] = wIdx;
        write += 1;
      }
    }
    unmatchedTechWheels.length = write;
  }
  for (let i = 0; i < newTechWheels.length; i += 1) {
    if (!tryMatchTechWheel(newTechWheels[i], technicAxleIndices)) {
      unmatchedTechWheels.push(newTechWheels[i]);
    }
  }

  const tryMatchTechGear = (gIdx, candidates) => {
    const gp = pieces[gIdx];
    const gGrid = meta[gIdx].gridId;
    for (let i = 0; i < candidates.length; i += 1) {
      const aIdx = candidates[i];
      if (meta[aIdx].gridId === gGrid && technicGearMatchesAxle(gp, pieces[aIdx])) {
        gearToAxle.set(gIdx, aIdx);
        axleToGears.get(aIdx).add(gIdx);
        if (updateAdj) addAdjEdge(adj, gIdx, aIdx, 2);
        return true;
      }
    }
    return false;
  };
  if (newAxles.length > 0 && unmatchedTechGears.length > 0) {
    let write = 0;
    for (let i = 0; i < unmatchedTechGears.length; i += 1) {
      const gIdx = unmatchedTechGears[i];
      if (!tryMatchTechGear(gIdx, newAxles)) {
        unmatchedTechGears[write] = gIdx;
        write += 1;
      }
    }
    unmatchedTechGears.length = write;
  }
  for (let i = 0; i < newTechGears.length; i += 1) {
    if (!tryMatchTechGear(newTechGears[i], technicAxleIndices)) {
      unmatchedTechGears.push(newTechGears[i]);
    }
  }

  const tryMatchPodAxle = (pIdx, candidates) => {
    const pp = pieces[pIdx];
    if (pp.variant !== 'pod') return false;
    const pGrid = meta[pIdx].gridId;
    for (let i = 0; i < candidates.length; i += 1) {
      const aIdx = candidates[i];
      if (aIdx === pIdx || meta[aIdx].gridId !== pGrid) continue;
      if (technicPodMatchesAxle(pp, pieces[aIdx])) {
        podToAxle.set(pIdx, aIdx);
        if (updateAdj) addAdjEdge(adj, pIdx, aIdx, 2);
        return true;
      }
    }
    return false;
  };
  if (newAxles.length > 0 && unmatchedPods.length > 0) {
    let write = 0;
    for (let i = 0; i < unmatchedPods.length; i += 1) {
      const pIdx = unmatchedPods[i];
      if (!tryMatchPodAxle(pIdx, newAxles)) {
        unmatchedPods[write] = pIdx;
        write += 1;
      }
    }
    unmatchedPods.length = write;
  }
  for (let i = 0; i < newAxles.length; i += 1) {
    const idx = newAxles[i];
    if (pieces[idx].variant === 'pod' && !tryMatchPodAxle(idx, technicAxleIndices)) {
      unmatchedPods.push(idx);
    }
  }

  const tryMatchBlade = (bIdx, brickCandidates, axleCandidates, clipCandidates) => {
    const bp = pieces[bIdx];
    const bGrid = meta[bIdx].gridId;
    if (bp.variant === 'neon_blade') {
      for (let i = 0; i < brickCandidates.length; i += 1) {
        const tIdx = brickCandidates[i];
        if (meta[tIdx].gridId === bGrid && energyBladeMatchesMount(bp, pieces[tIdx])) {
          bladeToHost.set(bIdx, tIdx);
          if (updateAdj) addAdjEdge(adj, bIdx, tIdx, 2);
          return true;
        }
      }
      for (let i = 0; i < axleCandidates.length; i += 1) {
        const aIdx = axleCandidates[i];
        if (meta[aIdx].gridId === bGrid && energyBladeMatchesMount(bp, pieces[aIdx])) {
          bladeToHost.set(bIdx, aIdx);
          if (updateAdj) addAdjEdge(adj, bIdx, aIdx, 2);
          return true;
        }
      }
    } else if (bp.variant === 'dragon_fin') {
      for (let i = 0; i < clipCandidates.length; i += 1) {
        const cIdx = clipCandidates[i];
        if (meta[cIdx].gridId === bGrid && energyBladeMatchesMount(bp, pieces[cIdx])) {
          bladeToHost.set(bIdx, cIdx);
          if (updateAdj) addAdjEdge(adj, bIdx, cIdx, 2);
          return true;
        }
      }
    }
    return false;
  };
  if ((newTechBricks.length > 0 || newAxles.length > 0 || newClipUps.length > 0) && unmatchedBlades.length > 0) {
    let write = 0;
    for (let i = 0; i < unmatchedBlades.length; i += 1) {
      const bIdx = unmatchedBlades[i];
      if (!tryMatchBlade(bIdx, newTechBricks, newAxles, newClipUps)) {
        unmatchedBlades[write] = bIdx;
        write += 1;
      }
    }
    unmatchedBlades.length = write;
  }
  for (let i = 0; i < newBlades.length; i += 1) {
    if (!tryMatchBlade(newBlades[i], technicBrickIndices, technicAxleIndices, clipUpIndices)) {
      unmatchedBlades.push(newBlades[i]);
    }
  }
}

function buildClutchMaps(indices, pieces, brickSystem = 'classic', crossSub = null, meta = null, gridIds = null) {
  const state = createClutchState(pieces, brickSystem, crossSub, meta, gridIds);
  addIndicesToClutchState(state, indices, null);
  return state;
}

function getBelowClutchedIdx(piece, cx, cy, maps, pieceIdx = -1) {
  const m = pieceIdx >= 0 ? maps.meta[pieceIdx] : null;
  const gridId = m ? m.gridId : maps.gridIds.get(gridKeyOf(piece));
  if (gridId === undefined) return undefined;
  const famId = m ? m.famId : FAM_CODE[getClutchFamily(piece, maps.brickSystem)] ?? 0;
  const below = maps.topStuds.get(packClutchKey(gridId, famId, cx, cy, piece.z));
  if (below === undefined) return undefined;
  if (!piecesCanClutch(maps.pieces[below], piece, maps.brickSystem)) return undefined;
  return below;
}

function getAboveClutchedIdx(piece, cx, cy, maps, pieceIdx = -1) {
  const m = pieceIdx >= 0 ? maps.meta[pieceIdx] : null;
  const gridId = m ? m.gridId : maps.gridIds.get(gridKeyOf(piece));
  if (gridId === undefined) return undefined;
  const famId = m ? m.famId : FAM_CODE[getClutchFamily(piece, maps.brickSystem)] ?? 0;
  const above = maps.botTubes.get(packClutchKey(gridId, famId, cx, cy, piece.z + piece.h));
  if (above === undefined) return undefined;
  if (!piecesCanClutch(piece, maps.pieces[above], maps.brickSystem)) return undefined;
  return above;
}

function countBottomContacts(piece, allowedIndices, maps, baseZ = 0, pieceIdx = -1) {
  const tubes = pieceIdx >= 0 ? maps.meta[pieceIdx].botTubes : getBottomTubeCells(piece);
  if (tubes.length === 0) return 0;
  if (piece.z === baseZ) return tubes.length;
  let studs = 0;
  for (let i = 0; i < tubes.length; i += 1) {
    const cell = tubes[i];
    const below = getBelowClutchedIdx(piece, cell[0], cell[1], maps, pieceIdx);
    if (below !== undefined && allowedIndices.has(below)) {
      studs += 1;
    }
  }
  return studs;
}

function findTopContacts(piece, allowedIndices, maps, pieceIdx = -1) {
  const topMap = new Map();
  const cells = pieceIdx >= 0 ? maps.meta[pieceIdx].topStuds : getTopStudCells(piece);
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    const above = getAboveClutchedIdx(piece, cell[0], cell[1], maps, pieceIdx);
    if (above !== undefined && allowedIndices.has(above)) {
      topMap.set(above, (topMap.get(above) || 0) + 1);
    }
  }
  return topMap;
}

function countTopContacts(piece, allowedIndices, maps, pieceIdx = -1) {
  let total = 0;
  const cells = pieceIdx >= 0 ? maps.meta[pieceIdx].topStuds : getTopStudCells(piece);
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    const above = getAboveClutchedIdx(piece, cell[0], cell[1], maps, pieceIdx);
    if (above !== undefined && allowedIndices.has(above)) {
      total += 1;
    }
  }
  return total;
}

function computeConvexHull2D(rawPts) {
  if (!Array.isArray(rawPts) || rawPts.length < 3) return [];
  const pts = rawPts.slice();
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (let i = 0; i < pts.length; i += 1) {
    const pt = pts[i];
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pt) <= 0) {
      lower.pop();
    }
    lower.push(pt);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i -= 1) {
    const pt = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pt) <= 0) {
      upper.pop();
    }
    upper.push(pt);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

function marginToConvexHull(hull, cx, cy) {
  if (hull.length < 3) return -Infinity;
  let minMargin = Infinity;
  for (let i = 0; i < hull.length; i += 1) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const len = Math.hypot(ex, ey);
    if (len < 1e-9) continue;
    const sd = (ex * (cy - a[1]) - ey * (cx - a[0])) / len;
    if (sd < minMargin) minMargin = sd;
  }
  return Number.isFinite(minMargin) ? minMargin : -Infinity;
}

// Minimum signed inward distance from (cx, cy) to the 2D convex hull of 2D points.
// Positive means strictly inside the footprint; <= 0 means on the edge, outside, or degenerate (<3 hull vertices).
function convexHullMarginPoints(rawPts, cx, cy) {
  return marginToConvexHull(computeConvexHull2D(rawPts), cx, cy);
}

function convexHullMargin(rects, cx, cy) {
  const pts = [];
  for (const r of rects) {
    pts.push([r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.d], [r.x + r.w, r.y + r.d]);
  }
  return convexHullMarginPoints(pts, cx, cy);
}

function buildClutchAdjacency(indices, pieces, maps) {
  const adj = new Array(pieces.length);
  for (let i = 0; i < indices.length; i += 1) adj[indices[i]] = [];

  for (let i = 0; i < indices.length; i += 1) {
    const idx = indices[i];
    const m = maps.meta[idx];
    if (!m.valid) continue;
    const p = pieces[idx];
    const topCells = m.topStuds;
    for (let c = 0; c < topCells.length; c += 1) {
      const cell = topCells[c];
      const above = getAboveClutchedIdx(p, cell[0], cell[1], maps, idx);
      if (above !== undefined && above !== idx && adj[above]) {
        addAdjEdge(adj, idx, above, 1);
      }
    }
    if (m.isSideDot) {
      const hostIdx = maps.hostBySideDot.get(idx);
      if (hostIdx !== undefined) addAdjEdge(adj, idx, hostIdx, 1);
    } else if (m.shape === 'wheel') {
      const holderIdx = maps.wheelToHolder.get(idx);
      if (holderIdx !== undefined) addAdjEdge(adj, idx, holderIdx, 2);
    }
  }
  for (let i = 0; i < maps.hingeEdges.length; i += 1) {
    const edge = maps.hingeEdges[i];
    addAdjEdge(adj, edge.barIdx, edge.clipIdx, Math.max(2, edge.overlap * 2));
  }
  for (let i = 0; i < maps.ballJointEdges.length; i += 1) {
    const edge = maps.ballJointEdges[i];
    addAdjEdge(adj, edge.jointIdx, edge.socketIdx, Math.max(2, edge.overlap * 2));
  }
  for (const [aIdx, bricks] of maps.axleToBricks.entries()) {
    for (const bIdx of bricks) addAdjEdge(adj, aIdx, bIdx, 2);
  }
  for (const [wIdx, aIdx] of maps.wheelToAxle.entries()) {
    addAdjEdge(adj, wIdx, aIdx, 2);
  }
  for (const [gIdx, aIdx] of maps.gearToAxle.entries()) {
    addAdjEdge(adj, gIdx, aIdx, 2);
  }
  for (const [pIdx, aIdx] of maps.podToAxle.entries()) {
    addAdjEdge(adj, pIdx, aIdx, 2);
  }
  for (const [bIdx, hIdx] of maps.bladeToHost.entries()) {
    addAdjEdge(adj, bIdx, hIdx, 2);
  }
  if (Array.isArray(maps.crossJointEdges)) {
    for (let i = 0; i < maps.crossJointEdges.length; i += 1) {
      const j = maps.crossJointEdges[i];
      addAdjEdge(adj, j.anchorIdx, j.childIdx, j.weight || 2);
    }
  }
  return adj;
}

function splitConnectedComponentsFromAdj(indices, adj, visitedMark, memberMark, stamp, queue) {
  if (indices.length === 0) return [];
  for (let i = 0; i < indices.length; i += 1) memberMark[indices[i]] = stamp;
  const comps = [];
  for (let i = 0; i < indices.length; i += 1) {
    const start = indices[i];
    if (visitedMark[start] === stamp) continue;
    const comp = [];
    let qTop = 0;
    queue[qTop] = start;
    qTop += 1;
    visitedMark[start] = stamp;
    while (qTop > 0) {
      qTop -= 1;
      const cur = queue[qTop];
      comp.push(cur);
      const nbs = adj[cur];
      if (!nbs) continue;
      for (let k = 0; k < nbs.length; k += 2) {
        const nb = nbs[k];
        if (memberMark[nb] === stamp && visitedMark[nb] !== stamp) {
          visitedMark[nb] = stamp;
          queue[qTop] = nb;
          qTop += 1;
        }
      }
    }
    comps.push(comp);
  }
  return comps;
}

function countStepComponentsFromAdj(indices, adj, visitedMark, stamp, queue) {
  if (indices.length === 0) return 0;
  let count = 0;
  for (let i = 0; i < indices.length; i += 1) {
    const start = indices[i];
    if (visitedMark[start] === stamp) continue;
    count += 1;
    let qTop = 0;
    queue[qTop] = start;
    qTop += 1;
    visitedMark[start] = stamp;
    while (qTop > 0) {
      qTop -= 1;
      const cur = queue[qTop];
      const nbs = adj[cur];
      if (!nbs) continue;
      for (let k = 0; k < nbs.length; k += 2) {
        const nb = nbs[k];
        if (visitedMark[nb] !== stamp) {
          visitedMark[nb] = stamp;
          queue[qTop] = nb;
          qTop += 1;
        }
      }
    }
  }
  return count;
}

function checkStepSingleStudCuts(
  stepNum,
  stepBaseZ,
  mainBodyZList,
  mainBodyByZ,
  activeStepAdj,
  markUpper,
  markSeen,
  bfsQueue,
  compBuf,
  markStamp,
  errors,
  pieces = null
) {
  for (let zi = 0; zi < mainBodyZList.length; zi += 1) {
    const zCut = mainBodyZList[zi];
    if (zCut <= stepBaseZ) continue;
    markStamp += 1;
    const stamp = markStamp;
    let upperCount = 0;
    for (let zj = 0; zj < mainBodyZList.length; zj += 1) {
      const zb = mainBodyZList[zj];
      if (zb < zCut) continue;
      const bucket = mainBodyByZ.get(zb);
      for (let bi = 0; bi < bucket.length; bi += 1) {
        markUpper[bucket[bi]] = stamp;
        upperCount += 1;
      }
    }
    if (upperCount < 4) continue;
    for (let zj = 0; zj < mainBodyZList.length; zj += 1) {
      const zb = mainBodyZList[zj];
      if (zb < zCut) continue;
      const bucket = mainBodyByZ.get(zb);
      for (let bi = 0; bi < bucket.length; bi += 1) {
        const start = bucket[bi];
        if (markSeen[start] === stamp) continue;
        let compLen = 0;
        let qTop = 0;
        bfsQueue[qTop] = start;
        qTop += 1;
        markSeen[start] = stamp;
        while (qTop > 0) {
          qTop -= 1;
          const cur = bfsQueue[qTop];
          compBuf[compLen] = cur;
          compLen += 1;
          const nbs = activeStepAdj[cur];
          if (!nbs) continue;
          for (let k = 0; k < nbs.length; k += 2) {
            const nb = nbs[k];
            if (markUpper[nb] === stamp && markSeen[nb] !== stamp) {
              markSeen[nb] = stamp;
              bfsQueue[qTop] = nb;
              qTop += 1;
            }
          }
        }
        if (compLen < 4) continue;
        let crossingStuds = 0;
        let maxEdge = 0;
        for (let ci = 0; ci < compLen; ci += 1) {
          const nbs = activeStepAdj[compBuf[ci]];
          if (!nbs) continue;
          for (let k = 0; k < nbs.length; k += 2) {
            if (markUpper[nbs[k]] !== stamp) {
              const w = nbs[k + 1];
              crossingStuds += w;
              if (w > maxEdge) maxEdge = w;
            }
          }
        }
        if (crossingStuds > 0 && crossingStuds <= 2 && maxEdge === 1) {
          const upperIndices = [];
          let ux0 = Infinity;
          let ux1 = -Infinity;
          let uy0 = Infinity;
          let uy1 = -Infinity;
          for (let ci = 0; ci < compLen; ci += 1) {
            const pIdx = compBuf[ci];
            upperIndices.push(pIdx);
            const up = pieces?.[pIdx];
            if (up) {
              if (up.x < ux0) ux0 = up.x;
              if (up.x + up.w - 1 > ux1) ux1 = up.x + up.w - 1;
              if (up.y < uy0) uy0 = up.y;
              if (up.y + up.d - 1 > uy1) uy1 = up.y + up.d - 1;
            }
          }
          upperIndices.sort((a, b) => a - b);
          const boundsStr = Number.isFinite(ux0) ? `, x=${ux0}..${ux1}, y=${uy0}..${uy1}` : '';
          errors.push(
            `Step ${stepNum} upper assembly of ${compLen} pieces at z >= ${zCut} (pieces [${upperIndices.join(', ')}]${boundsStr}) stands on only ${crossingStuds} single-stud joint(s)`
          );
        }
      }
    }
  }
  return markStamp;
}

function findWeakJointBridges(connectedFamilyGroups, pieces, adjMap, groundedFlag) {
  const weakJoints = [];
  const n = pieces.length;
  for (let gi = 0; gi < connectedFamilyGroups.length; gi += 1) {
    const groupIndices = connectedFamilyGroups[gi].indices;
    if (groupIndices.length < 2) continue;
    const disc = new Int32Array(n);
    const low = new Int32Array(n);
    const subSize = new Int32Array(n);
    const subGrounded = new Int32Array(n);
    let totalGrounded = 0;
    for (let i = 0; i < groupIndices.length; i += 1) {
      totalGrounded += groundedFlag[groupIndices[i]];
    }
    const groupSize = groupIndices.length;
    let timer = 0;

    const dfs = (u, parent) => {
      timer += 1;
      disc[u] = timer;
      low[u] = timer;
      subSize[u] = 1;
      subGrounded[u] = groundedFlag[u];

      const nbs = adjMap[u];
      if (!nbs) return;
      for (let k = 0; k < nbs.length; k += 2) {
        const v = nbs[k];
        const studs = nbs[k + 1];
        if (v === parent) continue;
        if (disc[v] === 0) {
          dfs(v, u);
          subSize[u] += subSize[v];
          subGrounded[u] += subGrounded[v];
          if (low[v] < low[u]) low[u] = low[v];
          if (low[v] > disc[u] && studs === 1) {
            const otherSize = groupSize - subSize[v];
            const otherGrounded = totalGrounded - subGrounded[v];
            let supportedCount;
            if (subGrounded[v] === 0) {
              supportedCount = subSize[v];
            } else if (otherGrounded === 0) {
              supportedCount = otherSize;
            } else {
              supportedCount = Math.min(subSize[v], otherSize);
            }
            if (supportedCount >= 2) {
              weakJoints.push({
                pieceA: u,
                pieceB: v,
                noteA: pieces[u].note,
                noteB: pieces[v].note,
                studs,
                supportedCount,
              });
            }
          }
        } else if (disc[v] < low[u]) {
          low[u] = disc[v];
        }
      }
    };

    dfs(groupIndices[0], -1);
  }
  return weakJoints;
}

// A piece spans as a bridge when it rests on earlier pieces at both ends of its long side
// with nothing hanging free past either support and its center supported across the short side.
function isSimplySupportedBridge(p, placedSoFar, maps, baseZ = 0) {
  if (p.z === baseZ || p.w === p.d) return false;
  const priorCells = [];
  let hasStartEnd = false;
  let hasFarEnd = false;
  const longAlongX = p.w > p.d;
  for (const [cx, cy] of getBottomTubeCells(p)) {
    const below = getBelowClutchedIdx(p, cx, cy, maps);
    if (below !== undefined && placedSoFar.has(below)) {
      priorCells.push({ x: cx, y: cy, w: 1, d: 1 });
      if (longAlongX) {
        if (cx === p.x) hasStartEnd = true;
        if (cx === p.x + p.w - 1) hasFarEnd = true;
      } else {
        if (cy === p.y) hasStartEnd = true;
        if (cy === p.y + p.d - 1) hasFarEnd = true;
      }
    }
  }
  if (!hasStartEnd || !hasFarEnd || priorCells.length < 2) return false;
  return convexHullMargin(priorCells, p.x + p.w / 2, p.y + p.d / 2) >= 0.5 - 1e-9;
}

// True when another piece placed in the same step sits directly on top of piece `idx`
// on a stud cell (optionally excluding one pinned [bx, by] cell) and also grips at least
// one piece placed in an earlier step.
function isSameStepLockedToEarlier(
  idx,
  stepSet,
  placedSoFar,
  maps,
  pieces,
  baseZ = 0,
  excludeCell = null
) {
  const p = pieces[idx];
  const sameStepLocks = new Set();
  for (const [cx, cy] of getTopStudCells(p)) {
    if (excludeCell && cx === excludeCell[0] && cy === excludeCell[1]) continue;
    const above = getAboveClutchedIdx(p, cx, cy, maps);
    if (above !== undefined && above !== idx && stepSet.has(above)) {
      sameStepLocks.add(above);
    }
  }
  for (const lockIdx of sameStepLocks) {
    const lp = pieces[lockIdx];
    if (
      countBottomContacts(lp, placedSoFar, maps, baseZ) > 0 ||
      findTopContacts(lp, placedSoFar, maps).size > 0
    ) {
      return true;
    }
  }
  return false;
}

// True when a non-1x1 piece sitting on a single bottom stud (bx, by) is physically
// boxed in on opposing lateral sides at its overhanging cells so it cannot spin.
function isSingleStudPieceBoxedIn(p, bx, by, stepOcc, gridId) {
  let checked = 0;
  const cells = isWedge(p)
    ? getWedgeCells(p)
    : (() => {
        const list = [];
        for (let dx = 0; dx < p.w; dx += 1) {
          for (let dy = 0; dy < p.d; dy += 1) list.push([p.x + dx, p.y + dy]);
        }
        return list;
      })();
  for (const [ox, oy] of cells) {
    if (ox === bx && oy === by) continue;
    checked += 1;
    const blockedLateral =
      ox !== bx
        ? stepOcc.has(packGridCellKey(gridId, ox, oy - 1, p.z)) &&
          stepOcc.has(packGridCellKey(gridId, ox, oy + 1, p.z))
        : stepOcc.has(packGridCellKey(gridId, ox - 1, oy, p.z)) &&
          stepOcc.has(packGridCellKey(gridId, ox + 1, oy, p.z));
    if (!blockedLateral) return false;
  }
  return checked > 0;
}

// Opposite 1x2 pin cells for a real dual-pin 2x2 wheel holder (LEGO 4600) at z = pinZ.
function getHolderOppositePinCells(holder) {
  const pinZ = getWheelHolderPinZ(holder);
  const cells = [];
  if (holder.facing === 'left') {
    cells.push([holder.x + 2, holder.y, pinZ], [holder.x + 2, holder.y + 1, pinZ]);
  } else if (holder.facing === 'right') {
    cells.push([holder.x - 1, holder.y, pinZ], [holder.x - 1, holder.y + 1, pinZ]);
  } else if (holder.facing === 'front') {
    cells.push([holder.x, holder.y - 1, pinZ], [holder.x + 1, holder.y - 1, pinZ]);
  } else if (holder.facing === 'back') {
    cells.push([holder.x, holder.y + 2, pinZ], [holder.x + 1, holder.y + 2, pinZ]);
  }
  return cells;
}

// For a downward front wheel fork, counts how many of its 4 footprint cells (hx, hy) have
// backing at z = topZ + 1 that is coupled through real stud clutches at z >= topZ + 1 back
// into chassis-supported structure outside the fork footprint (never relying solely on a
// thin h = 1 plate at z = topZ or an uncoupled nose piece overhanging air).
function countFrontForkCoupledCells(fork, topZ, placedSoFar, pieces, stepMaps, stepOcc) {
  const inFork = (cx, cy) =>
    cx >= fork.x && cx < fork.x + fork.w && cy >= fork.y && cy < fork.y + fork.d;

  const upperSet = new Set();
  for (const qIdx of placedSoFar) {
    const q = pieces[qIdx];
    if (!hasValidGridIntegers(q) || isMechanicallyMounted(q) || isWheelHolder(q)) continue;
    if (q.z + q.h >= topZ + 2) upperSet.add(qIdx);
  }

  const coupled = new Set();
  const queue = [];
  for (const qIdx of upperSet) {
    const q = pieces[qIdx];
    let anchored = false;
    for (const [cx, cy] of getBottomTubeCells(q)) {
      if (inFork(cx, cy)) continue;
      const belowIdx = getBelowClutchedIdx(q, cx, cy, stepMaps);
      if (belowIdx === undefined || !placedSoFar.has(belowIdx) || upperSet.has(belowIdx)) continue;
      const bp = pieces[belowIdx];
      if (bp.z === topZ && bp.h === 1) {
        const underPlate = getBelowClutchedIdx(bp, cx, cy, stepMaps);
        if (underPlate !== undefined && placedSoFar.has(underPlate)) {
          anchored = true;
          break;
        }
      } else {
        anchored = true;
        break;
      }
    }
    if (anchored) {
      coupled.add(qIdx);
      queue.push(qIdx);
    }
  }

  while (queue.length > 0) {
    const curIdx = queue.pop();
    const cur = pieces[curIdx];
    for (const [cx, cy] of getTopStudCells(cur)) {
      const aboveIdx = getAboveClutchedIdx(cur, cx, cy, stepMaps);
      if (aboveIdx !== undefined && upperSet.has(aboveIdx) && !coupled.has(aboveIdx)) {
        coupled.add(aboveIdx);
        queue.push(aboveIdx);
      }
    }
    for (const [cx, cy] of getBottomTubeCells(cur)) {
      const belowIdx = getBelowClutchedIdx(cur, cx, cy, stepMaps);
      if (belowIdx !== undefined && upperSet.has(belowIdx) && !coupled.has(belowIdx)) {
        coupled.add(belowIdx);
        queue.push(belowIdx);
      }
    }
  }

  let coupledCells = 0;
  const forkGridId = stepMaps.gridIds.get(gridKeyOf(fork)) ?? 0;
  for (let dx = 0; dx < fork.w; dx += 1) {
    for (let dy = 0; dy < fork.d; dy += 1) {
      const b1 = stepOcc.get(packGridCellKey(forkGridId, fork.x + dx, fork.y + dy, topZ + 1));
      if (b1 !== undefined && coupled.has(b1)) {
        coupledCells += 1;
      }
    }
  }
  return coupledCells;
}

function wheelClipsBox(cx, cy, czStuds, minClearRadius, halfW, axleAxis, wheelZ, wheelH, bx0, bx1, by0, by1, bz0, bz1, boxZ) {
  if (axleAxis === 'x') {
    if (bx1 <= cx - halfW - 0.02 || bx0 >= cx + halfW + 0.02) return false;
    const clY = Math.max(by0, Math.min(cy, by1));
    const clZ = Math.max(bz0, Math.min(czStuds, bz1));
    if (Math.hypot(clY - cy, clZ - czStuds) < minClearRadius) return true;
    // Overhead clearance: at least 1 plate above tyre top directly over the tyre crown.
    if (
      by1 > cy - 0.5 &&
      by0 < cy + 0.5 &&
      boxZ >= wheelZ + wheelH / 2 &&
      boxZ < wheelZ + wheelH + 1
    ) {
      return true;
    }
    return false;
  }
  if (by1 <= cy - halfW - 0.02 || by0 >= cy + halfW + 0.02) return false;
  const clX = Math.max(bx0, Math.min(cx, bx1));
  const clZ = Math.max(bz0, Math.min(czStuds, bz1));
  if (Math.hypot(clX - cx, clZ - czStuds) < minClearRadius) return true;
  if (
    bx1 > cx - 0.5 &&
    bx0 < cx + 0.5 &&
    boxZ >= wheelZ + wheelH / 2 &&
    boxZ < wheelZ + wheelH + 1
  ) {
    return true;
  }
  return false;
}

// Cylinder-vs-AABB/voxel clearance check for a wheel against ALL solid pieces (including its own holder).
// Requires >= 0.05 stud (0.4 mm) positive radial clearance and >= 1 full plate (3.2 mm) directly above the tyre crown.
// Cutaway shapes (wedge, hollow arches, curved beams) check occupied voxels so wheels clear empty cutaways.
function wheelClipsSolidPiece(wheel, solid) {
  const { cx, cy, cz, radius, width, axleAxis } = getWheelGeometryInfo(wheel);
  const bx0 = solid.x;
  const bx1 = solid.x + solid.w;
  const by0 = solid.y;
  const by1 = solid.y + solid.d;
  const bz0 = solid.z * PLATE_HEIGHT_RATIO;
  const bz1 = (solid.z + solid.h) * PLATE_HEIGHT_RATIO;
  const czStuds = cz * PLATE_HEIGHT_RATIO;
  const minClearRadius = radius + 0.05;
  const halfW = width / 2;

  if (!wheelClipsBox(cx, cy, czStuds, minClearRadius, halfW, axleAxis, wheel.z, wheel.h, bx0, bx1, by0, by1, bz0, bz1, solid.z)) {
    return false;
  }
  const shape = getPieceShape(solid);
  if (shape !== 'wedge') {
    return true;
  }
  for (const [vx, vy, vz] of getOccupiedVoxels(solid)) {
    if (
      wheelClipsBox(
        cx,
        cy,
        czStuds,
        minClearRadius,
        halfW,
        axleAxis,
        wheel.z,
        wheel.h,
        vx,
        vx + 1,
        vy,
        vy + 1,
        vz * PLATE_HEIGHT_RATIO,
        (vz + 1) * PLATE_HEIGHT_RATIO,
        vz
      )
    ) {
      return true;
    }
  }
  return false;
}

function wheelsOverlap(a, b) {
  const ga = getWheelGeometryInfo(a);
  const gb = getWheelGeometryInfo(b);
  const ax = ga.axleAxis === 'x' ? ga.width / 2 : ga.radius;
  const ay = ga.axleAxis === 'x' ? ga.radius : ga.width / 2;
  const bx = gb.axleAxis === 'x' ? gb.width / 2 : gb.radius;
  const by = gb.axleAxis === 'x' ? gb.radius : gb.width / 2;
  const xOv = Math.min(ga.cx + ax, gb.cx + bx) - Math.max(ga.cx - ax, gb.cx - bx);
  const yOv = Math.min(ga.cy + ay, gb.cy + by) - Math.max(ga.cy - ay, gb.cy - by);
  const zOv =
    Math.min(ga.cz * PLATE_HEIGHT_RATIO + ga.radius, gb.cz * PLATE_HEIGHT_RATIO + gb.radius) -
    Math.max(ga.cz * PLATE_HEIGHT_RATIO - ga.radius, gb.cz * PLATE_HEIGHT_RATIO - gb.radius);
  return xOv > 0.02 && yOv > 0.02 && zOv > 0.02;
}

function boxesOverlap3D(a, b, tol = 0.02) {
  if (!a || !b) return false;
  const xOv = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const yOv = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  const zOv = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
  return xOv > tol && yOv > tol && zOv > tol;
}

// Cylinder-vs-voxel clearance check for a technic_wheel against solid grid pieces,
// allowing 0.15-stud axial flank tolerance so wheels clear adjacent technic_brick rails cleanly.
function technicWheelClipsSolidPiece(wheel, solid) {
  const info = getTechnicWheelInfo(wheel);
  if (!info) return false;
  const halfW = Math.max(0.05, info.width / 2 - 0.15);
  const czStuds = info.cz * PLATE_HEIGHT_RATIO;
  const clearR = info.radiusStuds + 0.02;

  if (info.axis === 'x') {
    if (solid.x + solid.w <= info.cx - halfW || solid.x >= info.cx + halfW) return false;
    if (solid.y + solid.d <= info.cy - clearR || solid.y >= info.cy + clearR) return false;
  } else {
    if (solid.y + solid.d <= info.cy - halfW || solid.y >= info.cy + halfW) return false;
    if (solid.x + solid.w <= info.cx - clearR || solid.x >= info.cx + clearR) return false;
  }
  if (
    (solid.z + solid.h) * PLATE_HEIGHT_RATIO <= czStuds - clearR ||
    solid.z * PLATE_HEIGHT_RATIO >= czStuds + clearR
  ) {
    return false;
  }

  for (const [vx, vy, vz] of getOccupiedVoxels(solid)) {
    const bz0 = vz * PLATE_HEIGHT_RATIO;
    const bz1 = (vz + 1) * PLATE_HEIGHT_RATIO;
    if (info.axis === 'x') {
      if (vx + 1 <= info.cx - halfW || vx >= info.cx + halfW) continue;
      const clY = Math.max(vy, Math.min(info.cy, vy + 1));
      const clZ = Math.max(bz0, Math.min(czStuds, bz1));
      if (Math.hypot(clY - info.cy, clZ - czStuds) < clearR) return true;
    } else {
      if (vy + 1 <= info.cy - halfW || vy >= info.cy + halfW) continue;
      const clX = Math.max(vx, Math.min(info.cx, vx + 1));
      const clZ = Math.max(bz0, Math.min(czStuds, bz1));
      if (Math.hypot(clX - info.cx, clZ - czStuds) < clearR) return true;
    }
  }
  return false;
}

function technicGearClipsSolidPiece(gear, solid) {
  const info = getTechnicGearInfo(gear);
  if (!info) return false;
  const halfT = Math.max(0.05, info.thickness / 2 - 0.05);
  const czStuds = info.cz * PLATE_HEIGHT_RATIO;
  const clearR = info.radiusStuds + 0.02;

  if (info.axis === 'x') {
    if (solid.x + solid.w <= info.cx - halfT || solid.x >= info.cx + halfT) return false;
    if (solid.y + solid.d <= info.cy - clearR || solid.y >= info.cy + clearR) return false;
  } else {
    if (solid.y + solid.d <= info.cy - halfT || solid.y >= info.cy + halfT) return false;
    if (solid.x + solid.w <= info.cx - clearR || solid.x >= info.cx + clearR) return false;
  }
  if (
    (solid.z + solid.h) * PLATE_HEIGHT_RATIO <= czStuds - clearR ||
    solid.z * PLATE_HEIGHT_RATIO >= czStuds + clearR
  ) {
    return false;
  }

  for (const [vx, vy, vz] of getOccupiedVoxels(solid)) {
    const bz0 = vz * PLATE_HEIGHT_RATIO;
    const bz1 = (vz + 1) * PLATE_HEIGHT_RATIO;
    if (info.axis === 'x') {
      if (vx + 1 <= info.cx - halfT || vx >= info.cx + halfT) continue;
      const clY = Math.max(vy, Math.min(info.cy, vy + 1));
      const clZ = Math.max(bz0, Math.min(czStuds, bz1));
      if (Math.hypot(clY - info.cy, clZ - czStuds) < clearR) return true;
    } else {
      if (vy + 1 <= info.cy - halfT || vy >= info.cy + halfT) continue;
      const clX = Math.max(vx, Math.min(info.cx, vx + 1));
      const clZ = Math.max(bz0, Math.min(czStuds, bz1));
      if (Math.hypot(clX - info.cx, clZ - czStuds) < clearR) return true;
    }
  }
  return false;
}

function technicAxleClipsSolidPiece(axle, solid) {
  const info = getTechnicAxleInfo(axle);
  if (!info) return false;
  const isHostMatch = technicAxleMatchesBrick(axle, solid) || technicAxleMatchesPlate(axle, solid);
  if (info.variant === 'kickstand') {
    const ks = getTechnicKickstandInfo(axle);
    const parallelFacing =
      ks &&
      ((ks.axis === 'x' && (ks.facing === 'left' || ks.facing === 'right')) ||
        (ks.axis === 'y' && (ks.facing === 'front' || ks.facing === 'back')));
    const zLimit = parallelFacing ? axle.z + 1 : axle.z;
    if (ks && solid.z < zLimit) {
      const rodBox = {
        x0: Math.min(ks.topX, ks.footX) - 0.2,
        x1: Math.max(ks.topX, ks.footX) + 0.2,
        y0: Math.min(ks.topY, ks.footY) - 0.2,
        y1: Math.max(ks.topY, ks.footY) + 0.2,
        z0: 0.05,
        z1: Math.max(0.05, zLimit - 0.05),
      };
      if (
        boxesOverlap3D(
          rodBox,
          {
            x0: solid.x,
            x1: solid.x + solid.w,
            y0: solid.y,
            y1: solid.y + solid.d,
            z0: solid.z,
            z1: solid.z + solid.h,
          },
          0.02
        )
      ) {
        const dx = ks.topX - ks.footX;
        const dy = ks.topY - ks.footY;
        for (const [vx, vy, vz] of getOccupiedVoxels(solid)) {
          if (vz >= zLimit) continue;
          const t0 = Math.max(0, vz / ks.topZPlates);
          const t1 = Math.min(1, (vz + 1) / ks.topZPlates);
          const rx0 = Math.min(ks.footX + t0 * dx, ks.footX + t1 * dx) - 0.2;
          const rx1 = Math.max(ks.footX + t0 * dx, ks.footX + t1 * dx) + 0.2;
          const ry0 = Math.min(ks.footY + t0 * dy, ks.footY + t1 * dy) - 0.2;
          const ry1 = Math.max(ks.footY + t0 * dy, ks.footY + t1 * dy) + 0.2;
          if (rx1 > vx + 0.02 && rx0 < vx + 0.98 && ry1 > vy + 0.02 && ry0 < vy + 0.98) {
            return true;
          }
        }
      }
    }
  }
  if (isHostMatch) return false;
  const isPod = info.variant === 'pod';
  const rHalf = isPod ? 0.42 : 0.25;
  const zHalf = isPod ? 1.05 : 0.65;
  const box =
    info.axis === 'z'
      ? {
          x0: info.cx - rHalf,
          x1: info.cx + rHalf,
          y0: info.cy - rHalf,
          y1: info.cy + rHalf,
          z0: info.z0 + 0.05,
          z1: info.z1 - 0.05,
        }
      : info.axis === 'x'
        ? {
            x0: info.x0 + 0.05,
            x1: info.x1 - 0.05,
            y0: info.cy - rHalf,
            y1: info.cy + rHalf,
            z0: info.zCenter - zHalf,
            z1: info.zCenter + zHalf,
          }
        : {
            x0: info.cx - rHalf,
            x1: info.cx + rHalf,
            y0: info.y0 + 0.05,
            y1: info.y1 - 0.05,
            z0: info.zCenter - zHalf,
            z1: info.zCenter + zHalf,
          };
  if (
    !boxesOverlap3D(
      box,
      {
        x0: solid.x,
        x1: solid.x + solid.w,
        y0: solid.y,
        y1: solid.y + solid.d,
        z0: solid.z,
        z1: solid.z + solid.h,
      },
      0.02
    )
  ) {
    return false;
  }
  for (const [vx, vy, vz] of getOccupiedVoxels(solid)) {
    if (boxesOverlap3D(box, { x0: vx, x1: vx + 1, y0: vy, y1: vy + 1, z0: vz, z1: vz + 1 }, 0.02)) {
      return true;
    }
  }
  return false;
}

function energyBladeClipsBox(blade, box) {
  const bounds = getEnergyBladeBounds(blade);
  if (!bounds || !boxesOverlap3D(bounds, box, 0.05)) return false;
  if (blade.variant !== 'dragon_fin') return true;
  const hx = blade.x + blade.w / 2;
  const hy = blade.y + blade.d / 2;
  const hz = blade.z + 1.4;
  let s0 = 0;
  let s1 = 0;
  if (blade.facing === 'front') {
    s0 = box.y0 - hy;
    s1 = box.y1 - hy;
  } else if (blade.facing === 'back') {
    s0 = hy - box.y1;
    s1 = hy - box.y0;
  } else if (blade.facing === 'right') {
    s0 = box.x0 - hx;
    s1 = box.x1 - hx;
  } else if (blade.facing === 'left') {
    s0 = hx - box.x1;
    s1 = hx - box.x0;
  }
  const sLo = Math.max(0.5, s0);
  const sHi = Math.min(DRAGON_FIN_SWEEP_STUDS, s1);
  if (sHi <= sLo + 0.05) return false;
  const bladeZ0 = hz + (sLo / DRAGON_FIN_SWEEP_STUDS) * DRAGON_FIN_RISE_PLATES - 0.5;
  const bladeZ1 = hz + (sHi / DRAGON_FIN_SWEEP_STUDS) * DRAGON_FIN_RISE_PLATES + 1.5;
  return Math.min(bladeZ1, box.z1) - Math.max(bladeZ0, box.z0) > 0.05;
}

function energyBladeClipsSolidPiece(blade, solid) {
  const bounds = getEnergyBladeBounds(blade);
  if (!bounds) return false;
  if (
    !boxesOverlap3D(
      bounds,
      {
        x0: solid.x,
        x1: solid.x + solid.w,
        y0: solid.y,
        y1: solid.y + solid.d,
        z0: solid.z,
        z1: solid.z + solid.h,
      },
      0.05
    )
  ) {
    return false;
  }
  for (const [vx, vy, vz] of getOccupiedVoxels(solid)) {
    if (energyBladeClipsBox(blade, { x0: vx, x1: vx + 1, y0: vy, y1: vy + 1, z0: vz, z1: vz + 1 })) {
      return true;
    }
  }
  return false;
}

// Verifies a dragon_fin has a solid bracing voxel behind or under its heel (excluding its clip_up host)
// so gravity cannot pivot the fin downward around the horizontal top clip bar.
function hasDragonFinHeelBracing(blade, hostIdx, occ, gridId) {
  const hasOther = (x, y, z) => {
    const idx = occ.get(packGridCellKey(gridId, x, y, z));
    return idx !== undefined && idx !== hostIdx;
  };
  for (let z = blade.z; z <= blade.z + 2; z += 1) {
    if (blade.facing === 'front' || blade.facing === 'back') {
      const rearY = blade.facing === 'front' ? blade.y - 1 : blade.y + blade.d;
      const fwdY1 = blade.facing === 'front' ? blade.y + blade.d : blade.y - 1;
      const fwdY2 = blade.facing === 'front' ? blade.y + blade.d + 1 : blade.y - 2;
      for (let dx = 0; dx < blade.w; dx += 1) {
        const cx = blade.x + dx;
        if (hasOther(cx, rearY, z) || hasOther(cx, fwdY1, z) || hasOther(cx, fwdY2, z)) {
          return true;
        }
      }
    } else if (blade.facing === 'right' || blade.facing === 'left') {
      const rearX = blade.facing === 'right' ? blade.x - 1 : blade.x + blade.w;
      const fwdX1 = blade.facing === 'right' ? blade.x + blade.w : blade.x - 1;
      const fwdX2 = blade.facing === 'right' ? blade.x + blade.w + 1 : blade.x - 2;
      for (let dy = 0; dy < blade.d; dy += 1) {
        const cy = blade.y + dy;
        if (hasOther(rearX, cy, z) || hasOther(fwdX1, cy, z) || hasOther(fwdX2, cy, z)) {
          return true;
        }
      }
    }
  }
  return false;
}

// Detects closed N-layer same-color rectangular plate stacks or alternating-seam plate slabs
// (N = 3 for classic 8.0 mm System) that can be replaced by whole bricks.
// Evaluates each grid (main + every subassembly) independently so local coordinates never collide.
function findReplaceablePlateStacks(pieces, stackLayers = 3) {
  const byGrid = new Map();
  for (let idx = 0; idx < pieces.length; idx += 1) {
    const p = pieces[idx];
    if (
      p &&
      getPieceShape(p) === 'block' &&
      p.h === 1 &&
      Number.isInteger(p.x) &&
      Number.isInteger(p.y) &&
      Number.isInteger(p.z) &&
      Number.isInteger(p.w) &&
      Number.isInteger(p.d) &&
      p.w > 0 &&
      p.d > 0 &&
      typeof p.color === 'string'
    ) {
      const g = gridKeyOf(p);
      let gridEntry = byGrid.get(g);
      if (!gridEntry) {
        gridEntry = { count: 0, zMin: Infinity, zMax: -Infinity, byColor: new Map() };
        byGrid.set(g, gridEntry);
      }
      gridEntry.count += 1;
      if (p.z < gridEntry.zMin) gridEntry.zMin = p.z;
      if (p.z > gridEntry.zMax) gridEntry.zMax = p.z;
      let byZ = gridEntry.byColor.get(p.color);
      if (!byZ) {
        byZ = new Map();
        gridEntry.byColor.set(p.color, byZ);
      }
      let zList = byZ.get(p.z);
      if (!zList) {
        zList = [];
        byZ.set(p.z, zList);
      }
      zList.push({ p, idx });
    }
  }

  const pack2D = (x, y) => {
    const ux = x + COORD_BIAS;
    const uy = y + COORD_BIAS;
    if ((ux | uy) < 0 || ux >= COORD_LIMIT || uy >= COORD_LIMIT) return `${x},${y}`;
    return uy * 2048 + ux;
  };

  const hits = [];
  for (const gridEntry of byGrid.values()) {
    if (gridEntry.count < stackLayers) continue;
    const colors = Array.from(gridEntry.byColor.keys()).sort();
    const consumed = new Uint8Array(pieces.length);

    for (let z = gridEntry.zMin; z <= gridEntry.zMax - (stackLayers - 1); z += 1) {
      for (let ci = 0; ci < colors.length; ci += 1) {
        const color = colors[ci];
        const byZ = gridEntry.byColor.get(color);
        let allLayersPresent = true;
        for (let l = 0; l < stackLayers; l += 1) {
          if (!byZ.has(z + l)) {
            allLayersPresent = false;
            break;
          }
        }
        if (!allLayersPresent) continue;

        const windowItems = [];
        for (let l = 0; l < stackLayers; l += 1) {
          const zList = byZ.get(z + l);
          for (let i = 0; i < zList.length; i += 1) {
            if (!consumed[zList[i].idx]) windowItems.push(zList[i]);
          }
        }
        if (windowItems.length < stackLayers) continue;

        const cellToPlates = new Map();
        const plateCells = new Map();
        const byIdx = new Map();

        for (let i = 0; i < windowItems.length; i += 1) {
          const item = windowItems[i];
          byIdx.set(item.idx, item);
          const cells = [];
          for (let dx = 0; dx < item.p.w; dx += 1) {
            for (let dy = 0; dy < item.p.d; dy += 1) {
              const ck = pack2D(item.p.x + dx, item.p.y + dy);
              cells.push(ck);
              let list = cellToPlates.get(ck);
              if (!list) {
                list = [];
                cellToPlates.set(ck, list);
              }
              list.push(item.idx);
            }
          }
          plateCells.set(item.idx, cells);
        }

        const visited = new Set();
        for (let i = 0; i < windowItems.length; i += 1) {
          const start = windowItems[i];
          if (visited.has(start.idx)) continue;

          const comp = [];
          const stack = [start.idx];
          visited.add(start.idx);
          while (stack.length > 0) {
            const cur = stack.pop();
            comp.push(byIdx.get(cur));
            const cells = plateCells.get(cur);
            for (let c = 0; c < cells.length; c += 1) {
              const neighbors = cellToPlates.get(cells[c]);
              for (let n = 0; n < neighbors.length; n += 1) {
                const nb = neighbors[n];
                if (!visited.has(nb)) {
                  visited.add(nb);
                  stack.push(nb);
                }
              }
            }
          }

          const layerSets = Array.from({ length: stackLayers }, () => new Set());
          for (let c = 0; c < comp.length; c += 1) {
            const it = comp[c];
            const layer = it.p.z - z;
            const cells = plateCells.get(it.idx);
            for (let k = 0; k < cells.length; k += 1) {
              layerSets[layer].add(cells[k]);
            }
          }

          let sameSizes = layerSets[0].size > 0;
          for (let l = 1; l < stackLayers && sameSizes; l += 1) {
            if (layerSets[l].size !== layerSets[0].size) sameSizes = false;
          }
          if (sameSizes) {
            let closed = true;
            for (const ck of layerSets[0]) {
              for (let l = 1; l < stackLayers; l += 1) {
                if (!layerSets[l].has(ck)) {
                  closed = false;
                  break;
                }
              }
              if (!closed) break;
            }
            if (closed) {
              const plateIndices = comp.map((it) => it.idx).sort((a, b) => a - b);
              for (let c = 0; c < plateIndices.length; c += 1) {
                consumed[plateIndices[c]] = 1;
              }
              const first = comp[0].p;
              const identical =
                comp.length === stackLayers &&
                comp.every(
                  (it) =>
                    it.p.x === first.x &&
                    it.p.y === first.y &&
                    it.p.w === first.w &&
                    it.p.d === first.d
                );
              hits.push({
                kind: identical ? 'identical' : 'slab',
                layers: stackLayers,
                color,
                zStart: z,
                zEnd: z + stackLayers - 1,
                area: layerSets[0].size,
                plateIndices,
                notes: plateIndices.map((idx) => pieces[idx]?.note || 'unnamed'),
              });
            }
          }
        }
      }
    }
  }

  return hits;
}

export function validateLegoModel(model) {
  const errors = [];
  const warnings = [];

  if (!model || typeof model !== 'object') {
    return {
      ok: false,
      errors: ['Model must be an object'],
      warnings,
      stats: {
        totalPieces: 0,
        brickCount: 0,
        plateCount: 0,
        plateShare: 0,
        replaceablePlateStacks: [],
        replaceablePlateStackCount: 0,
        hiddenInteriorCount: 0,
        anyColorCount: 0,
        stepCount: 0,
        comX: 0,
        comY: 0,
        footBounds: null,
        comMarginX: -Infinity,
        comMarginY: -Infinity,
        comHullMargin: -Infinity,
        components: 0,
        weakJoints: [],
      },
    };
  }

  // Metadata and copy hygiene
  checkCleanText('model.id', model.id, errors);
  checkCleanText('model.title', model.title, errors);
  checkCleanText('model.shortTitle', model.shortTitle, errors);
  checkCleanText('model.subtitle', model.subtitle, errors);
  checkCleanText('model.difficulty', model.difficulty, errors);
  checkCleanText('model.ageRange', model.ageRange, errors);
  checkCleanText('model.frontLabel', model.frontLabel, errors);
  checkCleanText('model.backLabel', model.backLabel, errors);

  if (!model.accent || typeof model.accent !== 'object') {
    errors.push('model.accent is required');
  } else {
    checkCleanText('model.accent.from', model.accent.from, errors);
    checkCleanText('model.accent.to', model.accent.to, errors);
    checkCleanText('model.accent.badge', model.accent.badge, errors);
  }

  if (
    !model.defaultCamera ||
    typeof model.defaultCamera.az !== 'number' ||
    typeof model.defaultCamera.el !== 'number'
  ) {
    errors.push('model.defaultCamera must specify numeric az and el');
  }

  if (model.swaps !== undefined) {
    if (!Array.isArray(model.swaps)) {
      errors.push('model.swaps must be an array when provided');
    } else {
      model.swaps.forEach((swap, idx) => {
        checkCleanText(`model.swaps[${idx}].title`, swap?.title, errors);
        checkCleanText(`model.swaps[${idx}].text`, swap?.text, errors);
      });
    }
  }

  const pieces = Array.isArray(model.pieces) ? model.pieces : [];
  const steps = Array.isArray(model.steps) ? model.steps : [];

  if (pieces.length === 0) {
    errors.push('model.pieces must be non-empty');
  }
  if (steps.length === 0) {
    errors.push('model.steps must be non-empty');
  }

  steps.forEach((stepMeta, idx) => {
    const label = `model.steps[${idx}]`;
    checkCleanText(`${label}.title`, stepMeta?.title, errors);
    checkCleanText(`${label}.layer`, stepMeta?.layer, errors);
    if (!Array.isArray(stepMeta?.tips) || stepMeta.tips.length === 0) {
      errors.push(`${label}.tips must be a non-empty array`);
    } else {
      stepMeta.tips.forEach((tip, tIdx) => {
        checkCleanText(`${label}.tips[${tIdx}]`, tip, errors);
      });
    }
    if (stepMeta?.camera !== undefined) {
      if (
        !stepMeta.camera ||
        typeof stepMeta.camera.az !== 'number' ||
        typeof stepMeta.camera.el !== 'number'
      ) {
        errors.push(`${label}.camera must have numeric az and el`);
      }
    }
  });

  // Parts check, shape rules, subassembly schema, voxel occupancy, and color coverage
  if (model.brickSystem !== undefined && model.brickSystem !== 'classic') {
    errors.push(
      `Unsupported model.brickSystem "${model.brickSystem}": only "classic" (8.0 mm System) is supported`
    );
  }
  const brickSystem = 'classic';
  const brickMetrics = getBrickMetrics(brickSystem);
  const allowedShapeSet = PIECE_SHAPE_SET;

  // Subassembly declaration validation and rigid-body transform table
  const subassemblyDefs = [];
  const subassemblyById = new Map();
  if (model.subassemblies !== undefined) {
    if (!Array.isArray(model.subassemblies)) {
      errors.push('model.subassemblies must be an array when specified');
    } else {
      const checkVec3 = (label, arr) => {
        if (
          !Array.isArray(arr) ||
          arr.length !== 3 ||
          !arr.every((v) => typeof v === 'number' && Number.isFinite(v))
        ) {
          errors.push(`${label} must be a 3-element finite number array`);
          return false;
        }
        return true;
      };
      model.subassemblies.forEach((sa, si) => {
        const label = `model.subassemblies[${si}]`;
        if (!sa || typeof sa !== 'object') {
          errors.push(`${label} must be an object`);
          return;
        }
        if (typeof sa.id !== 'string' || sa.id.trim().length === 0 || sa.id === 'main') {
          errors.push(`${label}.id must be a non-empty string other than "main"`);
          return;
        }
        if (subassemblyById.has(sa.id)) {
          errors.push(`${label}.id "${sa.id}" is duplicated`);
          return;
        }
        checkCleanText(`${label}.label`, sa.label, errors);
        if (!SUBASSEMBLY_JOINT_TYPE_SET.has(sa.jointType)) {
          errors.push(
            `${label} ("${sa.id}"): jointType "${sa.jointType}" must be technic_pin, hinge_click, or ball_joint`
          );
        }
        if (typeof sa.anchorTag !== 'string' || sa.anchorTag.trim().length === 0) {
          errors.push(`${label} ("${sa.id}"): anchorTag must be a non-empty string`);
        }
        if (typeof sa.childTag !== 'string' || sa.childTag.trim().length === 0) {
          errors.push(`${label} ("${sa.id}"): childTag must be a non-empty string`);
        }
        if (sa.lockAnchorTag !== undefined || sa.lockChildTag !== undefined) {
          if (typeof sa.lockAnchorTag !== 'string' || sa.lockAnchorTag.trim().length === 0) {
            errors.push(`${label} ("${sa.id}"): lockAnchorTag must be a non-empty string when lock joint is specified`);
          }
          if (typeof sa.lockChildTag !== 'string' || sa.lockChildTag.trim().length === 0) {
            errors.push(`${label} ("${sa.id}"): lockChildTag must be a non-empty string when lock joint is specified`);
          }
        }
        for (const hField of [
          'anchorHoleIndex',
          'childHoleIndex',
          'lockAnchorHoleIndex',
          'lockChildHoleIndex',
        ]) {
          if (sa[hField] !== undefined && (!Number.isInteger(sa[hField]) || sa[hField] < 0)) {
            errors.push(`${label} ("${sa.id}"): ${hField} must be a non-negative integer`);
          }
        }
        checkVec3(`${label} ("${sa.id}").pivotLocal`, sa.pivotLocal);
        checkVec3(`${label} ("${sa.id}").pivotParent`, sa.pivotParent);
        checkVec3(`${label} ("${sa.id}").rotDeg`, sa.rotDeg);
        subassemblyById.set(sa.id, sa);
        subassemblyDefs.push(sa);
      });

      for (const sa of subassemblyDefs) {
        if (
          sa.parentId !== undefined &&
          sa.parentId !== null &&
          sa.parentId !== 'main' &&
          !subassemblyById.has(sa.parentId)
        ) {
          errors.push(`Subassembly "${sa.id}" references unknown parentId "${sa.parentId}"`);
        }
        if (
          sa.lockTargetSubassembly !== undefined &&
          sa.lockTargetSubassembly !== null &&
          sa.lockTargetSubassembly !== 'main'
        ) {
          if (!subassemblyById.has(sa.lockTargetSubassembly)) {
            errors.push(
              `Subassembly "${sa.id}" references unknown lockTargetSubassembly "${sa.lockTargetSubassembly}"`
            );
          } else if (sa.lockTargetSubassembly === sa.id) {
            errors.push(`Subassembly "${sa.id}" lockTargetSubassembly cannot reference itself`);
          }
        }
      }
    }
  }
  const hasSubassemblies = subassemblyDefs.length > 0;
  const subTransforms = hasSubassemblies
    ? buildSubassemblyTransforms(model, brickSystem)
    : new Map();
  if (hasSubassemblies) {
    for (const sa of subassemblyDefs) {
      const tr = subTransforms.get(sa.id);
      if (tr?.hasCycle) {
        errors.push(`Subassembly "${sa.id}" is part of a parentId cycle (must form a DAG)`);
      }
    }
  }

  const gridIds = new Map([['main', 0]]);
  const getGridId = (grid) => {
    let id = gridIds.get(grid);
    if (id === undefined) {
      id = gridIds.size;
      gridIds.set(grid, id);
    }
    return id;
  };
  const pieceMeta = new Array(pieces.length);
  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    const valid = hasValidGridIntegers(p);
    const grid = gridKeyOf(p);
    const gridId = getGridId(grid);
    const shape = getPieceShape(p);
    const fam = getClutchFamily(p, brickSystem);
    const famId = FAM_CODE[fam] ?? 0;
    const isSideDot = isSidewaysRound(p);
    const occupies = valid && occupiesGridVoxels(p);
    const occVoxels = occupies ? getOccupiedVoxels(p) : EMPTY_CELLS;
    const topStuds = valid ? getTopStudCells(p) : EMPTY_CELLS;
    const botTubes = valid ? getBottomTubeCells(p) : EMPTY_CELLS;
    const mechMounted = isMechanicallyMounted(p);
    const tr =
      p?.subassembly && subTransforms.has(p.subassembly) ? subTransforms.get(p.subassembly) : null;
    const massInfo = valid ? getPieceMassInfo(p, brickSystem) : null;
    let worldComX = 0;
    let worldComY = 0;
    if (massInfo) {
      if (tr) {
        const wc = tr.toWorldStuds([massInfo.cx, massInfo.cy, massInfo.cz]);
        worldComX = wc[0];
        worldComY = wc[1];
      } else {
        worldComX = massInfo.cx;
        worldComY = massInfo.cy;
      }
    }
    const visBounds = valid ? getPieceVisualBounds(p, brickSystem) : null;
    const worldBounds = valid && tr ? getPieceWorldVisualBounds(p, subTransforms, brickSystem) : null;
    const techWheelGrounded =
      valid && shape === 'technic_wheel'
        ? isTechnicWheelGroundedWorld(p, subTransforms, brickSystem)
        : false;
    const techKickstandGrounded =
      valid && shape === 'technic_axle' && p.variant === 'kickstand'
        ? isTechnicKickstandGroundedWorld(p, subTransforms, brickSystem)
        : false;
    pieceMeta[i] = {
      valid,
      grid,
      gridId,
      shape,
      fam,
      famId,
      isSideDot,
      occupies,
      occVoxels,
      topStuds,
      botTubes,
      mechMounted,
      tr,
      massInfo,
      worldComX,
      worldComY,
      visBounds,
      worldBounds,
      techWheelGrounded,
      techKickstandGrounded,
    };
  }

  const occ = new Map();
  const sideDotOcc = new Map();
  const tagToIndex = new Map();
  const usedColors = new Set();
  const wheelIndices = [];
  const wheelHolderIndices = [];
  const sideStudIndices = [];
  const sideDotIndices = [];
  const hingeIndices = [];
  const ballJointIndices = [];
  const technicBrickIndices = [];
  const technicPlateIndices = [];
  const technicAxleIndices = [];
  const technicWheelIndices = [];
  const technicGearIndices = [];
  const energyBladeIndices = [];
  let brickCount = 0;
  let plateCount = 0;
  let anyColorCount = 0;
  let maxStep = 0;

  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    const label = `piece[${i}] (${p?.note || 'unnamed'})`;
    const isSubPiece = Boolean(p?.subassembly !== undefined && p?.subassembly !== null);
    if (isSubPiece) {
      if (typeof p.subassembly !== 'string' || !subassemblyById.has(p.subassembly)) {
        errors.push(`${label}: references unknown subassembly "${p.subassembly}"`);
      }
    }
    if (p?.tag !== undefined) {
      if (typeof p.tag !== 'string' || p.tag.trim().length === 0) {
        errors.push(`${label}: tag must be a non-empty string`);
      } else if (tagToIndex.has(p.tag)) {
        errors.push(
          `${label}: duplicate piece tag "${p.tag}" (already used by piece[${tagToIndex.get(p.tag)}])`
        );
      } else {
        tagToIndex.set(p.tag, i);
      }
    }

    if (p?.shape !== undefined && (typeof p.shape !== 'string' || !allowedShapeSet.has(p.shape))) {
      errors.push(`${label}: unknown piece shape "${p?.shape}"`);
    }
    const shape = getPieceShape(p);

    for (const field of ['x', 'y', 'z', 'w', 'd', 'h', 'step']) {
      if (!Number.isInteger(p?.[field])) {
        errors.push(`${label}: ${field} must be an integer, got ${p?.[field]}`);
      }
    }
    if (!isSubPiece && Number.isInteger(p?.z) && p.z < 0) {
      errors.push(`${label}: z (${p.z}) must be >= 0`);
    }

    if (shape === 'block') {
      if (p?.facing !== undefined) {
        errors.push(`${label}: standard block must not specify facing "${p.facing}"`);
      }
      if (!ALLOWED_HEIGHTS.has(p?.h)) {
        errors.push(`${label}: h (${p?.h}) must be 1 (plate) or 3 (brick)`);
      } else if (p.h === 3) {
        brickCount += 1;
      } else {
        plateCount += 1;
      }

      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        const allowed =
          ALLOWED_BASIC_SIZES.has(sizeKey) ||
          (p.h === 1 && ALLOWED_LARGE_PLATE_SIZES.has(sizeKey));
        if (p.w < 1 || p.d < 1 || !allowed) {
          errors.push(`${label}: size ${p.w}x${p.d} is not an allowed basic classic brick or plate`);
        }
      }
    } else if (shape === 'slope' || shape === 'slope_inv') {
      if (p?.h !== 3) {
        errors.push(`${label}: ${shape} height (${p?.h}) must be 3`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: ${shape} requires facing in front, back, left, or right`);
      }
      if (p?.variant !== undefined) {
        if (shape === 'slope_inv' || !SLOPE_VARIANT_SET.has(p.variant)) {
          errors.push(`${label}: unknown ${shape} variant "${p.variant}"`);
        }
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_SLOPE_SIZES.has(sizeKey)) {
          errors.push(`${label}: ${shape} size ${p.w}x${p.d} must be 1x2, 1x3, 2x2, 2x3, or 2x4`);
        } else if (
          (p.facing === 'front' || p.facing === 'back') &&
          p.d < 2
        ) {
          errors.push(
            `${label}: ${shape} facing "${p.facing}" must have d >= 2 along the slope axis (got ${p.w}x${p.d})`
          );
        } else if (
          (p.facing === 'left' || p.facing === 'right') &&
          p.w < 2
        ) {
          errors.push(
            `${label}: ${shape} facing "${p.facing}" must have w >= 2 along the slope axis (got ${p.w}x${p.d})`
          );
        }
      }
    } else if (shape === 'slope_curved') {
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: slope_curved requires facing in front, back, left, or right`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_CURVED_SLOPE_SIZES.has(sizeKey)) {
          errors.push(`${label}: slope_curved size ${p.w}x${p.d} must be 1x2, 1x4, 1x6, 2x2, or 2x4`);
        } else {
          const expectedH = sizeKey === '2x4' ? 3 : 2;
          if (p?.h !== expectedH) {
            errors.push(`${label}: slope_curved ${sizeKey} height (${p?.h}) must be ${expectedH}`);
          }
          const longDim = Math.max(p.w, p.d);
          if ((p.facing === 'front' || p.facing === 'back') && p.d !== longDim) {
            errors.push(
              `${label}: slope_curved facing "${p.facing}" must have d=${longDim} along the slope axis (got ${p.w}x${p.d})`
            );
          } else if ((p.facing === 'left' || p.facing === 'right') && p.w !== longDim) {
            errors.push(
              `${label}: slope_curved facing "${p.facing}" must have w=${longDim} along the slope axis (got ${p.w}x${p.d})`
            );
          }
        }
      }
    } else if (shape === 'wedge') {
      if (p?.h !== 1) {
        errors.push(`${label}: wedge height (${p?.h}) must be 1`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: wedge requires facing in front, back, left, or right`);
      }
      if (p?.side !== 'left' && p?.side !== 'right') {
        errors.push(`${label}: wedge requires side "left" or "right", got "${p?.side}"`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_WEDGE_SIZES.has(sizeKey)) {
          errors.push(`${label}: wedge size ${p.w}x${p.d} must be 2x4, 3x6, or 3x8`);
        } else if ((p.facing === 'front' || p.facing === 'back') && p.d <= p.w) {
          errors.push(
            `${label}: wedge facing "${p.facing}" must have d > w along the taper axis (got ${p.w}x${p.d})`
          );
        } else if ((p.facing === 'left' || p.facing === 'right') && p.w <= p.d) {
          errors.push(
            `${label}: wedge facing "${p.facing}" must have w > d along the taper axis (got ${p.w}x${p.d})`
          );
        }
      }
    } else if (shape === 'round') {
      const is1x1 = p?.w === 1 && p?.d === 1;
      const is2x2 = p?.w === 2 && p?.d === 2;
      if (!is1x1 && !is2x2) {
        errors.push(`${label}: round piece must be 1x1 or 2x2, got ${p?.w}x${p?.d}`);
      }
      if (p?.variant !== undefined) {
        if (!ROUND_VARIANT_SET.has(p.variant)) {
          errors.push(`${label}: unknown round variant "${p.variant}"`);
        } else if (!is2x2) {
          errors.push(`${label}: round variant "${p.variant}" requires 2x2 footprint`);
        } else if (p.variant === 'cone') {
          if (p?.h !== 6) {
            errors.push(`${label}: round cone height (${p?.h}) must be 6`);
          }
        } else if (p?.h !== 2 && p?.h !== 3) {
          errors.push(`${label}: round barrel height (${p?.h}) must be 2 or 3`);
        }
      } else if (!ALLOWED_HEIGHTS.has(p?.h)) {
        errors.push(`${label}: round piece height (${p?.h}) must be 1 (dot/plate) or 3 (brick)`);
      }
      if (p?.facing !== undefined) {
        if (p?.variant !== undefined) {
          errors.push(`${label}: round variant "${p.variant}" must not specify facing "${p.facing}"`);
        } else {
          if (!is1x1 || p?.h !== 1) {
            errors.push(`${label}: only a 1x1 round plate (h=1) may sit sideways`);
          }
          if (!SIDE_FACING_SET.has(p?.facing)) {
            errors.push(`${label}: sideways round dot requires facing in front, back, left, or right`);
          }
        }
      }
    } else if (shape === 'tile') {
      if (p?.facing !== undefined) {
        errors.push(`${label}: tile must not specify facing "${p.facing}"`);
      }
      if (p?.h !== 1) {
        errors.push(`${label}: tile height (${p?.h}) must be 1`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_TILE_SIZES.has(sizeKey)) {
          errors.push(`${label}: tile size ${p.w}x${p.d} must be 1x1, 1x2, 1x3, 1x4, 1x6, 2x2, 2x3, or 2x4`);
        }
        if (p?.variant !== undefined) {
          if (!TILE_VARIANT_SET.has(p.variant)) {
            errors.push(`${label}: unknown tile variant "${p.variant}"`);
          } else if (p.variant === 'grille' && sizeKey !== '1x2') {
            errors.push(`${label}: grille tile must be 1x2 or 2x1, got ${p.w}x${p.d}`);
          }
        }
      } else if (p?.variant !== undefined && !TILE_VARIANT_SET.has(p.variant)) {
        errors.push(`${label}: unknown tile variant "${p.variant}"`);
      }
    } else if (shape === 'turntable') {
      if (p?.facing !== undefined) {
        errors.push(`${label}: turntable must not specify facing "${p.facing}"`);
      }
      if (p?.w !== 2 || p?.d !== 2 || p?.h !== 2) {
        errors.push(`${label}: turntable must be 2x2x2, got ${p?.w}x${p?.d}x${p?.h}`);
      }
    } else if (shape === 'hinge_bar' || shape === 'hinge_clip') {
      if (p?.h !== 1) {
        errors.push(`${label}: ${shape} height (${p?.h}) must be 1`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: ${shape} requires facing in front, back, left, or right`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_HINGE_SIZES.has(sizeKey)) {
          errors.push(`${label}: ${shape} size ${p.w}x${p.d} must be 1x1, 1x2, or 2x1`);
        }
      }
      hingeIndices.push(i);
    } else if (shape === 'hinge_brick_base' || shape === 'hinge_brick_top') {
      const reqH = shape === 'hinge_brick_base' ? 3 : 1;
      if (p?.h !== reqH) {
        errors.push(`${label}: ${shape} height (${p?.h}) must be ${reqH}`);
      }
      if (p?.facing !== undefined) {
        errors.push(`${label}: ${shape} must not specify facing "${p.facing}"`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_HINGE_BRICK_SIZES.has(sizeKey)) {
          errors.push(`${label}: ${shape} size ${p.w}x${p.d} must be 1x2 or 2x1`);
        }
      }
    } else if (shape === 'ball_joint' || shape === 'ball_socket') {
      if (p?.h !== 1) {
        errors.push(`${label}: ${shape} height (${p?.h}) must be 1`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: ${shape} requires facing in front, back, left, or right`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_BALL_JOINT_SIZES.has(sizeKey)) {
          errors.push(`${label}: ${shape} size ${p.w}x${p.d} must be 1x2 or 2x1`);
        }
      }
      ballJointIndices.push(i);
    } else if (shape === 'clip_up') {
      if (p?.h !== 1) {
        errors.push(`${label}: clip_up height (${p?.h}) must be 1`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: clip_up requires facing in front, back, left, or right`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_CLIP_UP_SIZES.has(sizeKey)) {
          errors.push(`${label}: clip_up size ${p.w}x${p.d} must be 1x2 or 2x1`);
        }
      }
    } else if (shape === 'technic_brick') {
      if (p?.facing !== undefined) {
        errors.push(`${label}: technic_brick must not specify facing "${p.facing}"`);
      }
      if (p?.variant !== undefined && !TECHNIC_BRICK_VARIANTS.has(p.variant)) {
        errors.push(`${label}: unknown technic_brick variant "${p.variant}"`);
      }
      if (p?.h !== 3) {
        errors.push(`${label}: technic_brick height (${p?.h}) must be 3`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        const isLiftarm = p?.variant === 'liftarm';
        const allowedSizes = isLiftarm ? ALLOWED_TECHNIC_LIFTARM_SIZES : ALLOWED_TECHNIC_BRICK_SIZES;
        if (p.w < 1 || p.d < 1 || !allowedSizes.has(sizeKey)) {
          errors.push(
            isLiftarm
              ? `${label}: technic_brick liftarm size ${p.w}x${p.d} must be 1x2..1x11, 1x13, or 1x15`
              : `${label}: technic_brick size ${p.w}x${p.d} must be 1x2, 1x4, 1x6, 1x8, or 1x10`
          );
        }
      }
      technicBrickIndices.push(i);
    } else if (shape === 'technic_plate') {
      if (p?.facing !== undefined) {
        errors.push(`${label}: technic_plate must not specify facing "${p.facing}"`);
      }
      if (p?.h !== 1) {
        errors.push(`${label}: technic_plate height (${p?.h}) must be 1`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (p.w < 1 || p.d < 1 || !ALLOWED_TECHNIC_PLATE_SIZES.has(sizeKey)) {
          errors.push(`${label}: technic_plate size ${p.w}x${p.d} must be 2x4, 2x6, or 2x8`);
        }
      }
      technicPlateIndices.push(i);
    } else if (shape === 'technic_axle') {
      if (p?.axis !== 'x' && p?.axis !== 'y' && p?.axis !== 'z') {
        errors.push(`${label}: technic_axle requires axis "x", "y", or "z", got "${p?.axis}"`);
      }
      const axleVar = p?.variant ?? 'axle';
      if (!TECHNIC_AXLE_VARIANTS.has(axleVar)) {
        errors.push(`${label}: unknown technic_axle variant "${p?.variant}"`);
      }
      if (p?.axis === 'z') {
        if (axleVar === 'kickstand') {
          errors.push(`${label}: technic_axle kickstand requires horizontal axis "x" or "y"`);
        }
        if (p?.w !== 1 || p?.d !== 1) {
          errors.push(`${label}: vertical technic_axle along "z" must have w=1, d=1 (got ${p?.w}x${p?.d})`);
        }
        if (axleVar === 'pin') {
          if (!Number.isInteger(p?.h) || p.h < 2 || p.h > 5) {
            errors.push(`${label}: vertical technic_axle pin height (${p?.h}) must be 2..5 plates`);
          }
        } else if (axleVar === 'pod') {
          if (!Number.isInteger(p?.h) || p.h < 2 || p.h > 10) {
            errors.push(`${label}: vertical technic_axle pod height (${p?.h}) must be 2..10 plates`);
          }
        } else if (!Number.isInteger(p?.h) || p.h < 2 || p.h > 20) {
          errors.push(`${label}: vertical technic_axle height (${p?.h}) must be 2..20 plates`);
        }
      } else {
        if (p?.h !== 1) {
          errors.push(`${label}: technic_axle height (${p?.h}) must be 1`);
        }
        if (Number.isInteger(p?.w) && Number.isInteger(p?.d) && (p?.axis === 'x' || p?.axis === 'y')) {
          const len = p.axis === 'x' ? p.w : p.d;
          const cross = p.axis === 'x' ? p.d : p.w;
          if (cross !== 1) {
            errors.push(`${label}: technic_axle along "${p.axis}" must have cross width 1 (got ${p.w}x${p.d})`);
          }
          if (axleVar === 'pin' && len !== 2 && len !== 3) {
            errors.push(`${label}: technic_axle pin length (${len}) must be 2 or 3`);
          } else if (axleVar === 'pod' && (len < 2 || len > 4)) {
            errors.push(`${label}: technic_axle pod length (${len}) must be an integer 2..4`);
          } else if (axleVar === 'kickstand' && (len < 1 || len > 3)) {
            errors.push(`${label}: technic_axle kickstand length (${len}) must be an integer 1..3`);
          } else if (axleVar === 'axle' && (len < 2 || len > 10)) {
            errors.push(`${label}: technic_axle length (${len}) must be an integer 2..10`);
          }
        }
        if (axleVar === 'kickstand') {
          if (!isSubPiece && Number.isInteger(p?.z) && (p.z < 3 || p.z > 9)) {
            errors.push(`${label}: technic_axle kickstand at z=${p.z} must mount at z in 3..9 plates`);
          }
          if (!SIDE_FACING_SET.has(p?.facing)) {
            errors.push(
              `${label}: technic_axle kickstand requires facing in front, back, left, or right`
            );
          }
        }
      }
      technicAxleIndices.push(i);
    } else if (shape === 'technic_wheel') {
      if (p?.axis !== 'x' && p?.axis !== 'y') {
        errors.push(`${label}: technic_wheel requires axis "x" or "y", got "${p?.axis}"`);
      }
      if (p?.h !== 1) {
        errors.push(`${label}: technic_wheel height (${p?.h}) must be 1`);
      }
      const spec =
        typeof p?.variant === 'string' && Object.hasOwn(TECHNIC_WHEEL_SPECS, p.variant)
          ? TECHNIC_WHEEL_SPECS[p.variant]
          : null;
      if (!spec) {
        errors.push(`${label}: unknown technic_wheel variant "${p?.variant}"`);
      } else if (!isSubPiece && Number.isInteger(p?.z) && p.z < spec.minZ) {
        errors.push(
          `${label}: technic_wheel "${p.variant}" at z=${p.z} must sit at z >= ${spec.minZ}`
        );
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d) && (p?.axis === 'x' || p?.axis === 'y')) {
        const span = p.axis === 'x' ? p.w : p.d;
        const cross = p.axis === 'x' ? p.d : p.w;
        const minSpan = spec ? Math.max(1, Math.floor(spec.width)) : 1;
        if (cross !== 1) {
          errors.push(
            `${label}: technic_wheel along "${p.axis}" must have cross width 1 (got ${p.w}x${p.d})`
          );
        }
        if (span < minSpan || span > 4) {
          errors.push(
            `${label}: technic_wheel axial span (${span}) must be ${minSpan}..4 (got ${p.w}x${p.d})`
          );
        }
      }
      if (p?.rimColor !== undefined && !Object.hasOwn(LEGO_COLORS, p.rimColor)) {
        errors.push(`${label}: unknown technic_wheel rimColor "${p.rimColor}"`);
      }
      technicWheelIndices.push(i);
    } else if (shape === 'technic_gear') {
      if (p?.axis !== 'x' && p?.axis !== 'y') {
        errors.push(`${label}: technic_gear requires axis "x" or "y", got "${p?.axis}"`);
      }
      if (p?.variant !== 'bevel_20') {
        errors.push(`${label}: technic_gear requires variant "bevel_20", got "${p?.variant}"`);
      }
      if (p?.w !== 1 || p?.d !== 1 || p?.h !== 1) {
        errors.push(`${label}: technic_gear must be 1x1x1, got ${p?.w}x${p?.d}x${p?.h}`);
      }
      if (!isSubPiece && Number.isInteger(p?.z)) {
        const floorClear = p.z + TECHNIC_HOLE_Z_OFFSET - TECHNIC_GEAR_RADIUS_PLATES;
        if (floorClear < 0.4 - 1e-9) {
          errors.push(
            `${label}: technic_gear at z=${p.z} has only ${floorClear.toFixed(2)} plates floor clearance (need >= 0.40)`
          );
        }
      }
      technicGearIndices.push(i);
    } else if (shape === 'canopy') {
      if (p?.h !== 5) {
        errors.push(`${label}: canopy height (${p?.h}) must be 5`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: canopy requires facing in front, back, left, or right`);
      }
      if (Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (sizeKey !== '2x4') {
          errors.push(`${label}: canopy size ${p.w}x${p.d} must be 2x4 or 4x2`);
        } else if ((p.facing === 'front' || p.facing === 'back') && p.d !== 4) {
          errors.push(
            `${label}: canopy facing "${p.facing}" must have w=2, d=4 along the nose axis (got ${p.w}x${p.d})`
          );
        } else if ((p.facing === 'left' || p.facing === 'right') && p.w !== 4) {
          errors.push(
            `${label}: canopy facing "${p.facing}" must have w=4, d=2 along the nose axis (got ${p.w}x${p.d})`
          );
        }
      }
    } else if (shape === 'energy_blade') {
      if (!ENERGY_BLADE_VARIANTS.has(p?.variant)) {
        errors.push(`${label}: unknown energy_blade variant "${p?.variant}"`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: energy_blade requires facing in front, back, left, or right`);
      }
      if (p?.h !== 1) {
        errors.push(`${label}: energy_blade height (${p?.h}) must be 1`);
      }
      if (p?.variant === 'neon_blade' && (p?.w !== 1 || p?.d !== 1)) {
        errors.push(`${label}: neon_blade must have w=1, d=1 (got ${p?.w}x${p?.d})`);
      } else if (p?.variant === 'dragon_fin' && Number.isInteger(p?.w) && Number.isInteger(p?.d)) {
        const sizeKey = `${Math.min(p.w, p.d)}x${Math.max(p.w, p.d)}`;
        if (sizeKey !== '1x2') {
          errors.push(`${label}: dragon_fin size ${p.w}x${p.d} must match 1x2 or 2x1 clip_up mount`);
        }
      }
      energyBladeIndices.push(i);
    } else if (shape === 'side_stud') {
      if (p?.w !== 1 || p?.d !== 1 || p?.h !== 3) {
        errors.push(`${label}: side_stud brick must be 1x1x3, got ${p?.w}x${p?.d}x${p?.h}`);
      }
      if (!SIDE_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: side_stud brick requires facing in front, back, left, or right`);
      }
      sideStudIndices.push(i);
    } else if (shape === 'wheel_holder') {
      if (!HOLDER_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: wheel_holder requires facing in front, back, left, right, or down`);
      } else if (p.facing === 'down') {
        if (p?.w !== 2 || p?.d !== 2 || p?.h !== 1) {
          errors.push(
            `${label}: wheel_holder facing "down" must be 2x2x1, got ${p?.w}x${p?.d}x${p?.h}`
          );
        }
        if (Number.isInteger(p?.z) && p.z < WHEEL_HEIGHT_PLATES + 1) {
          errors.push(
            `${label}: wheel_holder facing "down" at z=${p.z} must sit at z >= ${WHEEL_HEIGHT_PLATES + 1} for >= 1 plate (3.20 mm) tyre clearance`
          );
        }
      } else if (p?.w !== 2 || p?.d !== 2 || (p?.h !== 1 && p?.h !== 2)) {
        errors.push(`${label}: wheel_holder must be 2x2 with h=1 or h=2, got ${p?.w}x${p?.d}x${p?.h}`);
      }
      wheelHolderIndices.push(i);
    } else if (shape === 'wheel') {
      if (p?.w !== 2 || p?.d !== 2 || p?.h !== WHEEL_HEIGHT_PLATES) {
        errors.push(
          `${label}: wheel must be 2x2x${WHEEL_HEIGHT_PLATES}, got ${p?.w}x${p?.d}x${p?.h}`
        );
      }
      if (!HOLDER_FACING_SET.has(p?.facing)) {
        errors.push(`${label}: wheel requires facing in front, back, left, right, or down`);
      }
      wheelIndices.push(i);
    }

    if (!p?.color || !Object.hasOwn(LEGO_COLORS, p.color)) {
      errors.push(`${label}: unknown LEGO color "${p?.color}"`);
    } else {
      usedColors.add(p.color);
      if (isAnyColor(p.color)) anyColorCount += 1;
    }

    checkCleanText(`${label}.note`, p?.note, errors);

    if (Number.isInteger(p?.step)) {
      if (p.step < 1 || p.step > steps.length) {
        errors.push(`${label}: step ${p.step} outside 1..${steps.length}`);
      }
      if (p.step > maxStep) maxStep = p.step;
    }

    const m = pieceMeta[i];
    if (m.valid) {
      const grid = m.grid;
      const gridId = m.gridId;
      if (m.occupies) {
        const voxels = m.occVoxels;
        for (let v = 0; v < voxels.length; v += 1) {
          const [vx, vy, vz] = voxels[v];
          const key = packGridCellKey(gridId, vx, vy, vz);
          if (occ.has(key)) {
            const otherIdx = occ.get(key);
            const other = pieces[otherIdx];
            errors.push(
              `Voxel collision at (${formatGridCellKey(grid, vx, vy, vz)}) between piece[${otherIdx}] ("${other.note}") and piece[${i}] ("${p.note}")`
            );
          } else {
            occ.set(key, i);
          }
        }
      } else if (m.isSideDot) {
        sideDotIndices.push(i);
        for (const cz of getSidewaysRoundClearanceZ(p)) {
          const key = packGridCellKey(gridId, p.x, p.y, cz);
          if (sideDotOcc.has(key)) {
            const otherIdx = sideDotOcc.get(key);
            if (otherIdx !== i) {
              const other = pieces[otherIdx];
              errors.push(
                `Sideways round dot collision at (${formatGridCellKey(grid, p.x, p.y, cz)}) between piece[${otherIdx}] ("${other.note}") and piece[${i}] ("${p.note}")`
              );
            }
          } else {
            sideDotOcc.set(key, i);
          }
        }
      }
    }
  }

  // Sideways round dots (2.5 plates tall -> all 3 plates [dot.z-1..dot.z+1]) and side studs
  // must not collide with solid bricks in the same grid.
  for (const dotIdx of sideDotIndices) {
    const dot = pieces[dotIdx];
    const m = pieceMeta[dotIdx];
    for (const cz of getSidewaysRoundClearanceZ(dot)) {
      const key = packGridCellKey(m.gridId, dot.x, dot.y, cz);
      if (occ.has(key)) {
        const solidIdx = occ.get(key);
        errors.push(
          `Sideways round dot piece[${dotIdx}] ("${dot.note}") clips solid piece[${solidIdx}] ("${pieces[solidIdx].note}") at (${formatGridCellKey(m.grid, dot.x, dot.y, cz)})`
        );
        break;
      }
    }
  }
  for (const sIdx of sideStudIndices) {
    const p = pieces[sIdx];
    const m = pieceMeta[sIdx];
    const target = getSideStudTarget(p);
    if (!target) continue;
    const key = packGridCellKey(m.gridId, target.x, target.y, target.z);
    if (occ.has(key)) {
      const blockerIdx = occ.get(key);
      errors.push(
        `Side stud on piece[${sIdx}] ("${p.note}") is blocked by solid piece[${blockerIdx}] ("${pieces[blockerIdx].note}") at (${formatGridCellKey(m.grid, target.x, target.y, target.z)})`
      );
    }
  }
  for (const hIdx of hingeIndices) {
    const p = pieces[hIdx];
    const m = pieceMeta[hIdx];
    if (!m.valid || !SIDE_FACING_SET.has(p.facing)) continue;
    for (const [fx, fy, fz] of getHingeFacingCells(p)) {
      const key = packGridCellKey(m.gridId, fx, fy, fz);
      if (occ.has(key)) {
        const otherIdx = occ.get(key);
        if (otherIdx === hIdx) continue;
        const other = pieces[otherIdx];
        const coupled = isHingeBar(p)
          ? hingeEdgeMatches(p, other)
          : hingeEdgeMatches(other, p);
        if (!coupled) {
          errors.push(
            `Hinge ${m.shape} on piece[${hIdx}] ("${p.note}") is blocked by solid piece[${otherIdx}] ("${other.note}") at (${formatGridCellKey(m.grid, fx, fy, fz)})`
          );
          break;
        }
      }
    }
  }
  for (const bjIdx of ballJointIndices) {
    const p = pieces[bjIdx];
    const m = pieceMeta[bjIdx];
    if (!m.valid || !SIDE_FACING_SET.has(p.facing)) continue;
    for (const [fx, fy, fz] of getBallJointFacingCells(p)) {
      const key = packGridCellKey(m.gridId, fx, fy, fz);
      if (occ.has(key)) {
        const otherIdx = occ.get(key);
        if (otherIdx === bjIdx) continue;
        const other = pieces[otherIdx];
        const coupled = isBallJoint(p)
          ? ballJointMatches(p, other)
          : ballJointMatches(other, p);
        if (!coupled) {
          errors.push(
            `Ball joint ${m.shape} on piece[${bjIdx}] ("${p.note}") is blocked by solid piece[${otherIdx}] ("${other.note}") at (${formatGridCellKey(m.grid, fx, fy, fz)})`
          );
          break;
        }
      }
    }
  }

  // Wheel clearance against ALL solid bricks in the same grid (including its own holder) and other wheels,
  // opposite-pin clearance for real dual-pin 2x2 wheel holders (LEGO 4600), and fork-well
  // clearance for downward front wheel forks.
  for (const hIdx of wheelHolderIndices) {
    const h = pieces[hIdx];
    const m = pieceMeta[hIdx];
    if (!m.valid || !HOLDER_FACING_SET.has(h.facing)) continue;
    if (isFrontWheelFork(h)) {
      const forkBotZ = Math.max(0, Math.floor(getWheelHolderPinZ(h)));
      let blocked = false;
      for (let dx = 0; dx < h.w && !blocked; dx += 1) {
        for (let dy = 0; dy < h.d && !blocked; dy += 1) {
          for (let fz = forkBotZ; fz < h.z; fz += 1) {
            const key = packGridCellKey(m.gridId, h.x + dx, h.y + dy, fz);
            if (occ.has(key)) {
              const otherIdx = occ.get(key);
              if (otherIdx !== hIdx) {
                errors.push(
                  `Front wheel fork piece[${hIdx}] ("${h.note}") fork legs collide with solid piece[${otherIdx}] ("${pieces[otherIdx].note}") at (${formatGridCellKey(m.grid, h.x + dx, h.y + dy, fz)})`
                );
                blocked = true;
                break;
              }
            }
          }
        }
      }
      continue;
    }
    for (const [px, py, pz] of getHolderOppositePinCells(h)) {
      const key = packGridCellKey(m.gridId, px, py, pz);
      if (occ.has(key)) {
        const otherIdx = occ.get(key);
        if (otherIdx !== hIdx) {
          errors.push(
            `Wheel holder piece[${hIdx}] ("${h.note}") opposite axle pin collides with solid piece[${otherIdx}] ("${pieces[otherIdx].note}") at (${formatGridCellKey(m.grid, px, py, pz)})`
          );
          break;
        }
      }
    }
  }
  for (let wi = 0; wi < wheelIndices.length; wi += 1) {
    const idx = wheelIndices[wi];
    const w = pieces[idx];
    if (!hasValidGridIntegers(w)) continue;
    const wGrid = gridKeyOf(w);
    for (let j = 0; j < pieces.length; j += 1) {
      if (j === idx) continue;
      const other = pieces[j];
      if (gridKeyOf(other) !== wGrid || !hasValidGridIntegers(other) || !occupiesGridVoxels(other)) {
        continue;
      }
      if (wheelClipsSolidPiece(w, other)) {
        errors.push(
          `Wheel piece[${idx}] ("${w.note}") clips or lacks clearance against solid piece[${j}] ("${other.note}")`
        );
      }
    }
    for (let wj = wi + 1; wj < wheelIndices.length; wj += 1) {
      const idx2 = wheelIndices[wj];
      const w2 = pieces[idx2];
      if (gridKeyOf(w2) === wGrid && hasValidGridIntegers(w2) && wheelsOverlap(w, w2)) {
        errors.push(
          `Wheel piece[${idx}] ("${w.note}") collides with wheel piece[${idx2}] ("${w2.note}")`
        );
      }
    }
  }

  // Strictly validated pivoted / angled subassemblies: joint geometry, lock trusses, world ground
  // clearance, cross-grid coaxial Technic pins/axles, 3D OBB SAT collisions, and wheel clearance.
  const crossSubInfo = {
    joints: [],
    axleLinks: [],
    exemptPairs: new Set(),
    coaxialAxlePairs: new Set(),
  };

  if (hasSubassemblies) {
    const ph = brickMetrics.plateHeightRatio;
    const mmPerStud = brickMetrics.studPitchMm;
    const technicHostIndices = [...technicBrickIndices, ...technicPlateIndices];

    // Precompute world segments for all technic_axles and technic_brick/technic_plate holes.
    const worldAxleSegs = new Map();
    for (const aIdx of technicAxleIndices) {
      const ap = pieces[aIdx];
      if (!hasValidGridIntegers(ap)) continue;
      const seg = getWorldAxleSegment(ap, subTransforms, ph);
      if (seg) worldAxleSegs.set(aIdx, seg);
    }

    const worldHolesByHost = new Map();
    for (const hIdx of technicHostIndices) {
      const hp = pieces[hIdx];
      if (!hasValidGridIntegers(hp)) continue;
      const holes = getTechnicPieceHoles(hp);
      if (holes.length > 0) {
        worldHolesByHost.set(
          hIdx,
          holes.map((hole) => getWorldHoleSegment(hp, hole, subTransforms, ph))
        );
      }
    }

    // Discover all cross-grid coaxial Technic axle pass-throughs (<= 0.10 mm, |dot| >= 0.9999).
    for (const [aIdx, aSeg] of worldAxleSegs.entries()) {
      const aGrid = gridKeyOf(pieces[aIdx]);
      for (const [hIdx, hSegs] of worldHolesByHost.entries()) {
        if (gridKeyOf(pieces[hIdx]) === aGrid) continue;
        for (const hw of hSegs) {
          if (axleMatchesWorldHole(aSeg, hw, mmPerStud)) {
            crossSubInfo.axleLinks.push({ axleIdx: aIdx, hostIdx: hIdx });
            crossSubInfo.coaxialAxlePairs.add(pairKeyOf(aIdx, hIdx));
            break;
          }
        }
      }
    }

    const selectTechnicHole = (hostIdx, explicitIndex, targetWorldStuds, roleLabel, saId) => {
      const holes = worldHolesByHost.get(hostIdx);
      if (!holes || holes.length === 0) {
        errors.push(
          `Subassembly "${saId}" ${roleLabel} piece[${hostIdx}] ("${pieces[hostIdx]?.note}") must be a technic_brick or technic_plate with pin holes`
        );
        return null;
      }
      if (explicitIndex !== undefined) {
        if (explicitIndex < 0 || explicitIndex >= holes.length) {
          errors.push(
            `Subassembly "${saId}" ${roleLabel} hole index ${explicitIndex} is out of range (0..${holes.length - 1})`
          );
          return null;
        }
        return holes[explicitIndex];
      }
      if (targetWorldStuds) {
        let best = holes[0];
        let bestDist = Infinity;
        for (const hw of holes) {
          const d = pointToLineDist(targetWorldStuds, hw.center, hw.u);
          if (d < bestDist) {
            bestDist = d;
            best = hw;
          }
        }
        return best;
      }
      return holes[0];
    };

    const findMatchingJointAxles = (holeA, holeC, maxAllowedStep) => {
      const matched = [];
      for (const [aIdx, aSeg] of worldAxleSegs.entries()) {
        const ap = pieces[aIdx];
        if (
          !Number.isInteger(ap?.step) ||
          ap.step > maxAllowedStep ||
          ap.variant === 'pod' ||
          ap.variant === 'kickstand'
        ) {
          continue;
        }
        if (axleMatchesWorldHole(aSeg, holeA, mmPerStud) && axleMatchesWorldHole(aSeg, holeC, mmPerStud)) {
          matched.push(aIdx);
        }
      }
      return matched;
    };

    const validatePinJointPair = ({
      saId,
      jointLabel,
      anchorIdx,
      childIdx,
      anchorHoleIndex,
      childHoleIndex,
      pivotWorldStuds,
      requirePivotOnAxis,
    }) => {
      const anchorPiece = pieces[anchorIdx];
      const childPiece = pieces[childIdx];
      let aHole;
      let cHole;
      if (anchorHoleIndex === undefined && childHoleIndex === undefined && !pivotWorldStuds) {
        // For optional lock joints without explicit hole indices, choose the closest coaxial pair.
        const aList = worldHolesByHost.get(anchorIdx) || [];
        const cList = worldHolesByHost.get(childIdx) || [];
        if (aList.length === 0 || cList.length === 0) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} requires technic_brick or technic_plate pieces with pin holes`
          );
          return null;
        }
        let bestErr = Infinity;
        aHole = aList[0];
        cHole = cList[0];
        for (const ah of aList) {
          for (const ch of cList) {
            const perp = pointToLineDist(ch.center, ah.center, ah.u);
            if (perp < bestErr) {
              bestErr = perp;
              aHole = ah;
              cHole = ch;
            }
          }
        }
      } else {
        aHole = selectTechnicHole(anchorIdx, anchorHoleIndex, pivotWorldStuds, `${jointLabel} anchor`, saId);
        cHole = selectTechnicHole(childIdx, childHoleIndex, pivotWorldStuds, `${jointLabel} child`, saId);
      }
      if (!aHole || !cHole) return null;

      let ok = true;
      const axisDot = Math.abs(dot3(aHole.u, cHole.u));
      if (axisDot < 0.9999) {
        const angErr = (Math.acos(Math.min(1, axisDot)) * 180) / Math.PI;
        errors.push(
          `Subassembly "${saId}" ${jointLabel} pin hole axes are misaligned by ${angErr.toFixed(2)} deg (must be coaxial)`
        );
        ok = false;
      }
      if (requirePivotOnAxis && pivotWorldStuds) {
        const pivAnchorErrMm = pointToLineDist(pivotWorldStuds, aHole.center, aHole.u) * mmPerStud;
        if (pivAnchorErrMm > PIN_JOINT_TOL_MM + 1e-6) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} pivotParent misses anchor hole centerline by ${pivAnchorErrMm.toFixed(3)} mm (max ${PIN_JOINT_TOL_MM.toFixed(2)} mm)`
          );
          ok = false;
        }
        const pivChildErrMm = pointToLineDist(pivotWorldStuds, cHole.center, cHole.u) * mmPerStud;
        if (pivChildErrMm > PIN_JOINT_TOL_MM + 1e-6) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} pivotLocal misses child hole centerline by ${pivChildErrMm.toFixed(3)} mm (max ${PIN_JOINT_TOL_MM.toFixed(2)} mm)`
          );
          ok = false;
        }
      }
      const holeErrMm = pointToLineDist(cHole.center, aHole.center, aHole.u) * mmPerStud;
      if (holeErrMm > PIN_JOINT_TOL_MM + 1e-6) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} child hole misses anchor hole centerline by ${holeErrMm.toFixed(3)} mm (max ${PIN_JOINT_TOL_MM.toFixed(2)} mm)`
        );
        ok = false;
      }
      const sA0 = dot3(sub3(aHole.p0, aHole.center), aHole.u);
      const sA1 = dot3(sub3(aHole.p1, aHole.center), aHole.u);
      const sC0 = dot3(sub3(cHole.p0, aHole.center), aHole.u);
      const sC1 = dot3(sub3(cHole.p1, aHole.center), aHole.u);
      const pinAxialOverlap =
        Math.min(Math.max(sA0, sA1), Math.max(sC0, sC1)) -
        Math.max(Math.min(sA0, sA1), Math.min(sC0, sC1));
      if (pinAxialOverlap > OBB_SAT_INSET_STUDS + 1e-6) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} pin holes overlap axially by ${(pinAxialOverlap * mmPerStud).toFixed(2)} mm (bricks must sit side by side, not superimposed)`
        );
        ok = false;
      }
      const requiredStep = Math.max(anchorPiece.step, childPiece.step);
      const matchingAxles = findMatchingJointAxles(aHole, cHole, requiredStep);
      if (matchingAxles.length === 0) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} between "${anchorPiece.note}" and "${childPiece.note}" has no technic_axle/pin threading both holes by step ${requiredStep}`
        );
        ok = false;
      }
      return ok ? matchingAxles : null;
    };

    const validateHingePair = ({
      saId,
      jointLabel,
      anchorIdx,
      childIdx,
      parentGrid,
      tr,
      pivotWorldStuds,
      rotDeg,
      check1Dof,
    }) => {
      const anchorPiece = pieces[anchorIdx];
      const childPiece = pieces[childIdx];
      const aShape = getPieceShape(anchorPiece);
      const cShape = getPieceShape(childPiece);
      const isBarClipPair =
        (aShape === 'hinge_bar' && (cShape === 'hinge_clip' || cShape === 'clip_up')) ||
        (cShape === 'hinge_bar' && (aShape === 'hinge_clip' || aShape === 'clip_up'));
      const isRockerBrickPair =
        (aShape === 'hinge_brick_base' && cShape === 'hinge_brick_top') ||
        (cShape === 'hinge_brick_base' && aShape === 'hinge_brick_top');
      if (!isBarClipPair && !isRockerBrickPair) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} hinge_click requires hinge_bar with hinge_clip/clip_up, or hinge_brick_base with hinge_brick_top (got "${aShape}" and "${cShape}")`
        );
        return false;
      }
      const aHinge = getHingeJointInfo(anchorPiece, cShape);
      const cHinge = getHingeJointInfo(childPiece, aShape);
      if (!aHinge || !cHinge) {
        errors.push(`Subassembly "${saId}" ${jointLabel} hinge_click pieces lack valid geometry`);
        return false;
      }
      let ok = true;
      if (check1Dof && Array.isArray(rotDeg)) {
        const axis = aHinge.axis;
        const activeAng = axis === 'x' ? rotDeg[0] : rotDeg[1];
        const off1 = axis === 'x' ? rotDeg[1] : rotDeg[0];
        const off2 = rotDeg[2];
        if (Math.abs(off1) > 1e-6 || Math.abs(off2) > 1e-6) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} hinge_click rotates around non-bar axis (bar axis "${axis}", got rotDeg=[${rotDeg.join(', ')}])`
          );
          ok = false;
        }
        if (Math.abs(activeAng) > HINGE_CLICK_MAX_DEG + 1e-6) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} hinge_click angle ${activeAng.toFixed(2)} deg exceeds [-${HINGE_CLICK_MAX_DEG}, +${HINGE_CLICK_MAX_DEG}] deg`
          );
          ok = false;
        }
      }
      const uA = rotateDirInGrid(aHinge.axisDir, parentGrid, subTransforms);
      const uC = tr.rotateDir(cHinge.axisDir);
      const axisDot = Math.abs(dot3(uA, uC));
      if (axisDot < 0.9999) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} hinge_click bar and clip axes are not aligned`
        );
        ok = false;
      }
      if (isBarClipPair && aShape !== 'clip_up' && cShape !== 'clip_up') {
        const [afx, afy] = facingOffset(anchorPiece.facing);
        const [cfx, cfy] = facingOffset(childPiece.facing);
        const fA = rotateDirInGrid([afx, afy, 0], parentGrid, subTransforms);
        const fC = tr.rotateDir([cfx, cfy, 0]);
        const restFacingDot = afx * cfx + afy * cfy;
        const worldFacingDot = dot3(fA, fC);
        if ((check1Dof && restFacingDot > -0.5) || worldFacingDot > 1e-6) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} hinge_click bar and clip must have opposite facings (got "${anchorPiece.facing}" and "${childPiece.facing}", dot=${worldFacingDot.toFixed(2)})`
          );
          ok = false;
        }
      }
      const aCenterW = toWorldStudsInGrid(aHinge.centerLego, parentGrid, subTransforms, ph);
      const cCenterW = tr.toWorldStuds(cHinge.centerLego);
      if (pivotWorldStuds) {
        const pivErrMm = pointToLineDist(pivotWorldStuds, aCenterW, uA) * mmPerStud;
        if (pivErrMm > HINGE_BALL_TOL_MM + 1e-6) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} hinge_click pivot misses bar axis by ${pivErrMm.toFixed(3)} mm (max ${HINGE_BALL_TOL_MM.toFixed(2)} mm)`
          );
          ok = false;
        }
      }
      const mateErrMm = pointToLineDist(cCenterW, aCenterW, uA) * mmPerStud;
      if (mateErrMm > HINGE_BALL_TOL_MM + 1e-6) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} hinge_click clip axis misses bar axis by ${mateErrMm.toFixed(3)} mm (max ${HINGE_BALL_TOL_MM.toFixed(2)} mm)`
        );
        ok = false;
      }
      const a0 = toWorldStudsInGrid(aHinge.segStartLego, parentGrid, subTransforms, ph);
      const a1 = toWorldStudsInGrid(aHinge.segEndLego, parentGrid, subTransforms, ph);
      const c0 = tr.toWorldStuds(cHinge.segStartLego);
      const c1 = tr.toWorldStuds(cHinge.segEndLego);
      const sA0 = dot3(sub3(a0, aCenterW), uA);
      const sA1 = dot3(sub3(a1, aCenterW), uA);
      const sC0 = dot3(sub3(c0, aCenterW), uA);
      const sC1 = dot3(sub3(c1, aCenterW), uA);
      const axialOverlap =
        Math.min(Math.max(sA0, sA1), Math.max(sC0, sC1)) -
        Math.max(Math.min(sA0, sA1), Math.min(sC0, sC1));
      if (axialOverlap < 0.5 - 1e-6) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} hinge_click axial bar/clip overlap (${axialOverlap.toFixed(2)} studs) is below 0.50 stud`
        );
        ok = false;
      }
      return ok;
    };

    const validateBallPair = ({
      saId,
      jointLabel,
      anchorIdx,
      childIdx,
      parentGrid,
      tr,
      pivotWorldStuds,
    }) => {
      const anchorPiece = pieces[anchorIdx];
      const childPiece = pieces[childIdx];
      const validShapes =
        (isBallJoint(anchorPiece) && isBallSocket(childPiece)) ||
        (isBallSocket(anchorPiece) && isBallJoint(childPiece));
      if (!validShapes) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} ball_joint requires one ball_joint and one ball_socket (got "${getPieceShape(anchorPiece)}" and "${getPieceShape(childPiece)}")`
        );
        return false;
      }
      const aBall = getBallJointCenter(anchorPiece);
      const cBall = getBallJointCenter(childPiece);
      if (!aBall || !cBall) {
        errors.push(`Subassembly "${saId}" ${jointLabel} ball_joint pieces lack valid facing/coords`);
        return false;
      }
      let ok = true;
      const aW = toWorldStudsInGrid(aBall, parentGrid, subTransforms, ph);
      const cW = tr.toWorldStuds(cBall);
      if (pivotWorldStuds) {
        const pivErrMm = len3(sub3(pivotWorldStuds, aW)) * mmPerStud;
        if (pivErrMm > HINGE_BALL_TOL_MM + 1e-6) {
          errors.push(
            `Subassembly "${saId}" ${jointLabel} ball_joint pivotParent misses ball/socket center by ${pivErrMm.toFixed(3)} mm (max ${HINGE_BALL_TOL_MM.toFixed(2)} mm)`
          );
          ok = false;
        }
      }
      const centerErrMm = len3(sub3(cW, aW)) * mmPerStud;
      if (centerErrMm > HINGE_BALL_TOL_MM + 1e-6) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} ball and socket centers miss by ${centerErrMm.toFixed(3)} mm (max ${HINGE_BALL_TOL_MM.toFixed(2)} mm)`
        );
        ok = false;
      }
      const [afx, afy] = facingOffset(anchorPiece.facing);
      const [cfx, cfy] = facingOffset(childPiece.facing);
      const uAnchorW = rotateDirInGrid([afx, afy, 0], parentGrid, subTransforms);
      const uChildInW = tr.rotateDir([-cfx, -cfy, 0]);
      const coneDot = Math.max(-1, Math.min(1, dot3(uAnchorW, uChildInW)));
      const coneDeg = (Math.acos(coneDot) * 180) / Math.PI;
      if (coneDeg > BALL_JOINT_MAX_CONE_DEG + 1e-6) {
        errors.push(
          `Subassembly "${saId}" ${jointLabel} ball_joint deflection ${coneDeg.toFixed(2)} deg exceeds ${BALL_JOINT_MAX_CONE_DEG} deg Mixel cone limit`
        );
        ok = false;
      }
      return ok;
    };

    for (const sa of subassemblyDefs) {
      const tr = subTransforms.get(sa.id);
      if (!tr || tr.hasCycle || tr.missingParent) continue;
      const parentGrid = tr.parentId || 'main';
      const anchorIdx = tagToIndex.get(sa.anchorTag);
      const childIdx = tagToIndex.get(sa.childTag);

      if (anchorIdx === undefined) {
        errors.push(
          `Subassembly "${sa.id}" anchorTag "${sa.anchorTag}" does not match any piece.tag`
        );
      } else if (gridKeyOf(pieces[anchorIdx]) !== parentGrid) {
        errors.push(
          `Subassembly "${sa.id}" anchorTag "${sa.anchorTag}" belongs to grid "${gridKeyOf(pieces[anchorIdx])}", expected parent grid "${parentGrid}"`
        );
      }
      if (childIdx === undefined) {
        errors.push(
          `Subassembly "${sa.id}" childTag "${sa.childTag}" does not match any piece.tag`
        );
      } else if (gridKeyOf(pieces[childIdx]) !== sa.id) {
        errors.push(
          `Subassembly "${sa.id}" childTag "${sa.childTag}" belongs to grid "${gridKeyOf(pieces[childIdx])}", expected "${sa.id}"`
        );
      }

      if (
        anchorIdx !== undefined &&
        childIdx !== undefined &&
        gridKeyOf(pieces[anchorIdx]) === parentGrid &&
        gridKeyOf(pieces[childIdx]) === sa.id
      ) {
        const anchorPiece = pieces[anchorIdx];
        const childPiece = pieces[childIdx];
        if (Number.isInteger(anchorPiece.step) && Number.isInteger(childPiece.step)) {
          if (anchorPiece.step > childPiece.step) {
            errors.push(
              `Subassembly "${sa.id}" child piece[${childIdx}] ("${childPiece.note}", step ${childPiece.step}) is built before anchor piece[${anchorIdx}] ("${anchorPiece.note}", step ${anchorPiece.step})`
            );
          }
          for (let i = 0; i < pieces.length; i += 1) {
            const sp = pieces[i];
            if (gridKeyOf(sp) === sa.id && Number.isInteger(sp.step) && sp.step < anchorPiece.step) {
              errors.push(
                `Subassembly "${sa.id}" piece[${i}] ("${sp.note}", step ${sp.step}) is built before its anchor "${anchorPiece.note}" (step ${anchorPiece.step})`
              );
            }
          }
        }

        if (sa.jointType === 'technic_pin') {
          const matchedAxles = validatePinJointPair({
            saId: sa.id,
            jointLabel: 'primary joint',
            anchorIdx,
            childIdx,
            anchorHoleIndex: sa.anchorHoleIndex,
            childHoleIndex: sa.childHoleIndex,
            pivotWorldStuds: tr.pivotWorldStuds,
            requirePivotOnAxis: true,
          });
          if (matchedAxles) {
            crossSubInfo.joints.push({
              saId: sa.id,
              kind: 'technic_pin',
              anchorIdx,
              childIdx,
              weight: 2,
              requiredAxles: matchedAxles,
            });
          }
        } else if (sa.jointType === 'hinge_click') {
          const okHinge = validateHingePair({
            saId: sa.id,
            jointLabel: 'primary joint',
            anchorIdx,
            childIdx,
            parentGrid,
            tr,
            pivotWorldStuds: tr.pivotWorldStuds,
            rotDeg: sa.rotDeg,
            check1Dof: true,
          });
          if (okHinge) {
            crossSubInfo.exemptPairs.add(pairKeyOf(anchorIdx, childIdx));
            crossSubInfo.joints.push({
              saId: sa.id,
              kind: 'hinge_click',
              anchorIdx,
              childIdx,
              weight: 2,
              requiredAxles: null,
            });
          }
        } else if (sa.jointType === 'ball_joint') {
          const okBall = validateBallPair({
            saId: sa.id,
            jointLabel: 'primary joint',
            anchorIdx,
            childIdx,
            parentGrid,
            tr,
            pivotWorldStuds: tr.pivotWorldStuds,
          });
          if (okBall) {
            crossSubInfo.exemptPairs.add(pairKeyOf(anchorIdx, childIdx));
            crossSubInfo.joints.push({
              saId: sa.id,
              kind: 'ball_joint',
              anchorIdx,
              childIdx,
              weight: 2,
              requiredAxles: null,
            });
          }
        }
      }

      // Optional rigid second lock joint (e.g., 3-bar Technic truss or dual-pin lock)
      if (sa.lockAnchorTag !== undefined && sa.lockChildTag !== undefined) {
        const lockTargetGrid =
          sa.lockTargetSubassembly === undefined || sa.lockTargetSubassembly === null
            ? parentGrid
            : sa.lockTargetSubassembly === 'main'
              ? 'main'
              : sa.lockTargetSubassembly;
        const lockAnchorIdx = tagToIndex.get(sa.lockAnchorTag);
        const lockChildIdx = tagToIndex.get(sa.lockChildTag);
        if (lockAnchorIdx === undefined) {
          errors.push(
            `Subassembly "${sa.id}" lockAnchorTag "${sa.lockAnchorTag}" does not match any piece.tag`
          );
        } else if (gridKeyOf(pieces[lockAnchorIdx]) !== lockTargetGrid) {
          errors.push(
            `Subassembly "${sa.id}" lockAnchorTag "${sa.lockAnchorTag}" belongs to grid "${gridKeyOf(pieces[lockAnchorIdx])}", expected "${lockTargetGrid}"`
          );
        }
        if (lockChildIdx === undefined) {
          errors.push(
            `Subassembly "${sa.id}" lockChildTag "${sa.lockChildTag}" does not match any piece.tag`
          );
        } else if (gridKeyOf(pieces[lockChildIdx]) !== sa.id) {
          errors.push(
            `Subassembly "${sa.id}" lockChildTag "${sa.lockChildTag}" belongs to grid "${gridKeyOf(pieces[lockChildIdx])}", expected "${sa.id}"`
          );
        }

        if (
          lockAnchorIdx !== undefined &&
          lockChildIdx !== undefined &&
          gridKeyOf(pieces[lockAnchorIdx]) === lockTargetGrid &&
          gridKeyOf(pieces[lockChildIdx]) === sa.id
        ) {
          const lockAnchorPiece = pieces[lockAnchorIdx];
          const lockChildPiece = pieces[lockChildIdx];
          if (
            Number.isInteger(lockAnchorPiece.step) &&
            Number.isInteger(lockChildPiece.step) &&
            lockAnchorPiece.step > lockChildPiece.step
          ) {
            errors.push(
              `Subassembly "${sa.id}" lock child piece[${lockChildIdx}] ("${lockChildPiece.note}", step ${lockChildPiece.step}) is built before lock anchor piece[${lockAnchorIdx}] ("${lockAnchorPiece.note}", step ${lockAnchorPiece.step})`
            );
          }

          const laShape = getPieceShape(lockAnchorPiece);
          const lcShape = getPieceShape(lockChildPiece);
          if (
            (laShape === 'technic_brick' || laShape === 'technic_plate') &&
            (lcShape === 'technic_brick' || lcShape === 'technic_plate')
          ) {
            const matchedLockAxles = validatePinJointPair({
              saId: sa.id,
              jointLabel: 'lock joint',
              anchorIdx: lockAnchorIdx,
              childIdx: lockChildIdx,
              anchorHoleIndex: sa.lockAnchorHoleIndex,
              childHoleIndex: sa.lockChildHoleIndex,
              pivotWorldStuds: null,
              requirePivotOnAxis: false,
            });
            if (matchedLockAxles) {
              crossSubInfo.joints.push({
                saId: sa.id,
                kind: 'technic_pin_lock',
                anchorIdx: lockAnchorIdx,
                childIdx: lockChildIdx,
                weight: 2,
                requiredAxles: matchedLockAxles,
              });
            }
          } else if (
            (isBallJoint(lockAnchorPiece) && isBallSocket(lockChildPiece)) ||
            (isBallSocket(lockAnchorPiece) && isBallJoint(lockChildPiece))
          ) {
            const okLockBall = validateBallPair({
              saId: sa.id,
              jointLabel: 'lock joint',
              anchorIdx: lockAnchorIdx,
              childIdx: lockChildIdx,
              parentGrid: lockTargetGrid,
              tr,
              pivotWorldStuds: null,
            });
            if (okLockBall) {
              crossSubInfo.exemptPairs.add(pairKeyOf(lockAnchorIdx, lockChildIdx));
              crossSubInfo.joints.push({
                saId: sa.id,
                kind: 'ball_joint_lock',
                anchorIdx: lockAnchorIdx,
                childIdx: lockChildIdx,
                weight: 2,
                requiredAxles: null,
              });
            }
          } else if (
            (laShape === 'hinge_bar' && (lcShape === 'hinge_clip' || lcShape === 'clip_up')) ||
            (lcShape === 'hinge_bar' && (laShape === 'hinge_clip' || laShape === 'clip_up')) ||
            (laShape === 'hinge_brick_base' && lcShape === 'hinge_brick_top') ||
            (lcShape === 'hinge_brick_base' && laShape === 'hinge_brick_top')
          ) {
            const okLockHinge = validateHingePair({
              saId: sa.id,
              jointLabel: 'lock joint',
              anchorIdx: lockAnchorIdx,
              childIdx: lockChildIdx,
              parentGrid: lockTargetGrid,
              tr,
              pivotWorldStuds: null,
              rotDeg: null,
              check1Dof: false,
            });
            if (okLockHinge) {
              crossSubInfo.exemptPairs.add(pairKeyOf(lockAnchorIdx, lockChildIdx));
              crossSubInfo.joints.push({
                saId: sa.id,
                kind: 'hinge_click_lock',
                anchorIdx: lockAnchorIdx,
                childIdx: lockChildIdx,
                weight: 2,
                requiredAxles: null,
              });
            }
          } else {
            errors.push(
              `Subassembly "${sa.id}" lock joint pieces ("${laShape}" and "${lcShape}") must be a valid Technic pin-hole, hinge, or ball-joint pair`
            );
          }
        }
      }
    }

    // Exact World Ground Clearance check for every piece inside a subassembly
    // (OBB corners and rotated technic_wheel / wheel rim lowest points must sit >= -0.08 plates).
    for (let i = 0; i < pieces.length; i += 1) {
      const p = pieces[i];
      if (!p?.subassembly || !subTransforms.has(p.subassembly) || !hasValidGridIntegers(p)) continue;
      const wb = getPieceWorldVisualBounds(p, subTransforms, brickSystem);
      if (wb.zMin < SUBASSEMBLY_MIN_Z_PLATES - 1e-9) {
        errors.push(
          `Subassembly "${p.subassembly}" piece[${i}] ("${p.note}") clips underground (world zMin=${wb.zMin.toFixed(2)} plates < ${SUBASSEMBLY_MIN_Z_PLATES})`
        );
      }
      if (isTechnicGear(p) && wb.zMin < 0.4 - 1e-9) {
        errors.push(
          `Subassembly "${p.subassembly}" technic_gear piece[${i}] ("${p.note}") has only ${wb.zMin.toFixed(2)} plates world floor clearance (need >= 0.40)`
        );
      }
    }

    // Precompute world broad OBBs and sub-OBBs (for wedges) for exact cross-grid 3D SAT collision
    // and rotated wheel cylinder clearance checks.
    const broadObbByIdx = new Map();
    const collObbsByIdx = new Map();
    const worldAabbByIdx = new Map();
    const satCandidateIndices = [];
    for (let i = 0; i < pieces.length; i += 1) {
      const p = pieces[i];
      if (!hasValidGridIntegers(p)) continue;
      if (p.subassembly && !subTransforms.has(p.subassembly)) continue;
      const shape = getPieceShape(p);
      worldAabbByIdx.set(i, getPieceWorldVisualBounds(p, subTransforms, brickSystem));
      if (shape === 'technic_wheel' || shape === 'wheel' || shape === 'technic_gear') continue;
      const broad = getPieceWorldObb(p, subTransforms, brickSystem);
      broadObbByIdx.set(i, broad);
      collObbsByIdx.set(i, getPieceCollisionObbs(p, subTransforms, brickSystem));
      satCandidateIndices.push(i);
    }

    // Cross-grid 3D OBB SAT collision check (inset 0.02 studs = 0.16 mm)
    for (let ai = 0; ai < satCandidateIndices.length; ai += 1) {
      const i = satCandidateIndices[ai];
      const pi = pieces[i];
      const gridI = gridKeyOf(pi);
      const aabbI = worldAabbByIdx.get(i);
      const broadI = broadObbByIdx.get(i);
      const subObbsI = collObbsByIdx.get(i);
      for (let aj = ai + 1; aj < satCandidateIndices.length; aj += 1) {
        const j = satCandidateIndices[aj];
        const pj = pieces[j];
        const gridJ = gridKeyOf(pj);
        if (gridI === gridJ) continue;
        const pk = pairKeyOf(i, j);
        if (crossSubInfo.exemptPairs.has(pk) || crossSubInfo.coaxialAxlePairs.has(pk)) continue;
        const aabbJ = worldAabbByIdx.get(j);
        if (
          aabbI.xMax <= aabbJ.xMin + OBB_SAT_INSET_STUDS ||
          aabbJ.xMax <= aabbI.xMin + OBB_SAT_INSET_STUDS ||
          aabbI.yMax <= aabbJ.yMin + OBB_SAT_INSET_STUDS ||
          aabbJ.yMax <= aabbI.yMin + OBB_SAT_INSET_STUDS ||
          aabbI.zMax <= aabbJ.zMin + OBB_SAT_INSET_STUDS / ph ||
          aabbJ.zMax <= aabbI.zMin + OBB_SAT_INSET_STUDS / ph
        ) {
          continue;
        }
        const broadJ = broadObbByIdx.get(j);
        if (!obbsOverlapSAT(broadI, broadJ, OBB_SAT_INSET_STUDS)) continue;
        const subObbsJ = collObbsByIdx.get(j);
        let hits = false;
        for (let si = 0; si < subObbsI.length && !hits; si += 1) {
          const obbA = subObbsI[si];
          for (let sj = 0; sj < subObbsJ.length; sj += 1) {
            const obbB = subObbsJ[sj];
            const overlaps =
              obbA.prism || obbB.prism
                ? polyhedraOverlapSAT(
                    obbA.prism || obbToInsetPoly(obbA, OBB_SAT_INSET_STUDS),
                    obbB.prism || obbToInsetPoly(obbB, OBB_SAT_INSET_STUDS)
                  )
                : obbsOverlapSAT(obbA, obbB, OBB_SAT_INSET_STUDS);
            if (overlaps) {
              hits = true;
              break;
            }
          }
        }
        if (hits) {
          errors.push(
            `3D OBB collision between piece[${i}] ("${pi.note}", ${gridI}) and piece[${j}] ("${pj.note}", ${gridJ})`
          );
        }
      }
    }

    // Cross-grid exact Wheel / Gear Cylinder vs OBB clearance check
    const cylPieces = [
      ...technicWheelIndices.map((idx) => ({ idx, kind: 'technic_wheel' })),
      ...wheelIndices.map((idx) => ({ idx, kind: 'wheel' })),
      ...technicGearIndices.map((idx) => ({ idx, kind: 'technic_gear' })),
    ];
    for (const { idx, kind } of cylPieces) {
      const wp = pieces[idx];
      if (!hasValidGridIntegers(wp)) continue;
      if (wp.subassembly && !subTransforms.has(wp.subassembly)) continue;
      const wGrid = gridKeyOf(wp);
      const wTr = wGrid === 'main' ? null : subTransforms.get(wGrid);
      let cylLocal = null;
      if (kind === 'technic_wheel') {
        const info = getTechnicWheelInfo(wp);
        if (info) {
          cylLocal = {
            cx: info.cx,
            cy: info.cy,
            czStuds: info.cz * ph,
            axis: info.axis,
            halfW: Math.max(0.05, info.width / 2 - 0.15),
            clearR: info.radiusStuds + 0.02,
          };
        }
      } else if (kind === 'wheel') {
        const info = getWheelGeometryInfo(wp);
        cylLocal = {
          cx: info.cx,
          cy: info.cy,
          czStuds: info.cz * ph,
          axis: info.axleAxis,
          halfW: info.width / 2,
          clearR: info.radius + 0.05,
        };
      } else if (kind === 'technic_gear') {
        const info = getTechnicGearInfo(wp);
        if (info) {
          cylLocal = {
            cx: info.cx,
            cy: info.cy,
            czStuds: info.cz * ph,
            axis: info.axis,
            halfW: Math.max(0.05, info.thickness / 2 - 0.05),
            clearR: info.radiusStuds + 0.02,
          };
        }
      }
      if (!cylLocal) continue;
      const wAabb = worldAabbByIdx.get(idx);
      for (const j of satCandidateIndices) {
        const other = pieces[j];
        const oGrid = gridKeyOf(other);
        if (oGrid === wGrid) continue;
        if (isTechnicAxle(other)) {
          // Only exempt an axle coaxial with this wheel/gear's hub axis; any off-axis axle impaling the tire fails.
          const aSeg = worldAxleSegs.get(j);
          if (aSeg && (kind === 'technic_wheel' || kind === 'technic_gear')) {
            const wCenterW = toWorldStudsInGrid(
              [cylLocal.cx, cylLocal.cy, cylLocal.czStuds / ph],
              wGrid,
              subTransforms,
              ph
            );
            const wAxisW = rotateDirInGrid(
              cylLocal.axis === 'x' ? [1, 0, 0] : [0, 1, 0],
              wGrid,
              subTransforms
            );
            if (
              Math.abs(dot3(aSeg.u, wAxisW)) >= 0.9999 &&
              pointToLineDist(wCenterW, aSeg.p0, aSeg.u) * mmPerStud <= PIN_JOINT_TOL_MM + 1e-6
            ) {
              continue;
            }
          }
        }
        const oAabb = worldAabbByIdx.get(j);
        if (
          wAabb.xMax + 0.06 <= oAabb.xMin ||
          oAabb.xMax + 0.06 <= wAabb.xMin ||
          wAabb.yMax + 0.06 <= oAabb.yMin ||
          oAabb.yMax + 0.06 <= wAabb.yMin ||
          wAabb.zMax + 0.2 <= oAabb.zMin ||
          oAabb.zMax + 0.2 <= wAabb.zMin
        ) {
          continue;
        }
        const oSubObbs = collObbsByIdx.get(j);
        for (const subObb of oSubObbs) {
          if (cylinderClipsObb(cylLocal, wTr, subObb)) {
            const labelKind =
              kind === 'technic_wheel'
                ? 'Technic wheel'
                : kind === 'technic_gear'
                  ? 'Technic gear'
                  : 'Wheel';
            errors.push(
              `${labelKind} piece[${idx}] ("${wp.note}", ${wGrid}) clips piece[${j}] ("${other.note}", ${oGrid})`
            );
            break;
          }
        }
      }
    }

    // Cross-grid wheel-vs-wheel and gear-vs-wheel overlap checks
    for (let ci = 0; ci < cylPieces.length; ci += 1) {
      const a = cylPieces[ci];
      const pa = pieces[a.idx];
      const gA = gridKeyOf(pa);
      const bA = worldAabbByIdx.get(a.idx);
      if (!bA) continue;
      for (let cj = ci + 1; cj < cylPieces.length; cj += 1) {
        const b = cylPieces[cj];
        const pb = pieces[b.idx];
        if (gridKeyOf(pb) === gA) continue;
        const bB = worldAabbByIdx.get(b.idx);
        if (bB && boxesOverlap3D(bA, bB, 0.05)) {
          errors.push(
            `${a.kind} piece[${a.idx}] ("${pa.note}", ${gA}) collides with ${b.kind} piece[${b.idx}] ("${pb.note}", ${gridKeyOf(pb)})`
          );
        }
      }
    }
  }

  const allIndices = [];
  for (let i = 0; i < pieces.length; i += 1) allIndices.push(i);
  const finalMaps = buildClutchMaps(
    allIndices,
    pieces,
    brickSystem,
    hasSubassemblies ? crossSubInfo : null,
    pieceMeta,
    gridIds
  );

  // Technic axle, Technic wheel, Technic gear, and energy_blade attachment and same-grid clearance checks.
  for (let ai = 0; ai < technicAxleIndices.length; ai += 1) {
    const aIdx = technicAxleIndices[ai];
    const axle = pieces[aIdx];
    if (!hasValidGridIntegers(axle)) continue;
    const aGrid = gridKeyOf(axle);
    const matchedBricks = finalMaps.axleToBricks.get(aIdx);
    const brickCountMatch = matchedBricks ? matchedBricks.size : 0;
    const hasPodAxleHost = axle.variant === 'pod' && finalMaps.podToAxle.has(aIdx);
    if (brickCountMatch < 1 && !hasPodAxleHost) {
      errors.push(
        `Technic axle piece[${aIdx}] ("${axle.note}") must thread through at least 1 matching technic_brick`
      );
    } else if (
      (axle.variant || 'axle') === 'pin' &&
      (finalMaps.axleToWheels.get(aIdx)?.size || 0) === 0 &&
      (finalMaps.axleToGears.get(aIdx)?.size || 0) === 0 &&
      brickCountMatch < 2
    ) {
      errors.push(
        `Technic pin piece[${aIdx}] ("${axle.note}") with no wheel or gear must join 2 adjacent technic_bricks through aligned holes`
      );
    }
    for (let j = 0; j < pieces.length; j += 1) {
      if (j === aIdx) continue;
      const other = pieces[j];
      if (gridKeyOf(other) !== aGrid || !hasValidGridIntegers(other) || !occupiesGridVoxels(other)) {
        continue;
      }
      if (technicAxleClipsSolidPiece(axle, other)) {
        errors.push(
          `Technic axle piece[${aIdx}] ("${axle.note}") clips solid piece[${j}] ("${other.note}")`
        );
      }
    }
    const aBounds = getPieceVisualBounds(axle, brickSystem);
    for (let aj = ai + 1; aj < technicAxleIndices.length; aj += 1) {
      const aIdx2 = technicAxleIndices[aj];
      const axle2 = pieces[aIdx2];
      if (
        finalMaps.podToAxle.get(aIdx) === aIdx2 ||
        finalMaps.podToAxle.get(aIdx2) === aIdx
      ) {
        continue;
      }
      if (
        gridKeyOf(axle2) === aGrid &&
        hasValidGridIntegers(axle2) &&
        boxesOverlap3D(aBounds, getPieceVisualBounds(axle2, brickSystem), 0.05)
      ) {
        errors.push(
          `Technic axle piece[${aIdx}] ("${axle.note}") overlaps technic_axle piece[${aIdx2}] ("${axle2.note}")`
        );
      }
    }
  }

  for (let ti = 0; ti < technicWheelIndices.length; ti += 1) {
    const idx = technicWheelIndices[ti];
    const tw = pieces[idx];
    if (!hasValidGridIntegers(tw)) continue;
    const twGrid = gridKeyOf(tw);
    if (!finalMaps.wheelToAxle.has(idx)) {
      errors.push(
        `Technic wheel piece[${idx}] ("${tw.note}") has no matching technic_axle`
      );
    }
    for (let j = 0; j < pieces.length; j += 1) {
      if (j === idx) continue;
      const other = pieces[j];
      if (gridKeyOf(other) !== twGrid || !hasValidGridIntegers(other) || !occupiesGridVoxels(other)) {
        continue;
      }
      if (technicWheelClipsSolidPiece(tw, other)) {
        errors.push(
          `Technic wheel piece[${idx}] ("${tw.note}") clips solid piece[${j}] ("${other.note}")`
        );
      }
    }
    const twBounds = getPieceVisualBounds(tw, brickSystem);
    for (let tj = ti + 1; tj < technicWheelIndices.length; tj += 1) {
      const idx2 = technicWheelIndices[tj];
      const tw2 = pieces[idx2];
      if (
        gridKeyOf(tw2) === twGrid &&
        hasValidGridIntegers(tw2) &&
        boxesOverlap3D(twBounds, getPieceVisualBounds(tw2, brickSystem), 0.05)
      ) {
        errors.push(
          `Technic wheel piece[${idx}] ("${tw.note}") collides with technic_wheel piece[${idx2}] ("${tw2.note}")`
        );
      }
    }
    for (const wIdx of wheelIndices) {
      const w2 = pieces[wIdx];
      if (
        gridKeyOf(w2) === twGrid &&
        hasValidGridIntegers(w2) &&
        boxesOverlap3D(twBounds, getPieceVisualBounds(w2, brickSystem), 0.05)
      ) {
        errors.push(
          `Technic wheel piece[${idx}] ("${tw.note}") collides with wheel piece[${wIdx}] ("${w2.note}")`
        );
      }
    }
  }

  for (let gi = 0; gi < technicGearIndices.length; gi += 1) {
    const gIdx = technicGearIndices[gi];
    const gear = pieces[gIdx];
    if (!hasValidGridIntegers(gear)) continue;
    const gGrid = gridKeyOf(gear);
    if (!finalMaps.gearToAxle.has(gIdx)) {
      errors.push(
        `Technic gear piece[${gIdx}] ("${gear.note}") has no matching technic_axle`
      );
    }
    for (let j = 0; j < pieces.length; j += 1) {
      if (j === gIdx) continue;
      const other = pieces[j];
      if (gridKeyOf(other) !== gGrid || !hasValidGridIntegers(other) || !occupiesGridVoxels(other)) {
        continue;
      }
      if (technicGearClipsSolidPiece(gear, other)) {
        errors.push(
          `Technic gear piece[${gIdx}] ("${gear.note}") clips solid piece[${j}] ("${other.note}")`
        );
      }
    }
    const gBounds = getPieceVisualBounds(gear, brickSystem);
    for (let gj = gi + 1; gj < technicGearIndices.length; gj += 1) {
      const gIdx2 = technicGearIndices[gj];
      const gear2 = pieces[gIdx2];
      if (
        gridKeyOf(gear2) === gGrid &&
        hasValidGridIntegers(gear2) &&
        boxesOverlap3D(gBounds, getPieceVisualBounds(gear2, brickSystem), 0.05)
      ) {
        errors.push(
          `Technic gear piece[${gIdx}] ("${gear.note}") collides with technic_gear piece[${gIdx2}] ("${gear2.note}")`
        );
      }
    }
    for (const twIdx of technicWheelIndices) {
      const tw = pieces[twIdx];
      if (
        gridKeyOf(tw) === gGrid &&
        hasValidGridIntegers(tw) &&
        boxesOverlap3D(gBounds, getPieceVisualBounds(tw, brickSystem), 0.05)
      ) {
        errors.push(
          `Technic gear piece[${gIdx}] ("${gear.note}") collides with technic_wheel piece[${twIdx}] ("${tw.note}")`
        );
      }
    }
  }

  for (let bi = 0; bi < energyBladeIndices.length; bi += 1) {
    const bIdx = energyBladeIndices[bi];
    const blade = pieces[bIdx];
    if (!hasValidGridIntegers(blade)) continue;
    const bGrid = gridKeyOf(blade);
    const hostIdx = finalMaps.bladeToHost.get(bIdx);
    if (hostIdx === undefined) {
      errors.push(
        `Energy blade piece[${bIdx}] ("${blade.note}") has no matching ${
          blade.variant === 'dragon_fin' ? 'clip_up' : 'technic_brick hole or technic_axle'
        } mount`
      );
    } else if (blade.variant === 'dragon_fin' && !hasDragonFinHeelBracing(blade, hostIdx, occ, pieceMeta[bIdx].gridId)) {
      errors.push(
        `Dragon fin piece[${bIdx}] ("${blade.note}") lacks a solid bracing voxel behind or under its heel to stop gravity droop`
      );
    }
    for (let j = 0; j < pieces.length; j += 1) {
      if (j === bIdx || j === hostIdx) continue;
      const other = pieces[j];
      if (gridKeyOf(other) !== bGrid || !hasValidGridIntegers(other) || !occupiesGridVoxels(other)) {
        continue;
      }
      if (energyBladeClipsSolidPiece(blade, other)) {
        errors.push(
          `Energy blade piece[${bIdx}] ("${blade.note}") clips solid piece[${j}] ("${other.note}")`
        );
      }
    }
    for (let bj = bi + 1; bj < energyBladeIndices.length; bj += 1) {
      const bIdx2 = energyBladeIndices[bj];
      const blade2 = pieces[bIdx2];
      if (
        gridKeyOf(blade2) === bGrid &&
        hasValidGridIntegers(blade2) &&
        energyBladeClipsBox(blade, getPieceVisualBounds(blade2, brickSystem))
      ) {
        errors.push(
          `Energy blade piece[${bIdx}] ("${blade.note}") overlaps energy_blade piece[${bIdx2}] ("${blade2.note}")`
        );
      }
    }
    for (const wIdx of wheelIndices) {
      const w = pieces[wIdx];
      if (
        gridKeyOf(w) === bGrid &&
        hasValidGridIntegers(w) &&
        energyBladeClipsBox(blade, getPieceVisualBounds(w, brickSystem))
      ) {
        errors.push(
          `Energy blade piece[${bIdx}] ("${blade.note}") clips wheel piece[${wIdx}] ("${w.note}")`
        );
      }
    }
    for (const twIdx of technicWheelIndices) {
      const tw = pieces[twIdx];
      if (
        gridKeyOf(tw) === bGrid &&
        hasValidGridIntegers(tw) &&
        energyBladeClipsBox(blade, getPieceVisualBounds(tw, brickSystem))
      ) {
        errors.push(
          `Energy blade piece[${bIdx}] ("${blade.note}") clips technic_wheel piece[${twIdx}] ("${tw.note}")`
        );
      }
    }
  }

  if (steps.length !== maxStep) {
    errors.push(`steps.length (${steps.length}) must equal max piece step (${maxStep})`);
  }

  if (!Array.isArray(model.colorOrder) || model.colorOrder.length === 0) {
    errors.push('model.colorOrder must be a non-empty array');
  } else {
    const orderSet = new Set(model.colorOrder);
    for (const c of model.colorOrder) {
      if (!Object.hasOwn(LEGO_COLORS, c)) {
        errors.push(`model.colorOrder contains unknown color "${c}"`);
      }
    }
    for (const c of usedColors) {
      if (!orderSet.has(c)) {
        errors.push(`model.colorOrder is missing used color "${c}"`);
      }
    }
  }

  // Exact step buildability: 1..8 pieces per step, every piece grounded or safely top-locked
  const hasClassicWheels = wheelIndices.length > 0;
  const hasGroundedTechnicWheels = technicWheelIndices.some((idx) =>
    isTechnicWheelGroundedWorld(pieces[idx], subTransforms, brickSystem)
  );
  const modelHasWheels = hasClassicWheels || hasGroundedTechnicWheels;
  const stepBuckets = new Map();
  for (let s = 1; s <= steps.length; s += 1) {
    stepBuckets.set(s, []);
  }
  pieces.forEach((p, idx) => {
    if (stepBuckets.has(p.step)) stepBuckets.get(p.step).push(idx);
  });

  // Precompute whether any later step adds non-wheel/non-holder body pieces (to catch
  // wheel holders placed below the chassis floor before construction finishes).
  let lastBodyStep = 0;
  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    if (
      Number.isInteger(p?.step) &&
      !isWheel(p) &&
      !isWheelHolder(p) &&
      !isTechnicWheel(p) &&
      !isTechnicAxle(p) &&
      !isTechnicGear(p) &&
      p.step > lastBodyStep
    ) {
      lastBodyStep = p.step;
    }
  }

  const placedSoFar = new Set();
  const upToIndices = [];
  const upToSet = new Set();
  const stepMaps = createClutchState(
    pieces,
    brickSystem,
    hasSubassemblies ? crossSubInfo : null,
    pieceMeta,
    gridIds
  );
  const stepOcc = new Map();
  const stepAdj = new Array(pieces.length);
  const markUpper = new Uint32Array(pieces.length);
  const markSeen = new Uint32Array(pieces.length);
  const markMember = new Uint32Array(pieces.length);
  const bfsQueue = new Int32Array(pieces.length);
  const compBuf = new Int32Array(pieces.length);
  let markStamp = 0;

  let minBodyZ = Infinity;
  let minFloorCandZ = Infinity;
  let stepWheelCount = 0;
  let cumStepVol = 0;
  let cumStepSumX = 0;
  let cumStepSumY = 0;
  const cumGroundWheelPts = [];
  let cumGroundRectPts = [];
  let prevGroundBaseZ = NaN;
  let prevGroundTripod = false;
  let prevUsingTyres = false;
  let prevWheelPtsLen = -1;
  let cachedFootHull = [];
  const mainBodyByZ = new Map();
  const mainBodyZList = [];

  const appendGroundRectPtsFor = (idx, baseZ, tripod, outPts) => {
    const m = pieceMeta[idx];
    const p = pieces[idx];
    if (m.mechMounted) return;
    if (m.tr) {
      const wb = m.worldBounds;
      if (wb && wb.zMin >= SUBASSEMBLY_MIN_Z_PLATES - 1e-9 && wb.zMin <= baseZ + 0.15 + 1e-9) {
        const obb = getPieceWorldObb(p, subTransforms, brickSystem);
        const phLocal = brickMetrics.plateHeightRatio;
        for (const c of obb.corners) {
          if (c[2] / phLocal <= baseZ + 0.15 + 1e-6) {
            outPts.push([c[0], c[1]]);
          }
        }
      }
    } else if (
      (m.visBounds && m.visBounds.z0 === baseZ) ||
      (tripod && m.shape === 'wheel_holder' && getWheelHolderLowestZ(p) <= baseZ + 1.0 + 1e-9)
    ) {
      if (isTechnicLiftarm(p)) {
        outPts.push(
          [p.x, p.y],
          [p.x + p.w, p.y],
          [p.x, p.y + p.d],
          [p.x + p.w, p.y + p.d]
        );
      } else {
        const tubes = m.botTubes;
        for (let t = 0; t < tubes.length; t += 1) {
          const [cx, cy] = tubes[t];
          outPts.push([cx, cy], [cx + 1, cy], [cx, cy + 1], [cx + 1, cy + 1]);
        }
      }
    }
  };

  for (let s = 1; s <= steps.length; s += 1) {
    const stepIndices = stepBuckets.get(s);
    if (stepIndices.length < 1 || stepIndices.length > 8) {
      errors.push(`Step ${s} has ${stepIndices.length} piece(s); expected 1..8`);
    }

    const newValidIndices = [];
    const stepSet = new Set(stepIndices);
    for (let si = 0; si < stepIndices.length; si += 1) {
      const idx = stepIndices[si];
      const m = pieceMeta[idx];
      if (!m.valid) continue;
      newValidIndices.push(idx);
      upToIndices.push(idx);
      upToSet.add(idx);
      const p = pieces[idx];
      if (m.occupies) {
        const voxels = m.occVoxels;
        const gridId = m.gridId;
        for (let v = 0; v < voxels.length; v += 1) {
          const vox = voxels[v];
          stepOcc.set(packGridCellKey(gridId, vox[0], vox[1], vox[2]), idx);
        }
      }
      if (!m.mechMounted && m.shape !== 'wheel_holder') {
        const zLow = m.worldBounds ? m.worldBounds.zMin : p.z;
        if (zLow < minBodyZ) minBodyZ = zLow;
        if (!p.subassembly) {
          let zBucket = mainBodyByZ.get(p.z);
          if (!zBucket) {
            zBucket = [];
            mainBodyByZ.set(p.z, zBucket);
            mainBodyZList.push(p.z);
          }
          zBucket.push(idx);
        }
      }
      if (m.shape === 'wheel' || m.techWheelGrounded) {
        stepWheelCount += 1;
      }
      if (
        m.shape !== 'technic_axle' &&
        m.shape !== 'technic_wheel' &&
        m.shape !== 'technic_gear' &&
        m.shape !== 'energy_blade'
      ) {
        const z0 = m.worldBounds ? m.worldBounds.zMin : m.visBounds.z0;
        const candZ = m.shape === 'wheel_holder' ? Math.min(z0, getWheelHolderLowestZ(p)) : z0;
        if (candZ < minFloorCandZ) minFloorCandZ = candZ;
      }
      if (m.massInfo) {
        cumStepVol += m.massInfo.vol;
        cumStepSumX += m.worldComX * m.massInfo.vol;
        cumStepSumY += m.worldComY * m.massInfo.vol;
        if (
          m.shape === 'wheel' &&
          ((!m.tr && p.z === 0) ||
            (m.tr && m.worldBounds && Math.abs(m.worldBounds.zMin) <= 0.15 + 1e-9))
        ) {
          for (const pt of getGroundFootprintPointsWorld(p, subTransforms, brickSystem)) {
            cumGroundWheelPts.push(pt);
          }
        } else if (m.techWheelGrounded || m.techKickstandGrounded) {
          for (const pt of getGroundFootprintPointsWorld(p, subTransforms, brickSystem)) {
            cumGroundWheelPts.push(pt);
          }
        }
      }
    }

    addIndicesToClutchState(stepMaps, newValidIndices, stepAdj);

    let stepBaseZ = 0;
    if (modelHasWheels && stepWheelCount === 0 && upToIndices.length > 0 && minFloorCandZ < Infinity) {
      stepBaseZ = minFloorCandZ;
    }

    // Before wheels attach on a wheeled model, no wheel_holder (including a facing:'down' fork
    // whose legs reach z=3.6) may protrude below the chassis floor while body construction is
    // still ongoing (it would tilt and rock the build on the table).
    if (hasClassicWheels && stepWheelCount === 0 && s <= lastBodyStep && minBodyZ < Infinity) {
      for (const idx of stepIndices) {
        const p = pieces[idx];
        if (hasValidGridIntegers(p) && isWheelHolder(p)) {
          const lowestZ = getWheelHolderLowestZ(p);
          if (lowestZ < minBodyZ) {
            const reachNote = lowestZ < p.z ? ` (fork legs reach z=${lowestZ})` : '';
            errors.push(
              `Step ${s} piece[${idx}] ("${p.note}") wheel_holder at z=${p.z}${reachNote} hangs below the z=${minBodyZ} chassis floor while body steps remain`
            );
          }
        }
      }
    }

    // Explicit attachment requirements for mechanically mounted parts added in this step.
    for (const idx of stepIndices) {
      const p = pieces[idx];
      if (!hasValidGridIntegers(p)) continue;
      if (isSidewaysRound(p) && !stepMaps.hostBySideDot.has(idx)) {
        errors.push(
          `Step ${s} piece[${idx}] ("${p.note}") sideways round dot has no matching side_stud brick behind it`
        );
      }
      if (isWheel(p)) {
        const hIdx = stepMaps.wheelToHolder.get(idx);
        if (hIdx === undefined) {
          errors.push(
            `Step ${s} piece[${idx}] ("${p.note}") wheel has no matching 2x2 wheel_holder`
          );
        } else if (stepMaps.holderToWheels.get(hIdx).size > 1) {
          errors.push(
            `Step ${s} piece[${idx}] ("${p.note}") shares wheel_holder piece[${hIdx}] with another wheel`
          );
        }
      }
      if (
        isTechnicAxle(p) &&
        (stepMaps.axleToBricks.get(idx)?.size || 0) < 1 &&
        !(p.variant === 'pod' && stepMaps.podToAxle.has(idx))
      ) {
        errors.push(
          `Step ${s} piece[${idx}] ("${p.note}") technic_axle does not thread through any matching technic_brick`
        );
      }
      if (isTechnicAxle(p) && p.variant === 'kickstand' && !p.subassembly && stepBaseZ > 0) {
        errors.push(
          `Step ${s} piece[${idx}] ("${p.note}") kickstand reaches z=0 below the z=${stepBaseZ} belly floor before wheels are mounted`
        );
      }
      if (isTechnicWheel(p) && !stepMaps.wheelToAxle.has(idx)) {
        errors.push(
          `Step ${s} piece[${idx}] ("${p.note}") technic_wheel has no matching technic_axle`
        );
      }
      if (isTechnicGear(p) && !stepMaps.gearToAxle.has(idx)) {
        errors.push(
          `Step ${s} piece[${idx}] ("${p.note}") technic_gear has no matching technic_axle`
        );
      }
      if (isEnergyBlade(p) && !stepMaps.bladeToHost.has(idx)) {
        errors.push(
          `Step ${s} piece[${idx}] ("${p.note}") energy_blade has no matching ${
            p.variant === 'dragon_fin' ? 'clip_up' : 'technic_brick hole or technic_axle'
          } mount`
        );
      }
    }

    // Iteratively mark pieces with ground, wheel, side-stud, hinge, ball-joint, Technic, blade,
    // or validated subassembly-joint support.
    const grounded = new Set(placedSoFar);
    const hingeSupported = new Set();
    const ballJointSupported = new Set();
    const subJointSupported = new Set();
    const subAxleSupported = new Set();
    let changed = true;
    while (changed) {
      changed = false;
      for (const j of stepMaps.crossJointEdges) {
        if (grounded.has(j.anchorIdx) && !grounded.has(j.childIdx) && stepSet.has(j.childIdx)) {
          grounded.add(j.childIdx);
          subJointSupported.add(j.childIdx);
          changed = true;
        } else if (grounded.has(j.childIdx) && !grounded.has(j.anchorIdx) && stepSet.has(j.anchorIdx)) {
          grounded.add(j.anchorIdx);
          subJointSupported.add(j.anchorIdx);
          changed = true;
        }
      }
      for (const idx of stepIndices) {
        if (grounded.has(idx)) continue;
        const p = pieces[idx];
        if (!hasValidGridIntegers(p)) continue;
        if (isWheel(p)) {
          const hIdx = stepMaps.wheelToHolder.get(idx);
          if (hIdx !== undefined && ((!p.subassembly && p.z === 0) || grounded.has(hIdx))) {
            grounded.add(idx);
            changed = true;
          }
          continue;
        }
        if (isSidewaysRound(p)) {
          const hostIdx = stepMaps.hostBySideDot.get(idx);
          if (hostIdx !== undefined && grounded.has(hostIdx)) {
            grounded.add(idx);
            changed = true;
          }
          continue;
        }
        if (isTechnicAxle(p)) {
          const bricks = stepMaps.axleToBricks.get(idx);
          let supported = false;
          if (bricks) {
            for (const bIdx of bricks) {
              if (grounded.has(bIdx)) {
                supported = true;
                break;
              }
            }
          }
          if (!supported && p.variant === 'pod') {
            const hostAxleIdx = stepMaps.podToAxle.get(idx);
            if (hostAxleIdx !== undefined && grounded.has(hostAxleIdx)) {
              supported = true;
            }
          }
          if (!supported) {
            const wheels = stepMaps.axleToWheels.get(idx);
            if (wheels) {
              for (const wIdx of wheels) {
                if (grounded.has(wIdx)) {
                  supported = true;
                  break;
                }
              }
            }
          }
          if (supported) {
            grounded.add(idx);
            changed = true;
          }
          continue;
        }
        if (isTechnicWheel(p)) {
          const aIdx = stepMaps.wheelToAxle.get(idx);
          if (
            aIdx !== undefined &&
            (isTechnicWheelGroundedWorld(p, subTransforms, brickSystem) || grounded.has(aIdx))
          ) {
            grounded.add(idx);
            changed = true;
          }
          continue;
        }
        if (isTechnicGear(p)) {
          const aIdx = stepMaps.gearToAxle.get(idx);
          if (aIdx !== undefined && grounded.has(aIdx)) {
            grounded.add(idx);
            changed = true;
          }
          continue;
        }
        if (isEnergyBlade(p)) {
          const hIdx = stepMaps.bladeToHost.get(idx);
          if (hIdx !== undefined && grounded.has(hIdx)) {
            grounded.add(idx);
            changed = true;
          }
          continue;
        }
        if (isWheelHolder(p)) {
          const attachedWheels = stepMaps.holderToWheels.get(idx);
          let onGroundedWheel = false;
          if (attachedWheels) {
            for (const wIdx of attachedWheels) {
              if (grounded.has(wIdx)) {
                onGroundedWheel = true;
                break;
              }
            }
          }
          const tubes = getBottomTubeCells(p);
          const localFloorZ = p.subassembly ? NO_FLOOR_Z : stepBaseZ;
          // A top-hung wheel holder pushed up from underneath must grip all 4/4 studs directly
          // on already-placed pieces, never hanging from same-step plates.
          const topPriorContacts = countTopContacts(p, placedSoFar, stepMaps);
          if (
            onGroundedWheel ||
            (tubes.length > 0 && countBottomContacts(p, grounded, stepMaps, localFloorZ) > 0 && p.z > localFloorZ) ||
            (tubes.length > 0 && !p.subassembly && p.z === stepBaseZ && topPriorContacts === 4) ||
            topPriorContacts === 4
          ) {
            grounded.add(idx);
            changed = true;
          }
          continue;
        }
        if (p.subassembly) {
          if (countBottomContacts(p, grounded, stepMaps, NO_FLOOR_Z) > 0) {
            grounded.add(idx);
            changed = true;
            continue;
          }
          const topStuds = getTopStudCells(p);
          if (
            topStuds.length > 0 &&
            countTopContacts(p, grounded, stepMaps) >= Math.min(2, topStuds.length)
          ) {
            grounded.add(idx);
            changed = true;
            continue;
          }
          if (isTechnicBrick(p) || isTechnicPlate(p)) {
            if (countStructuralAxles(idx, stepMaps, pieces, grounded) >= 1) {
              grounded.add(idx);
              subAxleSupported.add(idx);
              changed = true;
              continue;
            }
          }
        } else if (
          isGroundedAtBase(p, stepBaseZ) ||
          countBottomContacts(p, grounded, stepMaps, stepBaseZ) > 0
        ) {
          grounded.add(idx);
          changed = true;
          continue;
        } else if (isTechnicBrick(p) || isTechnicPlate(p)) {
          const minAxles = isTechnicLiftarm(p) ? 1 : 2;
          if (countStructuralAxles(idx, stepMaps, pieces, grounded) >= minAxles) {
            grounded.add(idx);
            subAxleSupported.add(idx);
            changed = true;
            continue;
          }
        }
        if (isHingePiece(p) || isHingeBrickPiece(p)) {
          const partners = stepMaps.hingePartners.get(idx);
          if (partners) {
            let partnerGrounded = false;
            for (const partnerIdx of partners) {
              if (grounded.has(partnerIdx)) {
                partnerGrounded = true;
                break;
              }
            }
            if (partnerGrounded) {
              grounded.add(idx);
              hingeSupported.add(idx);
              changed = true;
            }
          }
        }
        if (isBallJointPiece(p)) {
          const partners = stepMaps.ballJointPartners.get(idx);
          if (partners) {
            let partnerGrounded = false;
            for (const partnerIdx of partners) {
              if (grounded.has(partnerIdx)) {
                partnerGrounded = true;
                break;
              }
            }
            if (partnerGrounded) {
              grounded.add(idx);
              ballJointSupported.add(idx);
              changed = true;
            }
          }
        }
      }
    }

    // Any remaining pieces in this step must be top-hung from a grounded locking brick with >= 2 bottom-supported studs
    for (const idx of stepIndices) {
      const p = pieces[idx];
      if (!hasValidGridIntegers(p)) continue;
      const localFloorZ = p.subassembly ? NO_FLOOR_Z : stepBaseZ;
      if (grounded.has(idx)) {
        if (!isMechanicallyMounted(p) && !isWheelHolder(p)) {
          const botStuds = countBottomContacts(p, grounded, stepMaps, localFloorZ);
          if (p.z > localFloorZ && p.w * p.d >= 4 && botStuds === 1) {
            const topStuds = countTopContacts(p, grounded, stepMaps);
            if (topStuds === 0) {
              warnings.push(
                `Step ${s} piece[${idx}] ("${p.note}", ${p.w}x${p.d}) balances on 1 stud until a later step`
              );
            }
          }
        }
        continue;
      }

      const topContacts = findTopContacts(p, grounded, stepMaps);
      let safeLock = false;
      for (const [lockIdx] of topContacts.entries()) {
        const lockPiece = pieces[lockIdx];
        const lockFloorZ = lockPiece.subassembly ? NO_FLOOR_Z : stepBaseZ;
        const lockBottomSupport = countBottomContacts(lockPiece, grounded, stepMaps, lockFloorZ);
        if (lockBottomSupport >= 2 || (isWheelHolder(lockPiece) && grounded.has(lockIdx))) {
          safeLock = true;
          break;
        }
      }

      if (!safeLock) {
        errors.push(
          `Step ${s} piece[${idx}] ("${p.note}") floats without bottom support or a >=2-stud grounded top lock`
        );
      } else {
        warnings.push(`Step ${s} piece[${idx}] ("${p.note}") is top-hung via a locked brick`);
      }
    }

    // Global real-brick structural checks (apply to all models; all 4 legacy models pass cleanly):
    // - Top-hung wheel_holder must grip 4/4 studs directly on prior-step pieces (never hanging from same-step plates).
    // - Slope high row must not overhang empty air without support or a top lock.
    // - Tall untied 1x1 vertical stacks must stay below 9 plates (3 bricks) until tied to a multi-stud piece.
    for (const idx of stepIndices) {
      if (!upToSet.has(idx)) continue;
      const p = pieces[idx];
      if (isMechanicallyMounted(p)) continue;
      if (isWheelHolder(p)) {
        const botPrior =
          p.z > stepBaseZ ? countBottomContacts(p, placedSoFar, stepMaps, stepBaseZ) : 0;
        const topPrior = countTopContacts(p, placedSoFar, stepMaps);
        if (botPrior === 0) {
          if (topPrior < 4) {
            errors.push(
              `Step ${s} piece[${idx}] ("${p.note}") top-hung wheel_holder grips only ${topPrior}/4 studs on already-placed pieces (expected 4/4)`
            );
          } else {
            // A wheel holder pushed up from underneath must have solid backing directly above
            // its floor attachment (not a cantilevered 1-plate diving board).
            const topZ = p.z + p.h;
            let backedZ1 = 0;
            let backedZ2 = 0;
            let tiedIntoChassis = false;
            const hostPieces = new Set();
            const pGridId = pieceMeta[idx].gridId;
            for (let dx = 0; dx < p.w; dx += 1) {
              for (let dy = 0; dy < p.d; dy += 1) {
                const hx = p.x + dx;
                const hy = p.y + dy;
                const hostIdx = stepOcc.get(packGridCellKey(pGridId, hx, hy, topZ));
                if (hostIdx !== undefined && placedSoFar.has(hostIdx)) {
                  hostPieces.add(hostIdx);
                  const hp = pieces[hostIdx];
                  if (
                    hp.h >= 3 &&
                    (hp.x < p.x ||
                      hp.x + hp.w > p.x + p.w ||
                      hp.y < p.y ||
                      hp.y + hp.d > p.y + p.d)
                  ) {
                    tiedIntoChassis = true;
                  }
                }
                const b1 = stepOcc.get(packGridCellKey(pGridId, hx, hy, topZ + 1));
                if (b1 !== undefined && placedSoFar.has(b1)) backedZ1 += 1;
                const b2 = stepOcc.get(packGridCellKey(pGridId, hx, hy, topZ + 2));
                if (b2 !== undefined && placedSoFar.has(b2)) backedZ2 += 1;
                if (!tiedIntoChassis && b1 !== undefined && placedSoFar.has(b1)) {
                  for (let cz = topZ + 1; cz <= topZ + 4; cz += 1) {
                    const bIdx = stepOcc.get(packGridCellKey(pGridId, hx, hy, cz));
                    if (bIdx === undefined || !placedSoFar.has(bIdx)) break;
                    const bp = pieces[bIdx];
                    if (
                      bp.x < p.x ||
                      bp.x + bp.w > p.x + p.w ||
                      bp.y < p.y ||
                      bp.y + bp.d > p.y + p.d
                    ) {
                      tiedIntoChassis = true;
                      break;
                    }
                  }
                }
              }
            }
            let doubleAnchoredSpan = hostPieces.size > 0 && backedZ1 >= 2;
            if (doubleAnchoredSpan) {
              for (const hIdx of hostPieces) {
                const hp = pieces[hIdx];
                let anchoredBoth = false;
                if (hp.w >= hp.d) {
                  let leftBacked = false;
                  let rightBacked = false;
                  for (let cx = hp.x; cx < hp.x + hp.w; cx += 1) {
                    for (let cy = hp.y; cy < hp.y + hp.d; cy += 1) {
                      const above = stepOcc.get(packGridCellKey(pGridId, cx, cy, topZ + 1));
                      if (above === undefined || !placedSoFar.has(above)) continue;
                      if (cx < p.x) leftBacked = true;
                      if (cx >= p.x + p.w) rightBacked = true;
                    }
                  }
                  anchoredBoth = leftBacked && rightBacked;
                }
                if (!anchoredBoth && hp.d >= hp.w) {
                  let backBacked = false;
                  let frontBacked = false;
                  for (let cx = hp.x; cx < hp.x + hp.w; cx += 1) {
                    for (let cy = hp.y; cy < hp.y + hp.d; cy += 1) {
                      const above = stepOcc.get(packGridCellKey(pGridId, cx, cy, topZ + 1));
                      if (above === undefined || !placedSoFar.has(above)) continue;
                      if (cy < p.y) backBacked = true;
                      if (cy >= p.y + p.d) frontBacked = true;
                    }
                  }
                  anchoredBoth = backBacked && frontBacked;
                }
                if (!anchoredBoth) {
                  doubleAnchoredSpan = false;
                  break;
                }
              }
            }
            if (isFrontWheelFork(p)) {
              const coupledCells = countFrontForkCoupledCells(
                p,
                topZ,
                placedSoFar,
                pieces,
                stepMaps,
                stepOcc
              );
              if (backedZ1 < 4 || backedZ2 < 4 || coupledCells < 4) {
                errors.push(
                  `Step ${s} piece[${idx}] ("${p.note}") wheel_holder snaps onto unbacked floor above z=${topZ} (backed ${backedZ1}/4 at z=${topZ + 1}, ${backedZ2}/4 at z=${topZ + 2}, coupled ${coupledCells}/4 at z>=${topZ + 1})`
                );
              }
            } else {
              const solidlyBacked =
                (backedZ1 >= 2 && backedZ2 >= 2 && tiedIntoChassis) || doubleAnchoredSpan;
              if (!solidlyBacked) {
                errors.push(
                  `Step ${s} piece[${idx}] ("${p.note}") wheel_holder snaps onto unbacked floor above z=${topZ} (backed ${backedZ1}/4 at z=${topZ + 1}, ${backedZ2}/4 at z=${topZ + 2}, tied=${tiedIntoChassis})`
                );
              }
            }
          }
        }
        continue;
      }
      const localFloorZ = p.subassembly ? NO_FLOOR_Z : stepBaseZ;
      if (getPieceShape(p) === 'slope' && p.z > localFloorZ) {
        const highRow = getTopStudCells(p);
        const highSupported = highRow.some(([hx, hy]) => {
          const below = getBelowClutchedIdx(p, hx, hy, stepMaps);
          return below !== undefined && upToSet.has(below);
        });
        const highLocked = highRow.some(([hx, hy]) => {
          const above = getAboveClutchedIdx(p, hx, hy, stepMaps);
          return above !== undefined && upToSet.has(above);
        });
        if (!highSupported && !highLocked) {
          errors.push(
            `Step ${s} piece[${idx}] ("${p.note}") slope high row overhangs empty air with no support or top lock`
          );
        }
      }
      if (p.w === 1 && p.d === 1 && p.z > localFloorZ) {
        const pGridId = pieceMeta[idx].gridId;
        let stackBottomZ = p.z;
        while (stackBottomZ > localFloorZ) {
          const belowIdx = stepOcc.get(packGridCellKey(pGridId, p.x, p.y, stackBottomZ - 1));
          if (belowIdx === undefined) break;
          const bp = pieces[belowIdx];
          if (bp.w === 1 && bp.d === 1) {
            stackBottomZ = bp.z;
          } else {
            break;
          }
        }
        const stackPlates = p.z + p.h - stackBottomZ;
        if (stackPlates >= 9) {
          const aboveIdx = getAboveClutchedIdx(p, p.x, p.y, stepMaps);
          const tiedSameStep =
            aboveIdx !== undefined &&
            stepSet.has(aboveIdx) &&
            pieces[aboveIdx].w * pieces[aboveIdx].d > 1;
          if (!tiedSameStep) {
            errors.push(
              `Step ${s} piece[${idx}] ("${p.note}") raises an untied 1x1 stack to ${stackPlates} plates (>= 9) without a same-step multi-stud tie`
            );
          }
        }
      }
    }

    // Strict per-step buildability rules:
    // 1) After every step the build is one connected assembly.
    // 2) After every step each assembly's center of mass lies strictly over its ground footprint
    //    (once wheels are on, the footprint is the polygon/triangle of tyre contact points).
    // 3) Every non-floor piece added in the step sits on >= 50% of its studs, bridges
    //    earlier pieces at both ends of its long side, or is locked in the same step
    //    by a piece that also grips an earlier step.
    // 4) No non-1x1 piece (w*d >= 2) may sit on a single pivoting stud without a second
    //    distinct locked cell in the same step or opposing lateral walls boxing it in.
    // 5) Pressing a new piece straight down must not load only an unclamped overhang.
    // 6) No horizontal step layer may support >= 4 ungrounded pieces on <= 2 single-stud pins.
    if (stepIndices.length > 0) {
      const hasGroundedEdgeJointSupport = (jIdx) => {
        const jp = pieces[jIdx];
        if (isHingePiece(jp) || isHingeBrickPiece(jp)) {
          if (hingeSupported.has(jIdx)) return true;
          const partners = stepMaps.hingePartners.get(jIdx);
          if (partners) {
            for (const partnerIdx of partners) {
              if (
                placedSoFar.has(partnerIdx) ||
                (grounded.has(partnerIdx) && !hingeSupported.has(partnerIdx))
              ) {
                return true;
              }
            }
          }
        }
        if (isBallJointPiece(jp)) {
          if (ballJointSupported.has(jIdx)) return true;
          const partners = stepMaps.ballJointPartners.get(jIdx);
          if (partners) {
            for (const partnerIdx of partners) {
              if (
                placedSoFar.has(partnerIdx) ||
                (grounded.has(partnerIdx) && !ballJointSupported.has(partnerIdx))
              ) {
                return true;
              }
            }
          }
        }
        return false;
      };

      for (const idx of stepIndices) {
        if (!upToSet.has(idx)) continue;
        const p = pieces[idx];
        if (isMechanicallyMounted(p)) continue;
        if (hasGroundedEdgeJointSupport(idx)) continue;
        if (subJointSupported.has(idx) || subAxleSupported.has(idx)) continue;
        const localFloorZ = p.subassembly ? NO_FLOOR_Z : stepBaseZ;
        if (isWheelHolder(p)) {
          const botStuds = countBottomContacts(p, upToSet, stepMaps, localFloorZ);
          const topPrior = countTopContacts(p, placedSoFar, stepMaps);
          if (botStuds * 2 >= 4 || topPrior === 4) continue;
          errors.push(
            `Step ${s} piece[${idx}] ("${p.note}") wheel_holder is held by fewer than half its bottom studs (${botStuds}/4) and does not grip 4/4 prior studs from underneath (${topPrior}/4)`
          );
          continue;
        }
        if (!p.subassembly && isGroundedAtBase(p, stepBaseZ)) continue;

        const tubes = getBottomTubeCells(p);
        const engagedBot = [];
        for (const [cx, cy] of tubes) {
          const below = getBelowClutchedIdx(p, cx, cy, stepMaps);
          if (below !== undefined && upToSet.has(below)) {
            engagedBot.push([cx, cy, below]);
          }
        }
        const botStuds = engagedBot.length;
        const area = isWedge(p) ? tubes.length : p.w * p.d;

        // Inside a rotated subassembly, pieces may legitimately clutch underneath a grounded
        // beam/joint via >= 50% of their top studs (and >= 2 studs if area >= 2).
        if (p.subassembly && botStuds === 0) {
          const topStuds = countTopContacts(p, upToSet, stepMaps);
          const topOk = topStuds * 2 >= area && (area < 2 || topStuds >= 2);
          if (topOk) continue;
        }

        // Rule 3 (50% / bridge / same-step lock)
        if (
          botStuds * 2 < area &&
          !isSimplySupportedBridge(p, placedSoFar, stepMaps, localFloorZ) &&
          !isSameStepLockedToEarlier(idx, stepSet, placedSoFar, stepMaps, pieces, localFloorZ)
        ) {
          errors.push(
            `Step ${s} piece[${idx}] ("${p.note}") sits on ${botStuds}/${area} studs (<50%) without bridging earlier pieces at both ends or a same-step lock to an earlier step`
          );
        }

        // Single-stud pivot ban for any piece with area >= 2
        if (area >= 2 && botStuds === 1) {
          const [bx, by] = engagedBot[0];
          const lockedSecondCell = isSameStepLockedToEarlier(
            idx,
            stepSet,
            placedSoFar,
            stepMaps,
            pieces,
            localFloorZ,
            [bx, by]
          );
          const boxedIn = isSingleStudPieceBoxedIn(p, bx, by, stepOcc, pieceMeta[idx].gridId);
          if (!lockedSecondCell && !boxedIn) {
            errors.push(
              `Step ${s} piece[${idx}] ("${p.note}", ${p.w}x${p.d}) pivots on 1 bottom stud at (${bx},${by}) without a same-step lock on a second stud or opposing walls boxing it in`
            );
          }
        }

        // Press-down load-path check: pressing straight down on a new piece must not land
        // exclusively on unclamped overhanging tips of lower pieces.
        if (engagedBot.length > 0) {
          let hasBackedOrSafeSupport = false;
          let badSupIdx = -1;
          for (const [cx, cy, bIdx] of engagedBot) {
            const q = pieces[bIdx];
            if (
              (!q.subassembly && q.z === stepBaseZ) ||
              stepMaps.hingePartners.has(bIdx) ||
              stepMaps.ballJointPartners.has(bIdx) ||
              subJointSupported.has(bIdx) ||
              (q.subassembly && countStructuralAxles(bIdx, stepMaps, pieces) > 0) ||
              (!q.subassembly &&
                (isTechnicBrick(q) || isTechnicPlate(q)) &&
                countStructuralAxles(bIdx, stepMaps, pieces) >= 2) ||
              (q.subassembly &&
                stepMaps.crossJointEdges.some((j) => j.childIdx === bIdx || j.anchorIdx === bIdx))
            ) {
              hasBackedOrSafeSupport = true;
              break;
            }
            const qTubes = getBottomTubeCells(q);
            const qDirect =
              qTubes.some(([qx, qy]) => qx === cx && qy === cy) &&
              getBelowClutchedIdx(q, cx, cy, stepMaps) !== undefined;
            if (qDirect) {
              hasBackedOrSafeSupport = true;
              break;
            }
            const qEngaged = qTubes.filter(
              ([qx, qy]) => getBelowClutchedIdx(q, qx, qy, stepMaps) !== undefined
            );
            const qBridgesCell =
              (q.w > q.d &&
                qEngaged.some(([qx]) => qx < cx) &&
                qEngaged.some(([qx]) => qx > cx)) ||
              (q.d > q.w &&
                qEngaged.some(([, qy]) => qy < cy) &&
                qEngaged.some(([, qy]) => qy > cy));
            if (qBridgesCell) {
              hasBackedOrSafeSupport = true;
              break;
            }
            const qBaseClamped = qEngaged.some(([qx, qy]) => {
              const aboveQ = getAboveClutchedIdx(q, qx, qy, stepMaps);
              return aboveQ !== undefined && aboveQ !== idx && upToSet.has(aboveQ);
            });
            if (qBaseClamped) {
              hasBackedOrSafeSupport = true;
              break;
            }
            badSupIdx = bIdx;
          }
          if (!hasBackedOrSafeSupport && badSupIdx >= 0) {
            errors.push(
              `Step ${s} piece[${idx}] ("${p.note}") presses down exclusively onto unclamped overhang of piece[${badSupIdx}] ("${pieces[badSupIdx].note}")`
            );
          }
        }
      }

      // Symmetric 2-edge 1-stud cut check on this step's main-grid clutch graph:
      // Catch any horizontal interface z = zCut where <= 2 single-stud joints carry >= 4 upper pieces.
      // Rebuild stepAdj only on the rare invalid-model path where colliding pieces overwrote a stud key.
      const activeStepAdj = stepMaps.overwritten
        ? buildClutchAdjacency(upToIndices, pieces, stepMaps)
        : stepAdj;
      markStamp = checkStepSingleStudCuts(
        s,
        stepBaseZ,
        mainBodyZList,
        mainBodyByZ,
        activeStepAdj,
        markUpper,
        markSeen,
        bfsQueue,
        compBuf,
        markStamp,
        errors,
        pieces
      );

      markStamp += 1;
      const stepComps = countStepComponentsFromAdj(
        upToIndices,
        activeStepAdj,
        markSeen,
        markStamp,
        bfsQueue
      );
      if (stepComps > 1) {
        errors.push(`Step ${s} ends with ${stepComps} disconnected assemblies; expected 1`);
      }

      const holderTripodStep = stepWheelCount === 0 && stepBaseZ < minBodyZ;
      const usingTyres = stepWheelCount > 0;
      let hullDirty =
        usingTyres !== prevUsingTyres ||
        (usingTyres && cumGroundWheelPts.length !== prevWheelPtsLen);
      if (stepBaseZ !== prevGroundBaseZ || holderTripodStep !== prevGroundTripod) {
        cumGroundRectPts = [];
        for (let ui = 0; ui < upToIndices.length; ui += 1) {
          appendGroundRectPtsFor(upToIndices[ui], stepBaseZ, holderTripodStep, cumGroundRectPts);
        }
        prevGroundBaseZ = stepBaseZ;
        prevGroundTripod = holderTripodStep;
        hullDirty = true;
      } else {
        const prevRectLen = cumGroundRectPts.length;
        for (let ni = 0; ni < newValidIndices.length; ni += 1) {
          appendGroundRectPtsFor(newValidIndices[ni], stepBaseZ, holderTripodStep, cumGroundRectPts);
        }
        if (cumGroundRectPts.length !== prevRectLen) hullDirty = true;
      }

      if (hullDirty) {
        const footPts = usingTyres
          ? [...cumGroundWheelPts, ...cumGroundRectPts]
          : cumGroundRectPts;
        cachedFootHull = computeConvexHull2D(footPts);
        if (!usingTyres && cachedFootHull.length >= 3) {
          cumGroundRectPts = cachedFootHull.slice();
        }
        prevUsingTyres = usingTyres;
        prevWheelPtsLen = cumGroundWheelPts.length;
      }

      if (cumStepVol > 0) {
        const stepComX = cumStepSumX / cumStepVol;
        const stepComY = cumStepSumY / cumStepVol;
        const margin = marginToConvexHull(cachedFootHull, stepComX, stepComY);
        if (margin <= 0) {
          const kindLabel = usingTyres ? 'tyre contact footprint' : 'ground footprint';
          errors.push(
            `Step ${s} center of mass (${stepComX.toFixed(2)}, ${stepComY.toFixed(2)}) is outside its ${kindLabel} (margin ${margin.toFixed(2)} studs)`
          );
        }
      }
    }

    for (const idx of stepIndices) {
      placedSoFar.add(idx);
    }
  }

  // Build undirected physical clutch graph for connectivity and weak-joint analysis
  const adjMap = buildClutchAdjacency(allIndices, pieces, finalMaps);

  // Connected components (single global assembly for classic 8.0 mm System)
  let components = 0;
  const familyComponents = {};
  const connectedFamilyGroups = [];

  const visited = new Uint8Array(pieces.length);
  for (let i = 0; i < pieces.length; i += 1) {
    if (visited[i]) continue;
    components += 1;
    let qTop = 0;
    bfsQueue[qTop] = i;
    qTop += 1;
    visited[i] = 1;
    while (qTop > 0) {
      qTop -= 1;
      const cur = bfsQueue[qTop];
      const nbs = adjMap[cur];
      if (!nbs) continue;
      for (let k = 0; k < nbs.length; k += 2) {
        const nb = nbs[k];
        if (!visited[nb]) {
          visited[nb] = 1;
          bfsQueue[qTop] = nb;
          qTop += 1;
        }
      }
    }
  }
  if (pieces.length > 0 && components !== 1) {
    errors.push(`Completed model has ${components} disconnected components; expected 1`);
  } else if (pieces.length > 0) {
    connectedFamilyGroups.push({ fam: 'classic', indices: allIndices });
  }

  // Weak-joint detection: Tarjan bridge finding on each connected clutch assembly.
  // Any cut-edge with only 1 shared stud separating a subassembly of >= 2 pieces
  // from ground support (or between grounded halves) is a critical weak joint.
  const groundedFlag = new Uint8Array(pieces.length);
  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    const m = pieceMeta[i];
    if (
      m.techWheelGrounded ||
      m.techKickstandGrounded ||
      (!p.subassembly &&
        p.z === 0 &&
        (m.shape === 'wheel' || m.botTubes.length > 0 || isTechnicLiftarm(p))) ||
      (Boolean(p.subassembly) &&
        getGroundFootprintPointsWorld(p, subTransforms, brickSystem).length > 0)
    ) {
      groundedFlag[i] = 1;
    }
  }
  const weakJoints = findWeakJointBridges(connectedFamilyGroups, pieces, adjMap, groundedFlag);

  for (const wj of weakJoints) {
    errors.push(
      `Weak 1-stud bridge between piece[${wj.pieceA}] ("${wj.noteA}") and piece[${wj.pieceB}] ("${wj.noteB}") supporting ${wj.supportedCount} pieces`
    );
  }

  // Structural cross-plane seam and roof lateral-tie checks:
  // 1) Classic models: lower-body cross-Y pure 1-plate (3.2 mm) doorway hinge seams and tall splits.
  // 2) Roof panels spanning >= 4 open studs sharing continuous unbridged X-seams with 0 lateral cross-ties.
  if (pieces.length > 0) {
    const solidBody = [];
    let bodyFloorZ = Infinity;
    let bodyMaxZ = -Infinity;
    let bodyMinY = Infinity;
    let bodyMaxY = -Infinity;
    for (let i = 0; i < pieces.length; i += 1) {
      const p = pieces[i];
      if (p.subassembly || !hasValidGridIntegers(p) || isMechanicallyMounted(p) || isWheelHolder(p)) {
        continue;
      }
      solidBody.push({ idx: i, p });
      if (p.z < bodyFloorZ) bodyFloorZ = p.z;
      if (p.z + p.h > bodyMaxZ) bodyMaxZ = p.z + p.h;
      if (p.y < bodyMinY) bodyMinY = p.y;
      if (p.y + p.d - 1 > bodyMaxY) bodyMaxY = p.y + p.d - 1;
    }

    if (solidBody.length >= 12 && bodyMaxZ - bodyFloorZ >= 6) {
      for (let cutY = bodyMinY + 1; cutY <= bodyMaxY - 2; cutY += 1) {
        let backCount = 0;
        let frontCount = 0;
        let backLowerCount = 0;
        let frontLowerCount = 0;
        let backLowerMaxZ = -Infinity;
        let frontLowerMaxZ = -Infinity;
        let cFloor0 = 0;
        let cFloor1 = 0;
        let cLowerBricks = 0;
        let cLowerBandBricks = 0;
        const lowerBandTop = bodyFloorZ + 12;
        const colsBackFloor = new Set();
        const colsFrontFloor = new Set();
        const colsCrossZ0 = new Set();
        const colsCrossZ1 = new Set();

        for (const { p } of solidBody) {
          if (p.z <= bodyFloorZ + 1 && p.z + p.h > bodyFloorZ) {
            if (p.y <= cutY && p.y + p.d > cutY) {
              for (let cx = p.x; cx < p.x + p.w; cx += 1) colsBackFloor.add(cx);
            }
            if (p.y <= cutY + 1 && p.y + p.d > cutY + 1) {
              for (let cx = p.x; cx < p.x + p.w; cx += 1) colsFrontFloor.add(cx);
            }
          }
          const crosses = p.y <= cutY && p.y + p.d > cutY + 1;
          if (!crosses) {
            if (p.y + p.d <= cutY + 1) {
              backCount += 1;
              if (p.z <= lowerBandTop) {
                backLowerCount += 1;
                if (p.z + p.h > backLowerMaxZ) backLowerMaxZ = p.z + p.h;
              }
            } else if (p.y >= cutY + 1) {
              frontCount += 1;
              if (p.z <= lowerBandTop) {
                frontLowerCount += 1;
                if (p.z + p.h > frontLowerMaxZ) frontLowerMaxZ = p.z + p.h;
              }
            }
            continue;
          }
          if (p.z === bodyFloorZ && p.h === 1) {
            cFloor0 += 1;
            for (let cx = p.x; cx < p.x + p.w; cx += 1) colsCrossZ0.add(cx);
          } else if (p.z === bodyFloorZ + 1 && p.h === 1) {
            cFloor1 += 1;
            for (let cx = p.x; cx < p.x + p.w; cx += 1) colsCrossZ1.add(cx);
          } else if (p.z < bodyMaxZ - 3) {
            cLowerBricks += 1;
            if (p.z <= lowerBandTop) cLowerBandBricks += 1;
          }
        }

        if (backCount >= 6 && frontCount >= 6 && cLowerBricks === 0) {
          const hasMechanicalHingeAtCut =
            finalMaps.hingeEdges.some(({ barIdx, clipIdx }) => {
              const bp = pieces[barIdx];
              const cp = pieces[clipIdx];
              return (
                (bp.facing === 'front' && bp.y + bp.d === cutY + 1 && cp.y === cutY + 1) ||
                (bp.facing === 'back' && bp.y === cutY + 1 && cp.y + cp.d === cutY + 1)
              );
            }) ||
            finalMaps.ballJointEdges.some(({ jointIdx, socketIdx }) => {
              const jp = pieces[jointIdx];
              const sp = pieces[socketIdx];
              return (
                (jp.facing === 'front' && jp.y + jp.d === cutY + 1 && sp.y === cutY + 1) ||
                (jp.facing === 'back' && jp.y === cutY + 1 && sp.y + sp.d === cutY + 1)
              );
            });
          if (cFloor0 === 0 && cFloor1 === 0 && hasMechanicalHingeAtCut) {
            continue;
          }
          if (cFloor0 === 0 || cFloor1 === 0) {
            errors.push(
              `Cross-section y=${cutY}|${cutY + 1} is a 1-plate lower-body hinge seam (z=${bodyFloorZ}: ${cFloor0}, z=${bodyFloorZ + 1}: ${cFloor1}, lower bricks: 0)`
            );
          } else {
            let floorWidth = 0;
            let doubleCols = 0;
            let splitThruCols = 0;
            for (const cx of colsBackFloor) {
              if (!colsFrontFloor.has(cx)) continue;
              floorWidth += 1;
              const has0 = colsCrossZ0.has(cx);
              const has1 = colsCrossZ1.has(cx);
              if (has0 && has1) doubleCols += 1;
              if (!has0 && !has1) splitThruCols += 1;
            }
            if (floorWidth > 0 && (doubleCols === 0 || splitThruCols * 10 >= floorWidth * 6)) {
              const splitPct = Math.round((splitThruCols / floorWidth) * 100);
              errors.push(
                `Cross-section y=${cutY}|${cutY + 1} is a partial doorway floor hinge (${doubleCols}/${floorWidth} double-plate columns, ${splitThruCols}/${floorWidth} [${splitPct}%] split clean through z=${bodyFloorZ}..${bodyFloorZ + 1}, lower bricks: 0)`
              );
            }
          }
        } else if (
          backLowerCount >= 10 &&
          frontLowerCount >= 10 &&
          backLowerMaxZ - bodyFloorZ >= 9 &&
          frontLowerMaxZ - bodyFloorZ >= 9 &&
          cLowerBandBricks === 0 &&
          (cFloor0 === 0 || cFloor1 === 0)
        ) {
          errors.push(
            `Cross-section y=${cutY}|${cutY + 1} has a tall lower-body vertical split (z=${bodyFloorZ}: ${cFloor0}, z=${bodyFloorZ + 1}: ${cFloor1}, lower-body bricks z<=${lowerBandTop}: 0)`
          );
        }
      }
    }

    if (solidBody.length >= 6 && bodyMaxZ - bodyFloorZ >= 6) {
      // Roof panels spanning >= 4 open studs must not share continuous unbridged X-seams or Y-seams.
      const roofSpanPlates = [];
      for (const { idx, p } of solidBody) {
        if (p.h !== 1 || p.z < bodyMaxZ - 3) continue;
        const tubes = getBottomTubeCells(p);
        let supported = 0;
        for (const [cx, cy] of tubes) {
          if (getBelowClutchedIdx(p, cx, cy, finalMaps) !== undefined) supported += 1;
        }
        const unsupported = tubes.length - supported;
        if (unsupported >= 4 && Math.max(p.w, p.d) >= 4) {
          roofSpanPlates.push({ idx, p });
        }
      }
      const checkedRoofSeams = new Set();
      for (let a = 0; a < roofSpanPlates.length; a += 1) {
        for (let b = a + 1; b < roofSpanPlates.length; b += 1) {
          const pa = roofSpanPlates[a].p;
          const pb = roofSpanPlates[b].p;
          if (pa.z !== pb.z) continue;

          // Longitudinal seam along X (plates spanning along Y)
          let seamX = null;
          if (pa.x + pa.w === pb.x) seamX = pb.x;
          else if (pb.x + pb.w === pa.x) seamX = pa.x;
          if (seamX !== null && pa.d >= 4 && pb.d >= 4) {
            const ovY0 = Math.max(pa.y, pb.y);
            const ovY1 = Math.min(pa.y + pa.d, pb.y + pb.d);
            if (ovY1 - ovY0 >= 4) {
              const seamKey = `X|${pa.z}|${seamX}|${ovY0}|${ovY1}`;
              if (!checkedRoofSeams.has(seamKey)) {
                checkedRoofSeams.add(seamKey);
                let hasCrossTie = false;
                for (const { p: other } of solidBody) {
                  if (other.x >= seamX || other.x + other.w <= seamX) continue;
                  if (other.y + other.d <= ovY0 || other.y >= ovY1) continue;
                  if (other.z === pa.z + 1) {
                    hasCrossTie = true;
                    break;
                  }
                  if (other.z + other.h === pa.z && other.y > ovY0 && other.y + other.d < ovY1) {
                    hasCrossTie = true;
                    break;
                  }
                }
                if (!hasCrossTie) {
                  errors.push(
                    `Roof seam at x=${seamX - 1}|${seamX} (z=${pa.z}, y=${ovY0}..${ovY1 - 1}) leaves adjacent spanning roof plates untied laterally`
                  );
                }
              }
            }
          }

          // Transverse seam along Y (plates spanning along X)
          let seamY = null;
          if (pa.y + pa.d === pb.y) seamY = pb.y;
          else if (pb.y + pb.d === pa.y) seamY = pa.y;
          if (seamY !== null && pa.w >= 4 && pb.w >= 4) {
            const ovX0 = Math.max(pa.x, pb.x);
            const ovX1 = Math.min(pa.x + pa.w, pb.x + pb.w);
            if (ovX1 - ovX0 >= 4) {
              const seamKey = `Y|${pa.z}|${seamY}|${ovX0}|${ovX1}`;
              if (!checkedRoofSeams.has(seamKey)) {
                checkedRoofSeams.add(seamKey);
                let hasCrossTie = false;
                for (const { p: other } of solidBody) {
                  if (other.y >= seamY || other.y + other.d <= seamY) continue;
                  if (other.x + other.w <= ovX0 || other.x >= ovX1) continue;
                  if (other.z === pa.z + 1) {
                    hasCrossTie = true;
                    break;
                  }
                  if (other.z + other.h === pa.z && other.x > ovX0 && other.x + other.w < ovX1) {
                    hasCrossTie = true;
                    break;
                  }
                }
                if (!hasCrossTie) {
                  errors.push(
                    `Roof seam at y=${seamY - 1}|${seamY} (z=${pa.z}, x=${ovX0}..${ovX1 - 1}) leaves adjacent spanning roof plates untied`
                  );
                }
              }
            }
          }
        }
      }
    }
  }

  // Volume-weighted 3D Center of Mass vs ground footprint (tyre contact triangle once wheels are on)
  const evalComForIndices = (idxs) => {
    let vol = 0;
    let sx = 0;
    let sy = 0;
    let sz = 0;
    let fxMin = Infinity;
    let fxMax = -Infinity;
    let fyMin = Infinity;
    let fyMax = -Infinity;
    const wheelPts = [];
    const rectPts = [];

    for (const idx of idxs) {
      const p = pieces[idx];
      if (!hasValidGridIntegers(p)) continue;
      const m = getPieceMassInfo(p, brickSystem);
      const tr = p.subassembly && subTransforms.has(p.subassembly)
        ? subTransforms.get(p.subassembly)
        : null;
      let mcx = m.cx;
      let mcy = m.cy;
      let mczStuds = m.cz * brickMetrics.plateHeightRatio;
      if (tr) {
        const wc = tr.toWorldStuds([m.cx, m.cy, m.cz]);
        mcx = wc[0];
        mcy = wc[1];
        mczStuds = wc[2];
      }
      vol += m.vol;
      sx += mcx * m.vol;
      sy += mcy * m.vol;
      sz += mczStuds * m.vol;

      if (isWheel(p) && ((!tr && p.z === 0) || (tr && Math.abs(getPieceWorldVisualBounds(p, subTransforms, brickSystem).zMin) <= 0.15 + 1e-9))) {
        const ptsW = tr
          ? getGroundFootprintPointsWorld(p, subTransforms, brickSystem)
          : (() => {
              const g = getWheelGeometryInfo(p);
              return [[g.cx, g.cy]];
            })();
        for (const pt of ptsW) {
          wheelPts.push(pt);
          if (pt[0] < fxMin) fxMin = pt[0];
          if (pt[0] > fxMax) fxMax = pt[0];
          if (pt[1] < fyMin) fyMin = pt[1];
          if (pt[1] > fyMax) fyMax = pt[1];
        }
      } else if (
        isTechnicWheelGroundedWorld(p, subTransforms, brickSystem) ||
        isTechnicKickstandGroundedWorld(p, subTransforms, brickSystem)
      ) {
        for (const pt of getGroundFootprintPointsWorld(p, subTransforms, brickSystem)) {
          wheelPts.push(pt);
          if (pt[0] < fxMin) fxMin = pt[0];
          if (pt[0] > fxMax) fxMax = pt[0];
          if (pt[1] < fyMin) fyMin = pt[1];
          if (pt[1] > fyMax) fyMax = pt[1];
        }
      } else if (!tr && isGroundedAtBase(p, 0)) {
        for (const pt of getGroundFootprintPoints(p)) {
          rectPts.push(pt);
          if (pt[0] < fxMin) fxMin = pt[0];
          if (pt[0] > fxMax) fxMax = pt[0];
          if (pt[1] < fyMin) fyMin = pt[1];
          if (pt[1] > fyMax) fyMax = pt[1];
        }
      } else if (tr && !isMechanicallyMounted(p)) {
        for (const pt of getGroundFootprintPointsWorld(p, subTransforms, brickSystem)) {
          rectPts.push(pt);
          if (pt[0] < fxMin) fxMin = pt[0];
          if (pt[0] > fxMax) fxMax = pt[0];
          if (pt[1] < fyMin) fyMin = pt[1];
          if (pt[1] > fyMax) fyMax = pt[1];
        }
      }
    }

    const cxOut = vol > 0 ? sx / vol : 0;
    const cyOut = vol > 0 ? sy / vol : 0;
    const czOut = vol > 0 ? sz / vol : 0;
    if (fxMin === Infinity) {
      return {
        hasGround: false,
        comX: cxOut,
        comY: cyOut,
        comZ: czOut,
        footBounds: null,
        comMarginX: -Infinity,
        comMarginY: -Infinity,
        comHullMargin: -Infinity,
      };
    }
    const pts = modelHasWheels ? [...wheelPts, ...rectPts] : rectPts;
    return {
      hasGround: true,
      comX: cxOut,
      comY: cyOut,
      comZ: czOut,
      footBounds: { xMin: fxMin, xMax: fxMax, yMin: fyMin, yMax: fyMax },
      comMarginX: Math.min(cxOut - fxMin, fxMax - cxOut),
      comMarginY: Math.min(cyOut - fyMin, fyMax - cyOut),
      comHullMargin: convexHullMarginPoints(pts, cxOut, cyOut),
    };
  };

  const overallCom = evalComForIndices(allIndices);
  const comX = overallCom.comX;
  const comY = overallCom.comY;
  const comZ = overallCom.comZ;
  let footBounds = overallCom.footBounds;
  let comMarginX = overallCom.comMarginX;
  let comMarginY = overallCom.comMarginY;
  let comHullMargin = overallCom.comHullMargin;

  if (!overallCom.hasGround) {
    errors.push('Model has zero ground-contact pieces at z === 0');
  } else if (modelHasWheels) {
    if (comHullMargin < MIN_COM_MARGIN) {
      errors.push(
        `CoM stability margin against tyre contact footprint (${comHullMargin.toFixed(2)} studs) is below ${MIN_COM_MARGIN} stud (com=(${comX.toFixed(2)}, ${comY.toFixed(2)}))`
      );
    }
  } else {
    if (comMarginX < MIN_COM_MARGIN) {
      errors.push(
        `Left/right CoM stability margin (${comMarginX.toFixed(2)} studs) is below ${MIN_COM_MARGIN} stud (comX=${comX.toFixed(2)}, feet=[${footBounds.xMin}, ${footBounds.xMax}])`
      );
    }
    if (comMarginY < MIN_COM_MARGIN) {
      errors.push(
        `Front/back CoM stability margin (${comMarginY.toFixed(2)} studs) is below ${MIN_COM_MARGIN} stud (comY=${comY.toFixed(2)}, feet=[${footBounds.yMin}, ${footBounds.yMax}])`
      );
    }
    if (comHullMargin < MIN_COM_MARGIN) {
      errors.push(
        `CoM convex-hull stability margin (${comHullMargin.toFixed(2)} studs) is below ${MIN_COM_MARGIN} stud (com=(${comX.toFixed(2)}, ${comY.toFixed(2)}))`
      );
    }
  }

  // Hidden interior "Any color" invariants:
  // 1) Every piece using 'any' color must be strictly sealed from exterior air.
  // 2) Every strictly sealed interior piece must use 'any' color.
  const hiddenInteriorIndices = findHiddenInteriorPieces(pieces);
  for (let i = 0; i < pieces.length; i += 1) {
    const p = pieces[i];
    const isHidden = hiddenInteriorIndices.has(i);
    const usesAny = isAnyColor(p?.color);
    if (usesAny && !isHidden) {
      errors.push(
        `piece[${i}] ("${p?.note || 'unnamed'}") uses "${ANY_COLOR_KEY}" color but is exposed to exterior air`
      );
    } else if (isHidden && !usesAny) {
      errors.push(
        `piece[${i}] ("${p?.note || 'unnamed'}") is completely hidden inside the finished model and must use "${ANY_COLOR_KEY}" color (got "${p?.color}")`
      );
    }
  }

  // Brick-first check: detect closed N-layer same-color rectangular plate stacks or alternating slabs
  // (3 plates = 1 brick for classic 8.0 mm System).
  const stackLayers = brickMetrics.brickUnits;
  const replaceablePlateStacks = findReplaceablePlateStacks(pieces, stackLayers);
  for (const hit of replaceablePlateStacks) {
    const sortedIdx = [...hit.plateIndices].sort((a, b) => a - b);
    const hasRecolored = sortedIdx.some(
      (idx) => isAnyColor(pieces[idx]?.color) && pieces[idx]?.originalColor !== undefined
    );
    const recolorNote = hasRecolored ? ', includes hidden "any" interior recoloring' : '';
    errors.push(
      `Replaceable ${hit.layers}-layer ${hit.color} plate ${hit.kind} at z=${hit.zStart}..${hit.zEnd} (${sortedIdx.length} plates [${sortedIdx.join(', ')}] over ${hit.area} stud(s)${recolorNote}) should use whole bricks`
    );
  }
  const plateShare = pieces.length > 0 ? Number((plateCount / pieces.length).toFixed(3)) : 0;

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      brickSystem,
      totalPieces: pieces.length,
      brickCount,
      plateCount,
      plateShare,
      replaceablePlateStacks,
      replaceablePlateStackCount: replaceablePlateStacks.length,
      hiddenInteriorCount: hiddenInteriorIndices.size,
      anyColorCount,
      stepCount: steps.length,
      comX: Number(comX.toFixed(3)),
      comY: Number(comY.toFixed(3)),
      comZ: Number(comZ.toFixed(3)),
      footBounds,
      comMarginX: Number.isFinite(comMarginX) ? Number(comMarginX.toFixed(3)) : -Infinity,
      comMarginY: Number.isFinite(comMarginY) ? Number(comMarginY.toFixed(3)) : -Infinity,
      comHullMargin: Number.isFinite(comHullMargin) ? Number(comHullMargin.toFixed(3)) : -Infinity,
      components,
      familyComponents,
      assemblyCount: components,
      weakJoints,
    },
  };
}
