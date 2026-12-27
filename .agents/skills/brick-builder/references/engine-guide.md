# Engine Guide

This reference covers coordinates, the `model.js` format, supported classic brick shapes, sizes, colors, structural tips, and CLI commands for `brick-builder`.

## 1. Coordinate System

Only `brickSystem: 'classic'` is supported (you can omit it to get `'classic'`). It uses standard `8.0 mm` classic interlocking bricks plus compatible pinned beam, axle, and gear parts.

- `x` and `y` are integer **stud** positions (`1` stud = `8.0 mm`).
- `z` is integer **plate** height (`1` plate = `3.2 mm`).
- `+x` points **right**.
- `+y` points **front** (toward the viewer).
- `z = 0` is the **table surface**.
- `w` is width along `x` (studs).
- `d` is depth along `y` (studs).
- `h` is height in plates: `h = 3` for a standard **brick** (`9.6 mm`), `h = 1` for a **plate** or **tile** (`3.2 mm`).

A piece placed at `{ x: 0, y: 0, z: 0, w: 2, d: 4, h: 3 }` occupies `x` in `[0, 2)`, `y` in `[0, 4)`, and `z` in `[0, 3)`. The upper end is not included: if a body spans `y` in `[1, 5)`, its front-most stud row is `y = 4` (not `5`).

For sloped bricks (`shape: 'slope'`), `facing` names the side the slanted face points toward:
- `'front'`: slopes down toward `+y` (tall studded row sits at `y`).
- `'back'`: slopes down toward `-y` (tall studded row sits at `y + d - 1`).
- `'left'`: slopes down toward `-x` (tall studded row sits at `x + w - 1`).
- `'right'`: slopes down toward `+x` (tall studded row sits at `x`).

For inverted sloped bricks (`shape: 'slope_inv'`), `facing` names the side the slanted underside overhangs toward:
- `'front'`: narrow 1-stud bottom sits at `y`, full studded top overhangs toward `+y`.
- `'back'`: narrow 1-stud bottom sits at `y + d - 1`, full studded top overhangs toward `-y`.
- `'left'`: narrow 1-stud bottom sits at `x + w - 1`, full studded top overhangs toward `-x`.
- `'right'`: narrow 1-stud bottom sits at `x`, full studded top overhangs toward `+x`.

Camera orbit angles (`defaultCamera: { az, el }`, in degrees):
- `az = 0` looks straight at the front (`+y` side). Positive `az` (such as `35`) orbits toward the right (`+x`), negative `az` orbits toward the left (`-x`), and `az = 180` looks from the back (`-y`).
- `el = 0` is eye-level with the model center. Positive `el` (such as `20` to `35`) looks downward from above, and `el = 90` is straight top-down.

## 2. Minimal 8-Piece 3D Working Example (`model.js`)

This stepped 3D lantern (`W = D = 4`) passes strict validation with 0 errors and 0 warnings. `swaps` is optional (omit it or add `{ title, text }` cards if you want color or size substitution tips in the viewer).

```js
export const MINI_LANTERN_MODEL = Object.freeze({
  id: 'mini-lantern',
  title: 'Mini Brick Lantern',
  shortTitle: 'Mini Lantern',
  subtitle: 'A compact eight-piece 3D lantern with a square base, cross-bonded plinth, glowing core, and sloped roof.',
  difficulty: 'Easy',
  ageRange: 'Ages 6 to 10',
  accent: Object.freeze({ from: '#2563eb', to: '#1d4ed8', badge: '#bfdbfe' }),
  frontLabel: 'Lantern Front',
  backLabel: 'Lantern Back',
  defaultCamera: Object.freeze({ az: 35, el: 24 }),
  colorOrder: Object.freeze(['gray', 'white', 'dark_gray', 'trans_yellow', 'red']),
  pieces: Object.freeze([
    // Step 1: 4x4 square base plate and plinth bricks (W = D = 4)
    { x: 0, y: 0, z: 0, w: 4, d: 4, h: 1, color: 'gray', step: 1, note: 'Square base plate' },
    { x: 0, y: 0, z: 1, w: 2, d: 4, h: 3, color: 'white', step: 1, note: 'Left plinth brick' },
    { x: 2, y: 0, z: 1, w: 2, d: 4, h: 3, color: 'white', step: 1, note: 'Right plinth brick' },
    // Step 2: 90-degree cross-bonded collar plates and centered glowing core
    { x: 0, y: 0, z: 4, w: 4, d: 2, h: 1, color: 'dark_gray', step: 2, note: 'Back collar plate' },
    { x: 0, y: 2, z: 4, w: 4, d: 2, h: 1, color: 'dark_gray', step: 2, note: 'Front collar plate' },
    { x: 1, y: 1, z: 5, w: 2, d: 2, h: 3, color: 'trans_yellow', step: 2, note: 'Glowing lantern core' },
    // Step 3: paired roof slopes meeting at the center ridge
    { x: 0, y: 1, z: 8, w: 2, d: 2, h: 3, color: 'red', shape: 'slope', facing: 'left', step: 3, note: 'Left roof slope' },
    { x: 2, y: 1, z: 8, w: 2, d: 2, h: 3, color: 'red', shape: 'slope', facing: 'right', step: 3, note: 'Right roof slope' },
  ]),
  steps: Object.freeze([
    Object.freeze({ title: 'Square Base', layer: 'Base', tips: Object.freeze(['Place two white 2x4 bricks side by side on the gray 4x4 plate.']) }),
    Object.freeze({ title: 'Collar and Glow', layer: 'Body', tips: Object.freeze(['Cross-tie the plinth with two dark gray 2x4 plates, then center the glowing 2x2 brick.']) }),
    Object.freeze({ title: 'Sloped Roof', layer: 'Roof', tips: Object.freeze(['Seat two red 2x2 slopes back to back on the glowing core to form the lantern eaves.']) }),
  ]),
});
export default MINI_LANTERN_MODEL;
```

