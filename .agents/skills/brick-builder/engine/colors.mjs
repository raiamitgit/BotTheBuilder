export const PLATE_HEIGHT_RATIO = 0.4;

export const BRICK_SYSTEMS = Object.freeze({
  classic: Object.freeze({
    id: 'classic',
    studPitchMm: 8.0,
    unitHeightMm: 3.2,
    plateHeightRatio: PLATE_HEIGHT_RATIO,
    brickUnits: 3,
    studHeightRatio: 0.21,
    topStudHeightMm: 1.7,
    hollowStuds: false,
  }),
});

export function getBrickMetrics() {
  return BRICK_SYSTEMS.classic;
}

export const ANY_COLOR_KEY = 'any';

export const ANY_COLOR_STRIPES = Object.freeze([
  '#ce241c',
  '#face24',
  '#238a42',
  '#1666c6',
]);

export const LEGO_COLORS = Object.freeze({
  brown: Object.freeze({ rgb: Object.freeze([112, 66, 36]), hex: '#704224', name: 'Brown', text: '#ffffff' }),
  dark_brown: Object.freeze({ rgb: Object.freeze([72, 42, 25]), hex: '#482a19', name: 'Dark Brown', text: '#ffffff' }),
  tan: Object.freeze({ rgb: Object.freeze([216, 188, 134]), hex: '#d8bc86', name: 'Tan', text: '#1e2024' }),
  peach: Object.freeze({ rgb: Object.freeze([244, 205, 165]), hex: '#f4cda5', name: 'Peach', text: '#1e2024' }),
  pink: Object.freeze({ rgb: Object.freeze([242, 140, 166]), hex: '#f28ca6', name: 'Pink', text: '#1e2024' }),
  red: Object.freeze({ rgb: Object.freeze([206, 36, 28]), hex: '#ce241c', name: 'Red', text: '#ffffff' }),
  dark_red: Object.freeze({ rgb: Object.freeze([138, 24, 28]), hex: '#8a181c', name: 'Dark Red', text: '#ffffff' }),
  orange: Object.freeze({ rgb: Object.freeze([242, 122, 20]), hex: '#f27a14', name: 'Orange', text: '#1e2024' }),
  yellow: Object.freeze({ rgb: Object.freeze([250, 206, 36]), hex: '#face24', name: 'Yellow', text: '#1e2024' }),
  green: Object.freeze({ rgb: Object.freeze([35, 138, 66]), hex: '#238a42', name: 'Green', text: '#ffffff' }),
  dark_green: Object.freeze({ rgb: Object.freeze([24, 92, 48]), hex: '#185c30', name: 'Dark Green', text: '#ffffff' }),
  blue: Object.freeze({ rgb: Object.freeze([22, 102, 198]), hex: '#1666c6', name: 'Blue', text: '#ffffff' }),
  gray: Object.freeze({ rgb: Object.freeze([160, 165, 169]), hex: '#a0a5a9', name: 'Light Gray', text: '#1e2024' }),
  dark_gray: Object.freeze({ rgb: Object.freeze([96, 103, 110]), hex: '#60676e', name: 'Dark Gray', text: '#ffffff' }),
  black: Object.freeze({ rgb: Object.freeze([30, 33, 38]), hex: '#1e2126', name: 'Black', text: '#ffffff' }),
  white: Object.freeze({ rgb: Object.freeze([246, 247, 248]), hex: '#f6f7f8', name: 'White', text: '#1e2024' }),
  lime: Object.freeze({ rgb: Object.freeze([142, 206, 34]), hex: '#8ece22', name: 'Lime', text: '#1e2024' }),
  olive: Object.freeze({ rgb: Object.freeze([122, 134, 62]), hex: '#7a863e', name: 'Olive', text: '#ffffff' }),
  light_blue: Object.freeze({ rgb: Object.freeze([96, 178, 232]), hex: '#60b2e8', name: 'Light Blue', text: '#1e2024' }),
  dark_blue: Object.freeze({ rgb: Object.freeze([24, 58, 122]), hex: '#183a7a', name: 'Dark Blue', text: '#ffffff' }),
  purple: Object.freeze({ rgb: Object.freeze([124, 58, 178]), hex: '#7c3ab2', name: 'Purple', text: '#ffffff' }),
  magenta: Object.freeze({ rgb: Object.freeze([214, 56, 138]), hex: '#d6388a', name: 'Magenta', text: '#ffffff' }),
  cream: Object.freeze({ rgb: Object.freeze([242, 234, 210]), hex: '#f2ead2', name: 'Cream', text: '#1e2024' }),
  caramel: Object.freeze({ rgb: Object.freeze([184, 114, 54]), hex: '#b87236', name: 'Caramel', text: '#ffffff' }),
  taupe: Object.freeze({ rgb: Object.freeze([152, 138, 122]), hex: '#988a7a', name: 'Taupe', text: '#ffffff' }),
  trans_yellow: Object.freeze({
    rgb: Object.freeze([250, 212, 36]),
    hex: '#fad424',
    name: 'Clear Gold',
    text: '#1e2024',
    transparent: true,
    opacity: 0.72,
  }),
  trans_light_blue: Object.freeze({
    rgb: Object.freeze([56, 189, 248]),
    hex: '#38bdf8',
    name: 'Clear Light Blue',
    text: '#1e2024',
    transparent: true,
    opacity: 0.72,
  }),
  trans_black: Object.freeze({
    rgb: Object.freeze([39, 49, 61]),
    hex: '#27313d',
    name: 'Smoked Clear',
    text: '#ffffff',
    transparent: true,
    opacity: 0.62,
  }),
  trans_neon_green: Object.freeze({
    rgb: Object.freeze([198, 250, 32]),
    hex: '#c6fa20',
    name: 'Neon Green',
    text: '#1e2024',
    transparent: true,
    opacity: 0.78,
  }),
  trans_red: Object.freeze({
    rgb: Object.freeze([239, 68, 68]),
    hex: '#ef4444',
    name: 'Clear Red',
    text: '#ffffff',
    transparent: true,
    opacity: 0.74,
  }),
  pearl_gold: Object.freeze({
    rgb: Object.freeze([201, 155, 59]),
    hex: '#c99b3b',
    name: 'Pearl Gold',
    text: '#1e2024',
    metallic: true,
  }),
  flat_silver: Object.freeze({
    rgb: Object.freeze([154, 162, 171]),
    hex: '#9aa2ab',
    name: 'Flat Silver',
    text: '#1e2024',
    metallic: true,
  }),
  any: Object.freeze({
    rgb: Object.freeze([148, 163, 184]),
    hex: '#ce241c',
    name: 'Any color',
    text: '#ffffff',
    isAny: true,
    stripes: ANY_COLOR_STRIPES,
  }),
});

