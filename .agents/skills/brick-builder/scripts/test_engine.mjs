import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyAnyColorToHiddenPieces } from '../engine/hidden.mjs';
import { validateLegoModel } from '../engine/validator.mjs';
import { formatValidationErrors } from './validate_model.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const VALIDATE_SCRIPT = path.join(SCRIPT_DIR, 'validate_model.mjs');
const CHECK_INVENTORY_SCRIPT = path.resolve(SCRIPT_DIR, '..', '..', 'brick-designer', 'scripts', 'check_inventory.mjs');
const SAMPLE_INVENTORY_PATH = path.resolve(SCRIPT_DIR, '..', '..', 'brick-designer', 'references', 'sample-inventory.json');

function makeValidClassicModel() {
  // Uses expanded classic sizes (1x3 brick, 2x3 brick, 1x1 plate, 2x3 slope, 1x1 tile)
  // and intentionally omits model.swaps to verify swaps are optional.
  return {
    id: 'test_pedestal',
    title: 'Test Pedestal',
    shortTitle: 'Pedestal',
    subtitle: 'Simple classic pedestal test build',
    difficulty: 'Easy',
    ageRange: '5 to 8',
    frontLabel: 'Front',
    backLabel: 'Back',
    accent: { from: '#2563EB', to: '#1D4ED8', badge: '#BFDBFE' },
    defaultCamera: { az: 34, el: 22 },
    colorOrder: ['gray', 'white', 'red', 'blue', 'yellow', 'tan'],
    steps: [
      {
        title: 'Base plate',
        layer: 'Base',
        tips: ['Place the wide gray baseplate flat on the table.'],
      },
      {
        title: 'Walls',
        layer: 'Body',
        tips: ['Stack the red, blue, and white bricks onto the baseplate.'],
      },
      {
        title: 'Roof and cap',
        layer: 'Top',
        tips: ['Add the yellow slopes and smooth tan tile on top.'],
      },
    ],
    pieces: [
      { x: 0, y: 0, z: 0, w: 4, d: 6, h: 1, color: 'gray', step: 1, note: 'Baseplate' },
      { x: 0, y: 0, z: 1, w: 1, d: 1, h: 1, color: 'white', step: 2, note: 'Left corner dot plate' },
      { x: 3, y: 0, z: 1, w: 1, d: 1, h: 1, color: 'white', step: 2, note: 'Right corner dot plate' },
      { x: 0, y: 1, z: 1, w: 2, d: 3, h: 3, color: 'red', step: 2, note: 'Left red block' },
      { x: 2, y: 1, z: 1, w: 2, d: 3, h: 3, color: 'red', step: 2, note: 'Right red block' },
      { x: 0, y: 4, z: 1, w: 3, d: 1, h: 3, color: 'blue', step: 2, note: 'Back blue beam' },
      { x: 0, y: 1, z: 4, w: 2, d: 3, h: 3, shape: 'slope', facing: 'front', color: 'yellow', step: 3, note: 'Left yellow slope' },
      { x: 2, y: 1, z: 4, w: 2, d: 3, h: 3, shape: 'slope', facing: 'front', color: 'yellow', step: 3, note: 'Right yellow slope' },
      { x: 1, y: 4, z: 4, w: 1, d: 1, h: 1, shape: 'tile', color: 'tan', step: 3, note: 'Smooth tan tile' },
    ],
  };
}