## 3. Supported Classic Shapes and Sizes

Standard bricks and plates omit `shape` (defaulting to `'block'`). All 25 supported classic shapes in `engine/pieces.mjs`:

`block`, `slope`, `slope_inv`, `round`, `side_stud`, `wheel_holder`, `wheel`, `tile`, `turntable`, `hinge_bar`, `hinge_clip`, `hinge_brick_base`, `hinge_brick_top`, `technic_brick`, `ball_joint`, `ball_socket`, `clip_up`, `slope_curved`, `wedge`, `technic_plate`, `technic_axle`, `technic_wheel`, `technic_gear`, `canopy`, `energy_blade`.

Supported size sets (smaller stud side listed first):
- **Basic bricks (`h = 3`) and plates (`h = 1`):** `1x1`, `1x2`, `1x3`, `1x4`, `1x6`, `1x8`, `1x10`, `1x12`, `2x2`, `2x3`, `2x4`, `2x6`, `2x8`, `2x10`, `4x4`, `4x6`, `4x8`, `4x10`, `6x6`, `6x8`, `6x10`, `8x8`, `8x10`.
- **Large plates (`h = 1` only):** `2x12`, `2x16`, `4x12`, `6x12`, `6x16`, `8x12`, `8x16`, `16x16`.
- **Slopes and inverted slopes (`slope`, `slope_inv`, `h = 3`, slope axis at least `2`):** `1x2`, `1x3`, `2x2`, `2x3`, `2x4`.
- **Tiles (`tile`, `h = 1`):** `1x1`, `1x2`, `1x3`, `1x4`, `1x6`, `2x2`, `2x3`, `2x4`.
- **Curved slopes (`slope_curved`):** `1x2`, `1x4`, `1x6`, `2x2`, `2x4`.
- **Wedges (`wedge`, `h = 1`):** `2x4`, `3x6`, `3x8`.
- **Pinned bricks (`technic_brick`, `h = 3`):** `1x2`, `1x4`, `1x6`, `1x8`, `1x10`.
- **Liftarms (`technic_brick`, liftarm variant):** `1x2`, `1x3`, `1x4`, `1x5`, `1x6`, `1x7`, `1x8`, `1x9`, `1x10`, `1x11`, `1x13`, `1x15`.
- **Pinned plates (`technic_plate`, `h = 1`):** `2x4`, `2x6`, `2x8`.
- **Axle-mounted wheel variants (`technic_wheel`):** `huge_4spoke`, `white_6rib`, `large_offroad`, `small_tread`, `moto_5spoke`, `balloon_6spoke`.
- **Odd-span packing tip:** classic bricks skip odd widths like `1x5`, `2x5`, and `3x4`; build odd spans cleanly by pairing allowed sizes (`5 = 2 + 3` or `4 + 1`, `7 = 4 + 3`, `9 = 6 + 3` or `4 + 3 + 2`) and staggering seams on alternating layers.

### Specialty Shape Quick Reference