export function isAnyColor(colorKey) {
  return colorKey === ANY_COLOR_KEY;
}

export const FALLBACK_COLOR = Object.freeze({
  rgb: Object.freeze([148, 163, 184]),
  hex: '#94a3b8',
  name: 'Gray',
  text: '#1e2024',
});

export function getLegoColor(colorKey) {
  return typeof colorKey === 'string' && Object.hasOwn(LEGO_COLORS, colorKey)
    ? LEGO_COLORS[colorKey]
    : FALLBACK_COLOR;
}

export function sizeLabel(w, d) {
  return `${Math.min(w, d)}×${Math.max(w, d)}`;
}

export function typeLabel(h) {
  return h === 3 ? 'brick' : 'plate';
}

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

export function shadeRgb(rgb, factor) {
  return `rgb(${clampByte(rgb[0] * factor)}, ${clampByte(rgb[1] * factor)}, ${clampByte(rgb[2] * factor)})`;
}

// Inline visual dimension tables mirrored from pieces.js so colors.js stays a pure leaf module.
const TECHNIC_HOLE_Z_OFF = 1.8;
const TECHNIC_WHEEL_BOUNDS_DIMS = Object.freeze({
  huge_4spoke: Object.freeze({ rS: 3.1, rP: 7.75, w: 2.0 }),
  white_6rib: Object.freeze({ rS: 1.5, rP: 3.75, w: 1.6 }),
  large_offroad: Object.freeze({ rS: 1.9, rP: 4.75, w: 1.8 }),
  small_tread: Object.freeze({ rS: 1.1, rP: 2.75, w: 1.2 }),
  moto_5spoke: Object.freeze({ rS: 5.8875, rP: 14.72, w: 2.75 }),
  balloon_6spoke: Object.freeze({ rS: 3.5, rP: 8.75, w: 3.25 }),
});
const TECHNIC_GEAR_BOUNDS_DIMS = Object.freeze({ rS: 1.25, rP: 3.125, t: 0.75 });

const DEG_TO_RAD = Math.PI / 180;
const IDENTITY_MAT3 = Object.freeze([1, 0, 0, 0, 1, 0, 0, 0, 1]);