function runCliValidate(modelDir, inventoryPath = null) {
  const args = [VALIDATE_SCRIPT, modelDir];
  if (inventoryPath) args.push('--inventory', inventoryPath);
  try {
    const out = execFileSync(process.execPath, args, { encoding: 'utf8', stdio: 'pipe' });
    return { status: 0, output: out };
  } catch (err) {
    return {
      status: err.status ?? 1,
      output: `${err.stdout || ''}\n${err.stderr || ''}`,
    };
  }
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

console.log('Brick Engine Unit Tests');
console.log('-----------------------');

// 1) Valid classic build with expanded sizes and no swaps
test('valid classic build with 1x3/2x3 brick, 1x1 plate, 2x3 slope, 1x1 tile, optional swaps', () => {
  const model = applyAnyColorToHiddenPieces(makeValidClassicModel());
  const res = validateLegoModel(model);
  assert.equal(res.ok, true, `Expected valid model, got errors: ${res.errors.join('; ')}`);
  assert.equal(res.errors.length, 0);
});

// 2) Collision failure
test('rejects overlapping brick collision', () => {
  const model = makeValidClassicModel();
  model.pieces.push({ x: 1, y: 1, z: 1, w: 2, d: 2, h: 3, color: 'green', step: 2, note: 'Colliding brick' });
  const res = validateLegoModel(applyAnyColorToHiddenPieces(model));
  assert.equal(res.ok, false);
  assert.ok(
    res.errors.some((e) => /collision|overlap/i.test(e)),
    `Expected collision error, got: ${res.errors.join(' | ')}`
  );
});

// 3) Floating piece failure
test('rejects floating disconnected piece', () => {
  const model = makeValidClassicModel();
  model.pieces.push({ x: 0, y: 0, z: 10, w: 2, d: 2, h: 3, color: 'blue', step: 3, note: 'Floating brick' });
  const res = validateLegoModel(applyAnyColorToHiddenPieces(model));
  assert.equal(res.ok, false);
  assert.ok(
    res.errors.some((e) => /disconnected|0\/4 studs/i.test(e)),
    `Expected floating/disconnected error, got: ${res.errors.join(' | ')}`
  );
});

// 4) CoM tip-over failure
test('rejects off-balance center of mass tip-over', () => {
  const model = {
    id: 'test_tipover',
    title: 'Tip Over Test',
    shortTitle: 'Tip Over',
    subtitle: 'Off balance test build',
    difficulty: 'Easy',
    ageRange: '5 to 8',
    frontLabel: 'Front',
    backLabel: 'Back',
    accent: { from: '#DC2626', to: '#991B1B', badge: '#FECACA' },
    defaultCamera: { az: 34, el: 22 },
    colorOrder: ['red'],
    steps: [
      { title: 'Narrow base', layer: 'Base', tips: ['Place a small brick on the table.'] },
      { title: 'Tall overhang', layer: 'Top', tips: ['Overhang heavily to the side.'] },
    ],
    pieces: [
      { x: 0, y: 0, z: 0, w: 2, d: 2, h: 3, color: 'red', step: 1, note: 'Small base brick' },
      { x: 0, y: 0, z: 3, w: 2, d: 6, h: 1, color: 'red', step: 2, note: 'Long overhanging plate' },
      { x: 0, y: 2, z: 4, w: 2, d: 4, h: 3, color: 'red', step: 2, note: 'Heavy far brick' },
      { x: 0, y: 2, z: 7, w: 2, d: 4, h: 3, color: 'red', step: 2, note: 'Second heavy far brick' },
    ],
  };
  const res = validateLegoModel(applyAnyColorToHiddenPieces(model));
  assert.equal(res.ok, false);
  assert.ok(
    res.errors.some((e) => /center of mass|CoM/i.test(e)),
    `Expected CoM tip-over error, got: ${res.errors.join(' | ')}`
  );
});

// 5) DUPLO rejected
test('rejects brickSystem: duplo and duplo_* shapes', () => {
  const m1 = makeValidClassicModel();
  m1.brickSystem = 'duplo';
  const r1 = validateLegoModel(m1);
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => /brickSystem/i.test(e)), `Got: ${r1.errors.join(' | ')}`);

  const m2 = makeValidClassicModel();
  m2.pieces.push({ x: 0, y: 0, z: 1, w: 8, d: 2, h: 4, shape: 'duplo_arch', color: 'red', step: 2, note: 'DUPLO arch' });
  const r2 = validateLegoModel(m2);
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => /duplo_arch/i.test(e)), `Got: ${r2.errors.join(' | ')}`);
});

