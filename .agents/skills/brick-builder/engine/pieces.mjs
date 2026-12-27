import {
  PLATE_HEIGHT_RATIO,
  buildSubassemblyTransforms,
  getBrickMetrics,
  sizeLabel,
  typeLabel,
} from './colors.mjs';

export { buildSubassemblyTransforms };

// Frozen classic piece families supported by the Builder Club engine.
// Standard bricks and plates omit `shape` (defaulting to 'block').
export const PIECE_SHAPES = Object.freeze([
  'block',
  'slope',
  'slope_inv',
  'round',
  'side_stud',
  'wheel_holder',
  'wheel',
  'tile',
  'turntable',
  'hinge_bar',
  'hinge_clip',
  'hinge_brick_base',
  'hinge_brick_top',
  'technic_brick',
  'ball_joint',
  'ball_socket',
  'clip_up',
  'slope_curved',
  'wedge',
  'technic_plate',
  'technic_axle',
  'technic_wheel',
  'technic_gear',
  'canopy',
  'energy_blade',
]);
export const PIECE_SHAPE_SET = new Set(PIECE_SHAPES);

export const SIDE_FACINGS = Object.freeze(['front', 'back', 'left', 'right']);
export const SIDE_FACING_SET = new Set(SIDE_FACINGS);

export const CORNER_FACINGS = Object.freeze([
  'back_left',
  'back_right',
  'front_left',
  'front_right',
]);
export const CORNER_FACING_SET = new Set(CORNER_FACINGS);

export const HOLDER_FACINGS = Object.freeze([...SIDE_FACINGS, 'down']);
export const HOLDER_FACING_SET = new Set(HOLDER_FACINGS);

export const ALLOWED_SLOPE_SIZES = new Set(['1x2', '1x3', '2x2', '2x3', '2x4']);
export const ALLOWED_TILE_SIZES = new Set(['1x1', '1x2', '1x3', '1x4', '1x6', '2x2', '2x3', '2x4']);
export const ALLOWED_HINGE_SIZES = new Set(['1x1', '1x2']);
export const ALLOWED_HINGE_BRICK_SIZES = new Set(['1x2']);
export const ALLOWED_TECHNIC_BRICK_SIZES = new Set(['1x2', '1x4', '1x6', '1x8', '1x10']);
export const TECHNIC_BRICK_VARIANTS = new Set(['liftarm']);
export const ALLOWED_TECHNIC_LIFTARM_SIZES = new Set([
  '1x2',
  '1x3',
  '1x4',
  '1x5',
  '1x6',
  '1x7',
  '1x8',
  '1x9',
  '1x10',
  '1x11',
  '1x13',
  '1x15',
]);
export const TILE_VARIANT_SET = new Set(['grille', 'danger', 'dial']);
export const SLOPE_VARIANT_SET = new Set(['gauge']);
export const ALLOWED_BALL_JOINT_SIZES = new Set(['1x2']);
export const ALLOWED_CLIP_UP_SIZES = new Set(['1x2']);
export const ALLOWED_CURVED_SLOPE_SIZES = new Set(['1x2', '1x4', '1x6', '2x2', '2x4']);
export const ALLOWED_WEDGE_SIZES = new Set(['2x4', '3x6', '3x8']);
export const ALLOWED_TECHNIC_PLATE_SIZES = new Set(['2x4', '2x6', '2x8']);
export const ROUND_VARIANT_SET = new Set(['barrel', 'cone']);
export const SUBASSEMBLY_JOINT_TYPES = Object.freeze(['technic_pin', 'hinge_click', 'ball_joint']);
export const SUBASSEMBLY_JOINT_TYPE_SET = new Set(SUBASSEMBLY_JOINT_TYPES);
export const BALL_JOINT_PROTRUSION = 0.28;
export const HINGE_BAR_UNCOUPLED_OFFSET = 0.26;
export const CLIP_UP_Z_OFFSET = 1.4;
export const TECHNIC_AXLE_VARIANTS = new Set(['pin', 'axle', 'pod', 'kickstand']);
export const TECHNIC_WHEEL_SPECS = Object.freeze({
  huge_4spoke: Object.freeze({
    radiusStuds: 3.1,
    radiusPlates: 7.75,
    width: 2.0,
    minZ: 6,
    label: 'Huge 4-spoke Technic wheel',
  }),
  white_6rib: Object.freeze({
    radiusStuds: 1.5,
    radiusPlates: 3.75,
    width: 1.6,
    minZ: 2,
    label: 'White 6-rib wheel',
  }),
  large_offroad: Object.freeze({
    radiusStuds: 1.9,
    radiusPlates: 4.75,
    width: 1.8,
    minZ: 3,
    label: 'Large off-road wheel',
  }),
  small_tread: Object.freeze({
    radiusStuds: 1.1,
    radiusPlates: 2.75,
    width: 1.2,
    minZ: 1,
    label: 'Small tread wheel',
  }),
  moto_5spoke: Object.freeze({
    radiusStuds: 5.8875,
    radiusPlates: 14.72,
    width: 2.75,
    contactHalfW: 0.6,
    minZ: 13,
    label: 'Large 5-spoke motorcycle wheel',
  }),
  balloon_6spoke: Object.freeze({
    radiusStuds: 3.5,
    radiusPlates: 8.75,
    width: 3.25,
    contactHalfW: 1.0,
    minZ: 7,
    label: 'White 6-spoke knobby rear wheel',
  }),
});
export const TECHNIC_GEAR_RADIUS_STUDS = 1.25;
export const TECHNIC_GEAR_RADIUS_PLATES = 3.125;
export const TECHNIC_GEAR_THICKNESS = 0.75;
export const ENERGY_BLADE_VARIANTS = new Set(['neon_blade', 'dragon_fin']);
export const NEON_BLADE_LEN = 7.2;
export const NEON_BLADE_HALF_WIDTH = 0.55;
export const NEON_BLADE_HALF_Z_PLATES = 1.2;
export const DRAGON_FIN_SWEEP_STUDS = 4.8;
export const DRAGON_FIN_RISE_PLATES = 8.5;
export const DRAGON_FIN_HALF_WIDTH = 0.175;
export const DRAGON_FIN_HEEL_BACK = 0.25;
export const TECHNIC_HOLE_Z_OFFSET = 1.8;

// Medium wheel with rubber tyre: ~3.2 studs diameter (8 plates tall) and 1.6 studs wide.
export const WHEEL_RADIUS = 1.6;
export const WHEEL_WIDTH = 1.6;
export const WHEEL_HEIGHT_PLATES = 8;

export function getPieceShape(piece) {
  return piece?.shape || 'block';
}

export function getClutchFamily() {
  return 'classic';
}

export function isSidewaysRound(piece) {
  return getPieceShape(piece) === 'round' && piece?.h === 1 && typeof piece?.facing === 'string';
}

export function isRoundCone(piece) {
  return getPieceShape(piece) === 'round' && piece?.variant === 'cone';
}

export function isWheel(piece) {
  return getPieceShape(piece) === 'wheel';
}

export function isWheelHolder(piece) {
  return getPieceShape(piece) === 'wheel_holder';
}

export function isFrontWheelFork(piece) {
  return isWheelHolder(piece) && piece?.facing === 'down';
}

export function isHingeBar(piece) {
  return getPieceShape(piece) === 'hinge_bar';
}

export function isHingeClip(piece) {
  return getPieceShape(piece) === 'hinge_clip';
}

export function isHingePiece(piece) {
  const shape = getPieceShape(piece);
  return shape === 'hinge_bar' || shape === 'hinge_clip';
}

export function isHingeBrickBase(piece) {
  return getPieceShape(piece) === 'hinge_brick_base';
}

export function isHingeBrickTop(piece) {
  return getPieceShape(piece) === 'hinge_brick_top';
}

export function isHingeBrickPiece(piece) {
  const shape = getPieceShape(piece);
  return shape === 'hinge_brick_base' || shape === 'hinge_brick_top';
}

// True when a same-grid hinge_brick_base (3937) and hinge_brick_top (3938) sit flush at 0 deg.
export function hingeBrickMatches(basePiece, topPiece) {
  if (!isHingeBrickBase(basePiece) || !isHingeBrickTop(topPiece)) return false;
  return (
    Number.isInteger(basePiece.x) &&
    Number.isInteger(basePiece.y) &&
    Number.isInteger(basePiece.z) &&
    Number.isInteger(basePiece.w) &&
    Number.isInteger(basePiece.d) &&
    Number.isInteger(topPiece.x) &&
    Number.isInteger(topPiece.y) &&
    Number.isInteger(topPiece.z) &&
    Number.isInteger(topPiece.w) &&
    Number.isInteger(topPiece.d) &&
    basePiece.x === topPiece.x &&
    basePiece.y === topPiece.y &&
    basePiece.w === topPiece.w &&
    basePiece.d === topPiece.d &&
    topPiece.z === basePiece.z + basePiece.h
  );
}

export function isBallJoint(piece) {
  return getPieceShape(piece) === 'ball_joint';
}

export function isBallSocket(piece) {
  return getPieceShape(piece) === 'ball_socket';
}

export function isBallJointPiece(piece) {
  const shape = getPieceShape(piece);
  return shape === 'ball_joint' || shape === 'ball_socket';
}

export function isClipUp(piece) {
  return getPieceShape(piece) === 'clip_up';
}

export function isWedge(piece) {
  return getPieceShape(piece) === 'wedge';
}

export function isTechnicBrick(piece) {
  return getPieceShape(piece) === 'technic_brick';
}

export function isTechnicLiftarm(piece) {
  return isTechnicBrick(piece) && piece?.variant === 'liftarm';
}

export function isTechnicPlate(piece) {
  return getPieceShape(piece) === 'technic_plate';
}

export function isTechnicAxle(piece) {
  return getPieceShape(piece) === 'technic_axle';
}

export function isTechnicWheel(piece) {
  return getPieceShape(piece) === 'technic_wheel';
}

export function isTechnicGear(piece) {
  return getPieceShape(piece) === 'technic_gear';
}

export function isEnergyBlade(piece) {
  return getPieceShape(piece) === 'energy_blade';
}

export function oppositeFacing(facing) {
  if (facing === 'front') return 'back';
  if (facing === 'back') return 'front';
  if (facing === 'left') return 'right';
  if (facing === 'right') return 'left';
  return null;
}