// Right-handed 3x3 rotation matrix R = Rx(rx) * Ry(ry) * Rz(rz) (Euler order 'XYZ')
// in isotropic LEGO stud space (sx, sy, sz = z_plates * plateHeightRatio).
function mat3FromEulerXYZDeg(rotDeg) {
  const rx = (Number(rotDeg?.[0]) || 0) * DEG_TO_RAD;
  const ry = (Number(rotDeg?.[1]) || 0) * DEG_TO_RAD;
  const rz = (Number(rotDeg?.[2]) || 0) * DEG_TO_RAD;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return Object.freeze([
    cy * cz,
    -cy * sz,
    sy,
    cx * sz + sx * sy * cz,
    cx * cz - sx * sy * sz,
    -sx * cy,
    sx * sz - cx * sy * cz,
    sx * cz + cx * sy * sz,
    cx * cy,
  ]);
}

function mat3Mul(a, b) {
  return Object.freeze([
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ]);
}

function mat3MulVec(m, v) {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

function mat3TransposeMulVec(m, v) {
  return [
    m[0] * v[0] + m[3] * v[1] + m[6] * v[2],
    m[1] * v[0] + m[4] * v[1] + m[7] * v[2],
    m[2] * v[0] + m[5] * v[1] + m[8] * v[2],
  ];
}

// Numerically stable rotation matrix (row-major 3x3, det = +1) to unit quaternion [qx, qy, qz, qw].
function mat3ToQuaternion(m) {
  const m00 = m[0];
  const m01 = m[1];
  const m02 = m[2];
  const m10 = m[3];
  const m11 = m[4];
  const m12 = m[5];
  const m20 = m[6];
  const m21 = m[7];
  const m22 = m[8];
  const trace = m00 + m11 + m22;
  let qx;
  let qy;
  let qz;
  let qw;
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1.0);
    qw = 0.25 / s;
    qx = (m21 - m12) * s;
    qy = (m02 - m20) * s;
    qz = (m10 - m01) * s;
  } else if (m00 > m11 && m00 > m22) {
    const s = 2.0 * Math.sqrt(Math.max(1e-12, 1.0 + m00 - m11 - m22));
    qw = (m21 - m12) / s;
    qx = 0.25 * s;
    qy = (m01 + m10) / s;
    qz = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = 2.0 * Math.sqrt(Math.max(1e-12, 1.0 + m11 - m00 - m22));
    qw = (m02 - m20) / s;
    qx = (m01 + m10) / s;
    qy = 0.25 * s;
    qz = (m12 + m21) / s;
  } else {
    const s = 2.0 * Math.sqrt(Math.max(1e-12, 1.0 + m22 - m00 - m11));
    qw = (m10 - m01) / s;
    qx = (m02 + m20) / s;
    qy = (m12 + m21) / s;
    qz = 0.25 * s;
  }
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  return Object.freeze([qx / len, qy / len, qz / len, qw / len]);
}

function normalizeParentId(parentId) {
  if (parentId === null || parentId === undefined || parentId === '' || parentId === 'main') {
    return null;
  }
  return String(parentId);
}

