---
name: brick-builder
description: >-
  Use this skill when designing, editing, or validating step-by-step 3D classic
  interlocking brick instructions. Turns concept images and real brick stock
  into sturdy, display-worthy builds checked by real physics and multi-angle
  visual inspection.
license: Apache-2.0
---

# Brick Builder

Build sturdy, display-worthy classic interlocking brick models and clear step-by-step build instructions.

## The Craft Standard

Approach every build like a seasoned classic-brick set designer:

- **Match the concept's true proportions before Brick 1:** remember that `1` stud (`8.0 mm`) equals `2.5` plates (`3.2 mm`), so a tall plate stack looks skinny unless you give it generous stud width and depth. Measure the concept's overall height-to-width and depth-to-width ratios and major section heights first, plan each section's stud footprint to match, and verify the printed `Size` and `H/W`, `D/W` ratios from `preview_model.mjs` instead of drifting into a narrow tower or squished top.
- **Sculpt in multiple 3D depth planes and negative space, never a flat-walled box:** do not put every detail flush on one vertical wall. Step protruding volumes (fronts, bumpers, trims, snouts, roofs, rims) 1 to 3 studs forward and recess openings or transitions (windows, open interiors, waists, wheel arches, gaps between supports) 1 to 2 studs inward so light and shadow carve genuine depth from every angle.
- **Use slopes, curved slopes, inverted slopes, and rounds to break boxy corners:** a build made almost entirely of rectangular bricks reads like a flat shoebox even with great colors. Actively shape rooflines, crowns, hoods, fenders, shoulders, curves, and tapered silhouettes with your owned `slope`, `slope_curved`, `slope_inv`, `wedge`, and `round` pieces instead of leaving sharp 90-degree block corners everywhere.
- **Shape true 3D cross-sections from all four sides:** never settle for a flat back cliff or boxy rectangular walls with tiny corner clips on curved or organic forms. Match front-to-back depth closely to width on rounded volumes, step cross-sections into multi-step curves or octagons, and taper front, back, and sides cleanly.
- **Give focal details breathing room and clean color contrast:** choose an odd width when a single centered detail sits on the midline, or an even width for paired layouts. Leave at least one stud of surrounding surface color between contrasting side-mounted details so small features stay crisp instead of merging into a dark block, and match side-stud brick colors to the surrounding surface when available.
- **Put your brick budget into the hero subject first:** keep any display base compact (just 1 to 2 studs beyond the footprint) so plates and detail pieces sculpt the main subject instead of being drained by an oversized platter.
- **Keep contours and attachments continuous:** leave zero unintended holes, through-gaps, heavy shelf-like visors over focal features, or disconnected stubby appendages. Build protruding limbs, wings, handles, canopies, and sculpted relief continuously from root to tip with stepped bricks, slopes, and curved slopes rather than sticking isolated dots onto a flat wall, and never jam leftover mismatched bricks into gaps just to pass a check.

## Engine Rules

Read [references/engine-guide.md](references/engine-guide.md) before writing `model.js` for coordinates, supported shapes, sizes, colors, and structural rules.

- **Brick grid:** standard `8.0 mm` stud width and `3.2 mm` plate height (`h = 1` plate or tile, `h = 3` brick), plus compatible pinned beam, axle, and gear parts. Skip oversized toddler blocks.
- **Strict validation:** never weaken the validator. Fix the geometry, joints, balance, and piece counts until it passes honestly.
- **Clear build steps:** 1 to 8 pieces per step, built bottom-up, with Step 1 forming one connected assembly resting on `z = 0`.
- **Clean copy:** keep titles, step tips, `swaps`, and notes in plain English with no brick brand names, em dashes, en dashes, ampersands, or raw HTML tags.

## Build Loop

### 1. Study the Concept and Real Bricks
Look closely at the concept image alongside `inventory.json` or raw brick photos. If you only have raw photos, inspect them honestly first (skip duplicate angles, check underside tubes, separate thick `h = 3` bricks from thin `h = 1` plates, and leave out toddler blocks) and write `inventory.json`. Use `"any"` spare bricks only inside fully sealed cores, and build hollow-framed walls on large structures so the piece count stays practical.

### 2. Sculpt `<build>/model.js` Bottom-Up
Shape the model layer by layer in full 3D, with real front-to-back depth and finished sides and back. Never let a narrow baseplate force a skinny body. Export `id`, `title`, `pieces`, and `steps` (`swaps` is optional) as the default or named `*_MODEL` export.

### 3. Validate Physics and Stock
Run the validator from the skill directory (omit `--inventory` if there is no parts list) and keep refining until you reach **0 errors**:
```bash
node scripts/validate_model.mjs <dir-or-model.js> --inventory <path/to/inventory.json> --usage
```

### 4. Preview, Critique Ruthlessly, and Refine
Passing `validate_model.mjs` only proves the model will stand up and fits the brick pile. It never guarantees the build looks great. Run the built-in zero-dependency 3D preview script from the skill directory:
```bash
node scripts/preview_model.mjs <dir>
```
Check the printed `Size`, `H/W`, and `D/W` proportions against the concept, then open `preview.png` and `views/sheet.png` (plus individual `views/front.png`, `views/side.png`, `views/back.png`, and `views/top.png`) side by side with the concept image.

**Mandatory honest critique before finishing:** actively inspect front, side, back, and top and write down the top visual flaws you see, including a **Flat-Wall / Shoebox Check** (flat billboard walls, boxy shoebox silhouettes with too few slopes or curves, features pasted flush on a single plane, flat back cliffs, thin slabs, unintended holes or gaps, cramped contrasting details, clunky appendages, or clumsy proportions). Never rationalize a flaw away. Re-sculpt weak sections with real multi-stud depth steps, recesses, and slopes in `model.js` and repeat Steps 3 and 4 (plan for at least two real visual polish passes on detailed builds) until every angle genuinely pops in 3D like a finished display set.

**Finish sculpting before any presentation format:** lock the physics-checked, visually approved `model.js` first. Only after the brick build itself is complete should you format or present the instructions (plain guide, standalone viewer, etc.) if the user asked for one.

## Maintainers (Engine or Scripts Changes Only)
Skip this section when only building models. After editing `engine/` or `scripts/`, run from the skill directory:
```bash
node scripts/test_engine.mjs
node scripts/check_safety.mjs
```