// Returns the integer number of overlapping perpendicular edge cells (0 if not coupled)
// between a 'hinge_bar' and a 'hinge_clip' sharing the same plate layer z with opposite facings.
export function hingeEdgeOverlap(barPiece, clipPiece) {
  if (!isHingeBar(barPiece) || !isHingeClip(clipPiece)) return 0;
  if (!SIDE_FACING_SET.has(barPiece?.facing) || clipPiece?.facing !== oppositeFacing(barPiece.facing)) {
    return 0;
  }
  if (
    !Number.isInteger(barPiece.x) ||
    !Number.isInteger(barPiece.y) ||
    !Number.isInteger(barPiece.z) ||
    !Number.isInteger(barPiece.w) ||
    !Number.isInteger(barPiece.d) ||
    !Number.isInteger(clipPiece.x) ||
    !Number.isInteger(clipPiece.y) ||
    !Number.isInteger(clipPiece.z) ||
    !Number.isInteger(clipPiece.w) ||
    !Number.isInteger(clipPiece.d)
  ) {
    return 0;
  }
  if (barPiece.z !== clipPiece.z) return 0;
  if (barPiece.facing === 'front') {
    if (clipPiece.y !== barPiece.y + barPiece.d) return 0;
    return Math.max(
      0,
      Math.min(barPiece.x + barPiece.w, clipPiece.x + clipPiece.w) - Math.max(barPiece.x, clipPiece.x)
    );
  }
  if (barPiece.facing === 'back') {
    if (clipPiece.y + clipPiece.d !== barPiece.y) return 0;
    return Math.max(
      0,
      Math.min(barPiece.x + barPiece.w, clipPiece.x + clipPiece.w) - Math.max(barPiece.x, clipPiece.x)
    );
  }
  if (barPiece.facing === 'left') {
    if (clipPiece.x + clipPiece.w !== barPiece.x) return 0;
    return Math.max(
      0,
      Math.min(barPiece.y + barPiece.d, clipPiece.y + clipPiece.d) - Math.max(barPiece.y, clipPiece.y)
    );
  }
  if (barPiece.facing === 'right') {
    if (clipPiece.x !== barPiece.x + barPiece.w) return 0;
    return Math.max(
      0,
      Math.min(barPiece.y + barPiece.d, clipPiece.y + clipPiece.d) - Math.max(barPiece.y, clipPiece.y)
    );
  }
  return 0;
}

export function hingeEdgeMatches(barPiece, clipPiece) {
  return hingeEdgeOverlap(barPiece, clipPiece) >= 1;
}

// Cells [x, y, z] immediately outside a hinge piece's facing edge where its bar or clip projects.
export function getHingeFacingCells(piece) {
  if (!isHingePiece(piece) || !SIDE_FACING_SET.has(piece?.facing)) return [];
  const cells = [];
  if (piece.facing === 'front') {
    for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y + piece.d, piece.z]);
  } else if (piece.facing === 'back') {
    for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y - 1, piece.z]);
  } else if (piece.facing === 'left') {
    for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x - 1, piece.y + dy, piece.z]);
  } else if (piece.facing === 'right') {
    for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x + piece.w, piece.y + dy, piece.z]);
  }
  return cells;
}

// Returns the integer number of overlapping perpendicular edge cells (0 if not coupled)
// between a 'ball_joint' and a 'ball_socket' sharing the same plate layer z with opposite facings.
export function ballJointEdgeOverlap(ballPiece, socketPiece) {
  if (!isBallJoint(ballPiece) || !isBallSocket(socketPiece)) return 0;
  if (!SIDE_FACING_SET.has(ballPiece?.facing) || socketPiece?.facing !== oppositeFacing(ballPiece.facing)) {
    return 0;
  }
  if (
    !Number.isInteger(ballPiece.x) ||
    !Number.isInteger(ballPiece.y) ||
    !Number.isInteger(ballPiece.z) ||
    !Number.isInteger(ballPiece.w) ||
    !Number.isInteger(ballPiece.d) ||
    !Number.isInteger(socketPiece.x) ||
    !Number.isInteger(socketPiece.y) ||
    !Number.isInteger(socketPiece.z) ||
    !Number.isInteger(socketPiece.w) ||
    !Number.isInteger(socketPiece.d)
  ) {
    return 0;
  }
  if (ballPiece.z !== socketPiece.z) return 0;
  if (ballPiece.facing === 'front') {
    if (socketPiece.y !== ballPiece.y + ballPiece.d) return 0;
    return Math.max(
      0,
      Math.min(ballPiece.x + ballPiece.w, socketPiece.x + socketPiece.w) -
        Math.max(ballPiece.x, socketPiece.x)
    );
  }
  if (ballPiece.facing === 'back') {
    if (socketPiece.y + socketPiece.d !== ballPiece.y) return 0;
    return Math.max(
      0,
      Math.min(ballPiece.x + ballPiece.w, socketPiece.x + socketPiece.w) -
        Math.max(ballPiece.x, socketPiece.x)
    );
  }
  if (ballPiece.facing === 'left') {
    if (socketPiece.x + socketPiece.w !== ballPiece.x) return 0;
    return Math.max(
      0,
      Math.min(ballPiece.y + ballPiece.d, socketPiece.y + socketPiece.d) -
        Math.max(ballPiece.y, socketPiece.y)
    );
  }
  if (ballPiece.facing === 'right') {
    if (socketPiece.x !== ballPiece.x + ballPiece.w) return 0;
    return Math.max(
      0,
      Math.min(ballPiece.y + ballPiece.d, socketPiece.y + socketPiece.d) -
        Math.max(ballPiece.y, socketPiece.y)
    );
  }
  return 0;
}

export function ballJointMatches(ballPiece, socketPiece) {
  return ballJointEdgeOverlap(ballPiece, socketPiece) >= 1;
}

// Cells [x, y, z] immediately outside a ball_joint or ball_socket facing edge.
export function getBallJointFacingCells(piece) {
  if (!isBallJointPiece(piece) || !SIDE_FACING_SET.has(piece?.facing)) return [];
  const cells = [];
  if (piece.facing === 'front') {
    for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y + piece.d, piece.z]);
  } else if (piece.facing === 'back') {
    for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y - 1, piece.z]);
  } else if (piece.facing === 'left') {
    for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x - 1, piece.y + dy, piece.z]);
  } else if (piece.facing === 'right') {
    for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x + piece.w, piece.y + dy, piece.z]);
  }
  return cells;
}

// Exact [wx, wy] cells of a 3x8 (16 cells: 3,3,2,2,2,2,1,1), 3x6 (12 cells: 3,3,2,2,1,1),
// or 2x4 (6 cells: 2,2,1,1) wedge plate, tapering toward `facing`. Canonical 'front' keeps
// straight inner edge at lx = 0 for side:'right' and mirrors across width for side:'left';
// rotated rigidly around Z for all four SIDE_FACINGS.
export function getWedgeCells(piece) {
  if (!isWedge(piece) || !SIDE_FACING_SET.has(piece?.facing)) return [];
  if (
    !Number.isInteger(piece?.x) ||
    !Number.isInteger(piece?.y) ||
    !Number.isInteger(piece?.w) ||
    !Number.isInteger(piece?.d)
  ) {
    return [];
  }
  const alongY = piece.facing === 'front' || piece.facing === 'back';
  const width = alongY ? piece.w : piece.d;
  const length = alongY ? piece.d : piece.w;
  let rowWidths = null;
  if (width === 3 && length === 8) {
    rowWidths = [3, 3, 2, 2, 2, 2, 1, 1];
  } else if (width === 3 && length === 6) {
    rowWidths = [3, 3, 2, 2, 1, 1];
  } else if (width === 2 && length === 4) {
    rowWidths = [2, 2, 1, 1];
  } else {
    return [];
  }
  const isLeftSide = piece.side === 'left';
  const cells = [];
  for (let v = 0; v < length; v += 1) {
    const rw = rowWidths[v];
    const uStart = isLeftSide ? width - rw : 0;
    for (let k = 0; k < rw; k += 1) {
      const u = uStart + k;
      if (piece.facing === 'front') {
        cells.push([piece.x + u, piece.y + v]);
      } else if (piece.facing === 'back') {
        cells.push([piece.x + (width - 1 - u), piece.y + (length - 1 - v)]);
      } else if (piece.facing === 'right') {
        cells.push([piece.x + v, piece.y + (width - 1 - u)]);
      } else if (piece.facing === 'left') {
        cells.push([piece.x + (length - 1 - v), piece.y + u]);
      }
    }
  }
  return cells;
}

// Through-hole descriptors for a classic h = 3 Technic brick.
// Holes sit between adjacent studs (1 hole for 1x2, 3 for 1x4, 7 for 1x8, etc.) at z + 1.8 plates.
export function getTechnicBrickHoles(piece) {
  if (!isTechnicBrick(piece) || piece?.h !== 3) return [];
  if (
    !Number.isInteger(piece.x) ||
    !Number.isInteger(piece.y) ||
    !Number.isInteger(piece.z) ||
    !Number.isInteger(piece.w) ||
    !Number.isInteger(piece.d)
  ) {
    return [];
  }
  const holes = [];
  const zCenter = piece.z + TECHNIC_HOLE_Z_OFFSET;
  if (piece.w === 1 && piece.d >= 2) {
    for (let dy = 1; dy < piece.d; dy += 1) {
      holes.push({
        axis: 'x',
        x0: piece.x,
        x1: piece.x + 1,
        cy: piece.y + dy,
        z: piece.z,
        zCenter,
      });
    }
  } else if (piece.d === 1 && piece.w >= 2) {
    for (let dx = 1; dx < piece.w; dx += 1) {
      holes.push({
        axis: 'y',
        y0: piece.y,
        y1: piece.y + 1,
        cx: piece.x + dx,
        z: piece.z,
        zCenter,
      });
    }
  }
  return holes;
}

// Vertical through-hole descriptors for a classic h = 1 Technic hole plate (2x4, 2x6, 2x8).
// Holes sit along the midline between adjacent stud pairs (3 for 2x4, 5 for 2x6, 7 for 2x8).
export function getTechnicPlateHoles(piece) {
  if (!isTechnicPlate(piece) || piece?.h !== 1) return [];
  if (
    !Number.isInteger(piece.x) ||
    !Number.isInteger(piece.y) ||
    !Number.isInteger(piece.z) ||
    !Number.isInteger(piece.w) ||
    !Number.isInteger(piece.d)
  ) {
    return [];
  }
  const holes = [];
  const z0 = piece.z;
  const z1 = piece.z + 1;
  const zCenter = piece.z + 0.5;
  if (piece.w === 2 && piece.d >= 2) {
    for (let dy = 1; dy < piece.d; dy += 1) {
      holes.push({
        axis: 'z',
        cx: piece.x + 1,
        cy: piece.y + dy,
        z0,
        z1,
        z: piece.z,
        zCenter,
      });
    }
  } else if (piece.d === 2 && piece.w >= 2) {
    for (let dx = 1; dx < piece.w; dx += 1) {
      holes.push({
        axis: 'z',
        cx: piece.x + dx,
        cy: piece.y + 1,
        z0,
        z1,
        z: piece.z,
        zCenter,
      });
    }
  }
  return holes;
}