// Single authoritative rigid-body transform table for `model.subassemblies`.
// Operates strictly in isotropic stud-metric space (sx, sy, sz = z_plates * plateHeightRatio)
// so rotations introduce zero shearing and map cleanly to Three.js via P * R * P^T
// where P swaps Y and Z: (sx, sy, sz) -> (tx = sx, ty = sz, tz = sy).
export function buildSubassemblyTransforms(modelOrSubassemblies, brickSystem = 'classic') {
  const transforms = new Map();
  let subassemblies = null;
  let resolvedSystem = brickSystem;
  if (Array.isArray(modelOrSubassemblies)) {
    subassemblies = modelOrSubassemblies;
  } else if (modelOrSubassemblies && typeof modelOrSubassemblies === 'object') {
    if (Array.isArray(modelOrSubassemblies.subassemblies)) {
      subassemblies = modelOrSubassemblies.subassemblies;
    }
    if (typeof modelOrSubassemblies.brickSystem === 'string') {
      resolvedSystem = modelOrSubassemblies.brickSystem;
    }
  }
  if (!subassemblies || subassemblies.length === 0) return transforms;

  const { plateHeightRatio: ph } = getBrickMetrics(resolvedSystem);
  const byId = new Map();
  for (const sa of subassemblies) {
    if (sa && typeof sa.id === 'string' && sa.id.length > 0 && !byId.has(sa.id)) {
      byId.set(sa.id, sa);
    }
  }

  const state = new Map(); // 0/undef = unvisited, 1 = visiting, 2 = done
  const buildEntry = (sa, parentTr, hasCycle, missingParent) => {
    const parentId = normalizeParentId(sa.parentId);
    const pivotLocal = [
      Number(sa.pivotLocal?.[0]) || 0,
      Number(sa.pivotLocal?.[1]) || 0,
      Number(sa.pivotLocal?.[2]) || 0,
    ];
    const pivotParent = [
      Number(sa.pivotParent?.[0]) || 0,
      Number(sa.pivotParent?.[1]) || 0,
      Number(sa.pivotParent?.[2]) || 0,
    ];
    const rotDeg = [
      Number(sa.rotDeg?.[0]) || 0,
      Number(sa.rotDeg?.[1]) || 0,
      Number(sa.rotDeg?.[2]) || 0,
    ];
    const pivotLocalStuds = Object.freeze([pivotLocal[0], pivotLocal[1], pivotLocal[2] * ph]);
    const pivotParentStuds = Object.freeze([pivotParent[0], pivotParent[1], pivotParent[2] * ph]);
    const localRotMat3 = hasCycle ? IDENTITY_MAT3 : mat3FromEulerXYZDeg(rotDeg);
    const rotPivotLocal = mat3MulVec(localRotMat3, pivotLocalStuds);
    const localTrans = [
      pivotParentStuds[0] - rotPivotLocal[0],
      pivotParentStuds[1] - rotPivotLocal[1],
      pivotParentStuds[2] - rotPivotLocal[2],
    ];

    let rotMat3;
    let translationStuds;
    let pivotWorldStuds;
    if (parentTr && !hasCycle && !missingParent) {
      rotMat3 = mat3Mul(parentTr.rotMat3, localRotMat3);
      const rotLocalTrans = mat3MulVec(parentTr.rotMat3, localTrans);
      translationStuds = Object.freeze([
        rotLocalTrans[0] + parentTr.translationStuds[0],
        rotLocalTrans[1] + parentTr.translationStuds[1],
        rotLocalTrans[2] + parentTr.translationStuds[2],
      ]);
      const pw = parentTr.toWorldStudsFromStuds(pivotParentStuds);
      pivotWorldStuds = Object.freeze(pw);
    } else {
      rotMat3 = localRotMat3;
      translationStuds = Object.freeze(localTrans);
      pivotWorldStuds = pivotParentStuds;
    }

    const r = rotMat3;
    const t = translationStuds;
    // Row-major 4x4 in LEGO isotropic stud units
    const matrix4 = Object.freeze([
      r[0], r[1], r[2], t[0],
      r[3], r[4], r[5], t[1],
      r[6], r[7], r[8], t[2],
      0, 0, 0, 1,
    ]);

    // Conjugate into Three.js coordinates (tx = sx, ty = sz, tz = sy): R_three = P * R * P^T
    const threeRotMat3 = [
      r[0], r[2], r[1],
      r[6], r[8], r[7],
      r[3], r[5], r[4],
    ];
    const threePos = Object.freeze([t[0], t[2], t[1]]);
    const threeQuat = mat3ToQuaternion(threeRotMat3);
    // Column-major 4x4 ready for THREE.Matrix4().fromArray(tr.threeMatrix4)
    const threeMatrix4 = Object.freeze([
      r[0], r[6], r[3], 0,
      r[2], r[8], r[5], 0,
      r[1], r[7], r[4], 0,
      t[0], t[2], t[1], 1,
    ]);

    const toWorldStudsFromStuds = (ptStuds) => {
      const sx = ptStuds[0];
      const sy = ptStuds[1];
      const sz = ptStuds[2];
      return [
        r[0] * sx + r[1] * sy + r[2] * sz + t[0],
        r[3] * sx + r[4] * sy + r[5] * sz + t[1],
        r[6] * sx + r[7] * sy + r[8] * sz + t[2],
      ];
    };
    const toWorldStuds = (ptLego) =>
      toWorldStudsFromStuds([ptLego[0], ptLego[1], ptLego[2] * ph]);
    const toWorldLego = (ptLego) => {
      const w = toWorldStuds(ptLego);
      return [w[0], w[1], w[2] / ph];
    };
    const toWorldThree = (ptLego) => {
      const w = toWorldStuds(ptLego);
      return [w[0], w[2], w[1]];
    };
    const fromWorldStuds = (worldStuds) =>
      mat3TransposeMulVec(r, [
        worldStuds[0] - t[0],
        worldStuds[1] - t[1],
        worldStuds[2] - t[2],
      ]);
    const rotateDir = (dirStuds) => mat3MulVec(r, dirStuds);
    const rotateDirLocal = (dirStuds) => mat3MulVec(localRotMat3, dirStuds);

    return Object.freeze({
      id: sa.id,
      label: sa.label || sa.id,
      parentId,
      jointType: sa.jointType || null,
      rotDeg: Object.freeze(rotDeg),
      plateHeightRatio: ph,
      pivotLocal: Object.freeze(pivotLocal),
      pivotParent: Object.freeze(pivotParent),
      pivotLocalStuds,
      pivotParentStuds,
      pivotWorldStuds,
      localRotMat3,
      rotMat3,
      translationStuds,
      matrix4,
      threeMatrix4,
      threePos,
      threeQuat,
      toWorldStuds,
      toWorldStudsFromStuds,
      toWorldLego,
      toWorldThree,
      fromWorldStuds,
      rotateDir,
      rotateDirLocal,
      hasCycle,
      missingParent,
    });
  };

  const resolve = (id) => {
    if (transforms.has(id)) return transforms.get(id);
    const sa = byId.get(id);
    if (!sa) return null;
    state.set(id, 1);
    const parentId = normalizeParentId(sa.parentId);
    let parentTr = null;
    let hasCycle = false;
    let missingParent = false;
    if (parentId !== null) {
      if (!byId.has(parentId)) {
        missingParent = true;
      } else if (state.get(parentId) === 1) {
        hasCycle = true;
      } else {
        parentTr = resolve(parentId);
        if (parentTr?.hasCycle) hasCycle = true;
        if (parentTr?.missingParent) missingParent = true;
      }
    }
    const entry = buildEntry(sa, parentTr, hasCycle, missingParent);
    transforms.set(id, entry);
    state.set(id, 2);
    return entry;
  };

  for (const id of byId.keys()) {
    resolve(id);
  }
  return transforms;
}

