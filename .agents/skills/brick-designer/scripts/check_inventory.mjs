#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

// Standalone constants mirrored from brick-builder engine (colors.js, pieces.js, validator.js)
// so brick-designer works with zero cross-skill or external npm dependencies.
const VALID_COLORS = new Set([
  'brown',
  'dark_brown',
  'tan',
  'peach',
  'pink',
  'red',
  'dark_red',
  'orange',
  'yellow',
  'green',
  'dark_green',
  'blue',
  'gray',
  'dark_gray',
  'black',
  'white',
  'lime',
  'olive',
  'light_blue',
  'dark_blue',
  'purple',
  'magenta',
  'cream',
  'caramel',
  'taupe',
  'trans_yellow',
  'trans_light_blue',
  'trans_black',
  'trans_neon_green',
  'trans_red',
  'pearl_gold',
  'flat_silver',
  'any',
]);

const PIECE_SHAPES = new Set([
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

const TYPE_ALIASES = Object.freeze({
  brick: { shape: 'block', h: 3 },
  plate: { shape: 'block', h: 1 },
  block: { shape: 'block' },
  tile: { shape: 'tile', h: 1 },
  slope: { shape: 'slope', h: 3 },
  slope_inv: { shape: 'slope_inv', h: 3 },
  inverted_slope: { shape: 'slope_inv', h: 3 },
  round: { shape: 'round' },
  round_brick: { shape: 'round', h: 3 },
  round_plate: { shape: 'round', h: 1 },
  round_dot: { shape: 'round', h: 1 },
  side_stud: { shape: 'side_stud', h: 3 },
  wheel_holder: { shape: 'wheel_holder' },
  wheel_fork: { shape: 'wheel_holder', facing: 'down' },
  wheel: { shape: 'wheel', h: 8 },
  turntable: { shape: 'turntable', h: 2 },
  hinge_bar: { shape: 'hinge_bar', h: 1 },
  hinge_clip: { shape: 'hinge_clip', h: 1 },
  hinge_brick_base: { shape: 'hinge_brick_base' },
  hinge_brick_top: { shape: 'hinge_brick_top' },
  technic_brick: { shape: 'technic_brick', h: 3 },
  technic_plate: { shape: 'technic_plate', h: 1 },
  technic_axle: { shape: 'technic_axle' },
  technic_wheel: { shape: 'technic_wheel' },
  technic_gear: { shape: 'technic_gear' },
  ball_joint: { shape: 'ball_joint', h: 1 },
  ball_socket: { shape: 'ball_socket', h: 1 },
  clip_up: { shape: 'clip_up', h: 1 },
  slope_curved: { shape: 'slope_curved' },
  wedge: { shape: 'wedge', h: 1 },
  canopy: { shape: 'canopy' },
  energy_blade: { shape: 'energy_blade' },
});

const SIDE_FACINGS = new Set(['front', 'back', 'left', 'right']);
const HOLDER_FACINGS = new Set(['front', 'back', 'left', 'right', 'down']);
const AXES_XYZ = new Set(['x', 'y', 'z']);
const AXES_XY = new Set(['x', 'y']);
const SIDES = new Set(['left', 'right']);

const ALLOWED_BASIC_SIZES = new Set([
  '1x1', '1x2', '1x3', '1x4', '1x6', '1x8', '1x10', '1x12',
  '2x2', '2x3', '2x4', '2x6', '2x8', '2x10',
  '4x4', '4x6', '4x8', '4x10',
  '6x6', '6x8', '6x10',
  '8x8', '8x10',
]);
const ALLOWED_LARGE_PLATE_SIZES = new Set([
  '2x12', '2x16', '4x12', '6x12', '6x16', '8x12', '8x16', '16x16',
]);
const ALLOWED_SLOPE_SIZES = new Set(['1x2', '1x3', '2x2', '2x3', '2x4']);
const ALLOWED_TILE_SIZES = new Set(['1x1', '1x2', '1x3', '1x4', '1x6', '2x2', '2x3', '2x4']);
const ALLOWED_HINGE_SIZES = new Set(['1x1', '1x2']);
const ALLOWED_HINGE_BRICK_SIZES = new Set(['1x2']);
const ALLOWED_TECHNIC_BRICK_SIZES = new Set(['1x2', '1x4', '1x6', '1x8', '1x10']);
const ALLOWED_TECHNIC_LIFTARM_SIZES = new Set([
  '1x2', '1x3', '1x4', '1x5', '1x6', '1x7', '1x8', '1x9', '1x10', '1x11', '1x13', '1x15',
]);
const ALLOWED_BALL_JOINT_SIZES = new Set(['1x2']);
const ALLOWED_CLIP_UP_SIZES = new Set(['1x2']);
const ALLOWED_CURVED_SLOPE_SIZES = new Set(['1x2', '1x4', '1x6', '2x2', '2x4']);
const ALLOWED_WEDGE_SIZES = new Set(['2x4', '3x6', '3x8']);
const ALLOWED_TECHNIC_PLATE_SIZES = new Set(['2x4', '2x6', '2x8']);

const TILE_VARIANTS = new Set(['grille', 'danger', 'dial']);
const SLOPE_VARIANTS = new Set(['gauge']);
const ROUND_VARIANTS = new Set(['barrel', 'cone']);
const TECHNIC_BRICK_VARIANTS = new Set(['liftarm']);
const TECHNIC_AXLE_VARIANTS = new Set(['pin', 'axle', 'pod', 'kickstand']);
const TECHNIC_WHEEL_MIN_SPANS = Object.freeze({
  huge_4spoke: 2,
  white_6rib: 1,
  large_offroad: 1,
  small_tread: 1,
  moto_5spoke: 2,
  balloon_6spoke: 3,
});
const ENERGY_BLADE_VARIANTS = new Set(['neon_blade', 'dragon_fin']);
const WHEEL_HEIGHT_PLATES = 8;

const HELP_TEXT = `Usage:
  node check_inventory.mjs <inventory.json>

Options:
  -h, --help   Show this help message and exit

Checks:
  Validates a brick inventory JSON file ({ "parts": [...] } or [...]) against
  classic 8.0 mm shape, alias, size, height, color, count, and optional field rules.
  Prints a summary of entry counts, budget totals, abundant wall, plate-heavy, and scarce colors, and tier.
`;

function parseSize(rawSize) {
  if (Array.isArray(rawSize) && rawSize.length === 2) {
    const a = rawSize[0];
    const b = rawSize[1];
    if (typeof a === 'number' && typeof b === 'number' && Number.isInteger(a) && Number.isInteger(b) && a > 0 && b > 0) {
      return [Math.min(a, b), Math.max(a, b)];
    }
    return null;
  }
  if (typeof rawSize === 'string') {
    const m = rawSize.trim().match(/^(\d+)\s*[xX\u00d7]\s*(\d+)$/);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      if (a > 0 && b > 0) {
        return [Math.min(a, b), Math.max(a, b)];
      }
    }
  }
  return null;
}

function validateOptionalString(entry, field, label, errors) {
  const val = entry[field];
  if (val === undefined || val === null) return null;
  if (typeof val !== 'string' || val.trim().length === 0) {
    errors.push(`${label}: ${field} must be a non-empty string (got ${JSON.stringify(val)})`);
    return undefined;
  }
  return val.trim().toLowerCase();
}

function validateEntry(entry, idx, errors) {
  const label = `part[${idx}]`;
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    errors.push(`${label}: must be a JSON object`);
    return null;
  }

  const rawType = typeof entry.shape === 'string' && entry.shape.trim().length > 0
    ? entry.shape.trim().toLowerCase()
    : typeof entry.type === 'string' && entry.type.trim().length > 0
      ? entry.type.trim().toLowerCase()
      : null;

  if (!rawType) {
    errors.push(`${label}: must specify a non-empty "type" or "shape"`);
    return null;
  }

  const alias = Object.hasOwn(TYPE_ALIASES, rawType) ? TYPE_ALIASES[rawType] : null;
  const shape = alias ? alias.shape : rawType;
  if (!PIECE_SHAPES.has(shape)) {
    errors.push(`${label}: unknown shape/type "${rawType}"`);
  }

  let h = null;
  if (entry.h !== undefined && entry.h !== null) {
    if (typeof entry.h !== 'number' || !Number.isInteger(entry.h) || entry.h <= 0) {
      errors.push(`${label}: h must be a positive integer (got ${JSON.stringify(entry.h)})`);
    } else {
      h = entry.h;
    }
  } else if (alias && alias.h !== undefined) {
    h = alias.h;
  }

  let size = null;
  let sizeKey = null;
  if (entry.size !== undefined && entry.size !== null) {
    size = parseSize(entry.size);
    if (!size) {
      errors.push(`${label}: invalid size ${JSON.stringify(entry.size)} (use [short, long] or "2x4")`);
    } else {
      sizeKey = `${size[0]}x${size[1]}`;
    }
  }

  const color = typeof entry.color === 'string' ? entry.color.trim().toLowerCase() : null;
  if (!color) {
    errors.push(`${label}: must specify a non-empty "color"`);
  } else if (!VALID_COLORS.has(color)) {
    errors.push(`${label}: unknown color "${entry.color}"`);
  }

  let count = null;
  let unlimited = false;
  if (entry.count === undefined || entry.count === null || entry.count === 'plenty') {
    unlimited = true;
  } else if (typeof entry.count === 'number' && Number.isInteger(entry.count) && entry.count >= 0) {
    count = entry.count;
  } else {
    errors.push(
      `${label}: count must be a non-negative integer, null, omitted, or "plenty" (got ${JSON.stringify(entry.count)})`
    );
  }

  const facingRaw = validateOptionalString(entry, 'facing', label, errors);
  const facing = facingRaw === null && alias && alias.facing ? alias.facing : facingRaw;
  const variant = validateOptionalString(entry, 'variant', label, errors);
  const side = validateOptionalString(entry, 'side', label, errors);
  const axis = validateOptionalString(entry, 'axis', label, errors);
  const rimColor = validateOptionalString(entry, 'rimColor', label, errors);

  if (rimColor !== undefined && rimColor !== null && !VALID_COLORS.has(rimColor)) {
    errors.push(`${label}: unknown rimColor "${entry.rimColor}"`);
  }

  // Shape-specific validation matching brick-builder/engine/validator.js rules.
  if (PIECE_SHAPES.has(shape)) {
    if (shape === 'block') {
      if (facing) {
        errors.push(`${label}: standard block must not specify facing "${facing}"`);
      }
      if (h !== null && h !== 1 && h !== 3) {
        errors.push(`${label}: block height h (${h}) must be 1 (plate) or 3 (brick)`);
      }
      if (sizeKey) {
        const isBasic = ALLOWED_BASIC_SIZES.has(sizeKey);
        const isLargePlate = ALLOWED_LARGE_PLATE_SIZES.has(sizeKey);
        if (isLargePlate && h !== null && h !== 1) {
          errors.push(`${label}: size ${sizeKey} is only allowed for h=1 plates (got h=${h})`);
        } else if (!isBasic && !isLargePlate) {
          errors.push(`${label}: size ${sizeKey} is not an allowed classic brick or plate`);
        }
      }
    } else if (shape === 'slope' || shape === 'slope_inv') {
      if (h !== null && h !== 3) {
        errors.push(`${label}: ${shape} height h (${h}) must be 3`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: ${shape} facing must be front, back, left, or right (got "${facing}")`);
      }
      if (variant) {
        if (shape === 'slope_inv' || !SLOPE_VARIANTS.has(variant)) {
          errors.push(`${label}: unknown ${shape} variant "${variant}"`);
        }
      }
      if (sizeKey && !ALLOWED_SLOPE_SIZES.has(sizeKey)) {
        errors.push(`${label}: ${shape} size ${sizeKey} must be 1x2, 1x3, 2x2, 2x3, or 2x4`);
      }
    } else if (shape === 'slope_curved') {
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: slope_curved facing must be front, back, left, or right (got "${facing}")`);
      }
      if (sizeKey) {
        if (!ALLOWED_CURVED_SLOPE_SIZES.has(sizeKey)) {
          errors.push(`${label}: slope_curved size ${sizeKey} must be 1x2, 1x4, 1x6, 2x2, or 2x4`);
        } else if (h !== null) {
          const expectedH = sizeKey === '2x4' ? 3 : 2;
          if (h !== expectedH) {
            errors.push(`${label}: slope_curved ${sizeKey} height h (${h}) must be ${expectedH}`);
          }
        }
      } else if (h !== null && h !== 2 && h !== 3) {
        errors.push(`${label}: slope_curved height h (${h}) must be 2 or 3`);
      }
    } else if (shape === 'wedge') {
      if (h !== null && h !== 1) {
        errors.push(`${label}: wedge height h (${h}) must be 1`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: wedge facing must be front, back, left, or right (got "${facing}")`);
      }
      if (side && !SIDES.has(side)) {
        errors.push(`${label}: wedge side must be "left" or "right" (got "${side}")`);
      }
      if (sizeKey && !ALLOWED_WEDGE_SIZES.has(sizeKey)) {
        errors.push(`${label}: wedge size ${sizeKey} must be 2x4, 3x6, or 3x8`);
      }
    } else if (shape === 'round') {
      if (sizeKey && sizeKey !== '1x1' && sizeKey !== '2x2') {
        errors.push(`${label}: round size ${sizeKey} must be 1x1 or 2x2`);
      }
      if (variant) {
        if (!ROUND_VARIANTS.has(variant)) {
          errors.push(`${label}: unknown round variant "${variant}"`);
        } else {
          if (sizeKey && sizeKey !== '2x2') {
            errors.push(`${label}: round variant "${variant}" requires 2x2 size (got ${sizeKey})`);
          }
          if (variant === 'cone' && h !== null && h !== 6) {
            errors.push(`${label}: round cone height h (${h}) must be 6`);
          } else if (variant === 'barrel' && h !== null && h !== 2 && h !== 3) {
            errors.push(`${label}: round barrel height h (${h}) must be 2 or 3`);
          }
        }
        if (facing) {
          errors.push(`${label}: round variant "${variant}" must not specify facing "${facing}"`);
        }
      } else {
        if (h !== null && h !== 1 && h !== 3) {
          errors.push(`${label}: round height h (${h}) must be 1 (plate/dot) or 3 (brick)`);
        }
        if (facing) {
          if (!SIDE_FACINGS.has(facing)) {
            errors.push(`${label}: sideways round dot facing must be front, back, left, or right (got "${facing}")`);
          }
          if (sizeKey && sizeKey !== '1x1') {
            errors.push(`${label}: only a 1x1 round plate (h=1) may specify facing (got ${sizeKey})`);
          }
          if (h !== null && h !== 1) {
            errors.push(`${label}: only a 1x1 round plate (h=1) may specify facing (got h=${h})`);
          }
        }
      }
    } else if (shape === 'tile') {
      if (facing) {
        errors.push(`${label}: tile must not specify facing "${facing}"`);
      }
      if (h !== null && h !== 1) {
        errors.push(`${label}: tile height h (${h}) must be 1`);
      }
      if (sizeKey && !ALLOWED_TILE_SIZES.has(sizeKey)) {
        errors.push(`${label}: tile size ${sizeKey} must be 1x1, 1x2, 1x3, 1x4, 1x6, 2x2, 2x3, or 2x4`);
      }
      if (variant) {
        if (!TILE_VARIANTS.has(variant)) {
          errors.push(`${label}: unknown tile variant "${variant}"`);
        } else if (variant === 'grille' && sizeKey && sizeKey !== '1x2') {
          errors.push(`${label}: grille tile must be 1x2 (got ${sizeKey})`);
        }
      }
    } else if (shape === 'turntable') {
      if (facing) {
        errors.push(`${label}: turntable must not specify facing "${facing}"`);
      }
      if (h !== null && h !== 2) {
        errors.push(`${label}: turntable height h (${h}) must be 2`);
      }
      if (sizeKey && sizeKey !== '2x2') {
        errors.push(`${label}: turntable size must be 2x2 (got ${sizeKey})`);
      }
    } else if (shape === 'hinge_bar' || shape === 'hinge_clip') {
      if (h !== null && h !== 1) {
        errors.push(`${label}: ${shape} height h (${h}) must be 1`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: ${shape} facing must be front, back, left, or right (got "${facing}")`);
      }
      if (sizeKey && !ALLOWED_HINGE_SIZES.has(sizeKey)) {
        errors.push(`${label}: ${shape} size ${sizeKey} must be 1x1 or 1x2`);
      }
    } else if (shape === 'hinge_brick_base' || shape === 'hinge_brick_top') {
      const reqH = shape === 'hinge_brick_base' ? 3 : 1;
      if (h !== null && h !== reqH) {
        errors.push(`${label}: ${shape} height h (${h}) must be ${reqH}`);
      }
      if (facing) {
        errors.push(`${label}: ${shape} must not specify facing "${facing}"`);
      }
      if (sizeKey && !ALLOWED_HINGE_BRICK_SIZES.has(sizeKey)) {
        errors.push(`${label}: ${shape} size ${sizeKey} must be 1x2`);
      }
    } else if (shape === 'ball_joint' || shape === 'ball_socket') {
      if (h !== null && h !== 1) {
        errors.push(`${label}: ${shape} height h (${h}) must be 1`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: ${shape} facing must be front, back, left, or right (got "${facing}")`);
      }
      if (sizeKey && !ALLOWED_BALL_JOINT_SIZES.has(sizeKey)) {
        errors.push(`${label}: ${shape} size ${sizeKey} must be 1x2`);
      }
    } else if (shape === 'clip_up') {
      if (h !== null && h !== 1) {
        errors.push(`${label}: clip_up height h (${h}) must be 1`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: clip_up facing must be front, back, left, or right (got "${facing}")`);
      }
      if (sizeKey && !ALLOWED_CLIP_UP_SIZES.has(sizeKey)) {
        errors.push(`${label}: clip_up size ${sizeKey} must be 1x2`);
      }
    } else if (shape === 'technic_brick') {
      if (facing) {
        errors.push(`${label}: technic_brick must not specify facing "${facing}"`);
      }
      if (variant && !TECHNIC_BRICK_VARIANTS.has(variant)) {
        errors.push(`${label}: unknown technic_brick variant "${variant}"`);
      }
      if (h !== null && h !== 3) {
        errors.push(`${label}: technic_brick height h (${h}) must be 3`);
      }
      if (sizeKey) {
        const isLiftarm = variant === 'liftarm';
        const allowed = isLiftarm ? ALLOWED_TECHNIC_LIFTARM_SIZES : ALLOWED_TECHNIC_BRICK_SIZES;
        if (!allowed.has(sizeKey)) {
          errors.push(
            isLiftarm
              ? `${label}: technic_brick liftarm size ${sizeKey} must be 1x2..1x11, 1x13, or 1x15`
              : `${label}: technic_brick size ${sizeKey} must be 1x2, 1x4, 1x6, 1x8, or 1x10`
          );
        }
      }
    } else if (shape === 'technic_plate') {
      if (facing) {
        errors.push(`${label}: technic_plate must not specify facing "${facing}"`);
      }
      if (h !== null && h !== 1) {
        errors.push(`${label}: technic_plate height h (${h}) must be 1`);
      }
      if (sizeKey && !ALLOWED_TECHNIC_PLATE_SIZES.has(sizeKey)) {
        errors.push(`${label}: technic_plate size ${sizeKey} must be 2x4, 2x6, or 2x8`);
      }
    } else if (shape === 'technic_axle') {
      const axleVar = variant || 'axle';
      if (variant && !TECHNIC_AXLE_VARIANTS.has(variant)) {
        errors.push(`${label}: unknown technic_axle variant "${variant}"`);
      }
      if (axis && !AXES_XYZ.has(axis)) {
        errors.push(`${label}: technic_axle axis must be "x", "y", or "z" (got "${axis}")`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: technic_axle facing must be front, back, left, or right (got "${facing}")`);
      }
      if (axis === 'z') {
        if (axleVar === 'kickstand') {
          errors.push(`${label}: technic_axle kickstand requires horizontal axis "x" or "y"`);
        }
        if (sizeKey && sizeKey !== '1x1') {
          errors.push(`${label}: vertical technic_axle along "z" must have size 1x1 (got ${sizeKey})`);
        }
        if (h !== null) {
          if (axleVar === 'pin' && (h < 2 || h > 5)) {
            errors.push(`${label}: vertical technic_axle pin height h (${h}) must be 2..5`);
          } else if (axleVar === 'pod' && (h < 2 || h > 10)) {
            errors.push(`${label}: vertical technic_axle pod height h (${h}) must be 2..10`);
          } else if (h < 2 || h > 20) {
            errors.push(`${label}: vertical technic_axle height h (${h}) must be 2..20`);
          }
        }
      } else if (axis === 'x' || axis === 'y') {
        if (h !== null && h !== 1) {
          errors.push(`${label}: horizontal technic_axle height h (${h}) must be 1`);
        }
        if (size) {
          if (size[0] !== 1) {
            errors.push(`${label}: technic_axle must have cross width 1 (got ${sizeKey})`);
          } else {
            const len = size[1];
            if (axleVar === 'pin' && len !== 2 && len !== 3) {
              errors.push(`${label}: technic_axle pin length (${len}) must be 2 or 3`);
            } else if (axleVar === 'pod' && (len < 2 || len > 4)) {
              errors.push(`${label}: technic_axle pod length (${len}) must be 2..4`);
            } else if (axleVar === 'kickstand' && (len < 1 || len > 3)) {
              errors.push(`${label}: technic_axle kickstand length (${len}) must be 1..3`);
            } else if (axleVar === 'axle' && (len < 2 || len > 10)) {
              errors.push(`${label}: technic_axle length (${len}) must be 2..10`);
            }
          }
        }
      } else {
        if (h !== null && (h < 1 || h > 20)) {
          errors.push(`${label}: technic_axle height h (${h}) must be 1..20`);
        }
        if (size) {
          if (size[0] !== 1) {
            errors.push(`${label}: technic_axle must have cross width 1 (got ${sizeKey})`);
          } else if (size[1] > 10) {
            errors.push(`${label}: technic_axle length (${size[1]}) must be <= 10`);
          } else if (axleVar === 'pin' && size[1] !== 1 && size[1] !== 2 && size[1] !== 3) {
            errors.push(`${label}: technic_axle pin length (${size[1]}) must be 2 or 3 (or 1x1 vertical)`);
          } else if (axleVar === 'pod' && size[1] > 4) {
            errors.push(`${label}: technic_axle pod length (${size[1]}) must be 2..4 (or 1x1 vertical)`);
          } else if (axleVar === 'kickstand' && size[1] > 3) {
            errors.push(`${label}: technic_axle kickstand length (${size[1]}) must be 1..3`);
          }
        }
      }
    } else if (shape === 'technic_wheel') {
      if (axis && !AXES_XY.has(axis)) {
        errors.push(`${label}: technic_wheel axis must be "x" or "y" (got "${axis}")`);
      }
      if (h !== null && h !== 1) {
        errors.push(`${label}: technic_wheel height h (${h}) must be 1`);
      }
      let minSpan = 1;
      if (variant) {
        if (!Object.hasOwn(TECHNIC_WHEEL_MIN_SPANS, variant)) {
          errors.push(`${label}: unknown technic_wheel variant "${variant}"`);
        } else {
          minSpan = TECHNIC_WHEEL_MIN_SPANS[variant];
        }
      }
      if (size) {
        if (size[0] !== 1) {
          errors.push(`${label}: technic_wheel must have cross width 1 (got ${sizeKey})`);
        } else if (size[1] < minSpan || size[1] > 4) {
          errors.push(`${label}: technic_wheel axial span (${size[1]}) must be ${minSpan}..4 (got ${sizeKey})`);
        }
      }
    } else if (shape === 'technic_gear') {
      if (axis && !AXES_XY.has(axis)) {
        errors.push(`${label}: technic_gear axis must be "x" or "y" (got "${axis}")`);
      }
      if (variant && variant !== 'bevel_20') {
        errors.push(`${label}: technic_gear variant must be "bevel_20" (got "${variant}")`);
      }
      if (h !== null && h !== 1) {
        errors.push(`${label}: technic_gear height h (${h}) must be 1`);
      }
      if (sizeKey && sizeKey !== '1x1') {
        errors.push(`${label}: technic_gear size must be 1x1 (got ${sizeKey})`);
      }
    } else if (shape === 'canopy') {
      if (h !== null && h !== 5) {
        errors.push(`${label}: canopy height h (${h}) must be 5`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: canopy facing must be front, back, left, or right (got "${facing}")`);
      }
      if (sizeKey && sizeKey !== '2x4') {
        errors.push(`${label}: canopy size must be 2x4 (got ${sizeKey})`);
      }
    } else if (shape === 'energy_blade') {
      if (variant && !ENERGY_BLADE_VARIANTS.has(variant)) {
        errors.push(`${label}: unknown energy_blade variant "${variant}"`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: energy_blade facing must be front, back, left, or right (got "${facing}")`);
      }
      if (h !== null && h !== 1) {
        errors.push(`${label}: energy_blade height h (${h}) must be 1`);
      }
      if (sizeKey) {
        if (variant === 'neon_blade' && sizeKey !== '1x1') {
          errors.push(`${label}: neon_blade size must be 1x1 (got ${sizeKey})`);
        } else if (variant === 'dragon_fin' && sizeKey !== '1x2') {
          errors.push(`${label}: dragon_fin size must be 1x2 (got ${sizeKey})`);
        } else if (!variant && sizeKey !== '1x1' && sizeKey !== '1x2') {
          errors.push(`${label}: energy_blade size must be 1x1 or 1x2 (got ${sizeKey})`);
        }
      }
    } else if (shape === 'side_stud') {
      if (h !== null && h !== 3) {
        errors.push(`${label}: side_stud height h (${h}) must be 3`);
      }
      if (facing && !SIDE_FACINGS.has(facing)) {
        errors.push(`${label}: side_stud facing must be front, back, left, or right (got "${facing}")`);
      }
      if (sizeKey && sizeKey !== '1x1') {
        errors.push(`${label}: side_stud size must be 1x1 (got ${sizeKey})`);
      }
    } else if (shape === 'wheel_holder') {
      if (facing && !HOLDER_FACINGS.has(facing)) {
        errors.push(`${label}: wheel_holder facing must be front, back, left, right, or down (got "${facing}")`);
      }
      if (h !== null) {
        if (facing === 'down' && h !== 1) {
          errors.push(`${label}: wheel_holder facing "down" height h (${h}) must be 1`);
        } else if (h !== 1 && h !== 2) {
          errors.push(`${label}: wheel_holder height h (${h}) must be 1 or 2`);
        }
      }
      if (sizeKey && sizeKey !== '2x2') {
        errors.push(`${label}: wheel_holder size must be 2x2 (got ${sizeKey})`);
      }
    } else if (shape === 'wheel') {
      if (h !== null && h !== WHEEL_HEIGHT_PLATES) {
        errors.push(`${label}: wheel height h (${h}) must be ${WHEEL_HEIGHT_PLATES}`);
      }
      if (facing && !HOLDER_FACINGS.has(facing)) {
        errors.push(`${label}: wheel facing must be front, back, left, right, or down (got "${facing}")`);
      }
      if (sizeKey && sizeKey !== '2x2') {
        errors.push(`${label}: wheel size must be 2x2 (got ${sizeKey})`);
      }
    }
  }

  return { color, count, unlimited, h, size };
}

function summarize(normalized, filePath) {
  let totalCounted = 0;
  let totalBricks = 0;
  let totalPlates = 0;
  let totalOther = 0;
  let unlimitedEntries = 0;
  const byColor = new Map();

  for (const item of normalized) {
    const area = item.size ? item.size[0] * item.size[1] : 0;
    if (!byColor.has(item.color)) {
      byColor.set(item.color, {
        counted: 0,
        bricks: 0,
        plates: 0,
        other: 0,
        brickStudArea: 0,
        plateStudArea: 0,
        hasUnlimited: false,
        hasUnlimitedBrick: false,
        hasUnlimitedPlate: false,
      });
    }
    const bucket = byColor.get(item.color);

    if (item.unlimited) {
      unlimitedEntries += 1;
      bucket.hasUnlimited = true;
      if (item.h === 3) bucket.hasUnlimitedBrick = true;
      else if (item.h === 1) bucket.hasUnlimitedPlate = true;
    } else {
      totalCounted += item.count;
      bucket.counted += item.count;
      if (item.h === 3) {
        totalBricks += item.count;
        bucket.bricks += item.count;
        bucket.brickStudArea += item.count * area;
      } else if (item.h === 1) {
        totalPlates += item.count;
        bucket.plates += item.count;
        bucket.plateStudArea += item.count * area;
      } else {
        totalOther += item.count;
        bucket.other += item.count;
      }
    }
  }

  const abundantWalls = [];
  const plateHeavy = [];
  const scarce = [];
  for (const [color, info] of byColor.entries()) {
    if (info.hasUnlimitedBrick || info.bricks >= 18 || info.brickStudArea >= 100) {
      abundantWalls.push(color);
    } else if (info.hasUnlimitedPlate || info.plates >= 15 || info.plateStudArea >= 48) {
      plateHeavy.push(color);
    } else {
      scarce.push(color);
    }
  }

  const watchColors = [...plateHeavy, ...scarce]
    .sort((a, b) => {
      const ia = byColor.get(a);
      const ib = byColor.get(b);
      const scoreA = (ia.hasUnlimitedPlate ? 10000 : 0) + ia.plates + ia.bricks;
      const scoreB = (ib.hasUnlimitedPlate ? 10000 : 0) + ib.plates + ib.bricks;
      return scoreB - scoreA || a.localeCompare(b);
    })
    .slice(0, 8)
    .map((color) => {
      const info = byColor.get(color);
      const pLabel = info.hasUnlimitedPlate
        ? (info.plates > 0 ? `${info.plates}+` : 'plenty')
        : String(info.plates);
      return `${color} (${info.bricks} bricks, ${pLabel} plates)`;
    });

  const effectiveBricks = totalCounted + unlimitedEntries * 50;
  let tier = 'Small pile';
  if (effectiveBricks >= 700 || unlimitedEntries >= 8) {
    tier = 'Large pile';
  } else if (effectiveBricks >= 200) {
    tier = 'Medium pile';
  }

  const otherSuffix = totalOther > 0 ? `, ${totalOther} other` : '';
  console.log(`Inventory OK: ${filePath}`);
  console.log(`  Entries:              ${normalized.length}`);
  console.log(`  Counted pieces:       ${totalCounted}`);
  console.log(`  Budget totals:        ${totalBricks} bricks (h=3), ${totalPlates} plates (h=1)${otherSuffix}`);
  console.log(`  Unlimited entries:    ${unlimitedEntries} ("plenty" / null / omitted)`);
  console.log(`  Abundant wall colors: ${abundantWalls.length > 0 ? abundantWalls.sort().join(', ') : 'none'}`);
  console.log(`  Plate/accent-heavy:   ${plateHeavy.length > 0 ? plateHeavy.sort().join(', ') : 'none'}`);
  console.log(`  Scarce colors:        ${scarce.length > 0 ? scarce.sort().join(', ') : 'none'}`);
  if (watchColors.length > 0) {
    console.log(`  Watch colors:         ${watchColors.join(', ')}`);
  }
  console.log(`  Suggested tier:       ${tier}`);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('-h') || args.includes('--help')) {
    console.log(HELP_TEXT.trimEnd());
    return;
  }
  if (args.length !== 1 || args[0].startsWith('-')) {
    console.log(HELP_TEXT.trimEnd());
    process.exit(1);
  }

  const target = path.resolve(args[0]);
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    console.log(`Error: inventory file not found: ${target}`);
    process.exit(1);
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(target, 'utf8'));
  } catch (err) {
    console.log(`Error: failed to parse JSON in ${target}: ${err.message}`);
    process.exit(1);
  }

  const errors = [];
  let rawParts = null;
  if (Array.isArray(parsed)) {
    rawParts = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.parts)) {
    if (parsed.brickSystem !== undefined && parsed.brickSystem !== 'classic') {
      errors.push(`brickSystem must be "classic" (got ${JSON.stringify(parsed.brickSystem)})`);
    }
    rawParts = parsed.parts;
  } else {
    console.log(`Error: ${target} must be a JSON array or an object with a "parts" array`);
    process.exit(1);
  }

  const normalized = [];
  for (let i = 0; i < rawParts.length; i += 1) {
    const item = validateEntry(rawParts[i], i, errors);
    if (item) normalized.push(item);
  }

  if (errors.length > 0) {
    console.log(`Inventory FAILED (${errors.length} error(s)) in ${target}:`);
    for (const err of errors) {
      console.log(`  - ${err}`);
    }
    process.exit(1);
  }

  summarize(normalized, target);
}

main();