// Unified hole descriptors (with 3D LEGO-unit center, axis direction, and segment endpoints)
// for both horizontal-hole technic_brick and vertical-hole technic_plate pieces.
export function getTechnicPieceHoles(piece) {
  if (isTechnicBrick(piece)) {
    return getTechnicBrickHoles(piece).map((h) => {
      if (h.axis === 'x') {
        return {
          ...h,
          axisDir: [1, 0, 0],
          centerLego: [h.x0 + 0.5, h.cy, h.zCenter],
          segStartLego: [h.x0, h.cy, h.zCenter],
          segEndLego: [h.x1, h.cy, h.zCenter],
        };
      }
      return {
        ...h,
        axisDir: [0, 1, 0],
        centerLego: [h.cx, h.y0 + 0.5, h.zCenter],
        segStartLego: [h.cx, h.y0, h.zCenter],
        segEndLego: [h.cx, h.y1, h.zCenter],
      };
    });
  }
  if (isTechnicPlate(piece)) {
    return getTechnicPlateHoles(piece).map((h) => ({
      ...h,
      axisDir: [0, 0, 1],
      centerLego: [h.cx, h.cy, h.zCenter],
      segStartLego: [h.cx, h.cy, h.z0],
      segEndLego: [h.cx, h.cy, h.z1],
    }));
  }
  return [];
}

export function getTechnicAxleInfo(piece) {
  if (!isTechnicAxle(piece) || (piece?.axis !== 'x' && piece?.axis !== 'y' && piece?.axis !== 'z')) {
    return null;
  }
  if (
    !Number.isInteger(piece.x) ||
    !Number.isInteger(piece.y) ||
    !Number.isInteger(piece.z) ||
    !Number.isInteger(piece.w) ||
    !Number.isInteger(piece.d) ||
    !Number.isInteger(piece.h)
  ) {
    return null;
  }
  const variant = piece.variant || 'axle';
  if (piece.axis === 'z') {
    return {
      axis: 'z',
      variant,
      cx: piece.x,
      cy: piece.y,
      z0: piece.z,
      z1: piece.z + piece.h,
      z: piece.z,
      zCenter: piece.z + piece.h / 2,
      len: piece.h,
    };
  }
  const zCenter = piece.z + TECHNIC_HOLE_Z_OFFSET;
  if (piece.axis === 'x') {
    return {
      axis: 'x',
      variant,
      x0: piece.x,
      x1: piece.x + piece.w,
      cy: piece.y,
      z: piece.z,
      zCenter,
      len: piece.w,
    };
  }
  return {
    axis: 'y',
    variant,
    y0: piece.y,
    y1: piece.y + piece.d,
    cx: piece.x,
    z: piece.z,
    zCenter,
    len: piece.d,
  };
}

export function technicAxleMatchesBrick(axle, brick) {
  const ai = getTechnicAxleInfo(axle);
  if (!ai || ai.axis === 'z' || !isTechnicBrick(brick) || ai.z !== brick.z) return false;
  for (const hole of getTechnicBrickHoles(brick)) {
    if (hole.axis !== ai.axis) continue;
    if (ai.axis === 'x') {
      if (hole.cy === ai.cy && hole.x0 >= ai.x0 && hole.x1 <= ai.x1) return true;
    } else if (hole.cx === ai.cx && hole.y0 >= ai.y0 && hole.y1 <= ai.y1) {
      return true;
    }
  }
  return false;
}

export function technicAxleMatchesPlate(axle, plate) {
  const ai = getTechnicAxleInfo(axle);
  if (!ai || ai.axis !== 'z' || !isTechnicPlate(plate)) return false;
  for (const hole of getTechnicPlateHoles(plate)) {
    if (hole.cx === ai.cx && hole.cy === ai.cy && hole.z0 >= ai.z0 && hole.z1 <= ai.z1) {
      return true;
    }
  }
  return false;
}

// Perpendicular Technic connector (LEGO 6536): a horizontal smooth pod mounted directly at an
// endpoint onto a perpendicular structural cross-axle at matching z.
export function technicPodMatchesAxle(pod, axle) {
  const pi = getTechnicAxleInfo(pod);
  const ai = getTechnicAxleInfo(axle);
  if (!pi || !ai || pi.variant !== 'pod' || ai.variant !== 'axle' || pi.z !== ai.z) return false;
  if (pi.axis === 'y' && ai.axis === 'x') {
    return (
      (pi.y0 === ai.cy || pi.y1 === ai.cy) &&
      pi.cx >= ai.x0 &&
      pi.cx <= ai.x1
    );
  }
  if (pi.axis === 'x' && ai.axis === 'y') {
    return (
      (pi.x0 === ai.cx || pi.x1 === ai.cx) &&
      pi.cy >= ai.y0 &&
      pi.cy <= ai.y1
    );
  }
  return false;
}

// Geometry descriptor for a sleek thin Technic kickstand rod + rounded foot pad mounted on a
// horizontal Technic brick/liftarm pin hole at z in 3..9 plates, leaning ~19.3 deg to z = 0.
export function getTechnicKickstandInfo(piece, brickSystem = 'classic') {
  const ai = getTechnicAxleInfo(piece);
  if (!ai || ai.variant !== 'kickstand' || (ai.axis !== 'x' && ai.axis !== 'y')) return null;
  const ph = getBrickMetrics(brickSystem).plateHeightRatio || PLATE_HEIGHT_RATIO;
  const facing = SIDE_FACING_SET.has(piece.facing)
    ? piece.facing
    : ai.axis === 'x'
      ? 'left'
      : 'back';
  const [fx, fy] = facingOffset(facing);
  const topX =
    ai.axis === 'x'
      ? facing === 'left'
        ? ai.x0 + 0.25
        : facing === 'right'
          ? ai.x1 - 0.25
          : (ai.x0 + ai.x1) / 2
      : ai.cx;
  const topY =
    ai.axis === 'y'
      ? facing === 'back'
        ? ai.y0 + 0.25
        : facing === 'front'
          ? ai.y1 - 0.25
          : (ai.y0 + ai.y1) / 2
      : ai.cy;
  const topZPlates = ai.zCenter;
  const dropStuds = Math.max(0.4, topZPlates * ph);
  const leanStuds = dropStuds * 0.35;
  const footX = topX + fx * leanStuds;
  const footY = topY + fy * leanStuds;
  return {
    ...ai,
    facing,
    topX,
    topY,
    topZPlates,
    footX,
    footY,
    footZPlates: 0,
    dropStuds,
    leanStuds,
    rPin: 0.28,
    rRod: 0.22,
    rFoot: 0.34,
  };
}

// Local LEGO [cx, cy, cz_plates] towball / C-cup center matching LegoViewer3D's uncoupled 0.28-stud protrusion.
export function getBallJointCenter(piece) {
  if (!isBallJointPiece(piece) || !SIDE_FACING_SET.has(piece?.facing)) return null;
  if (
    !Number.isInteger(piece.x) ||
    !Number.isInteger(piece.y) ||
    !Number.isInteger(piece.z) ||
    !Number.isInteger(piece.w) ||
    !Number.isInteger(piece.d)
  ) {
    return null;
  }
  const zCenter = piece.z + 0.5;
  if (piece.facing === 'right') {
    return [piece.x + piece.w + BALL_JOINT_PROTRUSION, piece.y + piece.d / 2, zCenter];
  }
  if (piece.facing === 'left') {
    return [piece.x - BALL_JOINT_PROTRUSION, piece.y + piece.d / 2, zCenter];
  }
  if (piece.facing === 'front') {
    return [piece.x + piece.w / 2, piece.y + piece.d + BALL_JOINT_PROTRUSION, zCenter];
  }
  if (piece.facing === 'back') {
    return [piece.x + piece.w / 2, piece.y - BALL_JOINT_PROTRUSION, zCenter];
  }
  return null;
}

// Local LEGO hinge axis descriptor { centerLego, axis, axisDir, segStartLego, segEndLego } for
// hinge_bar, hinge_clip, and clip_up joints. When hinge_bar mates with hinge_clip, bar and clip
// sit on the facing seam edge (offset 0); when hinge_bar mates with clip_up, the bar sits at
// +HINGE_BAR_UNCOUPLED_OFFSET (0.26) matching LegoViewer3D and clasps clip_up at z + CLIP_UP_Z_OFFSET (1.4).
export function getHingeJointInfo(piece, partnerShape = null) {
  const shape = getPieceShape(piece);
  if (
    !Number.isInteger(piece?.x) ||
    !Number.isInteger(piece?.y) ||
    !Number.isInteger(piece?.z) ||
    !Number.isInteger(piece?.w) ||
    !Number.isInteger(piece?.d)
  ) {
    return null;
  }
  if (shape === 'hinge_brick_base' || shape === 'hinge_brick_top') {
    const zCenter = shape === 'hinge_brick_base' ? piece.z + piece.h : piece.z;
    const cx = piece.x + piece.w / 2;
    const cy = piece.y + piece.d / 2;
    // Rocker pivot axis runs across the 1-stud width, perpendicular to the 2-stud length.
    if (piece.d > piece.w) {
      return {
        axis: 'x',
        axisDir: [1, 0, 0],
        centerLego: [cx, cy, zCenter],
        segStartLego: [piece.x, cy, zCenter],
        segEndLego: [piece.x + piece.w, cy, zCenter],
      };
    }
    return {
      axis: 'y',
      axisDir: [0, 1, 0],
      centerLego: [cx, cy, zCenter],
      segStartLego: [cx, piece.y, zCenter],
      segEndLego: [cx, piece.y + piece.d, zCenter],
    };
  }
  if (!SIDE_FACING_SET.has(piece?.facing)) {
    return null;
  }
  if (shape === 'clip_up') {
    const zCenter = piece.z + CLIP_UP_Z_OFFSET;
    const cx = piece.x + piece.w / 2;
    const cy = piece.y + piece.d / 2;
    if (piece.facing === 'front' || piece.facing === 'back') {
      return {
        axis: 'y',
        axisDir: [0, 1, 0],
        centerLego: [cx, cy, zCenter],
        segStartLego: [cx, piece.y, zCenter],
        segEndLego: [cx, piece.y + piece.d, zCenter],
      };
    }
    return {
      axis: 'x',
      axisDir: [1, 0, 0],
      centerLego: [cx, cy, zCenter],
      segStartLego: [piece.x, cy, zCenter],
      segEndLego: [piece.x + piece.w, cy, zCenter],
    };
  }
  if (shape !== 'hinge_bar' && shape !== 'hinge_clip') return null;
  const outOff = shape === 'hinge_bar' && partnerShape === 'clip_up' ? HINGE_BAR_UNCOUPLED_OFFSET : 0;
  const zCenter = piece.z + 0.5;
  if (piece.facing === 'front') {
    const y = piece.y + piece.d + outOff;
    return {
      axis: 'x',
      axisDir: [1, 0, 0],
      centerLego: [piece.x + piece.w / 2, y, zCenter],
      segStartLego: [piece.x, y, zCenter],
      segEndLego: [piece.x + piece.w, y, zCenter],
    };
  }
  if (piece.facing === 'back') {
    const y = piece.y - outOff;
    return {
      axis: 'x',
      axisDir: [1, 0, 0],
      centerLego: [piece.x + piece.w / 2, y, zCenter],
      segStartLego: [piece.x, y, zCenter],
      segEndLego: [piece.x + piece.w, y, zCenter],
    };
  }
  if (piece.facing === 'right') {
    const x = piece.x + piece.w + outOff;
    return {
      axis: 'y',
      axisDir: [0, 1, 0],
      centerLego: [x, piece.y + piece.d / 2, zCenter],
      segStartLego: [x, piece.y, zCenter],
      segEndLego: [x, piece.y + piece.d, zCenter],
    };
  }
  const x = piece.x - outOff;
  return {
    axis: 'y',
    axisDir: [0, 1, 0],
    centerLego: [x, piece.y + piece.d / 2, zCenter],
    segStartLego: [x, piece.y, zCenter],
    segEndLego: [x, piece.y + piece.d, zCenter],
  };
}