function resolveTransformsArg(subassembliesOrTransforms, brickSystem) {
  if (!subassembliesOrTransforms) return null;
  if (subassembliesOrTransforms instanceof Map) {
    return subassembliesOrTransforms.size > 0 ? subassembliesOrTransforms : null;
  }
  if (Array.isArray(subassembliesOrTransforms) && subassembliesOrTransforms.length > 0) {
    return buildSubassemblyTransforms(subassembliesOrTransforms, brickSystem);
  }
  if (
    typeof subassembliesOrTransforms === 'object' &&
    Array.isArray(subassembliesOrTransforms.subassemblies) &&
    subassembliesOrTransforms.subassemblies.length > 0
  ) {
    return buildSubassemblyTransforms(subassembliesOrTransforms, brickSystem);
  }
  return null;
}

// Returns inclusive integer grid bounds (xMin..xMax, yMin..yMax, zMin..zMax in studs/plates),
// plus continuous world-unit center [cx, cy, cz] (where cz is scaled by plateHeightRatio)
// and max world-unit span for camera framing.
// Accepts either `(model)` or `(pieces, brickSystem = 'classic', subassembliesOrTransforms = null)`.
export function getModelBounds(piecesOrModel, brickSystem = 'classic', subassembliesOrTransforms = null) {
  let pieces = piecesOrModel;
  let resolvedSystem = brickSystem;
  let resolvedSubArg = subassembliesOrTransforms;
  if (!Array.isArray(piecesOrModel) && piecesOrModel && typeof piecesOrModel === 'object' && Array.isArray(piecesOrModel.pieces)) {
    pieces = piecesOrModel.pieces;
    if (typeof piecesOrModel.brickSystem === 'string') resolvedSystem = piecesOrModel.brickSystem;
    if (resolvedSubArg === null || resolvedSubArg === undefined) {
      resolvedSubArg = piecesOrModel.subassemblies ?? null;
    }
  }
  const { plateHeightRatio } = getBrickMetrics(resolvedSystem);
  if (!Array.isArray(pieces) || pieces.length === 0) {
    return {
      xMin: 0,
      xMax: 0,
      yMin: 0,
      yMax: 0,
      zMin: 0,
      zMax: 0,
      cols: 1,
      rows: 1,
      heightPlates: 1,
      center: [0.5, 0.5, plateHeightRatio / 2],
      span: 1,
    };
  }

  const transforms = resolveTransformsArg(resolvedSubArg, resolvedSystem);

  let xMin = Infinity;
  let xMax = -Infinity;
  let yMin = Infinity;
  let yMax = -Infinity;
  let zMin = Infinity;
  let zMax = -Infinity;

  for (const p of pieces) {
    let px0 = p.x;
    let px1 = p.x + p.w;
    let py0 = p.y;
    let py1 = p.y + p.d;
    let pz0 = p.z;
    let pz1 = p.z + p.h;
    let cylInfo = null;
    if (p.shape === 'wheel') {
      const wcx = p.x + p.w / 2;
      const wcy = p.y + p.d / 2;
      const alongY = p.facing === 'front' || p.facing === 'back';
      const hx = alongY ? 1.6 : 0.8;
      const hy = alongY ? 0.8 : 1.6;
      px0 = wcx - hx;
      px1 = wcx + hx;
      py0 = wcy - hy;
      py1 = wcy + hy;
      cylInfo = {
        cx: wcx,
        cy: wcy,
        cz: p.z + p.h / 2,
        rS: 1.6,
        halfW: 0.8,
        axisDir: alongY ? [0, 1, 0] : [1, 0, 0],
      };
    } else if (p.shape === 'round' && p.h === 1 && typeof p.facing === 'string') {
      const thick = 0.56;
      const radZ = 0.46 / plateHeightRatio;
      const cz = p.z + 0.5;
      px0 = p.x + 0.04;
      px1 = p.x + 0.96;
      py0 = p.y + 0.04;
      py1 = p.y + 0.96;
      if (p.facing === 'front') {
        py0 = p.y;
        py1 = p.y + thick;
      } else if (p.facing === 'back') {
        py0 = p.y + 1 - thick;
        py1 = p.y + 1;
      } else if (p.facing === 'left') {
        px0 = p.x + 1 - thick;
        px1 = p.x + 1;
      } else if (p.facing === 'right') {
        px0 = p.x;
        px1 = p.x + thick;
      }
      pz0 = cz - radZ;
      pz1 = cz + radZ;
    } else if (p.shape === 'technic_wheel') {
      const spec =
        typeof p.variant === 'string' && Object.hasOwn(TECHNIC_WHEEL_BOUNDS_DIMS, p.variant)
          ? TECHNIC_WHEEL_BOUNDS_DIMS[p.variant]
          : null;
      if (spec && (p.axis === 'x' || p.axis === 'y')) {
        const wcx = p.axis === 'x' ? p.x + p.w / 2 : p.x;
        const wcy = p.axis === 'x' ? p.y : p.y + p.d / 2;
        const wcz = p.z + TECHNIC_HOLE_Z_OFF;
        const hx = p.axis === 'x' ? spec.w / 2 : spec.rS;
        const hy = p.axis === 'x' ? spec.rS : spec.w / 2;
        px0 = wcx - hx;
        px1 = wcx + hx;
        py0 = wcy - hy;
        py1 = wcy + hy;
        pz0 = wcz - spec.rP;
        pz1 = wcz + spec.rP;
        cylInfo = {
          cx: wcx,
          cy: wcy,
          cz: wcz,
          rS: spec.rS,
          halfW: spec.w / 2,
          axisDir: p.axis === 'x' ? [1, 0, 0] : [0, 1, 0],
        };
      }
    } else if (p.shape === 'technic_gear') {
      if (p.axis === 'x' || p.axis === 'y') {
        const gcx = p.axis === 'x' ? p.x + 0.5 : p.x;
        const gcy = p.axis === 'x' ? p.y : p.y + 0.5;
        const gcz = p.z + TECHNIC_HOLE_Z_OFF;
        const hx = p.axis === 'x' ? TECHNIC_GEAR_BOUNDS_DIMS.t / 2 : TECHNIC_GEAR_BOUNDS_DIMS.rS;
        const hy = p.axis === 'x' ? TECHNIC_GEAR_BOUNDS_DIMS.rS : TECHNIC_GEAR_BOUNDS_DIMS.t / 2;
        px0 = gcx - hx;
        px1 = gcx + hx;
        py0 = gcy - hy;
        py1 = gcy + hy;
        pz0 = gcz - TECHNIC_GEAR_BOUNDS_DIMS.rP;
        pz1 = gcz + TECHNIC_GEAR_BOUNDS_DIMS.rP;
        cylInfo = {
          cx: gcx,
          cy: gcy,
          cz: gcz,
          rS: TECHNIC_GEAR_BOUNDS_DIMS.rS,
          halfW: TECHNIC_GEAR_BOUNDS_DIMS.t / 2,
          axisDir: p.axis === 'x' ? [1, 0, 0] : [0, 1, 0],
        };
      }
    } else if (p.shape === 'technic_axle') {
      if (p.axis === 'x' || p.axis === 'y' || p.axis === 'z') {
        const ph = plateHeightRatio || PLATE_HEIGHT_RATIO;
        const acz = p.z + TECHNIC_HOLE_Z_OFF;
        if (p.variant === 'kickstand' && (p.axis === 'x' || p.axis === 'y')) {
          const f =
            p.facing === 'front' || p.facing === 'back' || p.facing === 'left' || p.facing === 'right'
              ? p.facing
              : p.axis === 'x'
                ? 'left'
                : 'back';
          const fx = f === 'right' ? 1 : f === 'left' ? -1 : 0;
          const fy = f === 'front' ? 1 : f === 'back' ? -1 : 0;
          const topX =
            p.axis === 'x'
              ? f === 'left'
                ? p.x + 0.25
                : f === 'right'
                  ? p.x + p.w - 0.25
                  : p.x + p.w / 2
              : p.x;
          const topY =
            p.axis === 'y'
              ? f === 'back'
                ? p.y + 0.25
                : f === 'front'
                  ? p.y + p.d - 0.25
                  : p.y + p.d / 2
              : p.y;
          const dropStuds = Math.max(0.4, acz * ph);
          const leanStuds = dropStuds * 0.35;
          const footX = topX + fx * leanStuds;
          const footY = topY + fy * leanStuds;
          const rPin = 0.28;
          const rRod = 0.22;
          const rFoot = 0.34;
          px0 = Math.min(p.axis === 'x' ? p.x : topX - rPin, topX - rRod, footX - rFoot);
          px1 = Math.max(p.axis === 'x' ? p.x + p.w : topX + rPin, topX + rRod, footX + rFoot);
          py0 = Math.min(p.axis === 'y' ? p.y : topY - rPin, topY - rRod, footY - rFoot);
          py1 = Math.max(p.axis === 'y' ? p.y + p.d : topY + rPin, topY + rRod, footY + rFoot);
          pz0 = 0;
          pz1 = acz + rPin / ph;
        } else {
          const r = p.variant === 'pod' ? 0.45 : 0.3;
          const rZ = r / ph;
          if (p.axis === 'x') {
            px0 = p.x;
            px1 = p.x + p.w;
            py0 = p.y - r;
            py1 = p.y + r;
            pz0 = acz - rZ;
            pz1 = acz + rZ;
          } else if (p.axis === 'y') {
            px0 = p.x - r;
            px1 = p.x + r;
            py0 = p.y;
            py1 = p.y + p.d;
            pz0 = acz - rZ;
            pz1 = acz + rZ;
          } else {
            px0 = p.x - r;
            px1 = p.x + r;
            py0 = p.y - r;
            py1 = p.y + r;
            pz0 = p.z;
            pz1 = p.z + p.h;
          }
        }
      }
    } else if (p.shape === 'energy_blade') {
      if (p.variant === 'neon_blade') {
        const bcz = p.z + TECHNIC_HOLE_Z_OFF;
        const len = 7.2;
        const hw = 0.55;
        const hz = 1.2;
        if (p.facing === 'front') {
          px0 = p.x - hw;
          px1 = p.x + hw;
          py0 = p.y;
          py1 = p.y + len;
        } else if (p.facing === 'back') {
          px0 = p.x - hw;
          px1 = p.x + hw;
          py0 = p.y - len;
          py1 = p.y;
        } else if (p.facing === 'right') {
          px0 = p.x;
          px1 = p.x + len;
          py0 = p.y - hw;
          py1 = p.y + hw;
        } else if (p.facing === 'left') {
          px0 = p.x - len;
          px1 = p.x;
          py0 = p.y - hw;
          py1 = p.y + hw;
        }
        pz0 = bcz - hz;
        pz1 = bcz + hz;
      } else if (p.variant === 'dragon_fin') {
        const hx = p.x + p.w / 2;
        const hy = p.y + p.d / 2;
        const hz = p.z + 1.4;
        const hw = 0.175;
        const len = 4.8;
        const rise = 8.5;
        if (p.facing === 'front') {
          px0 = hx - hw;
          px1 = hx + hw;
          py0 = hy - 0.25;
          py1 = hy + len;
        } else if (p.facing === 'back') {
          px0 = hx - hw;
          px1 = hx + hw;
          py0 = hy - len;
          py1 = hy + 0.25;
        } else if (p.facing === 'right') {
          px0 = hx - 0.25;
          px1 = hx + len;
          py0 = hy - hw;
          py1 = hy + hw;
        } else if (p.facing === 'left') {
          px0 = hx - len;
          px1 = hx + 0.25;
          py0 = hy - hw;
          py1 = hy + hw;
        }
        pz0 = hz;
        pz1 = hz + rise;
      }
    }

    const tr = p.subassembly && transforms ? transforms.get(p.subassembly) : null;
    if (tr) {
      if (cylInfo) {
        const cw = tr.toWorldStuds([cylInfo.cx, cylInfo.cy, cylInfo.cz]);
        const uw = tr.rotateDir(cylInfo.axisDir);
        const ex = cylInfo.halfW * Math.abs(uw[0]) + cylInfo.rS * Math.sqrt(Math.max(0, 1 - uw[0] * uw[0]));
        const ey = cylInfo.halfW * Math.abs(uw[1]) + cylInfo.rS * Math.sqrt(Math.max(0, 1 - uw[1] * uw[1]));
        const ez = cylInfo.halfW * Math.abs(uw[2]) + cylInfo.rS * Math.sqrt(Math.max(0, 1 - uw[2] * uw[2]));
        px0 = cw[0] - ex;
        px1 = cw[0] + ex;
        py0 = cw[1] - ey;
        py1 = cw[1] + ey;
        pz0 = (cw[2] - ez) / plateHeightRatio;
        pz1 = (cw[2] + ez) / plateHeightRatio;
      } else {
        const zs0 = pz0 * plateHeightRatio;
        const zs1 = pz1 * plateHeightRatio;
        let wx0 = Infinity;
        let wx1 = -Infinity;
        let wy0 = Infinity;
        let wy1 = -Infinity;
        let wz0 = Infinity;
        let wz1 = -Infinity;
        const xs = [px0, px1];
        const ys = [py0, py1];
        const zs = [zs0, zs1];
        for (let ix = 0; ix < 2; ix += 1) {
          for (let iy = 0; iy < 2; iy += 1) {
            for (let iz = 0; iz < 2; iz += 1) {
              const w = tr.toWorldStudsFromStuds([xs[ix], ys[iy], zs[iz]]);
              if (w[0] < wx0) wx0 = w[0];
              if (w[0] > wx1) wx1 = w[0];
              if (w[1] < wy0) wy0 = w[1];
              if (w[1] > wy1) wy1 = w[1];
              if (w[2] < wz0) wz0 = w[2];
              if (w[2] > wz1) wz1 = w[2];
            }
          }
        }
        px0 = wx0;
        px1 = wx1;
        py0 = wy0;
        py1 = wy1;
        pz0 = wz0 / plateHeightRatio;
        pz1 = wz1 / plateHeightRatio;
      }
    }

    if (px0 < xMin) xMin = px0;
    if (px1 - 1 > xMax) xMax = px1 - 1;
    if (py0 < yMin) yMin = py0;
    if (py1 - 1 > yMax) yMax = py1 - 1;
    if (pz0 < zMin) zMin = pz0;
    if (pz1 - 1 > zMax) zMax = pz1 - 1;
  }

  const cols = xMax - xMin + 1;
  const rows = yMax - yMin + 1;
  const heightPlates = zMax - zMin + 1;
  const heightWorld = heightPlates * plateHeightRatio;

  const cx = (xMin + xMax + 1) / 2;
  const cy = (yMin + yMax + 1) / 2;
  const cz = ((zMin + zMax + 1) / 2) * plateHeightRatio;
  const span = Math.max(cols, rows, heightWorld);

  return {
    xMin,
    xMax,
    yMin,
    yMax,
    zMin,
    zMax,
    cols,
    rows,
    heightPlates,
    center: [cx, cy, cz],
    span,
  };
}

