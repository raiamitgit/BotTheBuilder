export const GINGERBREAD_MODEL = Object.freeze({
  id: 'gingerbread',
  title: 'Classic Brick Gingerbread House',
  shortTitle: 'Gingerbread House',
  subtitle: 'A cozy sugar-cookie cottage with snowy white icing eaves, continuous A-frame frosting trim, recessed windows, chocolate front door, peppermint awning, red stepped roof, stone chimney, and snowy yard.',
  difficulty: 'Medium',
  ageRange: 'Ages 8 to 11',
  accent: Object.freeze({
    from: '#b45309',
    to: '#7c2d12',
    badge: '#fde68a',
  }),
  frontLabel: 'Front Door',
  backLabel: 'Back Wall',
  defaultCamera: Object.freeze({ az: 34, el: 20 }),
  colorOrder: Object.freeze([
    'yellow',
    'red',
    'white',
    'blue',
    'green',
    'tan',
    'black',
    'dark_gray',
    'gray',
    'brown',
    'orange',
  ]),
  swaps: Object.freeze([
    Object.freeze({
      title: 'Swap Brick Sizes',
      text: 'Replace any 2x4 brick with two 2x2 bricks or four 1x2 bricks, and replace any 1x4 piece with two 1x2 pieces of the same height. Three stacked flat plates match one tall brick.',
    }),
    Object.freeze({
      title: 'Classic Brown or Tan Walls',
      text: 'Swap the golden Yellow sugar-cookie wall and gable bricks for Brown or Tan if you have extra brown bricks on hand, and swap the Blue window panes for Yellow for warm glowing glass.',
    }),
    Object.freeze({
      title: 'Strawberry-Pink Roof Option',
      text: 'Swap the four Red 2x4 and four Red 2x2 bricks on roof tiers 3 and 5 for four Pink 2x4 and four Pink 2x2 bricks for a striped berry-frosting roof.',
    }),
    Object.freeze({
      title: 'White Icing and Snow Yard',
      text: 'If short on White 1x2 bricks, swap the tier 4 front icing pair to Red or Light Gray. Swap the White 1x1 chimney smoke puff for Light Gray or leave it off. Swap the two White 2x6 front yard plates for Light Gray 2x6 plates trimmed with White 1x4 snow strips, and swap back or side White or Tan window sills for Light Gray 1x2 plates.',
    }),
    Object.freeze({
      title: 'Chocolate Door and Hidden Jambs',
      text: 'Swap the two Brown 2x4 front door bricks for Tan 2x4 or Black 2x4 bricks. The two Tan 1x1 door jamb bricks are sealed inside behind the candy door posts, so any 1x1 brick color works.',
    }),
    Object.freeze({
      title: 'Roof Candies and Pine Bushes',
      text: 'The Orange, Blue, Yellow, Red, and Green 1x2 roof candy plates are freely interchangeable, or swap any pair for White 1x4 snow strips. Swap the two Green 1x1 pine bush peaks for Dark Green 1x1 bricks.',
    }),
  ]),
  pieces: Object.freeze([
    // Step 1 (6 pieces): Locked House Foundation (z=0..3)
    { x: -6, y: -4, z: 0, w: 6, d: 6, h: 1, color: 'black', step: 1, note: 'Base plinth back-left' },
    { x: 0, y: -4, z: 0, w: 6, d: 6, h: 1, color: 'black', step: 1, note: 'Base plinth back-right' },
    { x: -6, y: 2, z: 0, w: 6, d: 2, h: 1, color: 'black', step: 1, note: 'Base plinth front-left' },
    { x: 0, y: 2, z: 0, w: 6, d: 2, h: 1, color: 'black', step: 1, note: 'Base plinth front-right' },
    { x: -2, y: 1, z: 1, w: 4, d: 2, h: 3, color: 'brown', step: 1, note: 'Chocolate front door lower and center plinth lock' },
    { x: -2, y: -4, z: 1, w: 4, d: 2, h: 3, color: 'yellow', step: 1, note: 'Back wall lower center bridge' },

    // Step 2 (6 pieces): Snowy Front Yard and Cookie Walkway (z=0..3)
    { x: -6, y: 4, z: 0, w: 6, d: 2, h: 1, color: 'white', step: 2, note: 'Front snow yard left' },
    { x: 0, y: 4, z: 0, w: 6, d: 2, h: 1, color: 'white', step: 2, note: 'Front snow yard right' },
    { x: -2, y: 6, z: 0, w: 4, d: 1, h: 1, color: 'tan', step: 2, note: 'Front cookie welcome stoop' },
    { x: -1, y: 3, z: 1, w: 2, d: 4, h: 1, color: 'tan', step: 2, note: 'Cookie walkway bridging yard to door' },
    { x: -2, y: 3, z: 1, w: 1, d: 2, h: 3, color: 'red', step: 2, note: 'Left candy door post lower' },
    { x: 1, y: 3, z: 1, w: 1, d: 2, h: 3, color: 'red', step: 2, note: 'Right candy door post lower' },

    // Step 3 (6 bricks): Lower Back and Side Walls (z=1..3)
    { x: -6, y: -4, z: 1, w: 2, d: 4, h: 3, color: 'yellow', step: 3, note: 'Left wall lower-back corner' },
    { x: -6, y: 0, z: 1, w: 2, d: 4, h: 3, color: 'yellow', step: 3, note: 'Left wall lower-front corner' },
    { x: 4, y: -4, z: 1, w: 2, d: 4, h: 3, color: 'yellow', step: 3, note: 'Right wall lower-back corner' },
    { x: 4, y: 0, z: 1, w: 2, d: 4, h: 3, color: 'yellow', step: 3, note: 'Right wall lower-front corner' },
    { x: -4, y: -4, z: 1, w: 2, d: 2, h: 3, color: 'yellow', step: 3, note: 'Back wall lower left' },
    { x: 2, y: -4, z: 1, w: 2, d: 2, h: 3, color: 'yellow', step: 3, note: 'Back wall lower right' },

    // Step 4 (6 bricks): Lower Front Wall and Mini Pine Bushes (z=1..6)
    { x: -4, y: 2, z: 1, w: 2, d: 2, h: 3, color: 'yellow', step: 4, note: 'Front wall lower left' },
    { x: 2, y: 2, z: 1, w: 2, d: 2, h: 3, color: 'yellow', step: 4, note: 'Front wall lower right' },
    { x: -6, y: 4, z: 1, w: 2, d: 2, h: 3, color: 'green', step: 4, note: 'Front-left pine bush base' },
    { x: 4, y: 4, z: 1, w: 2, d: 2, h: 3, color: 'green', step: 4, note: 'Front-right pine bush base' },
    { x: -6, y: 4, z: 4, w: 1, d: 1, h: 3, color: 'green', step: 4, note: 'Front-left pine bush peak' },
    { x: 5, y: 4, z: 4, w: 1, d: 1, h: 3, color: 'green', step: 4, note: 'Front-right pine bush peak' },

    // Step 5 (6 pieces): Back Wall Course 2 and Window (z=4..6)
    { x: -6, y: -4, z: 4, w: 4, d: 2, h: 3, color: 'yellow', step: 5, note: 'Back wall mid-left corner lock' },
    { x: -2, y: -4, z: 4, w: 1, d: 2, h: 3, color: 'yellow', step: 5, note: 'Back window left pier' },
    { x: -1, y: -4, z: 4, w: 2, d: 1, h: 1, color: 'tan', step: 5, note: 'Back window cookie sill' },
    { x: -1, y: -3, z: 4, w: 2, d: 2, h: 3, color: 'blue', step: 5, note: 'Back recessed window lower' },
    { x: 1, y: -4, z: 4, w: 1, d: 2, h: 3, color: 'yellow', step: 5, note: 'Back window right pier' },
    { x: 2, y: -4, z: 4, w: 4, d: 2, h: 3, color: 'yellow', step: 5, note: 'Back wall mid-right corner lock' },

    // Step 6 (4 pieces): Left Side Wall Course 2 and Window (z=4..6)
    { x: -6, y: -2, z: 4, w: 2, d: 1, h: 3, color: 'yellow', step: 6, note: 'Left window back pier' },
    { x: -6, y: -1, z: 4, w: 1, d: 2, h: 1, color: 'white', step: 6, note: 'Left window snow sill' },
    { x: -5, y: -1, z: 4, w: 1, d: 2, h: 3, color: 'blue', step: 6, note: 'Left recessed window lower' },
    { x: -6, y: 1, z: 4, w: 2, d: 1, h: 3, color: 'yellow', step: 6, note: 'Left window front pier' },

    // Step 7 (4 pieces): Right Side Wall Course 2 and Window (z=4..6)
    { x: 4, y: -2, z: 4, w: 2, d: 1, h: 3, color: 'yellow', step: 7, note: 'Right window back pier' },
    { x: 5, y: -1, z: 4, w: 1, d: 2, h: 1, color: 'white', step: 7, note: 'Right window snow sill' },
    { x: 4, y: -1, z: 4, w: 1, d: 2, h: 3, color: 'blue', step: 7, note: 'Right recessed window lower' },
    { x: 4, y: 1, z: 4, w: 2, d: 1, h: 3, color: 'yellow', step: 7, note: 'Right window front pier' },

    // Step 8 (5 bricks): Front Corners and Recessed Door Window (z=4..6)
    { x: -6, y: 2, z: 4, w: 2, d: 2, h: 3, color: 'yellow', step: 8, note: 'Front-left corner mid' },
    { x: 4, y: 2, z: 4, w: 2, d: 2, h: 3, color: 'yellow', step: 8, note: 'Front-right corner mid' },
    { x: -2, y: 2, z: 4, w: 1, d: 1, h: 3, color: 'tan', step: 8, note: 'Door left jamb tucked behind post' },
    { x: -1, y: 2, z: 4, w: 2, d: 1, h: 3, color: 'blue', step: 8, note: 'Recessed front door window' },
    { x: 1, y: 2, z: 4, w: 1, d: 1, h: 3, color: 'tan', step: 8, note: 'Door right jamb tucked behind post' },

    // Step 9 (6 pieces): Front Recessed Windows and Candy Stripes (z=4..6)
    { x: -2, y: 3, z: 4, w: 1, d: 2, h: 3, color: 'white', step: 9, note: 'Left candy door post white stripe' },
    { x: 1, y: 3, z: 4, w: 1, d: 2, h: 3, color: 'white', step: 9, note: 'Right candy door post white stripe' },
    { x: -4, y: 3, z: 4, w: 2, d: 1, h: 1, color: 'white', step: 9, note: 'Front-left window snow sill' },
    { x: -4, y: 1, z: 4, w: 2, d: 2, h: 3, color: 'blue', step: 9, note: 'Front-left recessed window lower' },
    { x: 2, y: 3, z: 4, w: 2, d: 1, h: 1, color: 'white', step: 9, note: 'Front-right window snow sill' },
    { x: 2, y: 1, z: 4, w: 2, d: 2, h: 3, color: 'blue', step: 9, note: 'Front-right recessed window lower' },

    // Step 10 (7 bricks): Back Wall Course 3 and Upper Window (z=7..9)
    { x: -6, y: -4, z: 7, w: 2, d: 2, h: 3, color: 'yellow', step: 10, note: 'Back-left corner upper' },
    { x: -4, y: -4, z: 7, w: 1, d: 2, h: 3, color: 'yellow', step: 10, note: 'Back wall upper inner-left' },
    { x: -3, y: -4, z: 7, w: 2, d: 2, h: 3, color: 'yellow', step: 10, note: 'Back wall upper mid-left' },
    { x: -1, y: -3, z: 7, w: 2, d: 2, h: 3, color: 'blue', step: 10, note: 'Back recessed window upper' },
    { x: 1, y: -4, z: 7, w: 2, d: 2, h: 3, color: 'yellow', step: 10, note: 'Back wall upper mid-right' },
    { x: 3, y: -4, z: 7, w: 1, d: 2, h: 3, color: 'yellow', step: 10, note: 'Back wall upper inner-right' },
    { x: 4, y: -4, z: 7, w: 2, d: 2, h: 3, color: 'yellow', step: 10, note: 'Back-right corner upper' },

    // Step 11 (6 bricks): Side Walls Course 3 and Upper Windows (z=7..9)
    { x: -6, y: -2, z: 7, w: 2, d: 1, h: 3, color: 'yellow', step: 11, note: 'Left window upper back pier' },
    { x: -5, y: -1, z: 7, w: 1, d: 2, h: 3, color: 'blue', step: 11, note: 'Left recessed window upper' },
    { x: -6, y: 1, z: 7, w: 2, d: 1, h: 3, color: 'yellow', step: 11, note: 'Left window upper front pier' },
    { x: 4, y: -2, z: 7, w: 2, d: 1, h: 3, color: 'yellow', step: 11, note: 'Right window upper back pier' },
    { x: 4, y: -1, z: 7, w: 1, d: 2, h: 3, color: 'blue', step: 11, note: 'Right recessed window upper' },
    { x: 4, y: 1, z: 7, w: 2, d: 1, h: 3, color: 'yellow', step: 11, note: 'Right window upper front pier' },

    // Step 12 (7 bricks): Upper Front Wall, Door Top, and Candy Posts (z=7..9)
    { x: -6, y: 2, z: 7, w: 2, d: 2, h: 3, color: 'yellow', step: 12, note: 'Front-left corner upper' },
    { x: -4, y: 1, z: 7, w: 2, d: 2, h: 3, color: 'blue', step: 12, note: 'Front-left recessed window upper' },
    { x: -2, y: 1, z: 7, w: 4, d: 2, h: 3, color: 'brown', step: 12, note: 'Chocolate front door upper lintel' },
    { x: -2, y: 3, z: 7, w: 1, d: 2, h: 3, color: 'red', step: 12, note: 'Left candy door post upper' },
    { x: 1, y: 3, z: 7, w: 1, d: 2, h: 3, color: 'red', step: 12, note: 'Right candy door post upper' },
    { x: 2, y: 1, z: 7, w: 2, d: 2, h: 3, color: 'blue', step: 12, note: 'Front-right recessed window upper' },
    { x: 4, y: 2, z: 7, w: 2, d: 2, h: 3, color: 'yellow', step: 12, note: 'Front-right corner upper' },

    // Step 13 (6 pieces): Back and Side Top Wall Beams and Awning Base (z=10..12)
    { x: -6, y: -4, z: 10, w: 4, d: 2, h: 3, color: 'yellow', step: 13, note: 'Back wall top beam left' },
    { x: -2, y: -4, z: 10, w: 4, d: 2, h: 3, color: 'yellow', step: 13, note: 'Back wall top window bridge' },
    { x: 2, y: -4, z: 10, w: 4, d: 2, h: 3, color: 'yellow', step: 13, note: 'Back wall top beam right' },
    { x: -6, y: -2, z: 10, w: 2, d: 4, h: 3, color: 'yellow', step: 13, note: 'Left wall top window bridge' },
    { x: 4, y: -2, z: 10, w: 2, d: 4, h: 3, color: 'yellow', step: 13, note: 'Right wall top window bridge' },
    { x: -2, y: 3, z: 10, w: 4, d: 2, h: 1, color: 'white', step: 13, note: 'Peppermint awning lower icing' },

    // Step 14 (4 pieces): Front Top Wall Beams and Awning Red Stripe (z=10..12)
    { x: -6, y: 2, z: 10, w: 4, d: 2, h: 3, color: 'yellow', step: 14, note: 'Front wall top left beam' },
    { x: -2, y: 1, z: 10, w: 4, d: 2, h: 3, color: 'yellow', step: 14, note: 'Front doorway top lintel' },
    { x: 2, y: 2, z: 10, w: 4, d: 2, h: 3, color: 'yellow', step: 14, note: 'Front wall top right beam' },
    { x: -2, y: 3, z: 11, w: 4, d: 2, h: 1, color: 'red', step: 14, note: 'Peppermint awning red stripe' },

    // Step 15 (3 plates): Peppermint Awning Snow Top and Holly Wreath (z=12..14)
    { x: -2, y: 3, z: 12, w: 4, d: 2, h: 1, color: 'white', step: 15, note: 'Peppermint awning snow top' },
    { x: -2, y: 4, z: 13, w: 4, d: 1, h: 1, color: 'green', step: 15, note: 'Awning green holly garland' },
    { x: -1, y: 4, z: 14, w: 2, d: 1, h: 1, color: 'red', step: 15, note: 'Awning red ribbon bow' },

    // Step 16 (6 bricks): Lower Front and Back Gables (z=13..15)
    { x: -5, y: -4, z: 13, w: 4, d: 2, h: 3, color: 'yellow', step: 16, note: 'Back gable tier 1 left' },
    { x: -1, y: -4, z: 13, w: 2, d: 2, h: 3, color: 'yellow', step: 16, note: 'Back gable tier 1 center' },
    { x: 1, y: -4, z: 13, w: 4, d: 2, h: 3, color: 'yellow', step: 16, note: 'Back gable tier 1 right' },
    { x: -5, y: 2, z: 13, w: 4, d: 2, h: 3, color: 'yellow', step: 16, note: 'Front gable tier 1 left' },
    { x: -1, y: 2, z: 13, w: 2, d: 2, h: 3, color: 'yellow', step: 16, note: 'Front gable tier 1 center' },
    { x: 1, y: 2, z: 13, w: 4, d: 2, h: 3, color: 'yellow', step: 16, note: 'Front gable tier 1 right' },

    // Step 17 (4 bricks): Crisp White Icing Roof Eaves (z=13..15)
    { x: -7, y: -4, z: 13, w: 2, d: 4, h: 3, color: 'white', step: 17, note: 'Left snowy icing eave back' },
    { x: -7, y: 0, z: 13, w: 2, d: 4, h: 3, color: 'white', step: 17, note: 'Left snowy icing eave front' },
    { x: 5, y: -4, z: 13, w: 2, d: 4, h: 3, color: 'white', step: 17, note: 'Right snowy icing eave back' },
    { x: 5, y: 0, z: 13, w: 2, d: 4, h: 3, color: 'white', step: 17, note: 'Right snowy icing eave front' },

    // Step 18 (4 bricks): Gable Tier 2 Front and Back (z=16..18)
    { x: -4, y: -4, z: 16, w: 4, d: 2, h: 3, color: 'yellow', step: 18, note: 'Back gable tier 2 left' },
    { x: 0, y: -4, z: 16, w: 4, d: 2, h: 3, color: 'yellow', step: 18, note: 'Back gable tier 2 right' },
    { x: -4, y: 2, z: 16, w: 4, d: 2, h: 3, color: 'yellow', step: 18, note: 'Front gable tier 2 left' },
    { x: 0, y: 2, z: 16, w: 4, d: 2, h: 3, color: 'yellow', step: 18, note: 'Front gable tier 2 right' },

    // Step 19 (4 bricks): Roof Tier 2 Left Slope and Icing Trim (z=16..18)
    { x: -6, y: -4, z: 16, w: 2, d: 1, h: 3, color: 'red', step: 19, note: 'Roof tier 2 left-back trim' },
    { x: -6, y: -3, z: 16, w: 2, d: 4, h: 3, color: 'red', step: 19, note: 'Roof tier 2 left-back slope' },
    { x: -6, y: 1, z: 16, w: 2, d: 2, h: 3, color: 'red', step: 19, note: 'Roof tier 2 left-front slope' },
    { x: -6, y: 3, z: 16, w: 2, d: 1, h: 3, color: 'white', step: 19, note: 'Roof tier 2 left front white icing' },

    // Step 20 (4 bricks): Roof Tier 2 Right Slope and Icing Trim (z=16..18)
    { x: 4, y: -4, z: 16, w: 2, d: 1, h: 3, color: 'red', step: 20, note: 'Roof tier 2 right-back trim' },
    { x: 4, y: -3, z: 16, w: 2, d: 4, h: 3, color: 'red', step: 20, note: 'Roof tier 2 right-back slope' },
    { x: 4, y: 1, z: 16, w: 2, d: 2, h: 3, color: 'red', step: 20, note: 'Roof tier 2 right-front slope' },
    { x: 4, y: 3, z: 16, w: 2, d: 1, h: 3, color: 'white', step: 20, note: 'Roof tier 2 right front white icing' },

    // Step 21 (4 bricks): Roof Tier 3 Left Slope and Icing Trim (z=19..21)
    { x: -5, y: -4, z: 19, w: 2, d: 1, h: 3, color: 'red', step: 21, note: 'Roof tier 3 left-back trim' },
    { x: -5, y: -3, z: 19, w: 2, d: 2, h: 3, color: 'red', step: 21, note: 'Roof tier 3 left-back slope' },
    { x: -5, y: -1, z: 19, w: 2, d: 4, h: 3, color: 'red', step: 21, note: 'Roof tier 3 left-front slope' },
    { x: -5, y: 3, z: 19, w: 2, d: 1, h: 3, color: 'white', step: 21, note: 'Roof tier 3 left front white icing' },

    // Step 22 (4 bricks): Roof Tier 3 Right Slope and Icing Trim (z=19..21)
    { x: 3, y: -4, z: 19, w: 2, d: 1, h: 3, color: 'red', step: 22, note: 'Roof tier 3 right-back trim' },
    { x: 3, y: -3, z: 19, w: 2, d: 2, h: 3, color: 'red', step: 22, note: 'Roof tier 3 right-back slope' },
    { x: 3, y: -1, z: 19, w: 2, d: 4, h: 3, color: 'red', step: 22, note: 'Roof tier 3 right-front slope' },
    { x: 3, y: 3, z: 19, w: 2, d: 1, h: 3, color: 'white', step: 22, note: 'Roof tier 3 right front white icing' },

    // Step 23 (4 pieces): Back Gable Tier 3 and Attic Window (z=19..21)
    { x: -3, y: -4, z: 19, w: 2, d: 2, h: 3, color: 'yellow', step: 23, note: 'Back gable tier 3 left' },
    { x: -1, y: -4, z: 19, w: 2, d: 1, h: 1, color: 'tan', step: 23, note: 'Back attic window cookie sill' },
    { x: -1, y: -3, z: 19, w: 2, d: 2, h: 3, color: 'blue', step: 23, note: 'Back attic window lower' },
    { x: 1, y: -4, z: 19, w: 2, d: 2, h: 3, color: 'yellow', step: 23, note: 'Back gable tier 3 right' },

    // Step 24 (4 pieces): Front Gable Tier 3 and Attic Window (z=19..21)
    { x: -3, y: 2, z: 19, w: 2, d: 2, h: 3, color: 'yellow', step: 24, note: 'Front gable tier 3 left' },
    { x: -1, y: 3, z: 19, w: 2, d: 2, h: 1, color: 'white', step: 24, note: 'Front attic window protruding snow sill' },
    { x: -1, y: 2, z: 19, w: 2, d: 1, h: 3, color: 'blue', step: 24, note: 'Front attic window lower' },
    { x: 1, y: 2, z: 19, w: 2, d: 2, h: 3, color: 'yellow', step: 24, note: 'Front gable tier 3 right' },

    // Step 25 (6 bricks): Gable Tier 4 Upper Attic Windows (z=22..24)
    { x: -2, y: -4, z: 22, w: 1, d: 2, h: 3, color: 'yellow', step: 25, note: 'Back gable tier 4 left pier' },
    { x: -1, y: -3, z: 22, w: 2, d: 2, h: 3, color: 'blue', step: 25, note: 'Back attic window upper' },
    { x: 1, y: -4, z: 22, w: 1, d: 2, h: 3, color: 'yellow', step: 25, note: 'Back gable tier 4 right pier' },
    { x: -2, y: 2, z: 22, w: 1, d: 2, h: 3, color: 'yellow', step: 25, note: 'Front gable tier 4 left pier' },
    { x: -1, y: 2, z: 22, w: 2, d: 1, h: 3, color: 'blue', step: 25, note: 'Front attic window upper' },
    { x: 1, y: 2, z: 22, w: 1, d: 2, h: 3, color: 'yellow', step: 25, note: 'Front gable tier 4 right pier' },

    // Step 26 (4 bricks): Roof Tier 4 Left Slope and Icing Trim (z=22..24)
    { x: -4, y: -4, z: 22, w: 2, d: 1, h: 3, color: 'red', step: 26, note: 'Roof tier 4 left-back trim' },
    { x: -4, y: -3, z: 22, w: 2, d: 4, h: 3, color: 'red', step: 26, note: 'Roof tier 4 left-back slope' },
    { x: -4, y: 1, z: 22, w: 2, d: 2, h: 3, color: 'red', step: 26, note: 'Roof tier 4 left-front slope' },
    { x: -4, y: 3, z: 22, w: 2, d: 1, h: 3, color: 'white', step: 26, note: 'Roof tier 4 left front white icing' },

    // Step 27 (4 bricks): Roof Tier 4 Right Slope and Icing Trim (z=22..24)
    { x: 2, y: -4, z: 22, w: 2, d: 1, h: 3, color: 'red', step: 27, note: 'Roof tier 4 right-back trim' },
    { x: 2, y: -3, z: 22, w: 2, d: 4, h: 3, color: 'red', step: 27, note: 'Roof tier 4 right-back slope' },
    { x: 2, y: 1, z: 22, w: 2, d: 2, h: 3, color: 'red', step: 27, note: 'Roof tier 4 right-front slope' },
    { x: 2, y: 3, z: 22, w: 2, d: 1, h: 3, color: 'white', step: 27, note: 'Roof tier 4 right front white icing' },

    // Step 28 (6 bricks): Front and Back Gable Peaks (z=25..27)
    { x: -1, y: -4, z: 25, w: 2, d: 2, h: 3, color: 'yellow', step: 28, note: 'Back gable peak' },
    { x: -1, y: 2, z: 25, w: 2, d: 2, h: 3, color: 'yellow', step: 28, note: 'Front gable peak' },
    { x: -2, y: 3, z: 25, w: 1, d: 1, h: 3, color: 'yellow', step: 28, note: 'Roof tier 5 left front gable shoulder' },
    { x: 1, y: 3, z: 25, w: 1, d: 1, h: 3, color: 'yellow', step: 28, note: 'Roof tier 5 right front gable shoulder' },
    { x: -3, y: 3, z: 25, w: 1, d: 1, h: 3, color: 'white', step: 28, note: 'Roof tier 5 left front white icing' },
    { x: 2, y: 3, z: 25, w: 1, d: 1, h: 3, color: 'white', step: 28, note: 'Roof tier 5 right front white icing' },

    // Step 29 (4 bricks): Roof Tier 5 Left Slope (z=25..27)
    { x: -3, y: -4, z: 25, w: 1, d: 1, h: 3, color: 'red', step: 29, note: 'Roof tier 5 left-back corner' },
    { x: -2, y: -4, z: 25, w: 1, d: 1, h: 3, color: 'red', step: 29, note: 'Roof tier 5 left-back inner' },
    { x: -3, y: -3, z: 25, w: 2, d: 2, h: 3, color: 'red', step: 29, note: 'Roof tier 5 left-back slope' },
    { x: -3, y: -1, z: 25, w: 2, d: 4, h: 3, color: 'red', step: 29, note: 'Roof tier 5 left-front slope' },

    // Step 30 (5 bricks): Roof Tier 5 Right Slope and Chimney Base (z=25..27)
    { x: 1, y: -4, z: 25, w: 1, d: 1, h: 3, color: 'red', step: 30, note: 'Roof tier 5 right-back inner' },
    { x: 2, y: -4, z: 25, w: 1, d: 1, h: 3, color: 'red', step: 30, note: 'Roof tier 5 right-back corner' },
    { x: 1, y: -3, z: 25, w: 2, d: 2, h: 3, color: 'red', step: 30, note: 'Roof tier 5 right-back slope' },
    { x: 1, y: -1, z: 25, w: 2, d: 4, h: 3, color: 'red', step: 30, note: 'Roof tier 5 right-front slope' },
    { x: 3, y: -3, z: 25, w: 1, d: 2, h: 3, color: 'dark_gray', step: 30, note: 'Chimney lower slope anchor' },

    // Step 31 (5 bricks): Snowy Upper Roof Peak and Chimney Shaft (z=28..30)
    { x: -2, y: -4, z: 28, w: 2, d: 4, h: 3, color: 'white', step: 31, note: 'Roof tier 6 left-back snow cap' },
    { x: -2, y: 0, z: 28, w: 2, d: 4, h: 3, color: 'white', step: 31, note: 'Roof tier 6 left-front snow cap' },
    { x: 0, y: -4, z: 28, w: 2, d: 4, h: 3, color: 'white', step: 31, note: 'Roof tier 6 right-back snow cap' },
    { x: 0, y: 0, z: 28, w: 2, d: 4, h: 3, color: 'white', step: 31, note: 'Roof tier 6 right-front snow cap' },
    { x: 2, y: -3, z: 28, w: 2, d: 2, h: 3, color: 'dark_gray', step: 31, note: 'Chimney middle shaft' },

    // Step 32 (3 pieces): Snowy Roof Ridge and Chimney Collar (z=31..33)
    { x: -1, y: -4, z: 31, w: 2, d: 4, h: 3, color: 'white', step: 32, note: 'White icing roof ridge back' },
    { x: -1, y: 0, z: 31, w: 2, d: 4, h: 3, color: 'white', step: 32, note: 'White icing roof ridge front' },
    { x: 2, y: -3, z: 31, w: 2, d: 2, h: 1, color: 'gray', step: 32, note: 'Chimney stone collar' },

    // Step 33 (6 plates): Lower Roof Candy Accents (z=16..19)
    { x: -7, y: -2, z: 16, w: 1, d: 2, h: 1, color: 'blue', step: 33, note: 'Left eave back candy' },
    { x: -7, y: 1, z: 16, w: 1, d: 2, h: 1, color: 'red', step: 33, note: 'Left eave front candy' },
    { x: 6, y: -2, z: 16, w: 1, d: 2, h: 1, color: 'blue', step: 33, note: 'Right eave back candy' },
    { x: 6, y: 1, z: 16, w: 1, d: 2, h: 1, color: 'red', step: 33, note: 'Right eave front candy' },
    { x: -6, y: -1, z: 19, w: 1, d: 2, h: 1, color: 'yellow', step: 33, note: 'Left tier 2 center candy' },
    { x: 5, y: -1, z: 19, w: 1, d: 2, h: 1, color: 'yellow', step: 33, note: 'Right tier 2 center candy' },

    // Step 34 (6 plates): Upper Roof Candy Accents (z=22..28)
    { x: -5, y: -3, z: 22, w: 1, d: 2, h: 1, color: 'orange', step: 34, note: 'Left tier 3 back candy' },
    { x: 4, y: -3, z: 22, w: 1, d: 2, h: 1, color: 'orange', step: 34, note: 'Right tier 3 back candy' },
    { x: -4, y: 0, z: 25, w: 1, d: 2, h: 1, color: 'blue', step: 34, note: 'Left tier 4 front candy' },
    { x: 3, y: 0, z: 25, w: 1, d: 2, h: 1, color: 'blue', step: 34, note: 'Right tier 4 front candy' },
    { x: -3, y: -2, z: 28, w: 1, d: 2, h: 1, color: 'yellow', step: 34, note: 'Left tier 5 back candy' },
    { x: 2, y: 0, z: 28, w: 1, d: 2, h: 1, color: 'yellow', step: 34, note: 'Right tier 5 front candy' },

    // Step 35 (3 pieces): Upper Chimney, Snow Cap, and Smoke Puff (z=32..38)
    { x: 2, y: -3, z: 32, w: 2, d: 2, h: 3, color: 'dark_gray', step: 35, note: 'Chimney upper shaft' },
    { x: 2, y: -3, z: 35, w: 2, d: 2, h: 1, color: 'white', step: 35, note: 'Chimney snowy frosting cap' },
    { x: 3, y: -3, z: 36, w: 1, d: 1, h: 3, color: 'white', step: 35, note: 'Chimney rising smoke puff' },

    // Step 36 (3 plates): Roof Ridge Candies (z=34)
    { x: -1, y: 1, z: 34, w: 2, d: 1, h: 1, color: 'red', step: 36, note: 'Ridge front candy' },
    { x: -1, y: -1, z: 34, w: 2, d: 1, h: 1, color: 'green', step: 36, note: 'Ridge center candy' },
    { x: -1, y: -3, z: 34, w: 2, d: 1, h: 1, color: 'red', step: 36, note: 'Ridge back candy' },

    // Step 37 (2 bricks): Front Walkway Peppermint Gumdrops (z=1..3)
    { x: -2, y: 5, z: 1, w: 1, d: 1, h: 3, color: 'red', step: 37, note: 'Walkway left peppermint gumdrop' },
    { x: 1, y: 5, z: 1, w: 1, d: 1, h: 3, color: 'red', step: 37, note: 'Walkway right peppermint gumdrop' },
  ]),
  steps: Object.freeze([
    {
      title: 'Locked House Foundation',
      layer: 'Base Plinth',
      tips: [
        'Join two **Black 6×6 plates** and two **Black 2×6 plates** into a 12×8 base, then lock all four together with the **Brown 2×4** lower door brick and **Yellow 2×4** back center bridge.',
      ],
    },
    {
      title: 'Snowy Front Yard and Cookie Walkway',
      layer: 'Snow Yard',
      tips: [
        'Line up two **White 2×6 plates** and a **Tan 1×4** welcome stoop in front, then bridge them straight onto the house base with the **Tan 2×4** walkway plate and two **Red 1×2** candy door posts.',
      ],
    },
    {
      title: 'Lower Back and Side Walls',
      layer: 'Wall Course 1A',
      tips: [
        'Run four **Yellow 2×4** bricks corner to corner along both sides and fill the lower back wall with two **Yellow 2×2** bricks.',
      ],
    },
    {
      title: 'Lower Front Wall and Mini Pine Bushes',
      layer: 'Wall Course 1B',
      tips: [
        'Finish the lower front wall with two **Yellow 2×2** bricks, then build two mini pine bushes on the outer snow yard corners using **Green 2×2** and **Green 1×1** bricks.',
      ],
    },
    {
      title: 'Back Wall Course 2 and Window',
      layer: 'Wall Course 2A',
      tips: [
        'Cross-lock both back corners with **Yellow 2×4** bricks, add rotated **Yellow 1×2** window piers, and fit the **Tan 1×2** cookie sill with the recessed **Blue 2×2** window brick tucked inward.',
      ],
    },
    {
      title: 'Left Side Wall Course 2 and Window',
      layer: 'Wall Course 2B',
      tips: [
        'Frame the left side window with two rotated **Yellow 1×2** piers, add the **White 1×2** snow sill on the outer edge, and tuck the **Blue 1×2** window pane behind it.',
      ],
    },
    {
      title: 'Right Side Wall Course 2 and Window',
      layer: 'Wall Course 2C',
      tips: [
        'Mirror the right side window frame with rotated **Yellow 1×2** piers, a **White 1×2** snow sill, and a recessed **Blue 1×2** window pane.',
      ],
    },
    {
      title: 'Front Corners and Recessed Door Window',
      layer: 'Wall Course 2D',
      tips: [
        'Build the front corners with **Yellow 2×2** bricks, tuck two **Tan 1×1** door jambs directly behind the red posts, and snap the **Blue 1×2** door window between them.',
      ],
    },
    {
      title: 'Front Recessed Windows and Candy Stripes',
      layer: 'Wall Course 2E',
      tips: [
        'Add crisp **White 1×2** stripes to both candy door posts, place two **White 1×2** snow sills along the front wall, and tuck two **Blue 2×2** window bricks behind them.',
      ],
    },
    {
      title: 'Back Wall Course 3 and Upper Window',
      layer: 'Wall Course 3A',
      tips: [
        'Stagger four **Yellow 2×2** and two **Yellow 1×2** bricks across the lower back wall seams, and stack the upper **Blue 2×2** back window brick.',
      ],
    },
    {
      title: 'Side Walls Course 3 and Upper Windows',
      layer: 'Wall Course 3B',
      tips: [
        'Raise both side window frames with four rotated **Yellow 1×2** piers and stack two **Blue 1×2** upper window bricks.',
      ],
    },
    {
      title: 'Upper Front Wall, Door Top, and Candy Posts',
      layer: 'Wall Course 3C',
      tips: [
        'Raise the front corners and **Blue 2×2** front windows, bridge the doorway with the upper **Brown 2×4** chocolate door brick, and cap both candy posts with **Red 1×2** bricks.',
      ],
    },
    {
      title: 'Back and Side Top Wall Beams and Awning Base',
      layer: 'Wall Course 4A',
      tips: [
        'Lock the back and side windows into one rigid frame with five **Yellow 2×4** beams, then bridge both candy door posts with the lower **White 2×4** awning plate.',
      ],
    },
    {
      title: 'Front Top Wall Beams and Awning Red Stripe',
      layer: 'Wall Course 4B',
      tips: [
        'Bridge across both front windows and the recessed doorway with three **Yellow 2×4** beams, then snap the **Red 2×4** peppermint stripe onto the awning.',
      ],
    },
    {
      title: 'Peppermint Awning Snow Top and Holly Wreath',
      layer: 'Door Awning',
      tips: [
        'Top the awning with a **White 2×4** snow plate, trim the front edge with a **Green 1×4** holly garland, and crown the center with a **Red 1×2** ribbon bow.',
      ],
    },
    {
      title: 'Lower Front and Back Gables',
      layer: 'Roof Tier 1A',
      tips: [
        'Start the triangular front and back gables centered between the side walls using four **Yellow 2×4** and two **Yellow 2×2** bricks.',
      ],
    },
    {
      title: 'Crisp White Icing Roof Eaves',
      layer: 'Roof Tier 1B',
      tips: [
        'Press four **White 2×4** bricks along both side walls so clean snowy eaves overhang each side by one full stud.',
      ],
    },
    {
      title: 'Gable Tier 2 Front and Back',
      layer: 'Roof Tier 2A',
      tips: [
        'Narrow both gables to eight studs wide with four **Yellow 2×4** bricks crossing the center seam.',
      ],
    },
    {
      title: 'Roof Tier 2 Left Slope and Icing Trim',
      layer: 'Roof Tier 2B',
      tips: [
        'Step the left **Red** roof slope inward across the eave seam and lock the front edge into the gable with a **White 1×2** icing brick.',
      ],
    },
    {
      title: 'Roof Tier 2 Right Slope and Icing Trim',
      layer: 'Roof Tier 2C',
      tips: [
        'Mirror the right lower **Red** roof slope and lock its front edge with a **White 1×2** icing brick.',
      ],
    },
    {
      title: 'Roof Tier 3 Left Slope and Icing Trim',
      layer: 'Roof Tier 3A',
      tips: [
        'Step the left **Red** roof inward with the **2×2** behind the **2×4** to cross-lock the lower seam, and continue the **White 1×2** front icing line.',
      ],
    },
    {
      title: 'Roof Tier 3 Right Slope and Icing Trim',
      layer: 'Roof Tier 3B',
      tips: [
        'Mirror the third **Red** roof tier on the right slope with its **White 1×2** front icing edge.',
      ],
    },
    {
      title: 'Back Gable Tier 3 and Attic Window',
      layer: 'Roof Tier 3C',
      tips: [
        'Frame the recessed back attic window with two **Yellow 2×2** bricks, a **Tan 1×2** cookie sill, and a **Blue 2×2** window brick tucked inward.',
      ],
    },
    {
      title: 'Front Gable Tier 3 and Attic Window',
      layer: 'Roof Tier 3D',
      tips: [
        'Frame the front attic window with two **Yellow 2×2** bricks, a protruding **White 2×2** snow sill, and a recessed **Blue 1×2** window brick.',
      ],
    },
    {
      title: 'Gable Tier 4 Upper Attic Windows',
      layer: 'Roof Tier 4A',
      tips: [
        'Finish both upper recessed attic windows with four rotated **Yellow 1×2** side piers, a **Blue 2×2** back pane, and a **Blue 1×2** front pane.',
      ],
    },
    {
      title: 'Roof Tier 4 Left Slope and Icing Trim',
      layer: 'Roof Tier 4B',
      tips: [
        'Step the left **Red** roof inward with the **2×4** behind the **2×2** to cross-lock the lower seam, and extend the **White 1×2** front icing border.',
      ],
    },
    {
      title: 'Roof Tier 4 Right Slope and Icing Trim',
      layer: 'Roof Tier 4C',
      tips: [
        'Mirror the fourth **Red** roof tier on the right slope with its **White 1×2** front icing edge.',
      ],
    },
    {
      title: 'Front and Back Gable Peaks',
      layer: 'Roof Tier 5A',
      tips: [
        'Cap both attic windows with **Yellow 2×2** gable peaks, then add the **Yellow 1×1** inner shoulders and **White 1×1** outer icing corners in front.',
      ],
    },
    {
      title: 'Roof Tier 5 Left Slope',
      layer: 'Roof Tier 5B',
      tips: [
        'Place the fifth left **Red** roof tier with two **Red 1×1** back trim bricks, a **Red 2×2**, and a **Red 2×4** brick.',
      ],
    },
    {
      title: 'Roof Tier 5 Right Slope and Chimney Base',
      layer: 'Roof Tier 5C',
      tips: [
        'Mirror the fifth right **Red** roof tier and seat the **Dark Gray 1×2** chimney anchor squarely on the back-right slope.',
      ],
    },
    {
      title: 'Snowy Upper Roof Peak and Chimney Shaft',
      layer: 'Roof Tier 6',
      tips: [
        'Meet both roof halves at the center with four snowy **White 2×4** bricks, and lock the **Dark Gray 2×2** chimney shaft across the slope and anchor.',
      ],
    },
    {
      title: 'Snowy Roof Ridge and Chimney Collar',
      layer: 'Roof Ridge',
      tips: [
        'Lock both roof halves together along the top peak with two **White 2×4** ridge bricks, and set the **Light Gray 2×2** stone collar onto the chimney.',
      ],
    },
    {
      title: 'Lower Roof Candy Accents',
      layer: 'Roof Trim 1',
      tips: [
        'Press symmetric **Blue**, **Red**, and **Yellow 1×2** candy plates flat onto both white eaves and lower roof ledges.',
      ],
    },
    {
      title: 'Upper Roof Candy Accents',
      layer: 'Roof Trim 2',
      tips: [
        'Dot the middle and upper stepped roof ledges with **Orange**, **Blue**, and **Yellow 1×2** candy plates.',
      ],
    },
    {
      title: 'Upper Chimney, Snow Cap, and Smoke Puff',
      layer: 'Chimney Finish',
      tips: [
        'Raise the chimney with the upper **Dark Gray 2×2** brick, add the **White 2×2** snowy frosting cap, and place the tiny **White 1×1** rising smoke puff.',
      ],
    },
    {
      title: 'Roof Ridge Candies',
      layer: 'Roof Finish',
      tips: [
        'Crown the snowy white roof ridge with two **Red 1×2** plates flanking a center **Green 1×2** holly candy plate.',
      ],
    },
    {
      title: 'Front Walkway Peppermint Gumdrops',
      layer: 'Final Step',
      tips: [
        'Flank the tan cookie walkway with two bright **Red 1×1** peppermint gumdrop bricks to finish the snowy front yard.',
      ],
    },
  ]),
});
