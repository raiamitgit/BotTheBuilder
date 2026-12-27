# Inventory Guide

Turn brick photos or a handwritten parts list into a clean `inventory.json` that `brick-builder` can validate against.

## Reading Brick Photos Honestly

- **Deduplicate overlapping photos:** if multiple shots show the same tray, box, or pile from different angles, count each physical lot only once.
- **Classic `8.0 mm` bricks only:** catalog standard bricks, plates, tiles, slopes, rounds, wheels, hinges, and compatible pinned beam, axle, or gear parts. Skip oversized toddler blocks and non-brick toys.
- **Separate thick bricks from thin plates:** keep tall `h = 3` bricks separate from thin `h = 1` plates and smooth tiles so wall stock and detail stock stay honest.
- **Verify stud sizes on the bricks themselves:** count visible studs (`short x long`, so a 4-by-2 brick is `[2, 4]`) and check undersides when visible (`N - 1` round tubes means `2xN`; a narrow slot with tiny pins means `1xN`). Never trust container labels alone, and skip plates larger than `16x16`.
- **Compare pale colors side by side:** warm lighting blurs white, light gray, cream, and tan. Compare them together in the same photo before logging counts.
- **Stay conservative on deep piles and jars:** hidden layers and curved jar walls distort counts. Log only what you clearly see, use `"plenty"` or `null` for genuinely abundant everyday bricks, and keep scarce colors tight.
- **Reserve `"any"` for sealed cores:** interior filler may use `"color": "any"` only when sealed on all 6 solid sides (including underneath) by opaque `block`, `side_stud`, `tile`, or `turntable` pieces. Anything touching slopes, rounds, cones, hinges, pinned holes, or clear pieces stays visible.

## `inventory.json` Format

Use `{ "parts": [...] }` (a plain JSON array `[...]` also works):

```json
{
  "name": "starter-classic-set",
  "brickSystem": "classic",
  "notes": "Conservative estimate from photos.",
  "parts": [
    { "type": "brick", "size": [2, 4], "h": 3, "color": "red", "count": 24 },
    { "type": "brick", "size": [2, 4], "h": 3, "color": "white", "count": "plenty" },
    { "type": "plate", "size": [2, 4], "h": 1, "color": "gray", "count": null },
    { "type": "slope", "size": [2, 2], "h": 3, "color": "blue", "count": 6 },
    { "type": "tile", "size": [1, 2], "h": 1, "color": "black", "count": 8 }
  ]
}
```

Key fields (full shape and color tables live in [engine-guide.md](../../brick-builder/references/engine-guide.md)):
- `type` or `shape`: any of the 25 engine shapes plus shortcuts like `brick` (`h = 3`), `plate` (`h = 1`), `tile`, `slope`, `inverted_slope`, `round_brick`, `round_plate` / `round_dot`, `side_stud`, `wheel_holder`, and `wheel`.
- `size`: `[short, long]` stud footprint or string like `"2x4"`; `h`: height in plates (`3` brick, `1` plate or tile), optional when implied by `type`.
- `color`: exact lowercase color key (`dark_gray`, `light_blue`, `trans_yellow`, etc.); `count`: non-negative integer, or `null` / omitted / `"plenty"` for abundant stock.
- Optional specialty fields: `variant`, `side`, `facing`, `axis`, `rimColor` (omit `facing` to pool all orientations for slopes, `side_stud`, and `round`; `variant` matches strictly).

## Verify Before Handing Off

```bash
node scripts/check_inventory.mjs <path/to/inventory.json>
```
Fix any errors until the checker prints a clean summary of abundant wall colors, plate-heavy or scarce colors, and stock tier.
