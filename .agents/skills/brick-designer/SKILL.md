---
name: brick-designer
description: >-
  Use this skill when a user wants to plan a custom classic interlocking brick
  build from photos of their bricks, a parts list, or a starter set. Turns
  everyday ideas into inspiring brick concepts matched to real brick stock and
  builder age before handing off to the builder skill.
license: Apache-2.0
---

# Brick Designer

Turn an idea and a pile of real bricks into clear, inspiring visual concepts before writing a single brick position.

## 1. Work With What You Already Have

Pay attention to what the user already shared. Do not pepper them with questions, and never ask them to count bricks.

- **Photos or a parts list shared:** read [references/inventory-guide.md](references/inventory-guide.md) to build `inventory.json`, then check it with `node scripts/check_inventory.mjs <path/to/inventory.json>`.
- **No list needed or bricks do not matter:** start from [references/sample-inventory.json](references/sample-inventory.json) and let the user know colors can always be swapped later.
- **Bricks not mentioned yet:** ask once, politely, if they want to share brick photos or a list, or if you should work from a starter set.

Stick to standard `8.0 mm` classic bricks and plates (plus compatible pinned beam, axle, and gear parts when owned). Skip oversized toddler blocks.

## 2. Agree Lightly on Size and Feel

Use the clues already in the conversation (how many bricks they have, who is building it, and any size they asked for). Aim for a real tabletop piece, usually 4 to 10 inches on its longest side (`1 stud` is about `0.315 in`, `1 brick` is about `0.378 in`), rather than a tiny mini unless asked. Keep it simpler and sturdier for small piles or younger kids, and richer and more sculpted for big piles or older builders. Confirm the planned size and feel in one friendly sentence, and adjust if they want something different.

## 3. Explore Real References and Brick Concepts

1. Search for 1 to 3 clear real-world photos or illustrations of the subject (not existing toy brick sets), or use images the user already shared.
2. Pass those references and the owned colors to an image generation model to create 2 to 3 chunky, full-bodied 3D brick concepts. Ask for a clear three-quarter angle showing honest orthogonal brick-built geometry with sculpted multi-depth 3D relief, stepped slopes, and rounded contours (not flat box walls), visible studs, and sturdy interlocking layers on a clean neutral background, with no floating pieces, free-angled limbs, smooth molded non-brick shapes, logos, or text. Keep the focus on the hero subject on a compact base rather than a sprawling diorama.
3. **Look closely before you share or lock a concept:** open each generated image itself (never judge from the prompt text) and compare it honestly against the real references and the colors on hand. Reject any concept that feels flat, too smooth, dull, off-color, or relies on unbuildable floating overhangs, bent off-grid joints, or shapes missing from the owned brick pile, and redo it until it looks like a real set someone would be excited to build.
4. Show 2 to 3 strong options and explain plainly that they are **rough visual approximations**. Small details may shift slightly once the 3D build honors real brick physics and the exact pieces available. If no image tool is available, write a short, vivid text sketch instead.

## 4. Hand Off Cleanly to `brick-builder`

Skip heavy spec documents. Hand over only four things:

1. The chosen **concept image(s)** (for example `concept.png`).
2. **`inventory.json`** (when built from the user's bricks).
3. The **raw brick photo path(s)**, if shared, so the builder can double-check tricky parts or colors.
4. **One line** noting the agreed size and feel (for example, `Target: ~6.5 in tall, detailed display build`).