export function getTechnicWheelInfo(piece) {
  if (!isTechnicWheel(piece) || (piece?.axis !== 'x' && piece?.axis !== 'y')) return null;
  if (typeof piece?.variant !== 'string' || !Object.hasOwn(TECHNIC_WHEEL_SPECS, piece.variant)) {
    return null;
  }
  if (
    !Number.isInteger(piece.x) ||
    !Number.isInteger(piece.y) ||
    !Number.isInteger(piece.z) ||
    !Number.isInteger(piece.w) ||
    !Number.isInteger(piece.d)
  ) {
    return null;
  }
  const spec = TECHNIC_WHEEL_SPECS[piece.variant];
  return {
    ...spec,
    variant: piece.variant,
    axis: piece.axis,
    cx: piece.axis === 'x' ? piece.x + piece.w / 2 : piece.x,
    cy: piece.axis === 'x' ? piece.y : piece.y + piece.d / 2,
    z: piece.z,
    cz: piece.z + TECHNIC_HOLE_Z_OFFSET,
    rimColor: piece.rimColor || 'white',
  };
}

export function isTechnicWheelGrounded(piece) {
  const info = getTechnicWheelInfo(piece);
  return Boolean(info && Math.abs(info.cz - info.radiusPlates) <= 0.25);
}

export function getTechnicGearInfo(piece) {
  if (!isTechnicGear(piece) || (piece?.axis !== 'x' && piece?.axis !== 'y')) return null;
  if (!Number.isInteger(piece.x) || !Number.isInteger(piece.y) || !Number.isInteger(piece.z)) {
    return null;
  }
  return {
    axis: piece.axis,
    cx: piece.axis === 'x' ? piece.x + 0.5 : piece.x,
    cy: piece.axis === 'x' ? piece.y : piece.y + 0.5,
    z: piece.z,
    cz: piece.z + TECHNIC_HOLE_Z_OFFSET,
    radiusStuds: TECHNIC_GEAR_RADIUS_STUDS,
    radiusPlates: TECHNIC_GEAR_RADIUS_PLATES,
    thickness: TECHNIC_GEAR_THICKNESS,
  };
}

export function technicWheelMatchesAxle(wheel, axle) {
  const wi = getTechnicWheelInfo(wheel);
  const ai = getTechnicAxleInfo(axle);
  if (
    !wi ||
    !ai ||
    ai.variant === 'pod' ||
    ai.variant === 'kickstand' ||
    wi.axis !== ai.axis ||
    wi.z !== ai.z
  ) {
    return false;
  }
  if (wi.axis === 'x') {
    return wi.cy === ai.cy && wi.cx > ai.x0 && wi.cx < ai.x1;
  }
  return wi.cx === ai.cx && wi.cy > ai.y0 && wi.cy < ai.y1;
}

export function technicGearMatchesAxle(gear, axle) {
  const gi = getTechnicGearInfo(gear);
  const ai = getTechnicAxleInfo(axle);
  if (
    !gi ||
    !ai ||
    ai.variant === 'pod' ||
    ai.variant === 'kickstand' ||
    gi.axis !== ai.axis ||
    gi.z !== ai.z
  ) {
    return false;
  }
  if (gi.axis === 'x') {
    return gi.cy === ai.cy && gi.cx > ai.x0 && gi.cx < ai.x1;
  }
  return gi.cx === ai.cx && gi.cy > ai.y0 && gi.cy < ai.y1;
}

export function getEnergyBladeBounds(piece) {
  if (!isEnergyBlade(piece) || !SIDE_FACING_SET.has(piece?.facing)) return null;
  if (piece.variant === 'neon_blade') {
    const cz = piece.z + TECHNIC_HOLE_Z_OFFSET;
    const len = NEON_BLADE_LEN;
    const hw = NEON_BLADE_HALF_WIDTH;
    const hz = NEON_BLADE_HALF_Z_PLATES;
    if (piece.facing === 'front') {
      return { x0: piece.x - hw, x1: piece.x + hw, y0: piece.y, y1: piece.y + len, z0: cz - hz, z1: cz + hz };
    }
    if (piece.facing === 'back') {
      return { x0: piece.x - hw, x1: piece.x + hw, y0: piece.y - len, y1: piece.y, z0: cz - hz, z1: cz + hz };
    }
    if (piece.facing === 'right') {
      return { x0: piece.x, x1: piece.x + len, y0: piece.y - hw, y1: piece.y + hw, z0: cz - hz, z1: cz + hz };
    }
    if (piece.facing === 'left') {
      return { x0: piece.x - len, x1: piece.x, y0: piece.y - hw, y1: piece.y + hw, z0: cz - hz, z1: cz + hz };
    }
  }
  if (piece.variant === 'dragon_fin') {
    const hx = piece.x + piece.w / 2;
    const hy = piece.y + piece.d / 2;
    const hz = piece.z + CLIP_UP_Z_OFFSET;
    const hw = DRAGON_FIN_HALF_WIDTH;
    const heel = DRAGON_FIN_HEEL_BACK;
    const len = DRAGON_FIN_SWEEP_STUDS;
    const rise = DRAGON_FIN_RISE_PLATES;
    if (piece.facing === 'front') {
      return { x0: hx - hw, x1: hx + hw, y0: hy - heel, y1: hy + len, z0: hz, z1: hz + rise };
    }
    if (piece.facing === 'back') {
      return { x0: hx - hw, x1: hx + hw, y0: hy - len, y1: hy + heel, z0: hz, z1: hz + rise };
    }
    if (piece.facing === 'right') {
      return { x0: hx - heel, x1: hx + len, y0: hy - hw, y1: hy + hw, z0: hz, z1: hz + rise };
    }
    if (piece.facing === 'left') {
      return { x0: hx - len, x1: hx + heel, y0: hy - hw, y1: hy + hw, z0: hz, z1: hz + rise };
    }
  }
  return null;
}

export function energyBladeMatchesMount(blade, host) {
  if (!isEnergyBlade(blade) || !SIDE_FACING_SET.has(blade?.facing)) return false;
  if (blade.variant === 'neon_blade') {
    if (isTechnicBrick(host) && host.z === blade.z) {
      for (const hole of getTechnicBrickHoles(host)) {
        if (blade.facing === 'front' && hole.axis === 'y' && hole.cx === blade.x && host.y + host.d === blade.y) {
          return true;
        }
        if (blade.facing === 'back' && hole.axis === 'y' && hole.cx === blade.x && host.y === blade.y) {
          return true;
        }
        if (blade.facing === 'right' && hole.axis === 'x' && hole.cy === blade.y && host.x + host.w === blade.x) {
          return true;
        }
        if (blade.facing === 'left' && hole.axis === 'x' && hole.cy === blade.y && host.x === blade.x) {
          return true;
        }
      }
      return false;
    }
    const ai = getTechnicAxleInfo(host);
    if (ai && ai.variant === 'axle' && ai.z === blade.z) {
      if ((blade.facing === 'front' || blade.facing === 'back') && ai.axis === 'x') {
        return blade.y === ai.cy && blade.x >= ai.x0 && blade.x <= ai.x1;
      }
      if ((blade.facing === 'left' || blade.facing === 'right') && ai.axis === 'y') {
        return blade.x === ai.cx && blade.y >= ai.y0 && blade.y <= ai.y1;
      }
    }
    return false;
  }
  if (blade.variant === 'dragon_fin') {
    return (
      isClipUp(host) &&
      host.z === blade.z &&
      host.x === blade.x &&
      host.y === blade.y &&
      host.w === blade.w &&
      host.d === blade.d &&
      host.facing === blade.facing
    );
  }
  return false;
}

export function occupiesGridVoxels(piece) {
  const shape = getPieceShape(piece);
  if (
    shape === 'wheel' ||
    shape === 'technic_axle' ||
    shape === 'technic_wheel' ||
    shape === 'technic_gear' ||
    shape === 'energy_blade'
  ) {
    return false;
  }
  if (isSidewaysRound(piece)) return false;
  return true;
}

export function facingOffset(facing) {
  if (facing === 'front') return [0, 1];
  if (facing === 'back') return [0, -1];
  if (facing === 'left') return [-1, 0];
  if (facing === 'right') return [1, 0];
  return [0, 0];
}