| Shape | Allowed `size` | `h` | `facing` / `side` | `variant` |
|---|---|---:|---|---|
| `round` (dot / brick) | `1x1`, `2x2` | `1` or `3` | `facing` only for `1x1` sideways dot (`h = 1`) | none |
| `round` (`barrel`) | `2x2` | `2` or `3` | omit `facing` | `'barrel'` |
| `round` (`cone`) | `2x2` | `6` | omit `facing` | `'cone'` |
| `side_stud` | `1x1` | `3` | `facing`: `front`, `back`, `left`, `right` (example: `front` at `(x, y, z)` takes a `round` dot at `(x, y + 1, z + 1, h: 1, facing: 'front')` with ~1.15-plate vertical clearance) | none |
| `slope` | `1x2`, `1x3`, `2x2`, `2x3`, `2x4` | `3` | `facing` (axis >= 2) | optional `'gauge'` |
| `slope_inv` | `1x2`, `1x3`, `2x2`, `2x3`, `2x4` | `3` | `facing` (axis >= 2) | none |
| `slope_curved` | `1x2`, `1x4`, `1x6`, `2x2`, `2x4` | `2` (`3` for `2x4`) | `facing`: `front`, `back`, `left`, `right` (smooth studless top; longer dimension runs along `facing`) | none |
| `tile` | `1x1`, `1x2`, `1x3`, `1x4`, `1x6`, `2x2`, `2x3`, `2x4` | `1` | omit `facing` | optional `'grille'` (`1x2`), `'danger'`, `'dial'` |
| `wedge` | `2x4`, `3x6`, `3x8` | `1` | `facing` (longer axis) and `side`: `'left'` or `'right'` | none |
| `turntable` | `2x2` | `2` | omit `facing` | none |
| `hinge_bar`, `hinge_clip` | `1x1`, `1x2` | `1` | `facing`: `front`, `back`, `left`, `right` | none |
| `hinge_brick_base` | `1x2` | `3` | omit `facing` | none |
| `hinge_brick_top` | `1x2` | `1` | omit `facing` | none |
| `ball_joint`, `ball_socket` | `1x2` | `1` | `facing`: `front`, `back`, `left`, `right` | none |
| `clip_up` | `1x2` | `1` | `facing`: `front`, `back`, `left`, `right` | none |
| `wheel_holder` | `2x2` | `1` or `2` (`1` for `'down'`) | `facing`: `front`, `back`, `left`, `right`, or `'down'` (`z >= 9`) | none |
| `wheel` | `2x2` | `8` | `facing`: `front`, `back`, `left`, `right`, or `'down'` | none |
| `canopy` | `2x4` | `5` | `facing` (4-stud axis) | none |

For exact `h`, `facing`, and `variant` rules on `technic_brick`, `technic_plate`, `technic_axle`, `technic_wheel`, `technic_gear`, and `energy_blade`, see `engine/pieces.mjs`.

Common real-world brick shapes that are **not** supported include quarter-round plates and L-corner plates. Use stepped rectangular bricks or plates instead.

### Friendly `inventory.json` Type Aliases
In `inventory.json`, `type` or `shape` accepts any of the 25 shape names above plus these shortcuts:
- `brick` (`block`, `h = 3`)
- `plate` (`block`, `h = 1`)
- `inverted_slope` (`slope_inv`, `h = 3`)
- `round_brick` (`round`, `h = 3`)
- `round_plate` / `round_dot` (`round`, `h = 1`)
- `wheel_fork` (`wheel_holder`, `facing = 'down'`)

`inventory.json` accepts either `{ "parts": [ ... ] }` or a plain JSON array `[ ... ]`. Each entry uses `shape` or `type`, `size` (`[short, long]` or `"2x4"`), optional `h`, `color`, `count` (non-negative integer, `null`, omitted, or `"plenty"`), plus optional `variant`, `side`, and `facing`. Non-`"any"` pieces are checked after hidden interior pieces are automatically detected and treated as `"any"`.

## 4. Valid Color Keys

All 33 valid keys from `engine/colors.mjs`:

- **Neutrals and earth tones:** `white`, `cream`, `tan`, `taupe`, `peach`, `caramel`, `brown`, `dark_brown`, `gray`, `dark_gray`, `black`
- **Core and bright colors:** `red`, `dark_red`, `orange`, `yellow`, `lime`, `green`, `dark_green`, `olive`, `light_blue`, `blue`, `dark_blue`, `purple`, `magenta`, `pink`
- **Translucent and metallic:** `trans_yellow`, `trans_light_blue`, `trans_black`, `trans_neon_green`, `trans_red`, `pearl_gold`, `flat_silver`
- **Wildcard filler:** `any` (striped reminder for hidden spare bricks inside solid cores; stays valid only when sealed on all 6 solid sides away from slopes, rounds, or clear pieces)