// 6-8) CLI --inventory tests inside a temporary external sandbox dir
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brick-engine-test-'));
try {
  const modelPath = path.join(tmpDir, 'model.js');
  const modelObj = makeValidClassicModel();
  fs.writeFileSync(modelPath, `export default ${JSON.stringify(modelObj, null, 2)};\n`);

  const goodInv = {
    parts: [
      { type: 'plate', size: [4, 6], color: 'gray', count: 1 },
      { type: 'plate', size: [1, 1], color: 'white', count: 'plenty' },
      { shape: 'block', h: 3, size: [2, 3], color: 'red', count: 2 },
      { type: 'brick', size: [1, 3], color: 'blue', count: null },
      { type: 'slope', size: [2, 3], color: 'yellow', count: 2 },
      { type: 'tile', size: [1, 1], color: 'tan', count: 1 },
    ],
  };
  const goodInvPath = path.join(tmpDir, 'good-inventory.json');
  fs.writeFileSync(goodInvPath, JSON.stringify(goodInv, null, 2));

  test('--inventory CLI passes with matching { parts: [...] } object, aliases, null and "plenty"', () => {
    const r = runCliValidate(tmpDir, goodInvPath);
    assert.equal(r.status, 0, `Expected exit 0, got ${r.status}:\n${r.output}`);
    assert.match(r.output, /\[PASS\]/);
  });

  const arrayInvPath = path.join(tmpDir, 'array-inventory.json');
  fs.writeFileSync(arrayInvPath, JSON.stringify(goodInv.parts, null, 2));
  test('--inventory CLI passes with plain array format', () => {
    const r = runCliValidate(tmpDir, arrayInvPath);
    assert.equal(r.status, 0, `Expected exit 0, got ${r.status}:\n${r.output}`);
  });

  const missingInv = {
    parts: goodInv.parts.filter((p) => p.color !== 'tan'),
  };
  const missingInvPath = path.join(tmpDir, 'missing-inventory.json');
  fs.writeFileSync(missingInvPath, JSON.stringify(missingInv, null, 2));
  test('--inventory CLI fails when a piece color/shape is missing', () => {
    const r = runCliValidate(tmpDir, missingInvPath);
    assert.notEqual(r.status, 0);
    assert.match(r.output, /Inventory missing:.*tan.*tile/i);
  });

  const shortInv = {
    parts: goodInv.parts.map((p) => (p.color === 'red' ? { ...p, count: 1 } : p)),
  };
  const shortInvPath = path.join(tmpDir, 'short-inventory.json');
  fs.writeFileSync(shortInvPath, JSON.stringify(shortInv, null, 2));
  test('--inventory CLI fails when a piece exceeds count', () => {
    const r = runCliValidate(tmpDir, shortInvPath);
    assert.notEqual(r.status, 0);
    assert.match(r.output, /Inventory exceeded: 2x red .* only 1 available/i);
  });

  test('--usage CLI prints used / available breakdown, summary, tight limits, and flags [OVER]/[MISSING]', () => {
    const rOk = execFileSync(
      process.execPath,
      [VALIDATE_SCRIPT, tmpDir, '--inventory', goodInvPath, '--usage'],
      { encoding: 'utf8', stdio: 'pipe' }
    );
    assert.match(rOk, /Inventory usage \(used \/ available\):/);
    assert.match(rOk, /2 \/ 2\s+red block 2x3 h=3/);
    assert.match(rOk, /2 \/ plenty\s+white block 1x1 h=1/);
    assert.match(rOk, /Summary: 6\/6 matched entries within limit \| 0 over \| 0 missing/);
    assert.match(rOk, /Tight \(<=2 left\):/);
    assert.match(rOk, /red block 2x3 h=3 \(0 left\)/);
    assert.match(rOk, /tan tile 1x1 h=1 \(0 left\)/);

    let failOut = '';
    try {
      execFileSync(
        process.execPath,
        [VALIDATE_SCRIPT, tmpDir, '--inventory', shortInvPath, '--usage'],
        { encoding: 'utf8', stdio: 'pipe' }
      );
    } catch (err) {
      failOut = `${err.stdout || ''}\n${err.stderr || ''}`;
    }
    assert.match(failOut, /2 \/ 1\s+red block 2x3 h=3 \[OVER\]/);
    assert.match(failOut, /Summary: 5\/6 matched entries within limit \| 1 over \| 0 missing/);
    const tightLine = failOut.split('\n').find((line) => /Tight \(<=2 left\):/.test(line)) || '';
    assert.ok(tightLine.length > 0, `Expected Tight line on shortInvPath:\n${failOut}`);
    assert.doesNotMatch(tightLine, /red block 2x3 h=3/);

    let missOut = '';
    try {
      execFileSync(
        process.execPath,
        [VALIDATE_SCRIPT, tmpDir, '--inventory', missingInvPath, '--usage'],
        { encoding: 'utf8', stdio: 'pipe' }
      );
    } catch (err) {
      missOut = `${err.stdout || ''}\n${err.stderr || ''}`;
    }
    assert.match(missOut, /Summary: 5\/5 matched entries within limit \| 0 over \| 1 missing/);
  });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

// 9) Upper-assembly single-stud joint diagnostic includes piece indices and x,y bounds
test('upper-assembly single-stud joint error includes piece indices and x,y bounds', () => {
  const m = makeValidClassicModel();
  m.steps.push({ title: 'Tall tower', layer: 'Tower', tips: ['Add narrow tower pieces.'] });
  m.pieces.push(
    { x: 1, y: 4, z: 4, w: 1, d: 1, h: 3, color: 'blue', step: 4, note: 'Tower post 1' },
    { x: 1, y: 4, z: 7, w: 1, d: 1, h: 3, color: 'blue', step: 4, note: 'Tower post 2' },
    { x: 1, y: 4, z: 10, w: 1, d: 1, h: 3, color: 'blue', step: 4, note: 'Tower post 3' },
    { x: 1, y: 4, z: 13, w: 1, d: 1, h: 3, color: 'blue', step: 4, note: 'Tower post 4' }
  );
  // Remove the tan tile at (1,4,4) so the tower attaches directly on the 1-stud top of blue beam.
  m.pieces = m.pieces.filter((p) => p.note !== 'Smooth tan tile');
  const res = validateLegoModel(applyAnyColorToHiddenPieces(m));
  assert.equal(res.ok, false);
  const hit = res.errors.find((e) => /upper assembly of .* single-stud joint/i.test(e));
  assert.ok(hit, `Expected upper assembly error, got: ${res.errors.join(' | ')}`);
  assert.match(hit, /pieces \[\d+/);
  assert.match(hit, /x=1\.\.1, y=4\.\.4/);
});

// 10) Replaceable 3-layer plate stack error includes plateIndices
test('replaceable 3-layer plate stack error includes plateIndices and recolor note', () => {
  const m = makeValidClassicModel();
  m.steps.push({ title: 'Extra plates', layer: 'Cap', tips: ['Stack three identical plates.'] });
  // Replace left red brick (0,1,1 w=2 d=3 h=3) with 3 stacked red 2x3 plates.
  m.pieces = m.pieces.filter((p) => p.note !== 'Left red block');
  m.pieces.push(
    { x: 0, y: 1, z: 1, w: 2, d: 3, h: 1, color: 'red', step: 2, note: 'Plate layer 1' },
    { x: 0, y: 1, z: 2, w: 2, d: 3, h: 1, color: 'red', step: 2, note: 'Plate layer 2' },
    { x: 0, y: 1, z: 3, w: 2, d: 3, h: 1, color: 'red', step: 2, note: 'Plate layer 3' }
  );
  const res = validateLegoModel(applyAnyColorToHiddenPieces(m));
  assert.equal(res.ok, false);
  const hit = res.errors.find((e) => /Replaceable 3-layer/i.test(e));
  assert.ok(hit, `Expected replaceable plate stack error, got: ${res.errors.join(' | ')}`);
  assert.match(hit, /3 plates \[\d+, \d+, \d+\]/);

  // Verify hidden "any" recolor note triggers when an interior plate is auto-recolored.
  const mHidden = makeValidClassicModel();
  const baseIdx = mHidden.pieces.length;
  mHidden.pieces.push(
    { x: 0, y: 1, z: 1, w: 2, d: 2, h: 1, color: 'red', step: 2, note: 'Simulated hidden 1' },
    { x: 0, y: 1, z: 2, w: 2, d: 2, h: 1, color: 'red', step: 2, note: 'Simulated hidden 2' },
    { x: 0, y: 1, z: 3, w: 2, d: 2, h: 1, color: 'red', step: 2, note: 'Simulated hidden 3' }
  );
  const withAny = {
    ...mHidden,
    pieces: mHidden.pieces.map((p, idx) =>
      idx >= baseIdx ? { ...p, originalColor: p.color, color: 'any' } : p
    ),
  };
  const rHidden = validateLegoModel(withAny);
  const hHit = rHidden.errors.find((e) => /Replaceable 3-layer any plate/i.test(e));
  assert.ok(hHit, `Expected any replaceable stack error, got: ${rHidden.errors.join(' | ')}`);
  assert.match(hHit, /includes hidden "any" interior recoloring/);
});

// 11) --help / -h exits 0 with usage output on validate_model.mjs
test('--help and -h exit 0 with usage output on validate_model.mjs', () => {
  for (const flag of ['--help', '-h']) {
    const out = execFileSync(process.execPath, [path.join(SCRIPT_DIR, 'validate_model.mjs'), flag], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.match(out, /Usage:/);
    assert.match(out, /--inventory/);
  }
});

// 12) Large h=1 plates (6x16, 16x16) pass while h=3 6x16 brick fails cleanly
test('allows classic large h=1 plates (6x16, 16x16) and rejects h=3 6x16 brick', () => {
  const m16 = makeValidClassicModel();
  m16.pieces[0] = { x: 0, y: 0, z: 0, w: 16, d: 16, h: 1, color: 'gray', step: 1, note: 'Large 16x16 baseplate' };
  const r16 = validateLegoModel(applyAnyColorToHiddenPieces(m16));
  assert.equal(r16.ok, true, `Expected 16x16 plate to pass, got: ${r16.errors.join(' | ')}`);

  const m6x16 = makeValidClassicModel();
  m6x16.pieces[0] = { x: 0, y: 0, z: 0, w: 6, d: 16, h: 1, color: 'gray', step: 1, note: 'Large 6x16 plate' };
  const r6x16 = validateLegoModel(applyAnyColorToHiddenPieces(m6x16));
  assert.equal(r6x16.ok, true, `Expected 6x16 plate to pass, got: ${r6x16.errors.join(' | ')}`);

  const mBadBrick = makeValidClassicModel();
  mBadBrick.pieces[0] = { x: 0, y: 0, z: 0, w: 6, d: 16, h: 3, color: 'gray', step: 1, note: 'Invalid 6x16 brick' };
  const rBad = validateLegoModel(applyAnyColorToHiddenPieces(mBadBrick));
  assert.equal(rBad.ok, false);
  assert.ok(
    rBad.errors.some((e) => /6x16 is not an allowed basic classic brick or plate/.test(e)),
    `Expected clean classic brick/plate error, got: ${rBad.errors.join(' | ')}`
  );
});

// 13) check_inventory.mjs --help / -h exits 0 with Usage:
test('check_inventory.mjs --help and -h exit 0 with Usage:', () => {
  for (const flag of ['--help', '-h']) {
    const out = execFileSync(process.execPath, [CHECK_INVENTORY_SCRIPT, flag], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.match(out, /Usage:/);
    assert.match(out, /inventory\.json/);
  }
});

// 14) check_inventory.mjs validates sample-inventory.json and prints full summary
test('check_inventory.mjs passes sample-inventory.json and prints summary', () => {
  const out = execFileSync(process.execPath, [CHECK_INVENTORY_SCRIPT, SAMPLE_INVENTORY_PATH], {
    encoding: 'utf8',
    stdio: 'pipe',
  });
  assert.match(out, /Inventory OK:/);
  assert.match(out, /Entries:\s+23/);
  assert.match(out, /Counted pieces:\s+352/);
  assert.match(out, /Budget totals:\s+232 bricks \(h=3\), 120 plates \(h=1\)/);
  assert.match(out, /Unlimited entries:\s+3/);
  assert.match(out, /Abundant wall colors:\s+black, blue, gray, red, white, yellow/);
  assert.match(out, /Plate\/accent-heavy:\s+tan/);
  assert.match(out, /Scarce colors:\s+none/);
  assert.match(out, /Watch colors:\s+tan \(0 bricks, 16 plates\)/);
  assert.match(out, /Suggested tier:\s+(Small|Medium|Large) pile/);
});

// 15) check_inventory.mjs rejects invalid entries with clear line-by-line errors
test('check_inventory.mjs rejects invalid color, shape, size/height, and count', () => {
  const invTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brick-inv-test-'));
  try {
    const badPath = path.join(invTmpDir, 'bad-inventory.json');
    const badInv = {
      parts: [
        { type: 'brick', size: [2, 4], color: 'neon_magenta', count: 5 },
        { type: 'space_wing', size: [2, 4], color: 'red', count: 2 },
        { type: 'block', size: '6x16', h: 3, color: 'gray', count: 1 },
        { type: 'plate', size: [2, 4], color: 'blue', count: -3 },
        { type: 'tile', size: [1, 2], color: 'white', count: 1.5 },
        { type: 'wheel_fork', size: [2, 2], h: 2, color: 'black', count: 1 },
      ],
    };
    fs.writeFileSync(badPath, JSON.stringify(badInv, null, 2));

    let exitStatus = 0;
    let combined = '';
    try {
      execFileSync(process.execPath, [CHECK_INVENTORY_SCRIPT, badPath], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      exitStatus = err.status ?? 1;
      combined = `${err.stdout || ''}${err.stderr || ''}`;
    }
    assert.notEqual(exitStatus, 0);
    assert.match(combined, /part\[0\]:.*unknown color.*"neon_magenta"/i);
    assert.match(combined, /part\[1\]:.*unknown shape\/type.*"space_wing"/i);
    assert.match(combined, /part\[2\]:.*6x16.*only allowed for h=1 plates/i);
    assert.match(combined, /part\[3\]:.*count must be a non-negative integer/i);
    assert.match(combined, /part\[4\]:.*count must be a non-negative integer/i);
    assert.match(combined, /part\[5\]:.*wheel_holder facing "down" height h \(2\) must be 1/i);

    // Also verify valid plain array format with friendly aliases and Small/Large pile tiers
    const smallPath = path.join(invTmpDir, 'small-array.json');
    const smallInv = [
      { type: 'inverted_slope', size: '2x3', color: 'red', count: 2 },
      { type: 'round_brick', size: [1, 1], color: 'blue', count: 3 },
      { type: 'round_plate', size: [1, 1], color: 'yellow', count: 4 },
      { type: 'round_dot', size: [1, 1], color: 'white', count: 5 },
      { type: 'wheel_fork', size: [2, 2], color: 'black', count: 2 },
      { type: 'plate', size: [6, 16], color: 'gray', count: 1 },
    ];
    fs.writeFileSync(smallPath, JSON.stringify(smallInv, null, 2));
    const smallOut = execFileSync(process.execPath, [CHECK_INVENTORY_SCRIPT, smallPath], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.match(smallOut, /Suggested tier:\s+Small pile/);
  } finally {
    fs.rmSync(invTmpDir, { recursive: true, force: true });
  }
});

// 16) validate_model.mjs single-stream error output and grouping when >25 errors exist
test('validate_model.mjs prints errors to stdout and caps collision spam when >25 errors', () => {
  // Unit-level verification of formatValidationErrors
  const synthetic = [
    ...Array.from({ length: 20 }, (_, i) => `Voxel collision at (${i},0,0) between piece[0] ("A") and piece[1] ("B")`),
    ...Array.from({ length: 18 }, (_, i) => `Structural error ${i}`),
  ];
  const grouped = formatValidationErrors(synthetic);
  const shownCollisions = grouped.filter((l) => /^Voxel collision\b/.test(l));
  const shownOther = grouped.filter((l) => /^Structural error\b/.test(l));
  assert.equal(shownCollisions.length, 15);
  assert.equal(shownOther.length, 15);
  assert.equal(grouped[grouped.length - 1], '... and 8 more error(s)');

  // Exact CLI verification with separate stdout and stderr capture
  const spamDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brick-validate-spam-'));
  try {
    const m = makeValidClassicModel();
    // Add two overlapping 2x16 plates spanning 32 colliding voxels, plus a floating piece (non-collision error).
    m.pieces.push(
      { x: 0, y: 0, z: 0, w: 2, d: 16, h: 1, color: 'blue', step: 1, note: 'Spam plate A' },
      { x: 0, y: 0, z: 0, w: 2, d: 16, h: 1, color: 'green', step: 1, note: 'Spam plate B' },
      { x: 20, y: 20, z: 12, w: 2, d: 2, h: 3, color: 'red', step: 3, note: 'Far floating brick' }
    );
    fs.writeFileSync(path.join(spamDir, 'model.js'), `export default ${JSON.stringify(m, null, 2)};\n`);

    let stdout = '';
    let stderr = '';
    let status = 0;
    try {
      execFileSync(process.execPath, [VALIDATE_SCRIPT, spamDir], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      status = err.status ?? 1;
      stdout = err.stdout || '';
      stderr = err.stderr || '';
    }
    assert.notEqual(status, 0);
    // Error bullet lines must go strictly to stdout, never stderr.
    assert.doesNotMatch(stderr, /^\s*-\s+/m);

    const errBullets = stdout.split('\n').filter((line) => /^\s+-\s+/.test(line));
    const collisionLines = errBullets.filter((line) => /Voxel collision/i.test(line));
    const floatingLines = errBullets.filter((line) => /Far floating brick/i.test(line));
    const moreLine = errBullets.find((line) => /\.\.\. and \d+ more error\(s\)/.test(line));
    assert.equal(collisionLines.length, 15, `Expected 15 capped collisions, got ${collisionLines.length}`);
    assert.ok(floatingLines.length >= 1, 'Expected non-collision floating brick error to stay visible');
    assert.ok(moreLine, `Expected remainder line in stdout:\n${stdout}`);

    const totalMatch = stdout.match(/\|\s+(\d+)\s+errors\s+\|/);
    assert.ok(totalMatch, `Expected total errors count in summary line:\n${stdout}`);
    const totalCount = Number(totalMatch[1]);
    const omittedCount = Number(moreLine.match(/and (\d+) more/)[1]);
    const shownCount = errBullets.length - 1;
    assert.equal(shownCount + omittedCount, totalCount, 'Omitted count must match total minus shown');
  } finally {
    fs.rmSync(spamDir, { recursive: true, force: true });
  }
});

// 17) check_inventory.mjs classifies wall-abundant vs plate-heavy vs scarce colors by height and stud area
test('check_inventory.mjs classifies abundant wall, plate-heavy, and scarce colors by height', () => {
  const tierTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brick-inv-tiers-'));
  try {
    const invPath = path.join(tierTmpDir, 'tiers.json');
    const inv = {
      parts: [
        // tan: 34 h=1 plates + 4 h=3 bricks -> plate/accent-heavy, NOT abundant wall!
        { type: 'plate', size: [1, 2], color: 'tan', count: 34 },
        { type: 'brick', size: [2, 2], color: 'tan', count: 4 },
        // blue: exactly 18 h=3 bricks (small 1x2, area 36 < 100) -> abundant wall
        { type: 'brick', size: [1, 2], color: 'blue', count: 18 },
        // red: 13 h=3 bricks (2x4, area 104 >= 100) -> abundant wall
        { type: 'brick', size: [2, 4], color: 'red', count: 13 },
        // green: unlimited h=3 brick -> abundant wall
        { type: 'brick', size: [2, 4], color: 'green', count: 'plenty' },
        // purple: unlimited h=1 plate + 2 h=3 bricks -> plate/accent-heavy (not abundant wall)
        { type: 'plate', size: [1, 2], color: 'purple', count: 'plenty' },
        { type: 'brick', size: [2, 2], color: 'purple', count: 2 },
        // orange: 5 h=1 plates of 2x6 (area 60 >= 48) -> plate/accent-heavy
        { type: 'plate', size: [2, 6], color: 'orange', count: 5 },
        // brown: 2 h=3 bricks + 3 h=1 plates -> scarce
        { type: 'brick', size: [2, 2], color: 'brown', count: 2 },
        { type: 'plate', size: [1, 2], color: 'brown', count: 3 },
      ],
    };
    fs.writeFileSync(invPath, JSON.stringify(inv, null, 2));
    const out = execFileSync(process.execPath, [CHECK_INVENTORY_SCRIPT, invPath], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.match(out, /Budget totals:\s+39 bricks \(h=3\), 42 plates \(h=1\)/);
    assert.match(out, /Abundant wall colors:\s+blue, green, red/);
    assert.match(out, /Plate\/accent-heavy:\s+orange, purple, tan/);
    assert.match(out, /Scarce colors:\s+brown/);
    assert.match(out, /Watch colors:.*tan \(4 bricks, 34 plates\)/);
    assert.match(out, /Watch colors:.*purple \(2 bricks, plenty plates\)/);
    assert.match(out, /Watch colors:.*brown \(2 bricks, 3 plates\)/);
    assert.doesNotMatch(out, /[\u2013\u2014&]/);
  } finally {
    fs.rmSync(tierTmpDir, { recursive: true, force: true });
  }
});

// 18) validate_model.mjs --all prints every validation error without truncation
test('validate_model.mjs --all prints all errors without truncation', () => {
  const synthetic = Array.from({ length: 34 }, (_, i) => `Voxel collision at (${i},0,0) between piece[0] ("A") and piece[1] ("B")`);
  assert.equal(formatValidationErrors(synthetic, { showAll: true }).length, 34);

  const allDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brick-validate-all-'));
  try {
    const m = makeValidClassicModel();
    m.pieces.push(
      { x: 0, y: 0, z: 0, w: 2, d: 16, h: 1, color: 'blue', step: 1, note: 'All plate A' },
      { x: 0, y: 0, z: 0, w: 2, d: 16, h: 1, color: 'green', step: 1, note: 'All plate B' }
    );
    fs.writeFileSync(path.join(allDir, 'model.js'), `export default ${JSON.stringify(m, null, 2)};\n`);

    let stdout = '';
    let status = 0;
    try {
      execFileSync(process.execPath, [VALIDATE_SCRIPT, allDir, '--all'], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      status = err.status ?? 1;
      stdout = err.stdout || '';
    }
    assert.notEqual(status, 0);
    const totalMatch = stdout.match(/\|\s+(\d+)\s+errors\s+\|/);
    assert.ok(totalMatch, `Expected total errors count in summary line:\n${stdout}`);
    const totalCount = Number(totalMatch[1]);
    const errBullets = stdout.split('\n').filter((line) => /^\s+-\s+/.test(line));
    assert.equal(errBullets.length, totalCount, `Expected all ${totalCount} errors printed, got ${errBullets.length}`);
    assert.doesNotMatch(stdout, /\.\.\. and \d+ more error\(s\)/);
  } finally {
    fs.rmSync(allDir, { recursive: true, force: true });
  }
});

// 19) preview_model.mjs --help/-h and --out PNG outputs
test('preview_model.mjs --help/-h exits 0 and --out writes valid PNGs', () => {
  const previewScript = path.join(SCRIPT_DIR, 'preview_model.mjs');
  for (const flag of ['--help', '-h']) {
    const out = execFileSync(process.execPath, [previewScript, flag], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.match(out, /Usage:/);
    assert.match(out, /--out/);
  }

  const prevDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brick-preview-test-'));
  const outDir = path.join(prevDir, 'out');
  try {
    const modelPath = path.join(prevDir, 'model.js');
    fs.writeFileSync(modelPath, `export default ${JSON.stringify(makeValidClassicModel(), null, 2)};\n`);
    const stdout = execFileSync(process.execPath, [previewScript, modelPath, '--out', outDir], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.match(stdout, /Rendered \d+ pieces/);
    assert.match(stdout, /Size: .*H\/W=.*D\/W=/);
    const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    for (const name of ['preview.png', '34.png', 'front.png', 'side.png', 'back.png', 'top.png', 'sheet.png']) {
      const fp = path.join(outDir, name);
      assert.ok(fs.existsSync(fp), `Expected ${fp} to exist`);
      const buf = fs.readFileSync(fp);
      assert.ok(buf.length > 64 && buf.subarray(0, 8).equals(pngSig), `Expected valid PNG signature in ${name}`);
    }
  } finally {
    fs.rmSync(prevDir, { recursive: true, force: true });
  }
});

console.log('-----------------------');
console.log(`All ${passed} unit test(s) PASSED.`);
