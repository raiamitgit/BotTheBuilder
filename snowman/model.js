export const SNOWMAN_MODEL = Object.freeze({
  id: 'snowman',
  title: "Classic Brick Snowman",
  shortTitle: "Snowman",
  subtitle: "A chunky three-tier snowman with a full nine-plate middle snowball, wide forked stick arms, three coal buttons, double-tail wrapped red scarf, carrot nose, and classic short rounded top hat.",
  difficulty: "Medium",
  ageRange: "Ages 8 to 11",
  accent: Object.freeze({
    from: '#0284c7',
    to: '#1d4ed8',
    badge: '#bae6fd',
  }),
  frontLabel: "Carrot Nose and Scarf",
  backLabel: "Snowman Back",
  defaultCamera: Object.freeze({ az: 34, el: 20 }),
  colorOrder: Object.freeze([
    'white',
    'black',
    'red',
    'tan',
    'orange',
  ]),
  swaps: Object.freeze([
    Object.freeze({
      title: "Swap Brick Sizes",
      text: "Replace any 2x4 brick with two 2x2 bricks or four 1x2 bricks, any 2x2 brick with two 1x2 bricks, and any 1x4 brick or plate with two 1x2 pieces of the same height.",
    }),
    Object.freeze({
      title: "Stick Arm Colors",
      text: "The birch-wood Tan stick arms use abundant thin strip plates from home bins, or swap all eight arm pieces for Brown, Dark Brown, Black, or Dark Gray.",
    }),
    Object.freeze({
      title: "Hidden Core Support Pieces",
      text: "All nine sealed inner support pieces (one Tan 2x4 belly tie, three Tan 1x2 chest supports, three Red 2x2 core bricks, and two Black 2x2 plates in the chest and forehead) are completely hidden inside the snowman, so any spare color such as Light Gray, Yellow, Blue, Green, or Red works.",
    }),
    Object.freeze({
      title: "No Orange?",
      text: "Swap the two Orange carrot nose plates (1x4 and 1x2) for Red or Yellow.",
    }),
    Object.freeze({
      title: "Custom Scarf Color",
      text: "Swap the visible Red scarf and hat ribbon pieces for Blue or Green for your own winter style.",
    }),
    Object.freeze({
      title: "Printed Eye Pieces?",
      text: "Swap the two tucked Black 1x2 eye bricks for printed eye bricks if you have them.",
    }),
  ]),
  pieces: Object.freeze([
    // Step 1 (4 pieces): Snowball Base Left and Back Lock (z=0..5)
    { x: -3, y: -2, z: 0, w: 2, d: 4, h: 3, color: 'white', step: 1, note: "Base left slab" },
    { x: -1, y: -3, z: 0, w: 2, d: 4, h: 3, color: 'white', step: 1, note: "Base back center" },
    { x: 1, y: -3, z: 0, w: 1, d: 1, h: 3, color: 'white', step: 1, note: "Base back right" },
    { x: -2, y: -3, z: 3, w: 4, d: 2, h: 3, color: 'white', step: 1, note: "Lower belly back bridge" },

    // Step 2 (5 pieces): Snowball Base Right and Front Bridge (z=0..5)
    { x: 2, y: -2, z: 0, w: 2, d: 4, h: 3, color: 'white', step: 2, note: "Base right slab" },
    { x: -1, y: 1, z: 0, w: 2, d: 2, h: 3, color: 'white', step: 2, note: "Base front center" },
    { x: 1, y: 2, z: 0, w: 1, d: 1, h: 3, color: 'white', step: 2, note: "Base front right" },
    { x: -1, y: -1, z: 3, w: 4, d: 2, h: 3, color: 'tan', step: 2, note: "Hidden lower belly core tie" },
    { x: -1, y: 1, z: 3, w: 4, d: 2, h: 3, color: 'white', step: 2, note: "Lower belly front bridge" },

    // Step 3 (5 pieces): Symmetric Upper Belly Back Curve (z=3..8)
    { x: 2, y: -3, z: 3, w: 1, d: 2, h: 3, color: 'white', step: 3, note: "Lower belly back right corner" },
    { x: -2, y: -4, z: 6, w: 2, d: 2, h: 3, color: 'white', step: 3, note: "Upper belly back left" },
    { x: 1, y: -4, z: 6, w: 2, d: 2, h: 3, color: 'white', step: 3, note: "Upper belly back right" },
    { x: 0, y: -4, z: 6, w: 1, d: 2, h: 3, color: 'white', step: 3, note: "Upper belly back center" },
    { x: -1, y: -2, z: 6, w: 2, d: 2, h: 3, color: 'red', step: 3, note: "Hidden upper belly core tie" },

    // Step 4 (4 pieces): Symmetric Belly Front and First Button (z=3..8)
    { x: -2, y: 1, z: 3, w: 1, d: 2, h: 3, color: 'white', step: 4, note: "Lower belly front left corner" },
    { x: -2, y: 0, z: 6, w: 2, d: 4, h: 3, color: 'white', step: 4, note: "Upper belly front left" },
    { x: 1, y: 0, z: 6, w: 2, d: 4, h: 3, color: 'white', step: 4, note: "Upper belly front right" },
    { x: 0, y: 2, z: 6, w: 1, d: 2, h: 3, color: 'black', step: 4, note: "Bottom coal button" },

    // Step 5 (2 pieces): Wide Bottom Snowball Lower Sides (z=3..5)
    { x: -4, y: -2, z: 3, w: 2, d: 4, h: 3, color: 'white', step: 5, note: "Lower belly outer left" },
    { x: 3, y: -2, z: 3, w: 2, d: 4, h: 3, color: 'white', step: 5, note: "Lower belly outer right" },

    // Step 6 (2 pieces): Upper Belly Wide Sides (z=6..8)
    { x: -4, y: -2, z: 6, w: 2, d: 4, h: 3, color: 'white', step: 6, note: "Upper belly outer left" },
    { x: 3, y: -2, z: 6, w: 2, d: 4, h: 3, color: 'white', step: 6, note: "Upper belly outer right" },

    // Step 7 (3 pieces): Recessed Waist Shadow Crease (z=9)
    { x: -2, y: -3, z: 9, w: 2, d: 6, h: 1, color: 'white', step: 7, note: "Waist crease left plate" },
    { x: 0, y: -3, z: 9, w: 1, d: 6, h: 1, color: 'white', step: 7, note: "Waist crease center strip" },
    { x: 1, y: -3, z: 9, w: 2, d: 6, h: 1, color: 'white', step: 7, note: "Waist crease right plate" },

    // Step 8 (6 pieces): Middle Snowball Lower Sides and Back Tails (z=10..12)
    { x: -3, y: -2, z: 10, w: 2, d: 4, h: 3, color: 'white', step: 8, note: "Middle lower left" },
    { x: 2, y: -2, z: 10, w: 2, d: 4, h: 3, color: 'white', step: 8, note: "Middle lower right" },
    { x: -1, y: -3, z: 10, w: 1, d: 2, h: 3, color: 'red', step: 8, note: "Red scarf back left tail tip" },
    { x: 0, y: -2, z: 10, w: 1, d: 1, h: 3, color: 'red', step: 8, note: "Red scarf back recessed fold" },
    { x: 1, y: -3, z: 10, w: 1, d: 2, h: 3, color: 'red', step: 8, note: "Red scarf back right tail tip" },
    { x: -1, y: -1, z: 10, w: 2, d: 2, h: 3, color: 'red', step: 8, note: "Hidden mid lower core left" },

    // Step 9 (4 pieces): Middle Coal Button and Front Scarf Tail Tip (z=10..12)
    { x: 1, y: -1, z: 10, w: 1, d: 2, h: 3, color: 'tan', step: 9, note: "Hidden mid lower core right" },
    { x: -1, y: 1, z: 10, w: 1, d: 2, h: 3, color: 'white', step: 9, note: "Middle lower front left" },
    { x: 0, y: 1, z: 10, w: 1, d: 2, h: 3, color: 'black', step: 9, note: "Middle coal button" },
    { x: 1, y: 1, z: 10, w: 1, d: 2, h: 3, color: 'red', step: 9, note: "Red scarf front tail tip" },

    // Step 10 (6 pieces): Middle Snowball Center Sides and Scarf Drape (z=13..15)
    { x: -3, y: -2, z: 13, w: 2, d: 4, h: 3, color: 'white', step: 10, note: "Middle center left" },
    { x: 2, y: -2, z: 13, w: 2, d: 4, h: 3, color: 'white', step: 10, note: "Middle center right" },
    { x: -1, y: -3, z: 13, w: 2, d: 2, h: 3, color: 'red', step: 10, note: "Red scarf back drape lower" },
    { x: 1, y: -3, z: 13, w: 1, d: 2, h: 3, color: 'red', step: 10, note: "Red scarf back tail mid" },
    { x: 1, y: -1, z: 13, w: 1, d: 2, h: 3, color: 'tan', step: 10, note: "Hidden mid center core right" },
    { x: 1, y: 1, z: 13, w: 1, d: 2, h: 3, color: 'red', step: 10, note: "Red scarf front tail mid" },

    // Step 11 (2 pieces): Chest Snow Divider and Core Base (z=13)
    { x: -1, y: 1, z: 13, w: 2, d: 2, h: 1, color: 'white', step: 11, note: "Snow divider above middle button" },
    { x: -1, y: -1, z: 13, w: 2, d: 2, h: 1, color: 'black', step: 11, note: "Hidden mid core plate" },

    // Step 12 (2 pieces): Upper Coal Button Lower Layer (z=14)
    { x: -1, y: -1, z: 14, w: 1, d: 4, h: 1, color: 'white', step: 12, note: "Mid chest front left lower" },
    { x: 0, y: -1, z: 14, w: 1, d: 4, h: 1, color: 'black', step: 12, note: "Upper coal button lower" },

    // Step 13 (2 pieces): Upper Coal Button Top Layer (z=15)
    { x: -1, y: -1, z: 15, w: 1, d: 4, h: 1, color: 'white', step: 13, note: "Mid chest front left upper" },
    { x: 0, y: -1, z: 15, w: 1, d: 4, h: 1, color: 'black', step: 13, note: "Upper coal button upper" },

    // Step 14 (5 pieces): Upper White Shoulders and Back Scarf Drape (z=16..18)
    { x: -3, y: -2, z: 16, w: 2, d: 4, h: 3, color: 'white', step: 14, note: "Upper shoulder left" },
    { x: 2, y: -2, z: 16, w: 2, d: 4, h: 3, color: 'white', step: 14, note: "Upper shoulder right" },
    { x: -1, y: -3, z: 16, w: 2, d: 2, h: 3, color: 'red', step: 14, note: "Red scarf back drape upper" },
    { x: 1, y: -3, z: 16, w: 1, d: 2, h: 3, color: 'red', step: 14, note: "Red scarf back tail upper" },
    { x: 1, y: -1, z: 16, w: 1, d: 2, h: 3, color: 'tan', step: 14, note: "Hidden arm support right" },

    // Step 15 (4 pieces): Double-Tail Front Scarf Fold and Arm Backing (z=16..18)
    { x: -1, y: -1, z: 16, w: 2, d: 2, h: 3, color: 'red', step: 15, note: "Hidden arm support left" },
    { x: -1, y: 1, z: 16, w: 1, d: 2, h: 3, color: 'red', step: 15, note: "Red scarf short left tail" },
    { x: 0, y: 1, z: 16, w: 1, d: 1, h: 3, color: 'red', step: 15, note: "Red scarf front recessed fold" },
    { x: 1, y: 1, z: 16, w: 1, d: 2, h: 3, color: 'red', step: 15, note: "Red scarf long right tail" },

    // Step 16 (7 pieces): Stick Arm Bases and Red Scarf Rim (z=19)
    { x: -2, y: -2, z: 19, w: 2, d: 2, h: 1, color: 'red', step: 16, note: "Scarf rim back left" },
    { x: 0, y: -2, z: 19, w: 1, d: 4, h: 1, color: 'red', step: 16, note: "Scarf rim center spine" },
    { x: 1, y: -2, z: 19, w: 2, d: 2, h: 1, color: 'red', step: 16, note: "Scarf rim back right" },
    { x: -6, y: 0, z: 19, w: 6, d: 1, h: 1, color: 'tan', step: 16, note: "Left stick arm base" },
    { x: 1, y: 0, z: 19, w: 6, d: 1, h: 1, color: 'tan', step: 16, note: "Right stick arm base" },
    { x: -2, y: 1, z: 19, w: 2, d: 1, h: 1, color: 'red', step: 16, note: "Scarf rim front left" },
    { x: 1, y: 1, z: 19, w: 2, d: 1, h: 1, color: 'red', step: 16, note: "Scarf rim front right" },

    // Step 17 (6 pieces): Clamp Stick Arms Under Red Scarf Collar (z=20..22)
    { x: -2, y: -2, z: 20, w: 2, d: 4, h: 3, color: 'red', step: 17, note: "Scarf collar left clamp" },
    { x: 0, y: -2, z: 20, w: 1, d: 2, h: 3, color: 'red', step: 17, note: "Scarf collar back center" },
    { x: 0, y: 0, z: 20, w: 1, d: 2, h: 3, color: 'red', step: 17, note: "Scarf collar front center" },
    { x: 1, y: -2, z: 20, w: 2, d: 1, h: 3, color: 'red', step: 17, note: "Scarf collar back right" },
    { x: 1, y: -1, z: 20, w: 2, d: 2, h: 3, color: 'red', step: 17, note: "Scarf collar right clamp" },
    { x: 1, y: 1, z: 20, w: 2, d: 2, h: 3, color: 'red', step: 17, note: "Scarf front knot" },

    // Step 18 (4 pieces): Head Base and Smile Center (z=23)
    { x: -2, y: -2, z: 23, w: 2, d: 4, h: 1, color: 'white', step: 18, note: "Head base left plate" },
    { x: 0, y: -2, z: 23, w: 1, d: 2, h: 1, color: 'white', step: 18, note: "Head base back center" },
    { x: 1, y: -2, z: 23, w: 2, d: 4, h: 1, color: 'white', step: 18, note: "Head base right plate" },
    { x: 0, y: 0, z: 23, w: 1, d: 2, h: 1, color: 'black', step: 18, note: "Coal smile center dot" },

    // Step 19 (6 pieces): Upturned Coal Smile Corners (z=24)
    { x: -2, y: -2, z: 24, w: 1, d: 4, h: 1, color: 'white', step: 19, note: "Smile row outer left" },
    { x: -1, y: -2, z: 24, w: 4, d: 2, h: 1, color: 'white', step: 19, note: "Smile row back bridge" },
    { x: 0, y: 0, z: 24, w: 1, d: 2, h: 1, color: 'white', step: 19, note: "Smile row center lip" },
    { x: 2, y: 0, z: 24, w: 1, d: 2, h: 1, color: 'white', step: 19, note: "Smile row outer right" },
    { x: -1, y: 0, z: 24, w: 1, d: 2, h: 1, color: 'black', step: 19, note: "Coal smile left corner" },
    { x: 1, y: 0, z: 24, w: 1, d: 2, h: 1, color: 'black', step: 19, note: "Coal smile right corner" },

    // Step 20 (4 pieces): White Cheeks and Nose Lip (z=25..27)
    { x: -2, y: -2, z: 25, w: 2, d: 4, h: 3, color: 'white', step: 20, note: "Head left cheek" },
    { x: 1, y: -2, z: 25, w: 2, d: 4, h: 3, color: 'white', step: 20, note: "Head right cheek" },
    { x: 0, y: -2, z: 25, w: 1, d: 1, h: 3, color: 'white', step: 20, note: "Head mid back plug" },
    { x: 0, y: 0, z: 25, w: 1, d: 2, h: 1, color: 'white', step: 20, note: "White upper lip under nose" },

    // Step 21 (2 pieces): Tapered Orange Carrot Nose (z=26..27)
    { x: 0, y: 0, z: 26, w: 1, d: 4, h: 1, color: 'orange', step: 21, note: "Orange carrot nose lower" },
    { x: 0, y: 1, z: 27, w: 1, d: 2, h: 1, color: 'orange', step: 21, note: "Orange carrot nose upper" },

    // Step 22 (7 pieces): Head Upper and Coal Eyes (z=28..30)
    { x: -2, y: -2, z: 28, w: 4, d: 2, h: 3, color: 'white', step: 22, note: "Head upper back bridge" },
    { x: 2, y: -2, z: 28, w: 1, d: 2, h: 3, color: 'white', step: 22, note: "Head upper back right" },
    { x: -2, y: 0, z: 28, w: 1, d: 2, h: 3, color: 'white', step: 22, note: "Head upper outer left" },
    { x: -1, y: 0, z: 28, w: 1, d: 2, h: 3, color: 'black', step: 22, note: "Left coal eye" },
    { x: 0, y: 0, z: 28, w: 1, d: 2, h: 3, color: 'white', step: 22, note: "White nose bridge" },
    { x: 1, y: 0, z: 28, w: 1, d: 2, h: 3, color: 'black', step: 22, note: "Right coal eye" },
    { x: 2, y: 0, z: 28, w: 1, d: 2, h: 3, color: 'white', step: 22, note: "Head upper outer right" },

    // Step 23 (5 pieces): Crisp White Forehead Brow (z=31)
    { x: -2, y: -2, z: 31, w: 1, d: 4, h: 1, color: 'white', step: 23, note: "Forehead left edge" },
    { x: -1, y: -2, z: 31, w: 4, d: 1, h: 1, color: 'white', step: 23, note: "Forehead back edge" },
    { x: -1, y: 1, z: 31, w: 4, d: 1, h: 1, color: 'white', step: 23, note: "Forehead front brow" },
    { x: 1, y: -1, z: 31, w: 2, d: 2, h: 1, color: 'white', step: 23, note: "Forehead right plate" },
    { x: -1, y: -1, z: 31, w: 2, d: 2, h: 1, color: 'black', step: 23, note: "Hidden forehead center plate" },

    // Step 24 (3 pieces): Classic Top Hat Brim Seat (z=32)
    { x: -2, y: -3, z: 32, w: 2, d: 6, h: 1, color: 'black', step: 24, note: "Hat brim lower left" },
    { x: 0, y: -3, z: 32, w: 1, d: 6, h: 1, color: 'black', step: 24, note: "Hat brim lower center" },
    { x: 1, y: -3, z: 32, w: 2, d: 6, h: 1, color: 'black', step: 24, note: "Hat brim lower right" },

    // Step 25 (4 pieces): Wide Rounded Top Hat Brim (z=33)
    { x: -3, y: -2, z: 33, w: 2, d: 4, h: 1, color: 'black', step: 25, note: "Top hat brim left wing" },
    { x: 2, y: -2, z: 33, w: 2, d: 4, h: 1, color: 'black', step: 25, note: "Top hat brim right wing" },
    { x: -1, y: -3, z: 33, w: 2, d: 6, h: 1, color: 'black', step: 25, note: "Top hat brim center left" },
    { x: 1, y: -3, z: 33, w: 1, d: 6, h: 1, color: 'black', step: 25, note: "Top hat brim center right" },

    // Step 26 (4 pieces): Slim Red Hat Ribbon Band (z=34)
    { x: -1, y: -2, z: 34, w: 2, d: 4, h: 1, color: 'red', step: 26, note: "Hat ribbon center left" },
    { x: 1, y: -2, z: 34, w: 1, d: 4, h: 1, color: 'red', step: 26, note: "Hat ribbon center right" },
    { x: -2, y: -1, z: 34, w: 1, d: 2, h: 1, color: 'red', step: 26, note: "Hat ribbon rounded left" },
    { x: 2, y: -1, z: 34, w: 1, d: 2, h: 1, color: 'red', step: 26, note: "Hat ribbon rounded right" },

    // Step 27 (4 pieces): Short Rounded Top Hat Crown (z=35..37)
    { x: -1, y: -2, z: 35, w: 2, d: 4, h: 3, color: 'black', step: 27, note: "Hat crown center left" },
    { x: 1, y: -2, z: 35, w: 1, d: 4, h: 3, color: 'black', step: 27, note: "Hat crown center right" },
    { x: -2, y: -1, z: 35, w: 1, d: 2, h: 3, color: 'black', step: 27, note: "Hat crown rounded left" },
    { x: 2, y: -1, z: 35, w: 1, d: 2, h: 3, color: 'black', step: 27, note: "Hat crown rounded right" },

    // Step 28 (4 pieces): Rounded Top Hat Upper Rim (z=38)
    { x: 0, y: -2, z: 38, w: 2, d: 4, h: 1, color: 'black', step: 28, note: "Hat rim center right" },
    { x: -1, y: -2, z: 38, w: 1, d: 4, h: 1, color: 'black', step: 28, note: "Hat rim center left" },
    { x: -2, y: -1, z: 38, w: 1, d: 2, h: 1, color: 'black', step: 28, note: "Hat rim rounded left" },
    { x: 2, y: -1, z: 38, w: 1, d: 2, h: 1, color: 'black', step: 28, note: "Hat rim rounded right" },

    // Step 29 (2 pieces): Softly Beveled Hat Crown Cap (z=39)
    { x: -1, y: -2, z: 39, w: 2, d: 4, h: 1, color: 'black', step: 29, note: "Hat crown cap left" },
    { x: 1, y: -2, z: 39, w: 1, d: 4, h: 1, color: 'black', step: 29, note: "Hat crown cap right" },

    // Step 30 (2 pieces): Upward Stick Arm Mid Branches (z=20)
    { x: -7, y: 0, z: 20, w: 4, d: 1, h: 1, color: 'tan', step: 30, note: "Left stick arm mid branch" },
    { x: 4, y: 0, z: 20, w: 4, d: 1, h: 1, color: 'tan', step: 30, note: "Right stick arm mid branch" },

    // Step 31 (2 pieces): Wide Stick Arm Outer Twigs (z=21)
    { x: -8, y: 0, z: 21, w: 4, d: 1, h: 1, color: 'tan', step: 31, note: "Left stick arm outer twig" },
    { x: 5, y: 0, z: 21, w: 4, d: 1, h: 1, color: 'tan', step: 31, note: "Right stick arm outer twig" },

    // Step 32 (2 pieces): Forked Stick Arm Twig Thumbs (z=22..24)
    { x: -6, y: 0, z: 22, w: 1, d: 1, h: 3, color: 'tan', step: 32, note: "Left forked twig thumb" },
    { x: 6, y: 0, z: 22, w: 1, d: 1, h: 3, color: 'tan', step: 32, note: "Right forked twig thumb" },
  ]),
  steps: Object.freeze([
    {
      title: "Snowball Base Left and Back Lock",
      layer: "Bottom Snowball",
      tips: [
        "Lay the left, back-center, and back-right white base bricks, then lock them across the back with one white 2x4 bridge brick.",
      ],
      camera: { az: 156, el: 42 },
    },
    {
      title: "Snowball Base Right and Front Bridge",
      layer: "Bottom Snowball",
      tips: [
        "Set the right and front white base bricks around the hollow center slot, then lock everything together with the hidden tan core tie and front belly bridge.",
      ],
      camera: { az: 12, el: 18 },
    },
    {
      title: "Symmetric Upper Belly Back Curve",
      layer: "Bottom Snowball",
      tips: [
        "Place the back-right corner brick, lock it under the eight-stud-deep rounded back curve, and add the hidden red center tie behind it.",
      ],
      camera: { az: 138, el: 22 },
    },
    {
      title: "Symmetric Belly Front and First Button",
      layer: "Bottom Snowball",
      tips: [
        "Place the front-left corner brick, lock it under the eight-stud-deep rounded front belly bricks, and tuck the bottom coal button snugly between them.",
      ],
      camera: { az: -36, el: 22 },
    },
    {
      title: "Wide Bottom Snowball Lower Sides",
      layer: "Bottom Snowball",
      tips: [
        "Flare both wide nine-stud outer sides of the bottom snowball outward with two white 2x4 bricks.",
      ],
    },
    {
      title: "Upper Belly Wide Sides",
      layer: "Bottom Snowball",
      tips: [
        "Raise both wide nine-stud outer sides of the bottom snowball to complete the round nine-by-eight base.",
      ],
    },
    {
      title: "Recessed Waist Shadow Crease",
      layer: "Waist Crease",
      tips: [
        "Cap the bottom snowball with three six-stud white plates to form the crisp waist shadow groove.",
      ],
    },
    {
      title: "Middle Snowball Lower Sides and Back Tails",
      layer: "Middle Snowball",
      tips: [
        "Flare the middle snowball out to seven studs wide, add the hidden red core block, and start the twin hanging back scarf tails.",
      ],
      camera: { az: 146, el: 34 },
    },
    {
      title: "Middle Coal Button and Front Scarf Tail Tip",
      layer: "Middle Snowball",
      tips: [
        "Place the hidden tan right core brick, white front-left brick, center coal button, and bottom tip of the front scarf tail.",
      ],
      camera: { az: 34, el: 42 },
    },
    {
      title: "Middle Snowball Center Sides and Scarf Drape",
      layer: "Middle Snowball",
      tips: [
        "Raise the full middle belly with both white sides, lower red back drape, hidden tan core, and continuing front scarf tail.",
      ],
      camera: { az: 146, el: 34 },
    },
    {
      title: "Chest Snow Divider and Core Base",
      layer: "Middle Snowball",
      tips: [
        "Place the white 2x2 plate over the middle button for a clean snow gap and back it with a hidden black 2x2 plate.",
      ],
      camera: { az: 34, el: 48 },
    },
    {
      title: "Upper Coal Button Lower Layer",
      layer: "Middle Snowball",
      tips: [
        "Lay the white 1x4 left chest plate beside a tucked black 1x4 plate for the lower half of the third coal button.",
      ],
      camera: { az: 34, el: 48 },
    },
    {
      title: "Upper Coal Button Top Layer",
      layer: "Middle Snowball",
      tips: [
        "Stack the second pair of white and black 1x4 plates to complete the crisp upper coal button.",
      ],
      camera: { az: 34, el: 48 },
    },
    {
      title: "Upper White Shoulders and Back Scarf Drape",
      layer: "Middle Snowball",
      tips: [
        "Raise both full white shoulder blocks, complete the solid red back scarf drape, and add the hidden tan right arm support.",
      ],
      camera: { az: 146, el: 34 },
    },
    {
      title: "Double-Tail Front Scarf Fold and Arm Backing",
      layer: "Middle Snowball",
      tips: [
        "Add the hidden red 2x2 arm backing and frame the cozy recessed V-notch between the short left and long right scarf tails.",
      ],
    },
    {
      title: "Stick Arm Bases and Red Scarf Rim",
      layer: "Stick Arms",
      tips: [
        "Set both tan 1x6 stick arm bases three studs deep on the white shoulders and surround them with the red scarf rim.",
      ],
    },
    {
      title: "Clamp Stick Arms Under Red Scarf Collar",
      layer: "Red Scarf",
      tips: [
        "Bridge both arm bases onto the scarf rim with red 2x4 and 2x2 clamp bricks and add the front-right scarf knot.",
      ],
    },
    {
      title: "Head Base and Smile Center",
      layer: "Head and Face",
      tips: [
        "Lock across both scarf clamps with white 2x4 plates and tuck a rotated black 1x2 plate for the bottom of the smile.",
      ],
    },
    {
      title: "Upturned Coal Smile Corners",
      layer: "Head and Face",
      tips: [
        "Cross-lock the back of the head and tuck two rotated black 1x2 plates for cheerful upturned smile corners.",
      ],
    },
    {
      title: "White Cheeks and Nose Lip",
      layer: "Head and Face",
      tips: [
        "Place both white cheeks, the back center brick, and the white upper lip plate under the nose.",
      ],
      camera: { az: 18, el: 48 },
    },
    {
      title: "Tapered Orange Carrot Nose",
      layer: "Head and Face",
      tips: [
        "Anchor the orange 1x4 plate two studs inside the head and layer the orange 1x2 plate on top for a tapered carrot nose.",
      ],
    },
    {
      title: "Head Upper and Coal Eyes",
      layer: "Head and Face",
      tips: [
        "Cross-lock the upper head back and tuck two rotated black 1x2 bricks for bold coal eyes.",
      ],
    },
    {
      title: "Crisp White Forehead Brow",
      layer: "Head and Face",
      tips: [
        "Frame the one-plate white forehead around a hidden black 2x2 center plate before starting the top hat.",
      ],
    },
    {
      title: "Classic Top Hat Brim Seat",
      layer: "Top Hat",
      tips: [
        "Set three six-stud black plates across the forehead to anchor the wide brim front and back.",
      ],
    },
    {
      title: "Wide Rounded Top Hat Brim",
      layer: "Top Hat",
      tips: [
        "Flare the classic rounded brim out seven studs wide and cross-lock the center front to back.",
      ],
    },
    {
      title: "Slim Red Hat Ribbon Band",
      layer: "Top Hat",
      tips: [
        "Wrap a single crisp rounded layer of bright red plates inside the wide black brim.",
      ],
    },
    {
      title: "Short Rounded Top Hat Crown",
      layer: "Top Hat",
      tips: [
        "Build the rounded octagonal lower crown with offset corners so the hat reads softly cylindrical.",
      ],
    },
    {
      title: "Rounded Top Hat Upper Rim",
      layer: "Top Hat",
      tips: [
        "Cross-lock the rounded crown one plate higher with offset seams.",
      ],
    },
    {
      title: "Softly Beveled Hat Crown Cap",
      layer: "Top Hat",
      tips: [
        "Top the short classic crown with two centered black plates for a gentle rounded profile.",
      ],
    },
    {
      title: "Upward Stick Arm Mid Branches",
      layer: "Stick Arms",
      tips: [
        "With full head and hat weight clamping both bases, overlap two tan 1x4 branches three studs onto each arm.",
      ],
    },
    {
      title: "Wide Stick Arm Outer Twigs",
      layer: "Stick Arms",
      tips: [
        "Extend both stick arms upward and wide with a second pair of tan 1x4 plates overlapping three full studs.",
      ],
    },
    {
      title: "Forked Stick Arm Twig Thumbs",
      layer: "Final Step",
      tips: [
        "Snap one upright tan 1x1 twig thumb onto each arm to finish the cheerful seventeen-stud forked hands.",
      ],
    },
  ]),
});
