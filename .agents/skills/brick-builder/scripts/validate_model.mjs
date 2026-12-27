import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { applyAnyColorToHiddenPieces } from '../engine/hidden.mjs';
import { isAnyColor, sizeLabel } from '../engine/colors.mjs';
import { getPieceShape, pieceKindLabel } from '../engine/pieces.mjs';
import { validateLegoModel } from '../engine/validator.mjs';

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = path.resolve(SKILL_DIR, '..', '..', '..');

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

const HELP_TEXT = `Usage:
  node validate_model.mjs [dir-or-model.js ...] [--inventory <path>] [--usage] [--all]

Options:
  --inventory <path>   Check non-"any" pieces against stock in an inventory JSON file
  --usage              Print used / available counts per inventory entry (requires --inventory)
  --all                Print every validation error without truncation
  -h, --help           Show this help message and exit

Defaults:
  When no target path is given, validates every top-level folder containing model.js.
  Supports classic 8.0 mm System pieces only. Sealed interior bricks are auto-tagged "any".
`;

function parseArgs(argv) {
  const targets = [];
  let inventoryPath = null;
  let showUsage = false;
  let showAll = false;
  let help = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--inventory') {
      if (i + 1 >= argv.length) {
        throw new Error('Missing file path after --inventory');
      }
      inventoryPath = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--inventory=')) {
      inventoryPath = path.resolve(arg.slice('--inventory='.length));
    } else if (arg === '--usage') {
      showUsage = true;
    } else if (arg === '--all') {
      showAll = true;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown flag: ${arg}`);
    } else {
      targets.push(arg);
    }
  }
  return { targets, inventoryPath, showUsage, showAll, help };
}

function findModelFiles(args) {
  if (args.length > 0) {
    return args.map((a) => {
      const resolved = path.resolve(a);
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        return path.join(resolved, 'model.js');
      }
      return resolved;
    });
  }
  const found = [];
  for (const ent of fs.readdirSync(REPO_ROOT, { withFileTypes: true })) {
    if (!ent.isDirectory() || ent.name.startsWith('.') || ent.name === 'node_modules') continue;
    const candidate = path.join(REPO_ROOT, ent.name, 'model.js');
    if (fs.existsSync(candidate)) found.push(candidate);
  }
  return found.sort();
}

function normalizeSize(rawSize) {
  if (Array.isArray(rawSize) && rawSize.length === 2) {
    const a = Number(rawSize[0]);
    const b = Number(rawSize[1]);
    if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0) {
      return [Math.min(a, b), Math.max(a, b)];
    }
    return null;
  }
  if (typeof rawSize === 'string') {
    const m = rawSize.trim().match(/^(\d+)\s*[xX×]\s*(\d+)$/);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      return [Math.min(a, b), Math.max(a, b)];
    }
  }
  return null;
}

function normalizeInventoryEntry(entry, idx) {
  if (!entry || typeof entry !== 'object') {
    throw new Error(`inventory part[${idx}] must be an object`);
  }
  const rawType = typeof entry.shape === 'string'
    ? entry.shape.trim().toLowerCase()
    : typeof entry.type === 'string'
      ? entry.type.trim().toLowerCase()
      : null;
  if (!rawType) {
    throw new Error(`inventory part[${idx}] must specify "shape" or "type"`);
  }
  const alias = TYPE_ALIASES[rawType] || { shape: rawType };
  const shape = alias.shape;
  const h = entry.h !== undefined && entry.h !== null ? Number(entry.h) : alias.h ?? null;
  const size = entry.size !== undefined && entry.size !== null ? normalizeSize(entry.size) : null;
  if (entry.size !== undefined && entry.size !== null && !size) {
    throw new Error(`inventory part[${idx}] has invalid size "${JSON.stringify(entry.size)}"`);
  }
  const color = typeof entry.color === 'string' ? entry.color.trim().toLowerCase() : null;
  if (!color) {
    throw new Error(`inventory part[${idx}] must specify "color"`);
  }

  let limit = Infinity;
  if (entry.count === null || entry.count === undefined || entry.count === 'plenty') {
    limit = Infinity;
  } else if (Number.isInteger(entry.count) && entry.count >= 0) {
    limit = entry.count;
  } else {
    throw new Error(
      `inventory part[${idx}] count must be a non-negative integer, null, or "plenty" (got ${JSON.stringify(entry.count)})`
    );
  }

  const facing = entry.facing ?? alias.facing ?? null;
  const variant = entry.variant ?? null;
  const side = entry.side ?? null;

  return {
    index: idx,
    shape,
    h,
    size,
    color,
    facing,
    variant,
    side,
    limit,
    used: 0,
  };
}

function loadInventory(inventoryPath) {
  if (!fs.existsSync(inventoryPath)) {
    throw new Error(`Inventory file not found: ${inventoryPath}`);
  }
  const parsed = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
  const rawParts = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray(parsed.parts)
      ? parsed.parts
      : null;
  if (!rawParts) {
    throw new Error(`Inventory JSON at ${inventoryPath} must be an array or an object with a "parts" array`);
  }
  return rawParts.map((entry, idx) => normalizeInventoryEntry(entry, idx));
}

function pieceMatchesEntry(piece, entry) {
  const pShape = getPieceShape(piece);
  if (pShape !== entry.shape) return false;
  if (piece.color !== entry.color) return false;
  if (entry.h !== null && piece.h !== entry.h) return false;
  if (entry.size !== null) {
    const pShort = Math.min(piece.w, piece.d);
    const pLong = Math.max(piece.w, piece.d);
    if (pShort !== entry.size[0] || pLong !== entry.size[1]) return false;
  }
  if (entry.facing !== null && piece.facing !== entry.facing) return false;
  if (entry.variant !== null && (piece.variant || null) !== entry.variant) return false;
  if (entry.side !== null && (piece.side || null) !== entry.side) return false;
  return true;
}

function entrySpecificity(entry) {
  let score = 0;
  if (entry.h !== null) score += 2;
  if (entry.size !== null) score += 4;
  if (entry.facing !== null) score += 2;
  if (entry.variant !== null) score += 2;
  if (entry.side !== null) score += 1;
  return score;
}

function describePieceSpec(piece) {
  const shape = getPieceShape(piece);
  const sz = sizeLabel(piece.w, piece.d).replace('×', 'x');
  const extras = [];
  if (piece.variant) extras.push(`variant=${piece.variant}`);
  if (piece.side) extras.push(`side=${piece.side}`);
  if (shape === 'wheel_holder' && piece.facing === 'down') extras.push('facing=down');
  const extraStr = extras.length > 0 ? ` ${extras.join(' ')}` : '';
  return `${piece.color} ${pieceKindLabel(piece)} (${shape} ${sz} h=${piece.h}${extraStr})`;
}

function formatEntrySpec(entry) {
  const sz = entry.size ? `${entry.size[0]}x${entry.size[1]}` : 'any-size';
  const hStr = entry.h !== null ? `h=${entry.h}` : 'h=any';
  const extras = [];
  if (entry.variant) extras.push(`variant=${entry.variant}`);
  if (entry.side) extras.push(`side=${entry.side}`);
  if (entry.facing) extras.push(`facing=${entry.facing}`);
  const extraStr = extras.length > 0 ? ` ${extras.join(' ')}` : '';
  return `${entry.color} ${entry.shape} ${sz} ${hStr}${extraStr}`;
}

export function checkInventoryWithUsage(model, rawInventory) {
  const entries = rawInventory.map((e) => ({ ...e, used: 0 }));
  const errors = [];
  const missingByKey = new Map();
  const overflowByEntry = new Map();

  for (const p of model.pieces || []) {
    if (!p || isAnyColor(p.color)) continue;
    const matches = entries
      .filter((e) => pieceMatchesEntry(p, e))
      .sort((a, b) => entrySpecificity(b) - entrySpecificity(a));

    if (matches.length === 0) {
      const desc = describePieceSpec(p);
      missingByKey.set(desc, (missingByKey.get(desc) || 0) + 1);
      continue;
    }

    // Prefer a matching entry that still has capacity; otherwise charge the most specific match.
    const available = matches.find((e) => e.used < e.limit);
    const chosen = available || matches[0];
    chosen.used += 1;
    if (chosen.used > chosen.limit) {
      overflowByEntry.set(chosen, {
        desc: describePieceSpec(p),
        used: chosen.used,
        limit: chosen.limit,
      });
    }
  }

  for (const [desc, count] of missingByKey.entries()) {
    errors.push(`Inventory missing: ${count}x ${desc} is not listed in inventory`);
  }
  for (const info of overflowByEntry.values()) {
    errors.push(
      `Inventory exceeded: ${info.used}x ${info.desc} used, but only ${info.limit} available in inventory`
    );
  }
  return {
    errors,
    usage: entries.filter((e) => e.used > 0),
    missing: [...missingByKey.entries()].map(([desc, count]) => ({ desc, count })),
  };
}

export function checkInventory(model, rawInventory) {
  return checkInventoryWithUsage(model, rawInventory).errors;
}

export function formatValidationErrors(errors, { showAll = false } = {}) {
  if (showAll || errors.length <= 25) {
    return errors;
  }
  const collisionErrors = [];
  const otherErrors = [];
  for (const err of errors) {
    if (/^Voxel collision\b/i.test(err)) collisionErrors.push(err);
    else otherErrors.push(err);
  }
  const shown = [
    ...otherErrors.slice(0, 15),
    ...collisionErrors.slice(0, 15),
  ];
  const omitted = errors.length - shown.length;
  if (omitted > 0) {
    shown.push(`... and ${omitted} more error(s)`);
  }
  return shown;
}

async function main() {
  const { targets, inventoryPath, showUsage, showAll, help } = parseArgs(process.argv.slice(2));
  if (help) {
    console.log(HELP_TEXT.trimEnd());
    return;
  }
  const files = findModelFiles(targets);
  assert.ok(files.length > 0, 'No model.js files found.');

  if (showUsage && !inventoryPath) {
    console.log('Note: --usage requires --inventory <path/to/inventory.json>; skipping usage report.');
  }

  const inventory = inventoryPath ? loadInventory(inventoryPath) : null;
  let totalErrors = 0;

  console.log('Brick Physics Validator (Classic 8.0 mm only)');
  if (inventoryPath) {
    console.log(`Inventory check: ${inventoryPath} (${inventory.length} part entries)`);
  }
  console.log('---------------------------------------------');

  for (const file of files) {
    const mod = await import(pathToFileURL(file).href);
    const rawModel =
      mod.default || Object.values(mod).find((v) => v && Array.isArray(v.pieces) && Array.isArray(v.steps));
    assert.ok(rawModel, `No valid model export found in ${file}`);

    const model = applyAnyColorToHiddenPieces(rawModel);
    const result = validateLegoModel(model);
    const errors = [...(result.errors || [])];
    const warnings = result.warnings || [];

    let usageReport = null;
    if (inventory && (rawModel.brickSystem === undefined || rawModel.brickSystem === 'classic')) {
      usageReport = checkInventoryWithUsage(model, inventory);
      errors.push(...usageReport.errors);
    }

    const rel = path.relative(REPO_ROOT, path.dirname(file));
    const label = rel && !rel.startsWith('..') ? rel : path.dirname(file);
    const status = errors.length === 0 ? 'PASS' : 'FAIL';
    const pieceCount = Array.isArray(model.pieces) ? model.pieces.length : 0;
    const stepCount = Array.isArray(model.steps) ? model.steps.length : 0;
    console.log(
      `[${status}] ${label.padEnd(14)} | ${String(pieceCount).padStart(3)} pcs | ${String(stepCount).padStart(2)} steps | ${errors.length} errors | ${warnings.length} warnings`
    );
    if (showUsage && usageReport) {
      console.log('   Inventory usage (used / available):');
      for (const entry of usageReport.usage) {
        const cap = Number.isFinite(entry.limit) ? String(entry.limit) : 'plenty';
        const flag = entry.used > entry.limit ? ' [OVER]' : '';
        console.log(`     - ${String(entry.used).padStart(2)} / ${cap.padEnd(6)} ${formatEntrySpec(entry)}${flag}`);
      }
      for (const m of usageReport.missing) {
        console.log(`     - ${String(m.count).padStart(2)} / 0      ${m.desc} [MISSING]`);
      }
      const matchedTotal = usageReport.usage.length;
      const overCount = usageReport.usage.filter((entry) => entry.used > entry.limit).length;
      const withinLimit = matchedTotal - overCount;
      const missingCount = usageReport.missing.length;
      console.log(
        `   Summary: ${withinLimit}/${matchedTotal} matched entries within limit | ${overCount} over | ${missingCount} missing`
      );
      const tightEntries = usageReport.usage
        .filter((entry) => Number.isFinite(entry.limit) && entry.limit - entry.used <= 2 && entry.limit - entry.used >= 0)
        .sort((a, b) => (a.limit - a.used) - (b.limit - b.used));
      if (tightEntries.length > 0) {
        const shown = tightEntries
          .slice(0, 8)
          .map((entry) => `${formatEntrySpec(entry)} (${entry.limit - entry.used} left)`);
        const extra = tightEntries.length > 8 ? `, +${tightEntries.length - 8} more` : '';
        console.log(`   Tight (<=2 left): ${shown.join(', ')}${extra}`);
      }
    }
    if (errors.length > 0) {
      totalErrors += errors.length;
      for (const line of formatValidationErrors(errors, { showAll })) {
        console.log(`   - ${line}`);
      }
    }
  }

  console.log('---------------------------------------------');
  assert.equal(totalErrors, 0, `Physics validation failed with ${totalErrors} error(s).`);
  console.log(`All ${files.length} model(s) passed strict physical validation.`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