// Plain-English name for a piece kind (used on Parts List and piece cards).
export function pieceKindLabel(piece, brickSystem = 'classic') {
  const shape = getPieceShape(piece);
  if (shape === 'block') return `${sizeLabel(piece.w, piece.d)} ${typeLabel(piece.h, brickSystem)}`;
  if (shape === 'slope') {
    return piece.variant === 'gauge'
      ? `Printed gauge slope ${sizeLabel(piece.w, piece.d)}`
      : `Slope ${sizeLabel(piece.w, piece.d)}`;
  }
  if (shape === 'slope_inv') return `Upside-down slope ${sizeLabel(piece.w, piece.d)}`;
  if (shape === 'slope_curved') return `Curved slope ${sizeLabel(piece.w, piece.d)}`;
  if (shape === 'wedge') {
    return `${piece.side === 'left' ? 'Left' : 'Right'} wedge plate ${sizeLabel(piece.w, piece.d)}`;
  }
  if (shape === 'round') {
    if (piece.w === 2 && piece.d === 2) {
      if (piece.variant === 'barrel') return '2×2 turbine barrel';
      if (piece.variant === 'cone') return '2×2 nose cone';
      return piece.h === 3 ? '2×2 round brick' : '2×2 round plate';
    }
    return piece.h === 3 ? 'Round brick' : 'Round dot';
  }
  if (shape === 'tile') {
    const sz = sizeLabel(piece.w, piece.d);
    if (piece.variant === 'grille') return `${sz} grille tile`;
    if (piece.variant === 'danger') return `${sz} hazard tile`;
    if (piece.variant === 'dial') return `${sz} dial tile`;
    return `${sz} smooth tile`;
  }
  if (shape === 'turntable') return '2×2 swivel turntable';
  if (shape === 'hinge_bar') return `${sizeLabel(piece.w, piece.d)} bar hinge plate`;
  if (shape === 'hinge_clip') return `${sizeLabel(piece.w, piece.d)} clip hinge plate`;
  if (shape === 'hinge_brick_base') return `${sizeLabel(piece.w, piece.d)} hinge brick base`;
  if (shape === 'hinge_brick_top') return `${sizeLabel(piece.w, piece.d)} hinge brick top`;
  if (shape === 'ball_joint') return `${sizeLabel(piece.w, piece.d)} ball-joint plate`;
  if (shape === 'ball_socket') return `${sizeLabel(piece.w, piece.d)} ball-socket plate`;
  if (shape === 'clip_up') return `${sizeLabel(piece.w, piece.d)} top-clip plate`;
  if (shape === 'technic_brick') {
    return piece.variant === 'liftarm'
      ? `${sizeLabel(piece.w, piece.d)} Technic liftarm`
      : `Technic ${sizeLabel(piece.w, piece.d)} pin brick`;
  }
  if (shape === 'technic_plate') return `Technic ${sizeLabel(piece.w, piece.d)} hole plate`;
  if (shape === 'technic_axle') {
    const len =
      piece.axis === 'z'
        ? Math.max(2, Math.round(piece.h * PLATE_HEIGHT_RATIO))
        : piece.axis === 'y'
          ? piece.d
          : piece.w;
    if (piece.variant === 'pin') return len === 3 ? 'Technic 3L pin' : 'Technic pin';
    if (piece.variant === 'pod') return `Technic ${len}L smooth pod`;
    if (piece.variant === 'kickstand') return 'Technic kickstand';
    return `Technic ${len}L axle`;
  }
  if (shape === 'technic_wheel') {
    const spec =
      typeof piece.variant === 'string' && Object.hasOwn(TECHNIC_WHEEL_SPECS, piece.variant)
        ? TECHNIC_WHEEL_SPECS[piece.variant]
        : null;
    return spec ? spec.label : 'Technic wheel';
  }
  if (shape === 'technic_gear') return 'Technic bevel gear';
  if (shape === 'canopy') return `Cockpit canopy ${sizeLabel(piece.w, piece.d)}`;
  if (shape === 'energy_blade') {
    return piece.variant === 'dragon_fin' ? 'Dragon wing blade' : 'Energy blade';
  }
  if (shape === 'side_stud') return 'Side-stud brick';
  if (shape === 'wheel') return 'Wheel';
  if (shape === 'wheel_holder') {
    return piece.facing === 'down' ? 'Front wheel fork' : 'Wheel holder';
  }
  return `${sizeLabel(piece.w, piece.d)} ${typeLabel(piece.h, brickSystem)}`;
}

// Physical part key: ignores orientation/facing so rotated pieces of the same physical part group together.
// A downward front wheel fork is a distinct physical part from a side-pin wheel holder.
export function pieceGroupKey(piece, brickSystem = 'classic') {
  const shape = getPieceShape(piece);
  const sz = sizeLabel(piece.w, piece.d);
  if (shape === 'block') return `${piece.color}|${typeLabel(piece.h, brickSystem)}|${sz}`;
  if (shape === 'slope') {
    return piece.variant ? `${piece.color}|slope|${piece.variant}|${sz}` : `${piece.color}|slope|${sz}`;
  }
  if (shape === 'slope_inv') {
    return `${piece.color}|${shape}|${sz}`;
  }
  if (shape === 'slope_curved') {
    return `${piece.color}|slope_curved|${piece.h}|${sz}`;
  }
  if (shape === 'wedge') {
    return `${piece.color}|wedge|${piece.side || 'right'}|${sz}`;
  }
  if (shape === 'round') {
    if (piece.w === 2 && piece.d === 2) {
      return piece.variant
        ? `${piece.color}|round|${piece.variant}|${sz}|${piece.h}`
        : `${piece.color}|round|${sz}|${piece.h}`;
    }
    return `${piece.color}|round|${piece.h}`;
  }
  if (shape === 'tile') {
    return `${piece.color}|tile|${piece.variant || 'smooth'}|${sz}`;
  }
  if (shape === 'turntable') return `${piece.color}|turntable`;
  if (shape === 'technic_brick') {
    return piece.variant
      ? `${piece.color}|technic_brick|${piece.variant}|${sz}`
      : `${piece.color}|technic_brick|${sz}`;
  }
  if (
    shape === 'hinge_bar' ||
    shape === 'hinge_clip' ||
    shape === 'hinge_brick_base' ||
    shape === 'hinge_brick_top' ||
    shape === 'ball_joint' ||
    shape === 'ball_socket' ||
    shape === 'clip_up' ||
    shape === 'technic_plate' ||
    shape === 'canopy'
  ) {
    return `${piece.color}|${shape}|${sz}`;
  }
  if (shape === 'technic_axle') {
    const len =
      piece.axis === 'z'
        ? piece.variant === 'pin'
          ? 2
          : Math.max(2, Math.round(piece.h * PLATE_HEIGHT_RATIO))
        : piece.axis === 'y'
          ? piece.d
          : piece.w;
    return `${piece.color}|technic_axle|${piece.variant || 'axle'}|${len}`;
  }
  if (shape === 'technic_wheel') {
    return `${piece.color}|technic_wheel|${piece.variant || 'default'}|${piece.rimColor || ''}`;
  }
  if (shape === 'technic_gear') {
    return `${piece.color}|technic_gear|${piece.variant || 'bevel_20'}`;
  }
  if (shape === 'energy_blade') {
    return `${piece.color}|energy_blade|${piece.variant || 'neon_blade'}`;
  }
  if (shape === 'side_stud') return `${piece.color}|side_stud`;
  if (shape === 'wheel') return `${piece.color}|wheel`;
  if (shape === 'wheel_holder') {
    return piece.facing === 'down'
      ? `${piece.color}|wheel_holder|down`
      : `${piece.color}|wheel_holder`;
  }
  return `${piece.color}|${shape}|${piece.h}|${sz}`;
}

// Stable checklist storage ID. Keeps the original format for standard classic bricks and plates so
// saved child checklists keep working unchanged.
export function pieceChecklistId(piece, brickSystem = 'classic') {
  const shape = getPieceShape(piece);
  const sz = sizeLabel(piece.w, piece.d);
  if (shape === 'block') {
    const tp = typeLabel(piece.h, brickSystem).replace(/\s+/g, '-');
    return `${piece.color}-${tp}-${sz}`;
  }
  if (shape === 'slope') {
    return piece.variant ? `${piece.color}-slope-${piece.variant}-${sz}` : `${piece.color}-slope-${sz}`;
  }
  if (shape === 'slope_inv' || shape === 'slope_curved') {
    return `${piece.color}-${shape}-${sz}`;
  }
  if (shape === 'wedge') {
    return `${piece.color}-wedge-${piece.side || 'right'}-${sz}`;
  }
  if (shape === 'round') {
    if (piece.w === 2 && piece.d === 2) {
      if (piece.variant) return `${piece.color}-round-${piece.variant}-2x2-${piece.h}`;
      return `${piece.color}-round-2x2-${piece.h === 3 ? 'brick' : 'plate'}`;
    }
    return `${piece.color}-round-${piece.h === 3 ? 'brick' : 'dot'}`;
  }
  if (shape === 'tile') {
    return piece.variant
      ? `${piece.color}-tile-${piece.variant}-${sz}`
      : `${piece.color}-tile-${sz}`;
  }
  if (shape === 'turntable') return `${piece.color}-turntable`;
  if (shape === 'technic_brick') {
    return piece.variant
      ? `${piece.color}-technic_brick-${piece.variant}-${sz}`
      : `${piece.color}-technic_brick-${sz}`;
  }
  if (
    shape === 'hinge_bar' ||
    shape === 'hinge_clip' ||
    shape === 'hinge_brick_base' ||
    shape === 'hinge_brick_top' ||
    shape === 'ball_joint' ||
    shape === 'ball_socket' ||
    shape === 'clip_up' ||
    shape === 'technic_plate' ||
    shape === 'canopy'
  ) {
    return `${piece.color}-${shape}-${sz}`;
  }
  if (shape === 'technic_axle') {
    const len =
      piece.axis === 'z'
        ? piece.variant === 'pin'
          ? 2
          : Math.max(2, Math.round(piece.h * PLATE_HEIGHT_RATIO))
        : piece.axis === 'y'
          ? piece.d
          : piece.w;
    return `${piece.color}-technic_axle-${piece.variant || 'axle'}-${len}`;
  }
  if (shape === 'technic_wheel') {
    return piece.rimColor
      ? `${piece.color}-technic_wheel-${piece.variant || 'default'}-${piece.rimColor}`
      : `${piece.color}-technic_wheel-${piece.variant || 'default'}`;
  }
  if (shape === 'technic_gear') {
    return `${piece.color}-technic_gear-${piece.variant || 'bevel_20'}`;
  }
  if (shape === 'energy_blade') {
    return `${piece.color}-energy_blade-${piece.variant || 'neon_blade'}`;
  }
  if (shape === 'wheel_holder' && piece.facing === 'down') {
    return `${piece.color}-front-wheel-fork`;
  }
  return `${piece.color}-${shape}`;
}

// Exact integer grid voxels [x, y, z] physically occupied by `piece`.
export function getOccupiedVoxels(piece) {
  if (!occupiesGridVoxels(piece)) return [];
  const shape = getPieceShape(piece);
  const out = [];

  if (shape === 'wedge') {
    for (const [wx, wy] of getWedgeCells(piece)) {
      for (let dz = 0; dz < piece.h; dz += 1) {
        out.push([wx, wy, piece.z + dz]);
      }
    }
    return out;
  }

  for (let dx = 0; dx < piece.w; dx += 1) {
    for (let dy = 0; dy < piece.d; dy += 1) {
      for (let dz = 0; dz < piece.h; dz += 1) {
        out.push([piece.x + dx, piece.y + dy, piece.z + dz]);
      }
    }
  }
  return out;
}