// Real measurements: classic LEGO studs sit 8.0 mm apart (3.2 mm plate, 1.7 mm stud).
const MM_PER_INCH = 25.4;

function roundToTenth(value) {
  return Math.round(value * 10) / 10;
}

// Size of the finished model in inches, rounded to 1 decimal.
// Accepts either `(model)` or `(pieces, brickSystem = 'classic', subassembliesOrTransforms = null)`.
export function getModelSizeInches(piecesOrModel, brickSystem = 'classic', subassembliesOrTransforms = null) {
  const resolvedSystem =
    !Array.isArray(piecesOrModel) && piecesOrModel && typeof piecesOrModel.brickSystem === 'string'
      ? piecesOrModel.brickSystem
      : brickSystem;
  const m = getBrickMetrics(resolvedSystem);
  const { cols, rows, heightPlates } = getModelBounds(
    piecesOrModel,
    resolvedSystem,
    subassembliesOrTransforms
  );
  return {
    widthIn: roundToTenth((cols * m.studPitchMm) / MM_PER_INCH),
    depthIn: roundToTenth((rows * m.studPitchMm) / MM_PER_INCH),
    heightIn: roundToTenth((heightPlates * m.unitHeightMm + m.topStudHeightMm) / MM_PER_INCH),
  };
}
