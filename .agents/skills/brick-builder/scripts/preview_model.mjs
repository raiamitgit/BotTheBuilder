import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import {
  PLATE_HEIGHT_RATIO,
  getLegoColor,
  getModelBounds,
  getModelSizeInches,
  isAnyColor,
} from '../engine/colors.mjs';
import { applyAnyColorToHiddenPieces } from '../engine/hidden.mjs';
import {
  getPieceShape,
  getTechnicWheelInfo,
  getWedgeCells,
  getWheelGeometryInfo,
  getWheelHolderPinZ,
  isRoundCone,
  isSidewaysRound,
  isWedge,
} from '../engine/pieces.mjs';

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = path.resolve(SKILL_DIR, '..', '..', '..');

const HELP_TEXT = `Usage:
  node preview_model.mjs <dir-or-model.js> [--out <dir>] [--step <N>]

Options:
  --out <dir>    Write preview PNGs into <dir> instead of <model-dir>/views
  --step <N>     Render only pieces up to step N (default: all steps)
  -h, --help     Show this help message and exit

Outputs:
  Zero-dependency 3D studio renders of model.js using built-in Node modules only.
  Writes preview.png (3/4 hero) and views/{34,front,side,back,top,sheet}.png.
`;

function parseArgs(argv) {
  let target = null;
  let outDir = null;
  let maxStep = Infinity;
  let help = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--out') {
      if (i + 1 >= argv.length) throw new Error('Missing directory after --out');
      outDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--out=')) {
      outDir = path.resolve(arg.slice('--out='.length));
    } else if (arg === '--step') {
      if (i + 1 >= argv.length) throw new Error('Missing step number after --step');
      maxStep = Number(argv[i + 1]);
      if (!Number.isInteger(maxStep) || maxStep < 1) throw new Error(`Invalid --step value: ${argv[i + 1]}`);
      i += 1;
    } else if (arg.startsWith('--step=')) {
      maxStep = Number(arg.slice('--step='.length));
      if (!Number.isInteger(maxStep) || maxStep < 1) throw new Error(`Invalid --step value: ${arg}`);
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown flag: ${arg}`);
    } else if (!target) {
      target = arg;
    } else {
      throw new Error(`Unexpected extra argument: ${arg}`);
    }
  }
  return { target, outDir, maxStep, help };
}

// ---------------------------------------------------------------------------
// Minimal zero-dependency PNG encoder (no metadata)
// ---------------------------------------------------------------------------
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePngRgb(width, height, rgb) {
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Tiny 5x7 uppercase bitmap font for clean view labels on the contact sheet
const FONT_5X7 = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
};

function drawLabelPill(buf, imgW, imgH, x0, y0, text) {
  const up = text.toUpperCase();
  const scale = 2;
  const charW = 6 * scale;
  const padX = 10;
  const padY = 6;
  const pillW = up.length * charW - scale + padX * 2;
  const pillH = 7 * scale + padY * 2;

  for (let py = y0; py < Math.min(imgH, y0 + pillH); py += 1) {
    for (let px = x0; px < Math.min(imgW, x0 + pillW); px += 1) {
      if (px < 0 || py < 0) continue;
      const idx = (py * imgW + px) * 3;
      const onBorder = px === x0 || py === y0 || px === x0 + pillW - 1 || py === y0 + pillH - 1;
      if (onBorder) {
        buf[idx] = 200;
        buf[idx + 1] = 196;
        buf[idx + 2] = 188;
      } else {
        buf[idx] = Math.round(buf[idx] * 0.14 + 24 * 0.86);
        buf[idx + 1] = Math.round(buf[idx + 1] * 0.14 + 27 * 0.86);
        buf[idx + 2] = Math.round(buf[idx + 2] * 0.14 + 34 * 0.86);
      }
    }
  }

  for (let ci = 0; ci < up.length; ci += 1) {
    const glyph = FONT_5X7[up[ci]] || FONT_5X7[' '];
    const gx0 = x0 + padX + ci * charW;
    const gy0 = y0 + padY;
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        if (glyph[r][c] !== '1') continue;
        for (let sy = 0; sy < scale; sy += 1) {
          for (let sx = 0; sx < scale; sx += 1) {
            const px = gx0 + c * scale + sx;
            const py = gy0 + r * scale + sy;
            if (px < 0 || py < 0 || px >= imgW || py >= imgH) continue;
            const idx = (py * imgW + px) * 3;
            buf[idx] = 248;
            buf[idx + 1] = 249;
            buf[idx + 2] = 250;
          }
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 3D Vector & Geometry Builders (model coords: x=right, y=front, z=up plates)
// World coords used for rendering: X = x, Y = z * PLATE_HEIGHT_RATIO, Z = y
// ---------------------------------------------------------------------------
function norm3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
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

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

const GAP = 0.016; // Realistic brick bevel gap in studs
const STUD_R = 0.305;
const STUD_H = 0.21;

function toWorld(mx, my, mzPlates) {
  return [mx, mzPlates * PLATE_HEIGHT_RATIO, my];
}

function addTri(list, a, b, c, color, alpha = 1, metallic = false) {
  const n = norm3(cross3(sub3(b, a), sub3(c, a)));
  list.push({ a, b, c, n, color, alpha, metallic });
}

function addQuad(list, a, b, c, d, color, alpha = 1, metallic = false) {
  addTri(list, a, b, c, color, alpha, metallic);
  addTri(list, a, c, d, color, alpha, metallic);
}

function addEdge(edges, a, b, color) {
  edges.push({ a, b, color });
}

function edgeTone(rgb) {
  const lum = (rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114) / 255;
  if (lum < 0.22) {
    return [
      Math.min(255, Math.round(rgb[0] + 44)),
      Math.min(255, Math.round(rgb[1] + 46)),
      Math.min(255, Math.round(rgb[2] + 52)),
    ];
  }
  const f = lum > 0.8 ? 0.72 : 0.62;
  return [Math.round(rgb[0] * f), Math.round(rgb[1] * f), Math.round(rgb[2] * f)];
}

function addBox(tris, edges, x0, x1, y0, y1, z0, z1, rgb, alpha, metallic, withEdges = true) {
  const p000 = toWorld(x0, y0, z0);
  const p100 = toWorld(x1, y0, z0);
  const p110 = toWorld(x1, y1, z0);
  const p010 = toWorld(x0, y1, z0);
  const p001 = toWorld(x0, y0, z1);
  const p101 = toWorld(x1, y0, z1);
  const p111 = toWorld(x1, y1, z1);
  const p011 = toWorld(x0, y1, z1);

  // Outward CCW winding in right-handed (X=right, Y=up, Z=front)
  addQuad(tris, p010, p110, p111, p011, rgb, alpha, metallic); // +Z (front, y1)
  addQuad(tris, p100, p000, p001, p101, rgb, alpha, metallic); // -Z (back, y0)
  addQuad(tris, p110, p100, p101, p111, rgb, alpha, metallic); // +X (right, x1)
  addQuad(tris, p000, p010, p011, p001, rgb, alpha, metallic); // -X (left, x0)
  addQuad(tris, p011, p111, p101, p001, rgb, alpha, metallic); // +Y (top, z1)
  addQuad(tris, p000, p100, p110, p010, rgb, alpha, metallic); // -Y (bottom, z0)

  if (withEdges && alpha >= 0.95) {
    const ec = edgeTone(rgb);
    addEdge(edges, p000, p100, ec);
    addEdge(edges, p100, p110, ec);
    addEdge(edges, p110, p010, ec);
    addEdge(edges, p010, p000, ec);
    addEdge(edges, p001, p101, ec);
    addEdge(edges, p101, p111, ec);
    addEdge(edges, p111, p011, ec);
    addEdge(edges, p011, p001, ec);
    addEdge(edges, p000, p001, ec);
    addEdge(edges, p100, p101, ec);
    addEdge(edges, p110, p111, ec);
    addEdge(edges, p010, p011, ec);
  }
}

function addCylinderY(tris, edges, cx, cy, z0Plates, z1Plates, rBot, rTop, segs, rgb, alpha, metallic, withRim = false) {
  const yBot = z0Plates * PLATE_HEIGHT_RATIO;
  const yTop = z1Plates * PLATE_HEIGHT_RATIO;
  const ringBot = [];
  const ringTop = [];
  for (let i = 0; i < segs; i += 1) {
    const ang = (i / segs) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    ringBot.push([cx + ca * rBot, yBot, cy + sa * rBot]);
    ringTop.push([cx + ca * rTop, yTop, cy + sa * rTop]);
  }
  const cBot = [cx, yBot, cy];
  const cTop = [cx, yTop, cy];
  const ec = edgeTone(rgb);

  for (let i = 0; i < segs; i += 1) {
    const j = (i + 1) % segs;
    addQuad(tris, ringBot[j], ringBot[i], ringTop[i], ringTop[j], rgb, alpha, metallic);
    addTri(tris, cTop, ringTop[j], ringTop[i], rgb, alpha, metallic);
    addTri(tris, cBot, ringBot[i], ringBot[j], rgb, alpha, metallic);
    if (withRim && alpha >= 0.95) {
      addEdge(edges, ringTop[i], ringTop[j], ec);
      addEdge(edges, ringBot[i], ringBot[j], ec);
    }
  }
}

function addCylinderAxis(tris, edges, cx, cy, czPlates, radius, length, axis, segs, rgb, alpha, metallic, withRim = false) {
  const wy = czPlates * PLATE_HEIGHT_RATIO;
  const half = length / 2;
  const r0 = [];
  const r1 = [];
  for (let i = 0; i < segs; i += 1) {
    const ang = (i / segs) * Math.PI * 2;
    const ca = Math.cos(ang) * radius;
    const sa = Math.sin(ang) * radius;
    if (axis === 'x') {
      r0.push([cx - half, wy + ca, cy + sa]);
      r1.push([cx + half, wy + ca, cy + sa]);
    } else {
      r0.push([cx + ca, wy + sa, cy - half]);
      r1.push([cx + ca, wy + sa, cy + half]);
    }
  }
  const c0 = axis === 'x' ? [cx - half, wy, cy] : [cx, wy, cy - half];
  const c1 = axis === 'x' ? [cx + half, wy, cy] : [cx, wy, cy + half];
  const ec = edgeTone(rgb);
  for (let i = 0; i < segs; i += 1) {
    const j = (i + 1) % segs;
    // Outward CCW winding verified for both x and y axes
    addQuad(tris, r0[i], r0[j], r1[j], r1[i], rgb, alpha, metallic);
    addTri(tris, c1, r1[i], r1[j], rgb, alpha, metallic);
    addTri(tris, c0, r0[j], r0[i], rgb, alpha, metallic);
    if (withRim && alpha >= 0.95) {
      addEdge(edges, r0[i], r0[j], ec);
      addEdge(edges, r1[i], r1[j], ec);
    }
  }
}

function addTopStud(tris, edges, sx, sy, zTopPlates, rgb, alpha, metallic) {
  addCylinderY(
    tris,
    edges,
    sx + 0.5,
    sy + 0.5,
    zTopPlates,
    zTopPlates + STUD_H / PLATE_HEIGHT_RATIO,
    STUD_R,
    STUD_R,
    10,
    rgb,
    alpha,
    metallic,
    true
  );
}

// Extruded 2D profile along the slope axis `facing` (u goes 0..len from tall/back end to toe/front end, v goes 0..h)
function addProfileAlongFacing(tris, edges, piece, profileUV, rgb, alpha, metallic) {
  const x0 = piece.x + GAP;
  const x1 = piece.x + piece.w - GAP;
  const y0 = piece.y + GAP;
  const y1 = piece.y + piece.d - GAP;
  const z0 = piece.z;
  const alongY = piece.facing === 'front' || piece.facing === 'back';
  const len = (alongY ? piece.d : piece.w) - GAP * 2;
  const ec = edgeTone(rgb);

  function mapPt(uNorm, vPlates, sideEnd) {
    const u = uNorm * len;
    const z = z0 + vPlates;
    if (piece.facing === 'front') {
      return toWorld(sideEnd ? x1 : x0, y0 + u, z);
    }
    if (piece.facing === 'back') {
      return toWorld(sideEnd ? x0 : x1, y1 - u, z);
    }
    if (piece.facing === 'right') {
      return toWorld(x0 + u, sideEnd ? y0 : y1, z);
    }
    return toWorld(x1 - u, sideEnd ? y1 : y0, z);
  }

  const leftPts = profileUV.map(([u, v]) => mapPt(u, v, false));
  const rightPts = profileUV.map(([u, v]) => mapPt(u, v, true));
  const n = profileUV.length;

  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    addQuad(tris, leftPts[i], rightPts[i], rightPts[j], leftPts[j], rgb, alpha, metallic);
    if (alpha >= 0.95) {
      addEdge(edges, leftPts[i], leftPts[j], ec);
      addEdge(edges, rightPts[i], rightPts[j], ec);
      addEdge(edges, leftPts[i], rightPts[i], ec);
    }
  }
  let cu = 0;
  let cv = 0;
  for (const [u, v] of profileUV) {
    cu += u;
    cv += v;
  }
  const lc = mapPt(cu / n, cv / n, false);
  const rc = mapPt(cu / n, cv / n, true);
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    addTri(tris, lc, leftPts[i], leftPts[j], rgb, alpha, metallic);
    addTri(tris, rc, rightPts[j], rightPts[i], rgb, alpha, metallic);
  }
}

function buildOccupancyTop(pieces) {
  const occ = new Set();
  for (const p of pieces) {
    const shape = getPieceShape(p);
    if (shape === 'wheel' || shape === 'technic_wheel' || shape === 'technic_axle' || shape === 'technic_gear') continue;
    if (isSidewaysRound(p)) continue;
    const c = getLegoColor(p.color);
    if (c.transparent) continue;
    if (isWedge(p)) {
      for (const [wx, wy] of getWedgeCells(p)) {
        for (let z = p.z; z < p.z + p.h; z += 1) occ.add(`${wx},${wy},${z}`);
      }
      continue;
    }
    for (let x = p.x; x < p.x + p.w; x += 1) {
      for (let y = p.y; y < p.y + p.d; y += 1) {
        for (let z = p.z; z < p.z + p.h; z += 1) {
          occ.add(`${x},${y},${z}`);
        }
      }
    }
  }
  return occ;
}

function buildSceneGeometry(model, maxStep = Infinity) {
  const pieces = (model.pieces || []).filter((p) => (p.step ?? 1) <= maxStep);
  const occ = buildOccupancyTop(pieces);
  const opaqueTris = [];
  const transTris = [];
  const edges = [];

  for (const p of pieces) {
    const shape = getPieceShape(p);
    const col = getLegoColor(p.color);
    const rgb = isAnyColor(p.color) ? [120, 150, 175] : col.rgb;
    const alpha = col.transparent ? (col.opacity ?? 0.72) : 1;
    const metallic = Boolean(col.metallic);
    const targetTris = alpha < 0.99 ? transTris : opaqueTris;

    const zTop = p.z + p.h;
    const addStudsForBox = (xStart, xEnd, yStart, yEnd) => {
      for (let sx = xStart; sx < xEnd; sx += 1) {
        for (let sy = yStart; sy < yEnd; sy += 1) {
          if (occ.has(`${sx},${sy},${zTop}`)) continue;
          addTopStud(targetTris, edges, sx, sy, zTop, rgb, alpha, metallic);
        }
      }
    };

    if (
      shape === 'block' ||
      shape === 'technic_brick' ||
      shape === 'technic_plate' ||
      shape === 'turntable' ||
      shape === 'hinge_bar' ||
      shape === 'hinge_clip' ||
      shape === 'hinge_brick_base' ||
      shape === 'hinge_brick_top' ||
      shape === 'ball_joint' ||
      shape === 'ball_socket' ||
      shape === 'clip_up'
    ) {
      addBox(targetTris, edges, p.x + GAP, p.x + p.w - GAP, p.y + GAP, p.y + p.d - GAP, p.z, zTop, rgb, alpha, metallic);
      if (shape !== 'hinge_brick_base' && shape !== 'hinge_brick_top' && !(shape === 'technic_brick' && p.variant === 'liftarm')) {
        addStudsForBox(p.x, p.x + p.w, p.y, p.y + p.d);
      }
    } else if (shape === 'tile') {
      addBox(targetTris, edges, p.x + GAP, p.x + p.w - GAP, p.y + GAP, p.y + p.d - GAP, p.z, zTop, rgb, alpha, metallic);
      if (p.variant === 'grille') {
        const ec = edgeTone(rgb);
        const alongX = p.w >= p.d;
        const slots = 4;
        for (let s = 1; s < slots; s += 1) {
          const frac = s / slots;
          if (alongX) {
            const x = p.x + 0.1 + frac * (p.w - 0.2);
            addEdge(edges, toWorld(x, p.y + 0.12, zTop + 0.02), toWorld(x, p.y + p.d - 0.12, zTop + 0.02), ec);
          } else {
            const y = p.y + 0.1 + frac * (p.d - 0.2);
            addEdge(edges, toWorld(p.x + 0.12, y, zTop + 0.02), toWorld(p.x + p.w - 0.12, y, zTop + 0.02), ec);
          }
        }
      }
    } else if (shape === 'side_stud') {
      addBox(targetTris, edges, p.x + GAP, p.x + p.w - GAP, p.y + GAP, p.y + p.d - GAP, p.z, zTop, rgb, alpha, metallic);
      addStudsForBox(p.x, p.x + p.w, p.y, p.y + p.d);
      const cx = p.x + 0.5;
      const cy = p.y + 0.5;
      const cz = p.z + 1.5;
      if (p.facing === 'front') addCylinderAxis(targetTris, edges, cx, p.y + 1 + STUD_H / 2, cz, STUD_R, STUD_H, 'y', 10, rgb, alpha, metallic, true);
      else if (p.facing === 'back') addCylinderAxis(targetTris, edges, cx, p.y - STUD_H / 2, cz, STUD_R, STUD_H, 'y', 10, rgb, alpha, metallic, true);
      else if (p.facing === 'right') addCylinderAxis(targetTris, edges, p.x + 1 + STUD_H / 2, cy, cz, STUD_R, STUD_H, 'x', 10, rgb, alpha, metallic, true);
      else if (p.facing === 'left') addCylinderAxis(targetTris, edges, p.x - STUD_H / 2, cy, cz, STUD_R, STUD_H, 'x', 10, rgb, alpha, metallic, true);
    } else if (shape === 'slope') {
      const alongY = p.facing === 'front' || p.facing === 'back';
      const lenStuds = alongY ? p.d : p.w;
      const shelfU = Math.min(0.98, 1 / lenStuds);
      const profile = [
        [0, 0],
        [1, 0],
        [1, 0.35],
        [shelfU, p.h],
        [0, p.h],
      ];
      addProfileAlongFacing(targetTris, edges, p, profile, rgb, alpha, metallic);
      if (p.facing === 'front') addStudsForBox(p.x, p.x + p.w, p.y, p.y + 1);
      else if (p.facing === 'back') addStudsForBox(p.x, p.x + p.w, p.y + p.d - 1, p.y + p.d);
      else if (p.facing === 'right') addStudsForBox(p.x, p.x + 1, p.y, p.y + p.d);
      else if (p.facing === 'left') addStudsForBox(p.x + p.w - 1, p.x + p.w, p.y, p.y + p.d);
    } else if (shape === 'slope_inv') {
      const alongY = p.facing === 'front' || p.facing === 'back';
      const lenStuds = alongY ? p.d : p.w;
      const baseU = Math.min(0.98, 1 / lenStuds);
      const profile = [
        [0, 0],
        [baseU, 0],
        [1, p.h - 0.55],
        [1, p.h],
        [0, p.h],
      ];
      addProfileAlongFacing(targetTris, edges, p, profile, rgb, alpha, metallic);
      addStudsForBox(p.x, p.x + p.w, p.y, p.y + p.d);
    } else if (shape === 'slope_curved') {
      const segs = 6;
      const profile = [[0, 0], [1, 0]];
      const toe = 0.42;
      for (let i = 0; i <= segs; i += 1) {
        const t = i / segs;
        const u = 1 - t;
        const arch = Math.sin(t * Math.PI * 0.5);
        const v = toe + (p.h - toe) * Math.pow(arch, 0.82);
        profile.push([u, v]);
      }
      addProfileAlongFacing(targetTris, edges, p, profile, rgb, alpha, metallic);
    } else if (shape === 'round') {
      if (isSidewaysRound(p)) {
        const thick = 0.44;
        const cz = p.z + 0.5;
        const cx = p.x + 0.5;
        const cy = p.y + 0.5;
        if (p.facing === 'front') {
          addCylinderAxis(targetTris, edges, cx, p.y + thick / 2, cz, 0.46, thick, 'y', 14, rgb, alpha, metallic, true);
          addCylinderAxis(targetTris, edges, cx, p.y + thick + STUD_H * 0.45, cz, STUD_R, STUD_H * 0.9, 'y', 10, rgb, alpha, metallic, true);
        } else if (p.facing === 'back') {
          addCylinderAxis(targetTris, edges, cx, p.y + 1 - thick / 2, cz, 0.46, thick, 'y', 14, rgb, alpha, metallic, true);
          addCylinderAxis(targetTris, edges, cx, p.y + 1 - thick - STUD_H * 0.45, cz, STUD_R, STUD_H * 0.9, 'y', 10, rgb, alpha, metallic, true);
        } else if (p.facing === 'right') {
          addCylinderAxis(targetTris, edges, p.x + thick / 2, cy, cz, 0.46, thick, 'x', 14, rgb, alpha, metallic, true);
          addCylinderAxis(targetTris, edges, p.x + thick + STUD_H * 0.45, cy, cz, STUD_R, STUD_H * 0.9, 'x', 10, rgb, alpha, metallic, true);
        } else if (p.facing === 'left') {
          addCylinderAxis(targetTris, edges, p.x + 1 - thick / 2, cy, cz, 0.46, thick, 'x', 14, rgb, alpha, metallic, true);
          addCylinderAxis(targetTris, edges, p.x + 1 - thick - STUD_H * 0.45, cy, cz, STUD_R, STUD_H * 0.9, 'x', 10, rgb, alpha, metallic, true);
        }
      } else if (isRoundCone(p)) {
        const cx = p.x + p.w / 2;
        const cy = p.y + p.d / 2;
        addCylinderY(targetTris, edges, cx, cy, p.z, zTop, p.w * 0.48, 0.34, 16, rgb, alpha, metallic, true);
        addCylinderY(targetTris, edges, cx, cy, zTop, zTop + STUD_H / PLATE_HEIGHT_RATIO, STUD_R, STUD_R, 10, rgb, alpha, metallic, true);
      } else {
        const cx = p.x + p.w / 2;
        const cy = p.y + p.d / 2;
        const r = Math.min(p.w, p.d) * 0.48;
        addCylinderY(targetTris, edges, cx, cy, p.z, zTop, r, r, 16, rgb, alpha, metallic, true);
        addStudsForBox(p.x, p.x + p.w, p.y, p.y + p.d);
      }
    } else if (shape === 'wedge') {
      const cells = getWedgeCells(p);
      for (const [wx, wy] of cells) {
        addBox(targetTris, edges, wx + GAP, wx + 1 - GAP, wy + GAP, wy + 1 - GAP, p.z, zTop, rgb, alpha, metallic);
        if (!occ.has(`${wx},${wy},${zTop}`)) {
          addTopStud(targetTris, edges, wx, wy, zTop, rgb, alpha, metallic);
        }
      }
    } else if (shape === 'wheel_holder') {
      addBox(targetTris, edges, p.x + GAP, p.x + p.w - GAP, p.y + GAP, p.y + p.d - GAP, p.z, zTop, rgb, alpha, metallic);
      const pinZ = getWheelHolderPinZ(p);
      if (p.facing === 'down') {
        addBox(targetTris, edges, p.x + 0.12, p.x + 0.36, p.y + 0.65, p.y + 1.35, pinZ - 0.4, p.z, rgb, alpha, metallic);
        addBox(targetTris, edges, p.x + 1.64, p.x + 1.88, p.y + 0.65, p.y + 1.35, pinZ - 0.4, p.z, rgb, alpha, metallic);
      } else {
        const axis = p.facing === 'front' || p.facing === 'back' ? 'y' : 'x';
        const cx = p.x + p.w / 2;
        const cy = p.y + p.d / 2;
        addCylinderAxis(targetTris, edges, cx, cy, pinZ, 0.22, 2.4, axis, 10, [110, 116, 124], 1, true, false);
      }
    } else if (shape === 'wheel') {
      const info = getWheelGeometryInfo(p);
      addCylinderAxis(targetTris, edges, info.cx, info.cy, info.cz, info.radius, info.width, info.axleAxis, 20, [32, 35, 40], 1, false, true);
      addCylinderAxis(targetTris, edges, info.cx, info.cy, info.cz, info.radius * 0.56, info.width + 0.08, info.axleAxis, 14, [196, 202, 210], 1, true, true);
    } else if (shape === 'technic_wheel') {
      const info = getTechnicWheelInfo(p);
      if (info) {
        addCylinderAxis(targetTris, edges, info.cx, info.cy, info.cz, info.radiusStuds, info.width, info.axis, 20, [32, 35, 40], 1, false, true);
        addCylinderAxis(targetTris, edges, info.cx, info.cy, info.cz, info.radiusStuds * 0.55, info.width + 0.06, info.axis, 14, [198, 204, 212], 1, true, true);
      }
    } else if (shape === 'canopy') {
      const profile = [
        [0, 0],
        [1, 0],
        [1, 1.2],
        [0.55, p.h],
        [0, p.h],
      ];
      addProfileAlongFacing(targetTris, edges, p, profile, rgb, alpha, metallic);
    } else {
      addBox(targetTris, edges, p.x + GAP, p.x + p.w - GAP, p.y + GAP, p.y + p.d - GAP, p.z, zTop, rgb, alpha, metallic);
    }
  }

  return { opaqueTris, transTris, edges, pieces };
}

// ---------------------------------------------------------------------------
// Software 3D Perspective Rasterizer (2x SSAA, Z-buffer, shadow map, 3-tone light)
// ---------------------------------------------------------------------------
function shadeSurface(rgb, n, viewDir, metallic, lights, shadowFrac = 0) {
  const { keyDir, fillDir, rimDir } = lights;
  const ndlKey = Math.max(0, dot3(n, keyDir));
  const ndlFill = Math.max(0, dot3(n, fillDir));
  const ndlRim = Math.max(0, dot3(n, rimDir));
  const hemi = 0.5 + 0.5 * n[1];

  const halfVec = norm3([keyDir[0] + viewDir[0], keyDir[1] + viewDir[1], keyDir[2] + viewDir[2]]);
  const specPow = metallic ? 24 : 36;
  const specAmt = (metallic ? 0.34 : 0.20) * Math.pow(Math.max(0, dot3(n, halfVec)), specPow);

  const lum = (rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114) / 255;
  const ambBase = lum < 0.2 ? 0.34 : 0.28;
  const bounce = 0.14 * Math.max(0, -n[1]);
  const directVis = 1 - 0.68 * shadowFrac;
  const diffuse = ambBase + 0.14 * hemi + bounce + (0.58 * ndlKey) * directVis + 0.16 * ndlFill + 0.14 * ndlRim;
  const spec = specAmt * directVis;

  const r = Math.min(255, Math.max(0, Math.round(rgb[0] * diffuse + 255 * spec)));
  const g = Math.min(255, Math.max(0, Math.round(rgb[1] * diffuse + 250 * spec)));
  const b = Math.min(255, Math.max(0, Math.round(rgb[2] * diffuse + 242 * spec)));
  return [r, g, b];
}

function makeCamera(center, radius, azDeg, elDeg, width, height, fovDeg = 30) {
  const az = (azDeg * Math.PI) / 180;
  const el = (elDeg * Math.PI) / 180;
  const fovRad = (fovDeg * Math.PI) / 180;
  const aspect = width / height;
  const tanHalfY = Math.tan(fovRad / 2);
  const tanHalfX = tanHalfY * aspect;
  const minHalf = Math.min(tanHalfX, tanHalfY);
  const dist = (radius / minHalf) * 1.28;

  const eye = [
    center[0] + dist * Math.cos(el) * Math.sin(az),
    center[1] + dist * Math.sin(el),
    center[2] + dist * Math.cos(el) * Math.cos(az),
  ];
  const fwd = norm3(sub3(center, eye));
  const worldUp = Math.abs(fwd[1]) > 0.99 ? [0, 0, -1] : [0, 1, 0];
  const right = norm3(cross3(fwd, worldUp));
  const up = cross3(right, fwd);
  const fy = (height / 2) / tanHalfY;
  const fx = fy;

  return {
    eye,
    fwd,
    right,
    up,
    fx,
    fy,
    cx: width / 2,
    cy: height / 2,
    project(pt) {
      const dx = pt[0] - eye[0];
      const dy = pt[1] - eye[1];
      const dz = pt[2] - eye[2];
      const vx = dx * right[0] + dy * right[1] + dz * right[2];
      const vy = dx * up[0] + dy * up[1] + dz * up[2];
      const vz = dx * fwd[0] + dy * fwd[1] + dz * fwd[2];
      if (vz <= 0.1) return null;
      return [
        width / 2 + (vx / vz) * fx,
        height / 2 - (vy / vz) * fy,
        vz,
      ];
    },
  };
}

function renderView(scene, bounds, azDeg, elDeg, outW, outH) {
  const ss = 2;
  const w = outW * ss;
  const h = outH * ss;
  const colorBuf = Buffer.alloc(w * h * 3);
  const zBuf = new Float32Array(w * h);
  zBuf.fill(Infinity);

  // Soft studio backdrop gradient
  for (let py = 0; py < h; py += 1) {
    const t = py / Math.max(1, h - 1);
    const br = Math.round(246 - t * 14);
    const bg = Math.round(244 - t * 15);
    const bb = Math.round(239 - t * 16);
    for (let px = 0; px < w; px += 1) {
      const dx = (px / w - 0.5) * 1.4;
      const dy = (py / h - 0.45) * 1.4;
      const vig = Math.max(0, 1 - (dx * dx + dy * dy) * 0.11);
      const idx = (py * w + px) * 3;
      colorBuf[idx] = Math.round(br * vig);
      colorBuf[idx + 1] = Math.round(bg * vig);
      colorBuf[idx + 2] = Math.round(bb * vig);
    }
  }

  const center = [
    bounds.center[0],
    bounds.center[2], // colors.mjs returns [cx, cy, cz_world]
    bounds.center[1],
  ];
  const radius = Math.max(2.0, bounds.span * 0.58);
  const cam = makeCamera(center, radius, azDeg, elDeg, w, h, 30);

  // Off-axis 3-tone studio lighting (strong right/top/left plane separation)
  const keyDir = norm3([
    0.76 * cam.right[0] + 0.60 * cam.up[0] - 0.25 * cam.fwd[0],
    0.76 * cam.right[1] + 0.60 * cam.up[1] - 0.25 * cam.fwd[1],
    0.76 * cam.right[2] + 0.60 * cam.up[2] - 0.25 * cam.fwd[2],
  ]);
  const fillDir = norm3([
    -0.75 * cam.right[0] + 0.22 * cam.up[0] - 0.62 * cam.fwd[0],
    -0.75 * cam.right[1] + 0.22 * cam.up[1] - 0.62 * cam.fwd[1],
    -0.75 * cam.right[2] + 0.22 * cam.up[2] - 0.62 * cam.fwd[2],
  ]);
  const rimDir = norm3([
    -0.15 * cam.right[0] + 0.55 * cam.up[0] + 0.82 * cam.fwd[0],
    -0.15 * cam.right[1] + 0.55 * cam.up[1] + 0.82 * cam.fwd[1],
    -0.15 * cam.right[2] + 0.55 * cam.up[2] + 0.82 * cam.fwd[2],
  ]);
  const lights = { keyDir, fillDir, rimDir };

  // Build 512x512 orthographic directional shadow map from upper-right key light
  const smSize = 512;
  const shadowBuf = new Float32Array(smSize * smSize);
  shadowBuf.fill(Infinity);
  const lFwd = [-keyDir[0], -keyDir[1], -keyDir[2]];
  const lUpRef = Math.abs(lFwd[1]) > 0.96 ? [0, 0, -1] : [0, 1, 0];
  const lRight = norm3(cross3(lFwd, lUpRef));
  const lUp = cross3(lRight, lFwd);
  const halfExt = radius * 1.55;
  const smScale = (smSize * 0.5) / halfExt;
  const smHalf = smSize * 0.5;

  function projectLight(pt) {
    const dx = pt[0] - center[0];
    const dy = pt[1] - center[1];
    const dz = pt[2] - center[2];
    const u = smHalf + (dx * lRight[0] + dy * lRight[1] + dz * lRight[2]) * smScale;
    const v = smHalf - (dx * lUp[0] + dy * lUp[1] + dz * lUp[2]) * smScale;
    const d = dx * lFwd[0] + dy * lFwd[1] + dz * lFwd[2];
    return [u, v, d];
  }

  for (const t of scene.opaqueTris) {
    const la = projectLight(t.a);
    const lb = projectLight(t.b);
    const lc = projectLight(t.c);
    const area = (lb[0] - la[0]) * (lc[1] - la[1]) - (lb[1] - la[1]) * (lc[0] - la[0]);
    if (Math.abs(area) < 0.05) continue;
    const minX = Math.max(0, Math.floor(Math.min(la[0], lb[0], lc[0])));
    const maxX = Math.min(smSize - 1, Math.ceil(Math.max(la[0], lb[0], lc[0])));
    const minY = Math.max(0, Math.floor(Math.min(la[1], lb[1], lc[1])));
    const maxY = Math.min(smSize - 1, Math.ceil(Math.max(la[1], lb[1], lc[1])));
    if (minX > maxX || minY > maxY) continue;
    const invArea = 1 / area;
    for (let py = minY; py <= maxY; py += 1) {
      const y = py + 0.5;
      const rowOff = py * smSize;
      for (let px = minX; px <= maxX; px += 1) {
        const x = px + 0.5;
        const w0 = ((lb[0] - x) * (lc[1] - y) - (lb[1] - y) * (lc[0] - x)) * invArea;
        const w1 = ((lc[0] - x) * (la[1] - y) - (lc[1] - y) * (la[0] - x)) * invArea;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const d = w0 * la[2] + w1 * lb[2] + w2 * lc[2];
        const idx = rowOff + px;
        if (d < shadowBuf[idx]) shadowBuf[idx] = d;
      }
    }
  }

  function sampleShadow(u, v, depth, bias) {
    const ix = Math.floor(u - 0.5);
    const iy = Math.floor(v - 0.5);
    if (ix < 0 || iy < 0 || ix >= smSize - 1 || iy >= smSize - 1) return 0;
    const threshold = depth - bias;
    let occ = 0;
    if (shadowBuf[iy * smSize + ix] < threshold) occ += 1;
    if (shadowBuf[iy * smSize + ix + 1] < threshold) occ += 1;
    if (shadowBuf[(iy + 1) * smSize + ix] < threshold) occ += 1;
    if (shadowBuf[(iy + 1) * smSize + ix + 1] < threshold) occ += 1;
    return occ * 0.25;
  }

  function drawLineZ(a, b, lineColor, lineAlpha, zBias) {
    const pa = cam.project(a);
    const pb = cam.project(b);
    if (!pa || !pb) return;
    const dx = pb[0] - pa[0];
    const dy = pb[1] - pa[1];
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    if (steps <= 0 || steps > w * 2) return;
    const invZa = 1 / pa[2];
    const invZb = 1 / pb[2];
    const invA = 1 - lineAlpha;
    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps;
      const px = Math.round(pa[0] + dx * f);
      const py = Math.round(pa[1] + dy * f);
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      const z = 1 / (invZa + (invZb - invZa) * f);
      const pIdx = py * w + px;
      if (z > zBuf[pIdx] + zBias) continue;
      const cIdx = pIdx * 3;
      colorBuf[cIdx] = Math.round(colorBuf[cIdx] * invA + lineColor[0] * lineAlpha);
      colorBuf[cIdx + 1] = Math.round(colorBuf[cIdx + 1] * invA + lineColor[1] * lineAlpha);
      colorBuf[cIdx + 2] = Math.round(colorBuf[cIdx + 2] * invA + lineColor[2] * lineAlpha);
    }
  }

  // True shaped studio floor shadow receiver (replaces flat beige rectangle)
  const shadowMargin = Math.max(2.5, bounds.span * 0.45);
  const sx0 = bounds.xMin - shadowMargin;
  const sx1 = bounds.xMax + 1 + shadowMargin;
  const sy0 = bounds.yMin - shadowMargin;
  const sy1 = bounds.yMax + 1 + shadowMargin;
  const shY = -0.005;
  const shQuad = [
    [sx0, shY, sy1],
    [sx1, shY, sy1],
    [sx1, shY, sy0],
    [sx0, shY, sy0],
  ];

  function rasterFloorShadow(a, b, c) {
    const pa = cam.project(a);
    const pb = cam.project(b);
    const pc = cam.project(c);
    if (!pa || !pb || !pc) return;
    const area = (pb[0] - pa[0]) * (pc[1] - pa[1]) - (pb[1] - pa[1]) * (pc[0] - pa[0]);
    if (Math.abs(area) < 0.05) return;
    const minX = Math.max(0, Math.floor(Math.min(pa[0], pb[0], pc[0])));
    const maxX = Math.min(w - 1, Math.ceil(Math.max(pa[0], pb[0], pc[0])));
    const minY = Math.max(0, Math.floor(Math.min(pa[1], pb[1], pc[1])));
    const maxY = Math.min(h - 1, Math.ceil(Math.max(pa[1], pb[1], pc[1])));
    if (minX > maxX || minY > maxY) return;
    const la = projectLight(a);
    const lb = projectLight(b);
    const lc = projectLight(c);
    const invArea = 1 / area;
    const invZa = 1 / pa[2];
    const invZb = 1 / pb[2];
    const invZc = 1 / pc[2];
    const luA = la[0] * invZa; const lvA = la[1] * invZa; const ldA = la[2] * invZa;
    const luB = lb[0] * invZb; const lvB = lb[1] * invZb; const ldB = lb[2] * invZb;
    const luC = lc[0] * invZc; const lvC = lc[1] * invZc; const ldC = lc[2] * invZc;

    for (let py = minY; py <= maxY; py += 1) {
      const y = py + 0.5;
      for (let px = minX; px <= maxX; px += 1) {
        const x = px + 0.5;
        const w0 = ((pb[0] - x) * (pc[1] - y) - (pb[1] - y) * (pc[0] - x)) * invArea;
        const w1 = ((pc[0] - x) * (pa[1] - y) - (pc[1] - y) * (pa[0] - x)) * invArea;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const z = 1 / (w0 * invZa + w1 * invZb + w2 * invZc);
        const lU = (w0 * luA + w1 * luB + w2 * luC) * z;
        const lV = (w0 * lvA + w1 * lvB + w2 * lvC) * z;
        const lD = (w0 * ldA + w1 * ldB + w2 * ldC) * z;
        const sh = sampleShadow(lU, lV, lD, 0.08);
        if (sh <= 0) continue;
        const mul = 1 - 0.17 * sh;
        const cIdx = (py * w + px) * 3;
        colorBuf[cIdx] = Math.round(colorBuf[cIdx] * mul);
        colorBuf[cIdx + 1] = Math.round(colorBuf[cIdx + 1] * mul);
        colorBuf[cIdx + 2] = Math.round(colorBuf[cIdx + 2] * mul);
      }
    }
  }

  function rasterTri(a, b, c, litRgb, shdRgb, alpha, writeZ, shadowBias) {
    const pa = cam.project(a);
    const pb = cam.project(b);
    const pc = cam.project(c);
    if (!pa || !pb || !pc) return;
    const area = (pb[0] - pa[0]) * (pc[1] - pa[1]) - (pb[1] - pa[1]) * (pc[0] - pa[0]);
    if (Math.abs(area) < 0.05) return;
    const minX = Math.max(0, Math.floor(Math.min(pa[0], pb[0], pc[0])));
    const maxX = Math.min(w - 1, Math.ceil(Math.max(pa[0], pb[0], pc[0])));
    const minY = Math.max(0, Math.floor(Math.min(pa[1], pb[1], pc[1])));
    const maxY = Math.min(h - 1, Math.ceil(Math.max(pa[1], pb[1], pc[1])));
    if (minX > maxX || minY > maxY) return;

    const invArea = 1 / area;
    const invZa = 1 / pa[2];
    const invZb = 1 / pb[2];
    const invZc = 1 / pc[2];

    let luA = 0; let lvA = 0; let ldA = 0;
    let luB = 0; let lvB = 0; let ldB = 0;
    let luC = 0; let lvC = 0; let ldC = 0;
    const useShadow = shdRgb !== null;
    if (useShadow) {
      const la = projectLight(a);
      const lb = projectLight(b);
      const lc = projectLight(c);
      luA = la[0] * invZa; lvA = la[1] * invZa; ldA = la[2] * invZa;
      luB = lb[0] * invZb; lvB = lb[1] * invZb; ldB = lb[2] * invZb;
      luC = lc[0] * invZc; lvC = lc[1] * invZc; ldC = lc[2] * invZc;
    }

    for (let py = minY; py <= maxY; py += 1) {
      const y = py + 0.5;
      for (let px = minX; px <= maxX; px += 1) {
        const x = px + 0.5;
        const w0 = ((pb[0] - x) * (pc[1] - y) - (pb[1] - y) * (pc[0] - x)) * invArea;
        const w1 = ((pc[0] - x) * (pa[1] - y) - (pc[1] - y) * (pa[0] - x)) * invArea;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const z = 1 / (w0 * invZa + w1 * invZb + w2 * invZc);
        const pIdx = py * w + px;
        if (z >= zBuf[pIdx]) continue;
        if (writeZ) zBuf[pIdx] = z;
        const cIdx = pIdx * 3;
        if (alpha >= 0.99) {
          if (useShadow) {
            const lU = (w0 * luA + w1 * luB + w2 * luC) * z;
            const lV = (w0 * lvA + w1 * lvB + w2 * lvC) * z;
            const lD = (w0 * ldA + w1 * ldB + w2 * ldC) * z;
            const sh = sampleShadow(lU, lV, lD, shadowBias);
            if (sh > 0) {
              const invS = 1 - sh;
              colorBuf[cIdx] = Math.round(litRgb[0] * invS + shdRgb[0] * sh);
              colorBuf[cIdx + 1] = Math.round(litRgb[1] * invS + shdRgb[1] * sh);
              colorBuf[cIdx + 2] = Math.round(litRgb[2] * invS + shdRgb[2] * sh);
            } else {
              colorBuf[cIdx] = litRgb[0];
              colorBuf[cIdx + 1] = litRgb[1];
              colorBuf[cIdx + 2] = litRgb[2];
            }
          } else {
            colorBuf[cIdx] = litRgb[0];
            colorBuf[cIdx + 1] = litRgb[1];
            colorBuf[cIdx + 2] = litRgb[2];
          }
        } else {
          const invA = 1 - alpha;
          colorBuf[cIdx] = Math.round(litRgb[0] * alpha + colorBuf[cIdx] * invA);
          colorBuf[cIdx + 1] = Math.round(litRgb[1] * alpha + colorBuf[cIdx + 1] * invA);
          colorBuf[cIdx + 2] = Math.round(litRgb[2] * alpha + colorBuf[cIdx + 2] * invA);
        }
      }
    }
  }

  // 0) Shaped cast floor shadow + subtle stud grid lines
  rasterFloorShadow(shQuad[0], shQuad[1], shQuad[2]);
  rasterFloorShadow(shQuad[0], shQuad[2], shQuad[3]);
  const gx0 = Math.floor(bounds.xMin) - 1;
  const gx1 = Math.ceil(bounds.xMax) + 2;
  const gy0 = Math.floor(bounds.yMin) - 1;
  const gy1 = Math.ceil(bounds.yMax) + 2;
  const gridY = -0.003;
  const gridCol = [175, 173, 168];
  for (let gx = gx0; gx <= gx1; gx += 1) {
    drawLineZ([gx, gridY, gy0], [gx, gridY, gy1], gridCol, 0.22, 0);
  }
  for (let gy = gy0; gy <= gy1; gy += 1) {
    drawLineZ([gx0, gridY, gy], [gx1, gridY, gy], gridCol, 0.22, 0);
  }

  // 1) Opaque triangles with real directional cast shadows
  for (const t of scene.opaqueTris) {
    const viewDir = norm3(sub3(cam.eye, t.a));
    if (dot3(t.n, viewDir) <= 0) continue;
    const ndl = Math.max(0, dot3(t.n, keyDir));
    const litRgb = shadeSurface(t.color, t.n, viewDir, t.metallic, lights, 0);
    const shdRgb = ndl > 0.01 ? shadeSurface(t.color, t.n, viewDir, t.metallic, lights, 1) : null;
    const bias = 0.09 + 0.07 * (1 - ndl);
    rasterTri(t.a, t.b, t.c, litRgb, shdRgb, 1, true, bias);
  }

  // 2) Crisp subtle brick seam edges (Z-tested with small bias)
  for (const e of scene.edges) {
    drawLineZ(e.a, e.b, e.color, 0.52, 0.045);
  }

  // 3) Translucent triangles sorted back-to-front
  if (scene.transTris.length > 0) {
    const sorted = scene.transTris
      .map((t) => {
        const cx = (t.a[0] + t.b[0] + t.c[0]) / 3;
        const cy = (t.a[1] + t.b[1] + t.c[1]) / 3;
        const cz = (t.a[2] + t.b[2] + t.c[2]) / 3;
        const dist2 =
          (cx - cam.eye[0]) ** 2 + (cy - cam.eye[1]) ** 2 + (cz - cam.eye[2]) ** 2;
        return { t, dist2 };
      })
      .sort((u, v) => v.dist2 - u.dist2);
    for (const { t } of sorted) {
      const viewDir = norm3(sub3(cam.eye, t.a));
      const nUse = dot3(t.n, viewDir) >= 0 ? t.n : [-t.n[0], -t.n[1], -t.n[2]];
      const shaded = shadeSurface(t.color, nUse, viewDir, t.metallic, lights, 0);
      rasterTri(t.a, t.b, t.c, shaded, null, t.alpha, false, 0);
    }
  }

  // 2x2 box downsample for crisp anti-aliased output
  const out = Buffer.alloc(outW * outH * 3);
  for (let oy = 0; oy < outH; oy += 1) {
    const sy = oy * 2;
    for (let ox = 0; ox < outW; ox += 1) {
      const sx = ox * 2;
      const i00 = (sy * w + sx) * 3;
      const i10 = (sy * w + sx + 1) * 3;
      const i01 = ((sy + 1) * w + sx) * 3;
      const i11 = ((sy + 1) * w + sx + 1) * 3;
      const oIdx = (oy * outW + ox) * 3;
      out[oIdx] = (colorBuf[i00] + colorBuf[i10] + colorBuf[i01] + colorBuf[i11]) >> 2;
      out[oIdx + 1] = (colorBuf[i00 + 1] + colorBuf[i10 + 1] + colorBuf[i01 + 1] + colorBuf[i11 + 1]) >> 2;
      out[oIdx + 2] = (colorBuf[i00 + 2] + colorBuf[i10 + 2] + colorBuf[i01 + 2] + colorBuf[i11 + 2]) >> 2;
    }
  }
  return out;
}

function buildContactSheet(panels, tileW, tileH) {
  const cols = 3;
  const rows = 2;
  const pad = 12;
  const totalW = cols * tileW + (cols + 1) * pad;
  const totalH = rows * tileH + (rows + 1) * pad;
  const sheet = Buffer.alloc(totalW * totalH * 3);
  sheet.fill(228);

  for (let idx = 0; idx < panels.length; idx += 1) {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = pad + col * (tileW + pad);
    const oy = pad + row * (tileH + pad);
    const { rgb, label } = panels[idx];
    for (let y = 0; y < tileH; y += 1) {
      rgb.copy(
        sheet,
        ((oy + y) * totalW + ox) * 3,
        y * tileW * 3,
        (y + 1) * tileW * 3
      );
    }
    drawLabelPill(sheet, totalW, totalH, ox + 10, oy + 10, label);
  }
  return { width: totalW, height: totalH, rgb: sheet };
}

async function main() {
  const { target, outDir, maxStep, help } = parseArgs(process.argv.slice(2));
  if (help) {
    console.log(HELP_TEXT.trimEnd());
    return;
  }
  if (!target) {
    throw new Error(`Missing model folder or model.js path.\n\n${HELP_TEXT.trimEnd()}`);
  }
  const resolved = path.resolve(target);
  const modelFile = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? path.join(resolved, 'model.js')
    : resolved;
  if (!fs.existsSync(modelFile)) {
    throw new Error(`Model file not found: ${modelFile}`);
  }
  const modelDir = path.dirname(modelFile);
  const viewsDir = outDir || path.join(modelDir, 'views');
  const heroPath = outDir ? path.join(outDir, 'preview.png') : path.join(modelDir, 'preview.png');
  fs.mkdirSync(viewsDir, { recursive: true });

  const mod = await import(pathToFileURL(modelFile).href);
  const rawModel =
    mod.default || Object.values(mod).find((v) => v && Array.isArray(v.pieces) && Array.isArray(v.steps));
  if (!rawModel) {
    throw new Error(`No valid model export found in ${modelFile}`);
  }

  const model = applyAnyColorToHiddenPieces(rawModel);
  const scene = buildSceneGeometry(model, maxStep);
  const bounds = getModelBounds(scene.pieces, model.brickSystem || 'classic', model.subassemblies);

  const defAz = Number.isFinite(model.defaultCamera?.az) ? model.defaultCamera.az : 35;
  const defEl = Number.isFinite(model.defaultCamera?.el) ? model.defaultCamera.el : 24;

  const angleSpecs = [
    { name: '34', label: '3/4', az: defAz, el: defEl },
    { name: 'front', label: 'FRONT', az: 0, el: 10 },
    { name: 'side', label: 'SIDE', az: 90, el: 12 },
    { name: 'back', label: 'BACK', az: 180, el: 12 },
    { name: 'top', label: 'TOP', az: 0, el: 82 },
    { name: 'back34', label: 'BACK 3/4', az: -145, el: 24 },
  ];

  const tileW = 480;
  const tileH = 360;
  const panels = [];

  const heroRgb = renderView(scene, bounds, defAz, defEl, 800, 600);
  fs.writeFileSync(heroPath, encodePngRgb(800, 600, heroRgb));

  for (const spec of angleSpecs) {
    const rgb = renderView(scene, bounds, spec.az, spec.el, tileW, tileH);
    if (spec.name !== 'back34') {
      fs.writeFileSync(path.join(viewsDir, `${spec.name}.png`), encodePngRgb(tileW, tileH, rgb));
    }
    panels.push({ rgb, label: spec.label });
  }

  const sheet = buildContactSheet(panels, tileW, tileH);
  fs.writeFileSync(path.join(viewsDir, 'sheet.png'), encodePngRgb(sheet.width, sheet.height, sheet.rgb));

  const relHero = path.relative(REPO_ROOT, heroPath);
  const displayHero = relHero && !relHero.startsWith('..') ? relHero : heroPath;
  const relViews = path.relative(REPO_ROOT, viewsDir);
  const displayViews = relViews && !relViews.startsWith('..') ? relViews : viewsDir;
  console.log(`Rendered ${scene.pieces.length} pieces -> ${displayHero} and ${displayViews}/{34,front,side,back,top,sheet}.png`);
  const sz = getModelSizeInches(scene.pieces, model.brickSystem || 'classic', model.subassemblies);
  const wMm = bounds.cols * 8;
  const dMm = bounds.rows * 8;
  const hMm = bounds.heightPlates * 3.2 + 1.7;
  const hw = (hMm / Math.max(1, wMm)).toFixed(2);
  const dw = (dMm / Math.max(1, wMm)).toFixed(2);
  console.log(`Size: ${sz.widthIn}" W x ${sz.depthIn}" D x ${sz.heightIn}" H (${bounds.cols} x ${bounds.rows} studs x ${bounds.heightPlates} plates | H/W=${hw}, D/W=${dw})`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