// Returns [x, y] cells where `piece` offers upward-facing top studs at z = piece.z + piece.h.
export function getTopStudCells(piece) {
  const shape = getPieceShape(piece);
  if (
    shape === 'wheel' ||
    shape === 'technic_axle' ||
    shape === 'technic_wheel' ||
    shape === 'technic_gear' ||
    shape === 'energy_blade' ||
    isSidewaysRound(piece)
  ) {
    return [];
  }
  if (
    shape === 'tile' ||
    shape === 'slope_curved' ||
    shape === 'clip_up' ||
    shape === 'hinge_brick_base' ||
    shape === 'canopy' ||
    isRoundCone(piece) ||
    isTechnicLiftarm(piece)
  ) {
    return [];
  }

  if (shape === 'wedge') {
    return getWedgeCells(piece);
  }

  const cells = [];
  if (shape === 'slope') {
    if (piece.facing === 'front') {
      for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y]);
    } else if (piece.facing === 'back') {
      for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y + piece.d - 1]);
    } else if (piece.facing === 'left') {
      for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x + piece.w - 1, piece.y + dy]);
    } else if (piece.facing === 'right') {
      for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x, piece.y + dy]);
    }
    return cells;
  }

  // block, slope_inv, upright round, side_stud, and wheel_holder have full w x d top stud grids.
  for (let dx = 0; dx < piece.w; dx += 1) {
    for (let dy = 0; dy < piece.d; dy += 1) {
      cells.push([piece.x + dx, piece.y + dy]);
    }
  }
  return cells;
}

// Returns [x, y] cells where `piece` has underside anti-stud grip tubes at z = piece.z.
export function getBottomTubeCells(piece) {
  const shape = getPieceShape(piece);
  if (
    shape === 'wheel' ||
    shape === 'technic_axle' ||
    shape === 'technic_wheel' ||
    shape === 'technic_gear' ||
    shape === 'energy_blade' ||
    shape === 'hinge_brick_top' ||
    isSidewaysRound(piece) ||
    isTechnicLiftarm(piece)
  ) {
    return [];
  }

  if (shape === 'wedge') {
    return getWedgeCells(piece);
  }

  const cells = [];
  if (shape === 'slope_inv') {
    if (piece.facing === 'front') {
      for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y]);
    } else if (piece.facing === 'back') {
      for (let dx = 0; dx < piece.w; dx += 1) cells.push([piece.x + dx, piece.y + piece.d - 1]);
    } else if (piece.facing === 'left') {
      for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x + piece.w - 1, piece.y + dy]);
    } else if (piece.facing === 'right') {
      for (let dy = 0; dy < piece.d; dy += 1) cells.push([piece.x, piece.y + dy]);
    }
    return cells;
  }

  // Standard blocks, plates, tiles, slopes, and brackets have full bottom tube/socket grids.
  for (let dx = 0; dx < piece.w; dx += 1) {
    for (let dy = 0; dy < piece.d; dy += 1) {
      cells.push([piece.x + dx, piece.y + dy]);
    }
  }
  return cells;
}

// 2D ground-support hull vertices [x, y] for pieces resting on the play mat at baseZ.
export function getGroundFootprintPoints(piece) {
  const shape = getPieceShape(piece);
  if (shape === 'technic_wheel') {
    const info = getTechnicWheelInfo(piece);
    if (!info || Math.abs(info.cz - info.radiusPlates) > 0.25) return [];
    // Honest tread contact patch: spec.contactHalfW (default 0.2) across axle, +/-0.25 along roll.
    const acrossHalf = info.contactHalfW ?? 0.2;
    const hx = info.axis === 'x' ? acrossHalf : 0.25;
    const hy = info.axis === 'x' ? 0.25 : acrossHalf;
    return [
      [info.cx - hx, info.cy - hy],
      [info.cx + hx, info.cy - hy],
      [info.cx - hx, info.cy + hy],
      [info.cx + hx, info.cy + hy],
    ];
  }
  if (shape === 'technic_axle' && piece?.variant === 'kickstand') {
    const ks = getTechnicKickstandInfo(piece);
    if (!ks || piece.z < 3 || piece.z > 9) return [];
    const r = ks.rFoot;
    return [
      [ks.footX - r, ks.footY - r],
      [ks.footX + r, ks.footY - r],
      [ks.footX - r, ks.footY + r],
      [ks.footX + r, ks.footY + r],
    ];
  }
  if (isTechnicLiftarm(piece)) {
    return [
      [piece.x, piece.y],
      [piece.x + piece.w, piece.y],
      [piece.x, piece.y + piece.d],
      [piece.x + piece.w, piece.y + piece.d],
    ];
  }
  const pts = [];
  for (const [cx, cy] of getBottomTubeCells(piece)) {
    pts.push([cx, cy], [cx + 1, cy], [cx, cy + 1], [cx + 1, cy + 1]);
  }
  return pts;
}

// Side stud target cell (x, y, z) offered by a 'side_stud' brick, or null.
export function getSideStudTarget(piece) {
  if (getPieceShape(piece) !== 'side_stud' || !SIDE_FACING_SET.has(piece.facing)) return null;
  const [ox, oy] = facingOffset(piece.facing);
  return {
    x: piece.x + ox,
    y: piece.y + oy,
    z: piece.z + 1,
    facing: piece.facing,
  };
}

// Real 1x1 round dot is 7.8 mm (~2.5 plates) across, so a sideways dot centered at z=host.z+1
// spans all 3 plates [host.z, host.z + 1, host.z + 2] in front of its side stud.
export function getSidewaysRoundClearanceZ(piece) {
  if (!isSidewaysRound(piece)) return [];
  return [piece.z - 1, piece.z, piece.z + 1];
}

// Host 'side_stud' coordinates expected behind a sideways round dot, or null.
export function getSideHostCoords(piece) {
  if (!isSidewaysRound(piece) || !SIDE_FACING_SET.has(piece.facing)) return null;
  const [ox, oy] = facingOffset(piece.facing);
  return {
    x: piece.x - ox,
    y: piece.y - oy,
    z: piece.z - 1,
    facing: piece.facing,
  };
}

// Plate-unit Z height of a 2x2 wheel holder's axle pin center.
// - facing 'down' front wheel fork: pin sits at z = 4 (center of a z=0..8 wheel) for any
//   holder.z >= 9 (>= 1 plate radial clearance above tyre crown), or z - 5 if placed lower.
// - side-pin h=2 block: pin sits at middle of block (holder.z + 1).
// - side-pin h=1 plate: pin sits at underside flange (holder.z).
export function getWheelHolderPinZ(holder) {
  if (holder?.facing === 'down') {
    return Math.min(WHEEL_HEIGHT_PLATES / 2, holder.z - 5);
  }
  return holder.h === 2 ? holder.z + 1 : holder.z;
}

// Lowest physical plate-unit Z reached by a wheel holder, including downward fork legs.
// A facing:'down' fork's twin legs extend 0.4 plates below the axle pin center (z = 3.6 at pinZ = 4).
export function getWheelHolderLowestZ(holder) {
  if (!isWheelHolder(holder)) return holder?.z ?? 0;
  if (holder.facing === 'down') {
    return Number((getWheelHolderPinZ(holder) - 0.4).toFixed(2));
  }
  return holder.z;
}

// Exact integer grid placement expected for the wheel attached to `holder`.
export function getExpectedWheelPlacement(holder) {
  if (getPieceShape(holder) !== 'wheel_holder' || !HOLDER_FACING_SET.has(holder.facing)) {
    return null;
  }
  if (holder.facing === 'down') {
    if (!Number.isInteger(holder.z) || holder.z < WHEEL_HEIGHT_PLATES + 1) return null;
    const pinZ = getWheelHolderPinZ(holder);
    return {
      x: holder.x,
      y: holder.y,
      z: pinZ - WHEEL_HEIGHT_PLATES / 2,
      w: 2,
      d: 2,
      h: WHEEL_HEIGHT_PLATES,
      facing: 'down',
    };
  }
  const pinZ = getWheelHolderPinZ(holder);
  let x = holder.x;
  let y = holder.y;
  if (holder.facing === 'left') x = holder.x - 2;
  else if (holder.facing === 'right') x = holder.x + 2;
  else if (holder.facing === 'front') y = holder.y + 2;
  else if (holder.facing === 'back') y = holder.y - 2;
  return {
    x,
    y,
    z: pinZ - WHEEL_HEIGHT_PLATES / 2,
    w: 2,
    d: 2,
    h: WHEEL_HEIGHT_PLATES,
    facing: holder.facing,
  };
}

export function wheelMatchesHolder(wheel, holder) {
  if (!isWheel(wheel) || !isWheelHolder(holder)) return false;
  const exp = getExpectedWheelPlacement(holder);
  if (!exp) return false;
  return (
    wheel.facing === exp.facing &&
    wheel.x === exp.x &&
    wheel.y === exp.y &&
    wheel.z === exp.z &&
    wheel.w === exp.w &&
    wheel.d === exp.d &&
    wheel.h === exp.h
  );
}

// Wheel cylinder center and orientation in model coordinates (studs for x, y; plates for cz).
export function getWheelGeometryInfo(piece) {
  const axleAxis = piece.facing === 'front' || piece.facing === 'back' ? 'y' : 'x';
  return {
    cx: piece.x + piece.w / 2,
    cy: piece.y + piece.d / 2,
    cz: piece.z + piece.h / 2,
    radius: WHEEL_RADIUS,
    width: WHEEL_WIDTH,
    axleAxis,
  };
}