## 5. Practical Structural Tips

Follow these habits so models pass strict validation on the first or second try:

1. **Keep Step 1 as one connected assembly.** Place a connecting base plate or cross-tie inside Step 1 if you have two feet, wheels, or pillars. Two loose bricks sitting side by side on the table fail the single-assembly rule.
2. **Bridge seams for at least 50 percent support.** Stagger joints like a brick wall so each new brick sits on at least half of its underside studs, or bridges cleanly between two earlier-step supports on both ends with a same-step lock. For spanning roofs, stagger seams across adjacent plates and lock them from above.
3. **Avoid 1-stud cantilevered pivots.** A `1x2` or longer piece hanging off only one stud (such as an overhanging `slope_inv`) can spin like a propeller. Anchor it on at least two studs, add a same-step lock above it that ties back into an earlier-step grounded stud, or box it between opposing walls.
4. **Build a wide, balanced base footprint.** Keep the center of mass comfortably inside the table footprint (at least `0.5` studs margin inside the support hull). Tall, thin figures benefit from a wider base slab, splayed feet, or lower heavy bricks.
5. **Build wheeled vehicles chassis-first and clear the wheel wells.** Start the body flat on the chassis floor (`z > 0`) and snap `wheel_holder` and `wheel` pieces on at the end so holders do not protrude underneath during body steps. Leave at least `1.65` studs radial and `1` plate crown clearance around each tire (plus empty space on the opposite side of dual-pin side holders), and give top-hung holders and downward front forks full 4-of-4 earlier-step stud grip with solid backing two plates above.
6. **Avoid 3-layer same-color plate stacks.** Use a single `h = 3` brick instead of stacking three matching `h = 1` plates over the same area. Remember that strictly sealed interior plates are auto-recolored to `"any"`, which can merge adjacent plates of different original colors into a 3-layer `"any"` stack.
7. **Lock tall narrow side stacks immediately.** If a side column or appendage reaches 4 or more pieces above the body on only 1 or 2 single-stud joints, add its horizontal tie bar in the same step so it never wobbles during assembly.
   - **Bond recessed face and wall layers across depth.** When stepping a face or wall back by 1 stud, tie the recessed layer across `y` (or `x`) into the adjacent depth plane in that exact step so narrow stepped layers stay locked against the single-stud joint check.
8. **Do not press new pieces solely onto unclamped overhangs.** Support overhanging brackets or shelves from above or behind before snapping extra pieces down on top of the hanging tip; top-hung pieces still emit a warning even when clamped, so strictly bottom-up support (or closed loops) gives 0 errors and 0 warnings.
9. **Avoid stacking two `1x1` pieces for finials.** A tower of two `1x1` pieces triggers the weak 1-stud bridge check; prefer a single `1x1` plate, a single `1x1` `h = 3` brick or round brick, or a `2x2` cone.
10. **Make every step clearly visible.** Place 1 to 8 pieces per step (aiming for 3 to 8; the validator rejects more than 8), working bottom-up so each step reads cleanly from the camera view without hiding pieces underneath.
11. **Keep copy clean.** Titles, step tips, `swaps`, and piece `note` fields must be plain English with zero em dashes, en dashes, ampersands, or raw HTML tags.

## 6. CLI Commands

Run from the skill directory (zero external packages needed):

```bash
# Validate one build (with optional inventory check, usage table, or --all errors)
node scripts/validate_model.mjs <dir-or-model.js> --inventory <path/to/inventory.json> --usage

# Validate all top-level model folders in the parent repo
node scripts/validate_model.mjs

# Render zero-dependency 3D preview.png and views/{34,front,side,back,top,sheet}.png
node scripts/preview_model.mjs <dir-or-model.js>

# Run engine and validator unit tests
node scripts/test_engine.mjs

# Scan repository text files for secrets or local paths
node scripts/check_safety.mjs
```

Pass `--help` (or `-h`) to `validate_model.mjs` or `preview_model.mjs` for full flag details. Pass `--all` to `validate_model.mjs` to print every error on large early drafts without truncation, and pass `--out <dir>` or `--step <N>` to `preview_model.mjs` to write previews elsewhere or inspect an intermediate step. When `--usage` is passed with `--inventory`, the table prints canonical shape names (`brick` and `plate` show as `block`, `round_brick` and `round_dot` show as `round`).