// Visual bounding box in model coordinates (x, y in studs; z in plates).
// Identical to [x, x+w] x [y, y+d] x [z, z+h] for standard blocks.
export function getPieceVisualBounds(piece, brickSystem = 'classic') {
  const shape = getPieceShape(piece);
  const { plateHeightRatio } = getBrickMetrics(brickSystem);
  if (shape === 'wheel') {
    const { cx, cy, radius, width, axleAxis } = getWheelGeometryInfo(piece);
    if (axleAxis === 'x') {
      return {
        x0: cx - width / 2,
        x1: cx + width / 2,
        y0: cy - radius,
        y1: cy + radius,
        z0: piece.z,
        z1: piece.z + piece.h,
      };
    }
    return {
      x0: cx - radius,
      x1: cx + radius,
      y0: cy - width / 2,
      y1: cy + width / 2,
      z0: piece.z,
      z1: piece.z + piece.h,
    };
  }
  if (shape === 'technic_wheel') {
    const info = getTechnicWheelInfo(piece);
    if (info) {
      const hx = info.axis === 'x' ? info.width / 2 : info.radiusStuds;
      const hy = info.axis === 'x' ? info.radiusStuds : info.width / 2;
      return {
        x0: info.cx - hx,
        x1: info.cx + hx,
        y0: info.cy - hy,
        y1: info.cy + hy,
        z0: info.cz - info.radiusPlates,
        z1: info.cz + info.radiusPlates,
      };
    }
  }
  if (shape === 'technic_gear') {
    const info = getTechnicGearInfo(piece);
    if (info) {
      const hx = info.axis === 'x' ? info.thickness / 2 : info.radiusStuds;
      const hy = info.axis === 'x' ? info.radiusStuds : info.thickness / 2;
      return {
        x0: info.cx - hx,
        x1: info.cx + hx,
        y0: info.cy - hy,
        y1: info.cy + hy,
        z0: info.cz - info.radiusPlates,
        z1: info.cz + info.radiusPlates,
      };
    }
  }
  if (shape === 'technic_axle') {
    const info = getTechnicAxleInfo(piece);
    if (info) {
      if (info.variant === 'kickstand') {
        const ks = getTechnicKickstandInfo(piece, brickSystem);
        if (ks) {
          const rZ = ks.rPin / (plateHeightRatio || PLATE_HEIGHT_RATIO);
          return {
            x0: Math.min(ks.axis === 'x' ? ks.x0 : ks.topX - ks.rPin, ks.topX - ks.rRod, ks.footX - ks.rFoot),
            x1: Math.max(ks.axis === 'x' ? ks.x1 : ks.topX + ks.rPin, ks.topX + ks.rRod, ks.footX + ks.rFoot),
            y0: Math.min(ks.axis === 'y' ? ks.y0 : ks.topY - ks.rPin, ks.topY - ks.rRod, ks.footY - ks.rFoot),
            y1: Math.max(ks.axis === 'y' ? ks.y1 : ks.topY + ks.rPin, ks.topY + ks.rRod, ks.footY + ks.rFoot),
            z0: ks.footZPlates,
            z1: ks.topZPlates + rZ,
          };
        }
      }
      const r = info.variant === 'pod' ? 0.45 : 0.3;
      const rZ = r / (plateHeightRatio || PLATE_HEIGHT_RATIO);
      if (info.axis === 'z') {
        return {
          x0: info.cx - r,
          x1: info.cx + r,
          y0: info.cy - r,
          y1: info.cy + r,
          z0: info.z0,
          z1: info.z1,
        };
      }
      if (info.axis === 'x') {
        return {
          x0: info.x0,
          x1: info.x1,
          y0: info.cy - r,
          y1: info.cy + r,
          z0: info.zCenter - rZ,
          z1: info.zCenter + rZ,
        };
      }
      return {
        x0: info.cx - r,
        x1: info.cx + r,
        y0: info.y0,
        y1: info.y1,
        z0: info.zCenter - rZ,
        z1: info.zCenter + rZ,
      };
    }
  }
  if (shape === 'energy_blade') {
    const bounds = getEnergyBladeBounds(piece);
    if (bounds) return bounds;
  }
  if (isSidewaysRound(piece)) {
    const thick = 0.56;
    const radZ = 0.46 / plateHeightRatio;
    const cz = piece.z + 0.5;
    let x0 = piece.x + 0.04;
    let x1 = piece.x + 0.96;
    let y0 = piece.y + 0.04;
    let y1 = piece.y + 0.96;
    if (piece.facing === 'front') {
      y0 = piece.y;
      y1 = piece.y + thick;
    } else if (piece.facing === 'back') {
      y0 = piece.y + 1 - thick;
      y1 = piece.y + 1;
    } else if (piece.facing === 'left') {
      x0 = piece.x + 1 - thick;
      x1 = piece.x + 1;
    } else if (piece.facing === 'right') {
      x0 = piece.x;
      x1 = piece.x + thick;
    }
    return { x0, x1, y0, y1, z0: cz - radZ, z1: cz + radZ };
  }
  return {
    x0: piece.x,
    x1: piece.x + piece.w,
    y0: piece.y,
    y1: piece.y + piece.d,
    z0: piece.z,
    z1: piece.z + piece.h,
  };
}

// Approximate volume-weighted mass and center in model units (studs for x, y; plates for cz).
// Matches exact box volume/center for standard blocks so existing models validate identically.
export function getPieceMassInfo(piece, brickSystem = 'classic') {
  const shape = getPieceShape(piece);
  const { plateHeightRatio } = getBrickMetrics(brickSystem);
  if (shape === 'block' || shape === 'side_stud' || shape === 'wheel_holder') {
    return {
      vol: piece.w * piece.d * piece.h,
      cx: piece.x + piece.w / 2,
      cy: piece.y + piece.d / 2,
      cz: piece.z + piece.h / 2,
    };
  }
  if (shape === 'wedge') {
    const voxels = getOccupiedVoxels(piece);
    if (voxels.length > 0) {
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (const [vx, vy, vz] of voxels) {
        sx += vx + 0.5;
        sy += vy + 0.5;
        sz += vz + 0.5;
      }
      return {
        vol: voxels.length,
        cx: sx / voxels.length,
        cy: sy / voxels.length,
        cz: sz / voxels.length,
      };
    }
  }
  if (shape === 'technic_wheel') {
    const info = getTechnicWheelInfo(piece);
    if (info) {
      const vol =
        (Math.PI * info.radiusStuds * info.radiusStuds * info.width) /
        (plateHeightRatio || PLATE_HEIGHT_RATIO);
      return { vol, cx: info.cx, cy: info.cy, cz: info.cz };
    }
  }
  if (shape === 'technic_gear') {
    const info = getTechnicGearInfo(piece);
    if (info) {
      const vol =
        (0.6 * Math.PI * info.radiusStuds * info.radiusStuds * info.thickness) /
        (plateHeightRatio || PLATE_HEIGHT_RATIO);
      return { vol, cx: info.cx, cy: info.cy, cz: info.cz };
    }
  }
  if (shape === 'technic_axle') {
    const info = getTechnicAxleInfo(piece);
    if (info) {
      const ph = plateHeightRatio || PLATE_HEIGHT_RATIO;
      if (info.variant === 'kickstand') {
        const ks = getTechnicKickstandInfo(piece, brickSystem);
        if (ks) {
          const vol = (Math.PI * ks.rRod * ks.rRod * (ks.dropStuds + ks.len)) / ph;
          return {
            vol,
            cx: (ks.topX + ks.footX) / 2,
            cy: (ks.topY + ks.footY) / 2,
            cz: ks.topZPlates / 2,
          };
        }
      }
      const r = info.variant === 'pod' ? 0.45 : 0.3;
      if (info.axis === 'z') {
        const lenStuds = (info.z1 - info.z0) * ph;
        const vol = (Math.PI * r * r * lenStuds) / ph;
        return { vol, cx: info.cx, cy: info.cy, cz: info.zCenter };
      }
      const vol = (Math.PI * r * r * info.len) / ph;
      return {
        vol,
        cx: info.axis === 'x' ? (info.x0 + info.x1) / 2 : info.cx,
        cy: info.axis === 'x' ? info.cy : (info.y0 + info.y1) / 2,
        cz: info.zCenter,
      };
    }
  }
  if (shape === 'canopy') {
    return {
      vol: 0.38 * piece.w * piece.d * piece.h,
      cx: piece.x + piece.w / 2,
      cy: piece.y + piece.d / 2,
      cz: piece.z + piece.h * 0.42,
    };
  }
  if (shape === 'energy_blade') {
    const [ox, oy] = facingOffset(piece.facing);
    if (piece.variant === 'dragon_fin') {
      return {
        vol: 2.5,
        cx: piece.x + piece.w / 2 + ox * 1.9,
        cy: piece.y + piece.d / 2 + oy * 1.9,
        cz: piece.z + CLIP_UP_Z_OFFSET + 3.4,
      };
    }
    return {
      vol: 4.5,
      cx: piece.x + ox * (NEON_BLADE_LEN * 0.4),
      cy: piece.y + oy * (NEON_BLADE_LEN * 0.4),
      cz: piece.z + TECHNIC_HOLE_Z_OFFSET,
    };
  }
  if (shape === 'slope_curved') {
    const [ox, oy] = facingOffset(piece.facing);
    const shift = 0.16;
    return {
      vol: 0.68 * piece.w * piece.d * piece.h,
      cx: piece.x + piece.w / 2 - ox * shift,
      cy: piece.y + piece.d / 2 - oy * shift,
      cz: piece.z + piece.h * 0.4,
    };
  }
  if (shape === 'wheel') {
    const { cx, cy, cz, radius, width } = getWheelGeometryInfo(piece);
    const vol = (Math.PI * radius * radius * width) / (plateHeightRatio || PLATE_HEIGHT_RATIO);
    return { vol, cx, cy, cz };
  }
  if (shape === 'round') {
    if (isSidewaysRound(piece)) {
      const [ox, oy] = facingOffset(piece.facing);
      return {
        vol: Math.PI / 4,
        cx: piece.x + 0.5 - ox * 0.3,
        cy: piece.y + 0.5 - oy * 0.3,
        cz: piece.z + 0.5,
      };
    }
    if (piece.variant === 'cone') {
      const rBot = 0.98;
      const rTop = 0.37;
      return {
        vol: (Math.PI / 3) * (rBot * rBot + rBot * rTop + rTop * rTop) * piece.h,
        cx: piece.x + piece.w / 2,
        cy: piece.y + piece.d / 2,
        cz: piece.z + piece.h * 0.36,
      };
    }
    return {
      vol: (Math.PI / 4) * piece.w * piece.d * piece.h,
      cx: piece.x + piece.w / 2,
      cy: piece.y + piece.d / 2,
      cz: piece.z + piece.h / 2,
    };
  }
  if (shape === 'slope' || shape === 'slope_inv') {
    const [ox, oy] = facingOffset(piece.facing);
    const shift = 0.14;
    return {
      vol: 0.72 * piece.w * piece.d * piece.h,
      cx: piece.x + piece.w / 2 - ox * shift,
      cy: piece.y + piece.d / 2 - oy * shift,
      cz: piece.z + (shape === 'slope_inv' ? piece.h * 0.58 : piece.h * 0.42),
    };
  }
  return {
    vol: piece.w * piece.d * piece.h,
    cx: piece.x + piece.w / 2,
    cy: piece.y + piece.d / 2,
    cz: piece.z + piece.h / 2,
  };
}

// World-space Oriented Bounding Box in isotropic LEGO stud coordinates (sx, sy, sz_studs).
export function getPieceWorldObb(piece, transforms, brickSystem = 'classic') {
  const { plateHeightRatio: ph } = getBrickMetrics(brickSystem);
  const vb = getPieceVisualBounds(piece, brickSystem);
  const lc = [(vb.x0 + vb.x1) / 2, (vb.y0 + vb.y1) / 2, ((vb.z0 + vb.z1) / 2) * ph];
  const hx = (vb.x1 - vb.x0) / 2;
  const hy = (vb.y1 - vb.y0) / 2;
  const hz = ((vb.z1 - vb.z0) / 2) * ph;
  const halfExtents = [hx, hy, hz];

  const tr = piece?.subassembly && transforms ? transforms.get(piece.subassembly) : null;
  let center;
  let axes;
  if (tr) {
    center = tr.toWorldStudsFromStuds(lc);
    axes = [tr.rotateDir([1, 0, 0]), tr.rotateDir([0, 1, 0]), tr.rotateDir([0, 0, 1])];
  } else {
    center = lc;
    axes = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
  }

  const corners = [];
  const [ax, ay, az] = axes;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        corners.push([
          center[0] + sx * hx * ax[0] + sy * hy * ay[0] + sz * hz * az[0],
          center[1] + sx * hx * ax[1] + sy * hy * ay[1] + sz * hz * az[1],
          center[2] + sx * hx * ax[2] + sy * hy * ay[2] + sz * hz * az[2],
        ]);
      }
    }
  }
  return { center, axes, halfExtents, corners };
}

// Exact world-space tight AABB { xMin, xMax, yMin, yMax, zMin, zMax } (plus x0..z1 aliases)
// in LEGO model units (x, y in studs; z in plates). Uses exact analytical rotated-cylinder
// extents for technic_wheel, wheel, and technic_gear so wheel tangency has zero OBB corner bloat.
export function getPieceWorldVisualBounds(piece, transforms, brickSystem = 'classic') {
  const tr = piece?.subassembly && transforms ? transforms.get(piece.subassembly) : null;
  if (!tr) {
    const vb = getPieceVisualBounds(piece, brickSystem);
    return {
      xMin: vb.x0,
      xMax: vb.x1,
      yMin: vb.y0,
      yMax: vb.y1,
      zMin: vb.z0,
      zMax: vb.z1,
      ...vb,
    };
  }

  const { plateHeightRatio: ph } = getBrickMetrics(brickSystem);
  const shape = getPieceShape(piece);
  let cyl = null;
  if (shape === 'technic_wheel') {
    const info = getTechnicWheelInfo(piece);
    if (info) {
      cyl = {
        cx: info.cx,
        cy: info.cy,
        cz: info.cz,
        rS: info.radiusStuds,
        halfW: info.width / 2,
        axisDir: info.axis === 'x' ? [1, 0, 0] : [0, 1, 0],
      };
    }
  } else if (shape === 'wheel') {
    const info = getWheelGeometryInfo(piece);
    cyl = {
      cx: info.cx,
      cy: info.cy,
      cz: info.cz,
      rS: info.radius,
      halfW: info.width / 2,
      axisDir: info.axleAxis === 'x' ? [1, 0, 0] : [0, 1, 0],
    };
  } else if (shape === 'technic_gear') {
    const info = getTechnicGearInfo(piece);
    if (info) {
      cyl = {
        cx: info.cx,
        cy: info.cy,
        cz: info.cz,
        rS: info.radiusStuds,
        halfW: info.thickness / 2,
        axisDir: info.axis === 'x' ? [1, 0, 0] : [0, 1, 0],
      };
    }
  }

  if (cyl) {
    const cw = tr.toWorldStuds([cyl.cx, cyl.cy, cyl.cz]);
    const uw = tr.rotateDir(cyl.axisDir);
    const ex = cyl.halfW * Math.abs(uw[0]) + cyl.rS * Math.sqrt(Math.max(0, 1 - uw[0] * uw[0]));
    const ey = cyl.halfW * Math.abs(uw[1]) + cyl.rS * Math.sqrt(Math.max(0, 1 - uw[1] * uw[1]));
    const ez = cyl.halfW * Math.abs(uw[2]) + cyl.rS * Math.sqrt(Math.max(0, 1 - uw[2] * uw[2]));
    const xMin = cw[0] - ex;
    const xMax = cw[0] + ex;
    const yMin = cw[1] - ey;
    const yMax = cw[1] + ey;
    const zMin = (cw[2] - ez) / ph;
    const zMax = (cw[2] + ez) / ph;
    return { xMin, xMax, yMin, yMax, zMin, zMax, x0: xMin, x1: xMax, y0: yMin, y1: yMax, z0: zMin, z1: zMax };
  }

  const obb = getPieceWorldObb(piece, transforms, brickSystem);
  let xMin = Infinity;
  let xMax = -Infinity;
  let yMin = Infinity;
  let yMax = -Infinity;
  let zMinS = Infinity;
  let zMaxS = -Infinity;
  for (const c of obb.corners) {
    if (c[0] < xMin) xMin = c[0];
    if (c[0] > xMax) xMax = c[0];
    if (c[1] < yMin) yMin = c[1];
    if (c[1] > yMax) yMax = c[1];
    if (c[2] < zMinS) zMinS = c[2];
    if (c[2] > zMaxS) zMaxS = c[2];
  }
  const zMin = zMinS / ph;
  const zMax = zMaxS / ph;
  return { xMin, xMax, yMin, yMax, zMin, zMax, x0: xMin, x1: xMax, y0: yMin, y1: yMax, z0: zMin, z1: zMax };
}

// World-aware grounding check for technic_wheel: rotated wheels count as grounded when
// their exact lowest tire rim point sits within |zMin_plates| <= 0.15 (0.48 mm).
export function isTechnicWheelGroundedWorld(piece, transforms, brickSystem = 'classic') {
  if (!isTechnicWheel(piece)) return false;
  const tr = piece?.subassembly && transforms ? transforms.get(piece.subassembly) : null;
  if (!tr) return isTechnicWheelGrounded(piece);
  const wb = getPieceWorldVisualBounds(piece, transforms, brickSystem);
  return Math.abs(wb.zMin) <= 0.15 + 1e-9;
}

export function isTechnicKickstandGroundedWorld(piece, transforms, brickSystem = 'classic') {
  if (!isTechnicAxle(piece) || piece?.variant !== 'kickstand') return false;
  const ks = getTechnicKickstandInfo(piece, brickSystem);
  if (!ks) return false;
  const tr = piece?.subassembly && transforms ? transforms.get(piece.subassembly) : null;
  if (!tr) return piece.z >= 3 && piece.z <= 9;
  const { plateHeightRatio: ph } = getBrickMetrics(brickSystem);
  const fw = tr.toWorldStuds([ks.footX, ks.footY, ks.footZPlates]);
  const wb = getPieceWorldVisualBounds(piece, transforms, brickSystem);
  return Math.abs(fw[2] / ph) <= 0.15 + 1e-9 && wb.zMin >= -0.08 - 1e-9;
}

// World-aware 2D ground-support hull vertices [x, y] for pieces resting on the play mat.
export function getGroundFootprintPointsWorld(piece, transforms, brickSystem = 'classic') {
  const tr = piece?.subassembly && transforms ? transforms.get(piece.subassembly) : null;
  const shape = getPieceShape(piece);
  if (!tr) {
    if (shape === 'wheel') {
      if (piece.z !== 0) return [];
      const info = getWheelGeometryInfo(piece);
      return [[info.cx, info.cy]];
    }
    return getGroundFootprintPoints(piece);
  }
  if (shape === 'technic_wheel') {
    if (!isTechnicWheelGroundedWorld(piece, transforms, brickSystem)) return [];
    const info = getTechnicWheelInfo(piece);
    if (!info) return [];
    const cw = tr.toWorldStuds([info.cx, info.cy, info.cz]);
    const uw = tr.rotateDir(info.axis === 'x' ? [1, 0, 0] : [0, 1, 0]);
    const uz = uw[2];
    const radialSin = Math.sqrt(Math.max(0, 1 - uz * uz));
    const axialSign = uz > 1e-6 ? -1 : uz < -1e-6 ? 1 : 0;
    const radScale = radialSin > 1e-6 ? (info.radiusStuds * uz) / radialSin : 0;
    const contactX = cw[0] + axialSign * (info.width / 2) * uw[0] + radScale * uw[0];
    const contactY = cw[1] + axialSign * (info.width / 2) * uw[1] + radScale * uw[1];
    const uhLen = Math.hypot(uw[0], uw[1]);
    const ux = uhLen > 1e-6 ? uw[0] / uhLen : 1;
    const uy = uhLen > 1e-6 ? uw[1] / uhLen : 0;
    const rx = -uy;
    const ry = ux;
    const acrossHalf = info.contactHalfW ?? 0.2;
    return [
      [contactX - acrossHalf * ux - 0.25 * rx, contactY - acrossHalf * uy - 0.25 * ry],
      [contactX + acrossHalf * ux - 0.25 * rx, contactY + acrossHalf * uy - 0.25 * ry],
      [contactX - acrossHalf * ux + 0.25 * rx, contactY - acrossHalf * uy + 0.25 * ry],
      [contactX + acrossHalf * ux + 0.25 * rx, contactY + acrossHalf * uy + 0.25 * ry],
    ];
  }
  if (shape === 'technic_axle' && piece?.variant === 'kickstand') {
    if (!isTechnicKickstandGroundedWorld(piece, transforms, brickSystem)) return [];
    const ks = getTechnicKickstandInfo(piece, brickSystem);
    if (!ks) return [];
    const fw = tr.toWorldStuds([ks.footX, ks.footY, ks.footZPlates]);
    const r = ks.rFoot;
    return [
      [fw[0] - r, fw[1] - r],
      [fw[0] + r, fw[1] - r],
      [fw[0] - r, fw[1] + r],
      [fw[0] + r, fw[1] + r],
    ];
  }
  if (shape === 'wheel') {
    const wb = getPieceWorldVisualBounds(piece, transforms, brickSystem);
    if (Math.abs(wb.zMin) > 0.15 + 1e-9) return [];
    const info = getWheelGeometryInfo(piece);
    const cw = tr.toWorldStuds([info.cx, info.cy, info.cz]);
    return [[cw[0], cw[1]]];
  }
  if (occupiesGridVoxels(piece)) {
    const { plateHeightRatio: ph } = getBrickMetrics(brickSystem);
    const wb = getPieceWorldVisualBounds(piece, transforms, brickSystem);
    if (wb.zMin >= -0.08 - 1e-9 && wb.zMin <= 0.15 + 1e-9) {
      const obb = getPieceWorldObb(piece, transforms, brickSystem);
      const pts = [];
      for (const c of obb.corners) {
        if (c[2] / ph <= 0.15 + 1e-6) pts.push([c[0], c[1]]);
      }
      return pts;
    }
  }
  return [];
}
