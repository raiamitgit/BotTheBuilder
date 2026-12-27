export const NUTCRACKER_MODEL = {
  id: 'nutcracker',
  title: 'Classic Brick Nutcracker',
  shortTitle: 'Nutcracker',
  subtitle: 'Build a toy soldier with a straight black mustache, a white beard and a tall parade hat. Swing his arms to march him across the table.',
  difficulty: 'Challenging',
  ageRange: 'Ages 8 to 10',
  accent: {
    from: '#dc2626',
    to: '#1e293b',
    badge: '#fee2e2',
  },
  frontLabel: 'White Beard, Red Coat, Tall Parade Hat',
  backLabel: 'Solid Red Coat Back, Red Collar, and Tapered Curly Wig',
  defaultCamera: {
    az: 32,
    el: 16,
  },
  colorOrder: [
    'red',
    'black',
    'yellow',
    'white',
    'tan',
    'green',
    'gray',
    'dark_gray',
    'pearl_gold',
    'any',
  ],
  swaps: [
    {
      title: 'Keep His Hat On',
      text: 'Already built the soldier? Lift off the head just below the mustache. Keep the hat and face together as you rebuild the center of the coat and the chin in steps 18 to 28.',
    },
    {
      title: 'Poseable Soldier Arms',
      text: 'Swing one arm forward and the other back to give him a marching pose.',
    },
    {
      title: 'Holiday Uniform Colors',
      text: 'Swap the bright red jacket bricks for dark blue or royal blue bricks to build a Royal Guard or Drum Major Nutcracker with matching golden epaulets.',
    },
    {
      title: 'Hidden Interior Filler Bricks',
      text: 'Every sealed core brick tucked inside the waist, chest, head top, and shako hatband stays completely hidden from view, so any spare colors from your bins work great inside.',
    },
  ],
  subassemblies: [
    {
      id: 'arm-left',
      label: 'Left Poseable Soldier Arm',
      parentId: null,
      jointType: 'ball_joint',
      anchorTag: 'shoulder-ball-L',
      childTag: 'arm-socket-L',
      pivotLocal: [1.28, 1, 0.5],
      pivotParent: [-3.28, 1, 40.5],
      rotDeg: [0, 0, 0],
    },
    {
      id: 'arm-right',
      label: 'Right Poseable Soldier Arm',
      parentId: null,
      jointType: 'ball_joint',
      anchorTag: 'shoulder-ball-R',
      childTag: 'arm-socket-R',
      pivotLocal: [-0.28, 1, 0.5],
      pivotParent: [3.28, 1, 40.5],
      rotDeg: [0, 0, 0],
    },
  ],
  steps: [
    {
      title: 'Stepped Black Display Pedestal and Gallery Tiles',
      layer: 'Display Base',
      tips: [
        'Join both black 4x8 baseplates into an 8x8 square, center the black 6x6 plinth plate on top, and lay the smooth light gray 2x2 and 1x4 gallery deck tiles.',
      ],
      camera: { az: 34, el: 40 },
    },
    {
      title: 'Glossy Black Boot Heels and Protruding Toes',
      layer: 'Boots and Trousers',
      tips: [
        'Plant both black 1x2 boot heels on the left and right edges of the plinth and snap two forward-facing black 2x2 slopes in front of them for crisp glossy boot toes.',
      ],
      camera: { az: 32, el: 30 },
    },
    {
      title: 'Tall Glossy Black Boot Shafts',
      layer: 'Boots and Trousers',
      tips: [
        'Lock each boot heel and sloped toe together with two stacked black 2x2 bricks on each leg to form tall polished parade boots.',
      ],
      camera: { az: 32, el: 24 },
    },
    {
      title: 'Lower Green Calf Cuffs and Red Holiday Stripes',
      layer: 'Boots and Trousers',
      tips: [
        'Stack a bright green 2x2 cuff brick atop each black boot and press a bright red 2x2 holiday stripe plate cleanly on top.',
      ],
      camera: { az: 32, el: 26 },
    },
    {
      title: 'Upper Green Holiday Calf Stripes',
      layer: 'Boots and Trousers',
      tips: [
        'Cap both red stripes with matching green 2x2 plates to finish the crisp green-red-green holiday bands.',
      ],
      camera: { az: 32, el: 26 },
    },
    {
      title: 'Bright Yellow Soldier Trousers and Hip Bridge',
      layer: 'Boots and Trousers',
      tips: [
        'Stack two bright yellow 2x2 trouser bricks atop each holiday calf band and lock both legs together with two parallel yellow 1x6 hip bridge plates.',
      ],
      camera: { az: 32, el: 28 },
    },
    {
      title: 'Lower Red Coat Skirt Sub-Deck',
      layer: 'Coat Skirt and Belt',
      tips: [
        'Widen the waist front-to-back with three bright red 2x4 under-skirt plates balanced cleanly across the yellow hip bridge.',
      ],
      camera: { az: 32, el: 36 },
    },
    {
      title: 'Flared Red Coat Hem Deck',
      layer: 'Coat Skirt and Belt',
      tips: [
        'Center the wide red 4x8 hem plate flaring one stud outward on both sides and add the red 1x6 tail plate across the back edge.',
      ],
      camera: { az: 32, el: 38 },
    },
    {
      title: 'Flared Red Coat Skirt Slopes and Core',
      layer: 'Coat Skirt and Belt',
      tips: [
        'Anchor the center with two red 2x4 core bricks and angle four red 2x2 slopes outward along the left and right edges to sculpt a crisp flared soldier coat peplum.',
      ],
      camera: { az: 32, el: 28 },
    },
    {
      title: 'Rear Red Coat Tail Panel',
      layer: 'Coat Skirt and Belt',
      tips: [
        'Close the back of the coat skirt flush with the red 1x4 brick flanked by two red 1x1 corner bricks.',
      ],
      camera: { az: 146, el: 28 },
    },
    {
      title: 'Black Waist Belt Lower and Pearl Gold Buckle',
      layer: 'Coat Skirt and Belt',
      tips: [
        'Wrap the waist in glossy black plates with hidden inner spacer plates and press the gleaming pearl gold 2x2 buckle plate centered at the front, protruding one stud proud.',
      ],
      camera: { az: 26, el: 36 },
    },
    {
      title: 'Black Waist Belt Upper and Yellow Buckle Top',
      layer: 'Coat Skirt and Belt',
      tips: [
        'Lock the waist belt tightly across the seams with staggered black 1x6 and 1x4 perimeter plates, tuck hidden center plates inside, and stack a bright yellow 2x2 plate atop the pearl gold buckle.',
      ],
      camera: { az: 26, el: 36 },
    },
    {
      title: 'Lower Red Jacket Trim Deck',
      layer: 'Soldier Jacket',
      tips: [
        'Lay two wide red 2x6 plates across the front and rear of the belt and fill the middle row with two outer red 1x2 plates flanking a hidden spare-color 1x2 plate.',
      ],
      camera: { az: 28, el: 36 },
    },
    {
      title: 'Lower Yellow Jacket Braid Stripe',
      layer: 'Soldier Jacket',
      tips: [
        'Place the bright yellow 1x4 braid stripe centered along the front hem, frame the sides and back in bright red, and tuck two spare-color plates inside the sealed center.',
      ],
      camera: { az: 26, el: 38 },
    },
    {
      title: 'Lower Jacket Walls and Chest Core',
      layer: 'Soldier Jacket',
      tips: [
        'Raise the bright red left, right, and back jacket walls with six red 1x2 bricks and set two dark gray 2x2 core bricks inside the center.',
      ],
      camera: { az: 144, el: 36 },
    },
    {
      title: 'Lower Brass Jacket Buttons and Front Wall',
      layer: 'Soldier Jacket',
      tips: [
        'Seal the inner chest core with the hidden 1x4 brick, build the red front center and outer corners, mount both light gray side-stud sockets, and press bright yellow round brass buttons onto the front studs.',
      ],
      camera: { az: 16, el: 34 },
    },
    {
      title: 'Middle Yellow Jacket Braid and Chest Core Deck',
      layer: 'Soldier Jacket',
      tips: [
        'Place the second bright yellow 1x4 front braid stripe, frame the back and outer flanks in bright red, and seal the center with dark gray 2x4 and 1x4 interior plates.',
      ],
      camera: { az: 26, el: 38 },
    },
    {
      title: 'Upper Coat',
      layer: 'Soldier Jacket',
      tips: [
        'Build the red sides and back. Fit the square brick between the two narrow bricks inside the coat.',
      ],
      camera: { az: 144, el: 36 },
    },
    {
      title: 'The Tip of the Beard',
      layer: 'Soldier Jacket',
      tips: [
        'Fill the gap at the back and add the red corners. Face the side studs forward, press on the buttons and put a white 1x2 brick between them.',
      ],
      camera: { az: 16, el: 34 },
    },
    {
      title: 'The White Beard',
      layer: 'Soldier Jacket',
      tips: [
        'Stack a second white brick on the first. Fill the space behind it, then add the red collar pieces on both sides.',
      ],
      camera: { az: 32, el: 40 },
    },
    {
      title: 'Shoulder Joints',
      layer: 'Collar and Shoulders',
      tips: [
        'Point the two little balls out to the sides. Fill the gaps beside them and put a yellow square on each back corner.',
      ],
      camera: { az: 34, el: 40 },
    },
    {
      title: 'Yellow Trim',
      layer: 'Collar and Shoulders',
      tips: [
        'Place a yellow strip on either side of the beard, just above the red collar.',
      ],
      camera: { az: 24, el: 36 },
    },
    {
      title: 'Shoulder Caps',
      layer: 'Collar and Shoulders',
      tips: [
        'Lay a long yellow plate over each shoulder joint. Fill the back row with the two short yellow plates.',
      ],
      camera: { az: 28, el: 36 },
    },
    {
      title: 'Arm Sockets',
      layer: 'Collar and Shoulders',
      tips: [
        'Snap a socket onto each shoulder ball. Turn both sockets so the studs point up.',
      ],
      camera: { az: 24, el: 34 },
    },
    {
      title: 'The Chin',
      layer: 'Face',
      tips: [
        'Center the two tan strips side by side across the front of the collar. The front strip sits right on the beard.',
      ],
      camera: { az: 24, el: 22 },
    },
    {
      title: 'Behind the Chin',
      layer: 'Face',
      tips: [
        'Lay the wide tan plate behind the strips to make a flat square, four studs on each side.',
      ],
      camera: { az: 26, el: 32 },
    },
    {
      title: 'The Smile',
      layer: 'Face',
      tips: [
        'Let the tan cheeks stick out one stud on each side. Fill the middle with the red strip at the front, the short spacer behind it and the black square at the back.',
      ],
      camera: { az: 24, el: 36 },
    },
    {
      title: 'A Row of Teeth',
      layer: 'Face',
      tips: [
        'Put the white strip on the red one. Add the spacer and black square behind it, then match the tan cheeks below.',
      ],
      camera: { az: 28, el: 38 },
    },
    {
      title: 'Behind the Mustache',
      layer: 'Face',
      tips: [
        'Lay the tan brick just behind the teeth. Put the white brick right behind the tan one.',
      ],
      camera: { az: 28, el: 34 },
    },
    {
      title: 'Mustache Base',
      layer: 'Face',
      tips: [
        'Center the black plate across the teeth. Leave one row of studs sticking out in front.',
      ],
      camera: { az: 18, el: 2 },
    },
    {
      title: 'White Curls',
      layer: 'Head and Curly Wig',
      tips: [
        'Set a tan brick at each end of the mustache. Turn three white slopes toward the back and one out to each side.',
      ],
      camera: { az: 146, el: 28 },
    },
    {
      title: 'The Straight Mustache',
      layer: 'Face',
      tips: [
        'Lay the short tan strip on the back row. Center the long black strip on the front row, one stud past each end.',
      ],
      camera: { az: 18, el: 26 },
    },
    {
      title: 'Tan Under-Nose Cheek Strip',
      layer: 'Head and Curly Wig',
      tips: [
        'Press the second tan 1x4 cheek strip cleanly behind the mustache so the face opens up cleanly under the nose and eyes.',
      ],
      camera: { az: 22, el: 34 },
    },
    {
      title: 'Mid-Head Lock Deck and Wig Curl Ridge',
      layer: 'Head and Curly Wig',
      tips: [
        'Lock the entire lower head and wig together with three white 2x4 ridge plates behind a seamless tan 1x6 face strip.',
      ],
      camera: { az: 30, el: 38 },
    },
    {
      title: 'Upper Head Core and Tapered Curly White Wig Tier 2',
      layer: 'Head and Curly Wig',
      tips: [
        'Set the white 2x4 upper core brick, taper the rear curls across all six studs with two white 2x2 slopes flanked by two white 1x2 corner slopes, and frame both sides cleanly with vertical white 1x2 temple bricks.',
      ],
      camera: { az: 146, el: 28 },
    },
    {
      title: 'Expressive White Eyes, Pupils, and Sculpted Tan Nose',
      layer: 'Head and Curly Wig',
      tips: [
        'Stand both tan 1x1 temples, mount the sculpted protruding tan 2x2 sloped nose right in the center, and slot two white side-stud eye bricks fitted with glossy black round pupils.',
      ],
      camera: { az: 14, el: 44 },
    },
    {
      title: 'Bold Black Eyebrows and Flush Wig Crown',
      layer: 'Head and Curly Wig',
      tips: [
        'Press two crisp black 1x2 eyebrow plates right over the eyes flanking a tan 1x2 nose bridge, and seal the top of the tapered white wig flush at the back with a white 2x6 plate and three white 1x2 rear strips.',
      ],
      camera: { az: 24, el: 36 },
    },
    {
      title: 'Tan Forehead Strip and Flush Hat Base',
      layer: 'Head and Curly Wig',
      tips: [
        'Add the crisp tan 1x6 forehead strip above the eyebrows, run a white 1x6 plate flush along the back edge, flank the sides with white 1x2 plates, and tuck a hidden 2x4 filler plate in the middle.',
      ],
      camera: { az: 24, el: 38 },
    },
    {
      title: 'Flush-Back Black Shako Visor Brim',
      layer: 'Tall Shako Hat',
      tips: [
        'Build the glossy black shako visor overhanging one stud forward over the eyebrows with three front-to-back black 2x4 plates and close the rear edge completely flush with a black 1x6 plate.',
      ],
      camera: { az: 28, el: 36 },
    },
    {
      title: 'Yellow Shako Hatband Lower',
      layer: 'Tall Shako Hat',
      tips: [
        'Outline the continuous lower yellow hatband around all four sides using four yellow 1x4 plates around a hidden center 2x4 filler plate.',
      ],
      camera: { az: 30, el: 38 },
    },
    {
      title: 'Yellow Shako Hatband Upper',
      layer: 'Tall Shako Hat',
      tips: [
        'Lock the staggered second yellow hatband layer tightly across all seams with the yellow 2x6 plate in front and two yellow 1x6 plates behind.',
      ],
      camera: { az: 30, el: 38 },
    },
    {
      title: 'Lower Black Shako Crown',
      layer: 'Tall Shako Hat',
      tips: [
        'Build the lower glossy black shako crown straight above the yellow hatband with three side-by-side black 2x4 bricks.',
      ],
      camera: { az: 30, el: 30 },
    },
    {
      title: 'Mid Black Shako Crown and Inlaid Gold Crest',
      layer: 'Tall Shako Hat',
      tips: [
        'Raise the staggered glossy black mid crown walls with a hidden inner 1x2 backing brick and inlay the crisp flush yellow 1x2 military crest brick centered on the front.',
      ],
      camera: { az: 24, el: 42 },
    },
    {
      title: 'Upper Black Shako Crown and White Plume Stem',
      layer: 'Tall Shako Hat',
      tips: [
        'Finish the tall glossy black shako crown around the sides and back, set the crisp white 1x2 plume stem brick directly above the gold crest, and lock a black 1x2 brick behind it.',
      ],
      camera: { az: 24, el: 42 },
    },
    {
      title: 'Tall Upright White Feather Plume and Golden Epaulets',
      layer: 'Poseable Soldier Arms',
      tips: [
        'Crown the shako with the tall upright white 2x2 feather plume slope topped by a smooth white 1x2 cap tile, and snap both golden yellow 2x2 sloped epaulets tightly onto the left and right Mixel sockets.',
      ],
      camera: { az: 32, el: 24 },
    },
    {
      title: 'Upper Red Soldier Sleeves',
      layer: 'Poseable Soldier Arms',
      tips: [
        'Press one bright red 2x2 upper sleeve brick cleanly underneath each left and right Mixel shoulder socket.',
      ],
      camera: { az: 32, el: -6 },
    },
    {
      title: 'Mid Red Soldier Sleeves',
      layer: 'Poseable Soldier Arms',
      tips: [
        'Stack the second pair of bright red 2x2 sleeve bricks straight down both vertical arms.',
      ],
      camera: { az: 32, el: -6 },
    },
    {
      title: 'Lower Red Forearm Sleeves',
      layer: 'Poseable Soldier Arms',
      tips: [
        'Add the third pair of bright red 2x2 sleeve bricks reaching smoothly down to the waist.',
      ],
      camera: { az: 32, el: -6 },
    },
    {
      title: 'Crisp White Wrist Cuffs',
      layer: 'Poseable Soldier Arms',
      tips: [
        'Cap the bottom of both red sleeves with matching crisp white 2x2 wrist cuff plates.',
      ],
      camera: { az: 32, el: -8 },
    },
    {
      title: 'Tan Soldier Palms',
      layer: 'Poseable Soldier Arms',
      tips: [
        'Press both tan 2x2 hand palm plates directly underneath the white wrist cuffs right beside the black waist belt.',
      ],
      camera: { az: 32, el: -8 },
    },
    {
      title: 'Sculpted Tan Hand Tips',
      layer: 'Poseable Soldier Arms',
      tips: [
        'Finish your Classic Brick Nutcracker by pressing both outer tan 1x2 finger plates onto the palms for crisp sculpted soldier hands!',
      ],
      camera: { az: 32, el: -8 },
    },
  ],
  pieces: [
    // --- Step 1: Stepped Black Display Pedestal and Gallery Tiles (z=0..2) ---
    { x: -4, y: -4, z: 0, w: 4, d: 8, h: 1, color: 'black', note: 'Left black 4x8 baseplate half', step: 1 },
    { x: 0, y: -4, z: 0, w: 4, d: 8, h: 1, color: 'black', note: 'Right black 4x8 baseplate half', step: 1 },
    { x: -3, y: -3, z: 1, w: 6, d: 6, h: 1, color: 'black', note: 'Raised black 6x6 stepped plinth', step: 1 },
    { x: -1, y: -2, z: 2, w: 2, d: 2, h: 1, color: 'gray', shape: 'tile', note: 'Rear center smooth light gray 2x2 plinth tile', step: 1 },
    { x: -1, y: 0, z: 2, w: 2, d: 2, h: 1, color: 'gray', shape: 'tile', note: 'Front center smooth light gray 2x2 plinth tile', step: 1 },
    { x: -2, y: -3, z: 2, w: 4, d: 1, h: 1, color: 'gray', shape: 'tile', note: 'Back border smooth light gray 1x4 plinth tile', step: 1 },
    { x: -2, y: 2, z: 2, w: 4, d: 1, h: 1, color: 'gray', shape: 'tile', note: 'Front border smooth light gray 1x4 plinth tile', step: 1 },

    // --- Step 2: Glossy Black Boot Heels and Protruding Toes (z=2..4) ---
    { x: -3, y: -1, z: 2, w: 2, d: 1, h: 3, color: 'black', note: 'Left black 1x2 boot heel brick', step: 2 },
    { x: -3, y: 0, z: 2, w: 2, d: 2, h: 3, color: 'black', shape: 'slope', facing: 'front', note: 'Left black 2x2 sloped boot toe', step: 2 },
    { x: 1, y: -1, z: 2, w: 2, d: 1, h: 3, color: 'black', note: 'Right black 1x2 boot heel brick', step: 2 },
    { x: 1, y: 0, z: 2, w: 2, d: 2, h: 3, color: 'black', shape: 'slope', facing: 'front', note: 'Right black 2x2 sloped boot toe', step: 2 },

    // --- Step 3: Tall Glossy Black Boot Shafts (z=5..10) ---
    { x: -3, y: -1, z: 5, w: 2, d: 2, h: 3, color: 'black', note: 'Left lower black 2x2 boot shaft', step: 3 },
    { x: 1, y: -1, z: 5, w: 2, d: 2, h: 3, color: 'black', note: 'Right lower black 2x2 boot shaft', step: 3 },
    { x: -3, y: -1, z: 8, w: 2, d: 2, h: 3, color: 'black', note: 'Left upper black 2x2 boot shaft', step: 3 },
    { x: 1, y: -1, z: 8, w: 2, d: 2, h: 3, color: 'black', note: 'Right upper black 2x2 boot shaft', step: 3 },

    // --- Step 4: Lower Green Calf Cuffs and Red Holiday Stripes (z=11..14) ---
    { x: -3, y: -1, z: 11, w: 2, d: 2, h: 3, color: 'green', note: 'Left lower green 2x2 holiday calf cuff', step: 4 },
    { x: 1, y: -1, z: 11, w: 2, d: 2, h: 3, color: 'green', note: 'Right lower green 2x2 holiday calf cuff', step: 4 },
    { x: -3, y: -1, z: 14, w: 2, d: 2, h: 1, color: 'red', note: 'Left red 2x2 holiday calf stripe', step: 4 },
    { x: 1, y: -1, z: 14, w: 2, d: 2, h: 1, color: 'red', note: 'Right red 2x2 holiday calf stripe', step: 4 },

    // --- Step 5: Upper Green Holiday Calf Stripes (z=15) ---
    { x: -3, y: -1, z: 15, w: 2, d: 2, h: 1, color: 'green', note: 'Left upper green 2x2 holiday calf stripe', step: 5 },
    { x: 1, y: -1, z: 15, w: 2, d: 2, h: 1, color: 'green', note: 'Right upper green 2x2 holiday calf stripe', step: 5 },

    // --- Step 6: Bright Yellow Soldier Trousers and Hip Bridge (z=16..22) ---
    { x: -3, y: -1, z: 16, w: 2, d: 2, h: 3, color: 'yellow', note: 'Left lower yellow 2x2 trouser brick', step: 6 },
    { x: 1, y: -1, z: 16, w: 2, d: 2, h: 3, color: 'yellow', note: 'Right lower yellow 2x2 trouser brick', step: 6 },
    { x: -3, y: -1, z: 19, w: 2, d: 2, h: 3, color: 'yellow', note: 'Left upper yellow 2x2 trouser brick', step: 6 },
    { x: 1, y: -1, z: 19, w: 2, d: 2, h: 3, color: 'yellow', note: 'Right upper yellow 2x2 trouser brick', step: 6 },
    { x: -3, y: -1, z: 22, w: 6, d: 1, h: 1, color: 'yellow', note: 'Rear yellow 1x6 hip bridge plate', step: 6 },
    { x: -3, y: 0, z: 22, w: 6, d: 1, h: 1, color: 'yellow', note: 'Front yellow 1x6 hip bridge plate', step: 6 },

    // --- Step 7: Lower Red Coat Skirt Sub-Deck (z=23) ---
    { x: -3, y: -2, z: 23, w: 2, d: 4, h: 1, color: 'red', note: 'Left red 2x4 coat under-skirt plate', step: 7 },
    { x: -1, y: -2, z: 23, w: 2, d: 4, h: 1, color: 'red', note: 'Center red 2x4 coat under-skirt plate', step: 7 },
    { x: 1, y: -2, z: 23, w: 2, d: 4, h: 1, color: 'red', note: 'Right red 2x4 coat under-skirt plate', step: 7 },

    // --- Step 8: Flared Red Coat Hem Deck (z=24) ---
    { x: -4, y: -1, z: 24, w: 8, d: 4, h: 1, color: 'red', note: 'Wide flared red 4x8 coat hem plate', step: 8 },
    { x: -3, y: -2, z: 24, w: 6, d: 1, h: 1, color: 'red', note: 'Rear red 1x6 coat tail base plate', step: 8 },

    // --- Step 9: Flared Red Coat Skirt Slopes and Core (z=25..27) ---
    { x: -2, y: -1, z: 25, w: 4, d: 2, h: 3, color: 'red', note: 'Mid red 2x4 coat skirt core brick', step: 9 },
    { x: -2, y: 1, z: 25, w: 4, d: 2, h: 3, color: 'red', note: 'Front red 2x4 coat skirt brick', step: 9 },
    { x: -4, y: -1, z: 25, w: 2, d: 2, h: 3, color: 'red', shape: 'slope', facing: 'left', note: 'Left rear flared red 2x2 coat skirt slope', step: 9 },
    { x: -4, y: 1, z: 25, w: 2, d: 2, h: 3, color: 'red', shape: 'slope', facing: 'left', note: 'Left front flared red 2x2 coat skirt slope', step: 9 },
    { x: 2, y: -1, z: 25, w: 2, d: 2, h: 3, color: 'red', shape: 'slope', facing: 'right', note: 'Right rear flared red 2x2 coat skirt slope', step: 9 },
    { x: 2, y: 1, z: 25, w: 2, d: 2, h: 3, color: 'red', shape: 'slope', facing: 'right', note: 'Right front flared red 2x2 coat skirt slope', step: 9 },

    // --- Step 10: Rear Red Coat Tail Panel (z=25..27) ---
    { x: -3, y: -2, z: 25, w: 1, d: 1, h: 3, color: 'red', note: 'Left rear red 1x1 coat tail corner', step: 10 },
    { x: -2, y: -2, z: 25, w: 4, d: 1, h: 3, color: 'red', note: 'Center rear red 1x4 coat tail brick', step: 10 },
    { x: 2, y: -2, z: 25, w: 1, d: 1, h: 3, color: 'red', note: 'Right rear red 1x1 coat tail corner', step: 10 },

    // --- Step 11: Black Waist Belt Lower and Pearl Gold Buckle (z=28) ---
    { x: -3, y: -2, z: 28, w: 6, d: 1, h: 1, color: 'black', note: 'Rear black 1x6 waist belt lower strip', step: 11 },
    { x: -3, y: -1, z: 28, w: 2, d: 4, h: 1, color: 'black', note: 'Left black 2x4 waist belt lower plate', step: 11 },
    { x: 1, y: -1, z: 28, w: 2, d: 4, h: 1, color: 'black', note: 'Right black 2x4 waist belt lower plate', step: 11 },
    { x: -1, y: -1, z: 28, w: 2, d: 2, h: 1, color: 'gray', note: 'Hidden inner 2x2 waist belt core plate', step: 11 },
    { x: -1, y: 1, z: 28, w: 2, d: 1, h: 1, color: 'gray', note: 'Hidden inner 1x2 behind belt buckle', step: 11 },
    { x: -1, y: 2, z: 28, w: 2, d: 2, h: 1, color: 'pearl_gold', note: 'Gleaming pearl gold 2x2 belt buckle lower plate', step: 11 },

    // --- Step 12: Black Waist Belt Upper and Yellow Buckle Top (z=29) ---
    { x: -3, y: -2, z: 29, w: 6, d: 1, h: 1, color: 'black', note: 'Rear black 1x6 waist belt upper strip', step: 12 },
    { x: -3, y: -1, z: 29, w: 1, d: 4, h: 1, color: 'black', note: 'Outer left black 1x4 waist belt upper strip', step: 12 },
    { x: -2, y: -1, z: 29, w: 1, d: 4, h: 1, color: 'black', note: 'Inner left black 1x4 waist belt upper strip', step: 12 },
    { x: 1, y: -1, z: 29, w: 1, d: 4, h: 1, color: 'black', note: 'Inner right black 1x4 waist belt upper strip', step: 12 },
    { x: 2, y: -1, z: 29, w: 1, d: 4, h: 1, color: 'black', note: 'Outer right black 1x4 waist belt upper strip', step: 12 },
    { x: -1, y: -1, z: 29, w: 2, d: 2, h: 1, color: 'dark_gray', note: 'Hidden inner 2x2 upper waist core plate', step: 12 },
    { x: -1, y: 1, z: 29, w: 2, d: 1, h: 1, color: 'dark_gray', note: 'Hidden inner 1x2 upper buckle backing plate', step: 12 },
    { x: -1, y: 2, z: 29, w: 2, d: 2, h: 1, color: 'yellow', note: 'Bright yellow 2x2 belt buckle upper plate', step: 12 },

    // --- Step 13: Lower Red Jacket Trim Deck (z=30) ---
    { x: -3, y: -2, z: 30, w: 6, d: 2, h: 1, color: 'red', note: 'Rear red 2x6 lower jacket deck plate', step: 13 },
    { x: -3, y: 1, z: 30, w: 6, d: 2, h: 1, color: 'red', note: 'Front red 2x6 lower jacket buckle clamp plate', step: 13 },
    { x: -3, y: 0, z: 30, w: 2, d: 1, h: 1, color: 'red', note: 'Left mid red 1x2 lower jacket trim', step: 13 },
    { x: -1, y: 0, z: 30, w: 2, d: 1, h: 1, color: 'gray', note: 'Hidden center 1x2 lower jacket spacer plate', step: 13 },
    { x: 1, y: 0, z: 30, w: 2, d: 1, h: 1, color: 'red', note: 'Right mid red 1x2 lower jacket trim', step: 13 },

    // --- Step 14: Lower Yellow Jacket Braid Stripe (z=31) ---
    { x: -3, y: -2, z: 31, w: 6, d: 1, h: 1, color: 'red', note: 'Rear red 1x6 jacket back plate', step: 14 },
    { x: -3, y: -1, z: 31, w: 1, d: 4, h: 1, color: 'red', note: 'Left red 1x4 jacket edge plate', step: 14 },
    { x: 2, y: -1, z: 31, w: 1, d: 4, h: 1, color: 'red', note: 'Right red 1x4 jacket edge plate', step: 14 },
    { x: -2, y: -1, z: 31, w: 4, d: 2, h: 1, color: 'gray', note: 'Hidden interior 2x4 lower chest tie plate', step: 14 },
    { x: -2, y: 1, z: 31, w: 4, d: 1, h: 1, color: 'gray', note: 'Hidden interior 1x4 lower chest spacer plate', step: 14 },
    { x: -2, y: 2, z: 31, w: 4, d: 1, h: 1, color: 'yellow', note: 'Lower bright yellow 1x4 chest braid stripe', step: 14 },

    // --- Step 15: Lower Jacket Walls and Sealed Interior Core (z=32..34) ---
    { x: -3, y: -2, z: 32, w: 1, d: 2, h: 3, color: 'red', note: 'Left rear red 1x2 jacket wall brick', step: 15 },
    { x: -3, y: 0, z: 32, w: 1, d: 2, h: 3, color: 'red', note: 'Left front red 1x2 jacket wall brick', step: 15 },
    { x: 2, y: -2, z: 32, w: 1, d: 2, h: 3, color: 'red', note: 'Right rear red 1x2 jacket wall brick', step: 15 },
    { x: 2, y: 0, z: 32, w: 1, d: 2, h: 3, color: 'red', note: 'Right front red 1x2 jacket wall brick', step: 15 },
    { x: -2, y: -2, z: 32, w: 2, d: 1, h: 3, color: 'red', note: 'Back left red 1x2 jacket wall brick', step: 15 },
    { x: 0, y: -2, z: 32, w: 2, d: 1, h: 3, color: 'red', note: 'Back right red 1x2 jacket wall brick', step: 15 },
    { x: -2, y: -1, z: 32, w: 2, d: 2, h: 3, color: 'dark_gray', note: 'Left dark gray 2x2 lower chest core brick', step: 15 },
    { x: 0, y: -1, z: 32, w: 2, d: 2, h: 3, color: 'dark_gray', note: 'Right dark gray 2x2 lower chest core brick', step: 15 },

    // --- Step 16: Lower Brass Jacket Buttons and Front Wall (z=32..34) ---
    { x: -2, y: 1, z: 32, w: 4, d: 1, h: 3, color: 'yellow', note: 'Sealed front interior 1x4 chest core brick', step: 16 },
    { x: -1, y: 2, z: 32, w: 2, d: 1, h: 3, color: 'red', note: 'Center front red 1x2 chest pillar brick', step: 16 },
    { x: -3, y: 2, z: 32, w: 1, d: 1, h: 3, color: 'red', note: 'Left lower red 1x1 jacket front corner', step: 16 },
    { x: -2, y: 2, z: 32, w: 1, d: 1, h: 3, color: 'gray', shape: 'side_stud', facing: 'front', note: 'Lower left brass button side-stud socket', step: 16 },
    { x: -2, y: 3, z: 33, w: 1, d: 1, h: 1, color: 'yellow', shape: 'round', facing: 'front', note: 'Lower left yellow round brass button', step: 16 },
    { x: 1, y: 2, z: 32, w: 1, d: 1, h: 3, color: 'gray', shape: 'side_stud', facing: 'front', note: 'Lower right brass button side-stud socket', step: 16 },
    { x: 1, y: 3, z: 33, w: 1, d: 1, h: 1, color: 'yellow', shape: 'round', facing: 'front', note: 'Lower right yellow round brass button', step: 16 },
    { x: 2, y: 2, z: 32, w: 1, d: 1, h: 3, color: 'red', note: 'Right lower red 1x1 jacket front corner', step: 16 },

    // --- Step 17: Middle Yellow Jacket Braid and Chest Core Deck (z=35) ---
    { x: -3, y: -2, z: 35, w: 6, d: 1, h: 1, color: 'red', note: 'Mid rear red 1x6 jacket tie strip', step: 17 },
    { x: -3, y: -1, z: 35, w: 1, d: 4, h: 1, color: 'red', note: 'Mid left red 1x4 jacket side plate', step: 17 },
    { x: 2, y: -1, z: 35, w: 1, d: 4, h: 1, color: 'red', note: 'Mid right red 1x4 jacket side plate', step: 17 },
    { x: -2, y: -1, z: 35, w: 4, d: 2, h: 1, color: 'dark_gray', note: 'Hidden interior 2x4 mid chest tie plate', step: 17 },
    { x: -2, y: 1, z: 35, w: 4, d: 1, h: 1, color: 'dark_gray', note: 'Hidden interior 1x4 mid chest spacer plate', step: 17 },
    { x: -2, y: 2, z: 35, w: 4, d: 1, h: 1, color: 'yellow', note: 'Middle bright yellow 1x4 chest braid stripe', step: 17 },

    // --- Step 18: Upper Coat ---
    { x: -3, y: 0, z: 36, w: 1, d: 2, h: 3, color: 'red', note: 'Upper left front red 1x2 jacket flank', step: 18 },
    { x: 2, y: 0, z: 36, w: 1, d: 2, h: 3, color: 'red', note: 'Upper right front red 1x2 jacket flank', step: 18 },
    { x: -3, y: -2, z: 36, w: 2, d: 2, h: 3, color: 'red', note: 'Upper left rear red 2x2 coat back corner', step: 18 },
    { x: 1, y: -2, z: 36, w: 2, d: 2, h: 3, color: 'red', note: 'Upper right rear red 2x2 coat back corner', step: 18 },
    { x: -1, y: -2, z: 36, w: 2, d: 1, h: 3, color: 'red', note: 'Center rear red 1x2 upper coat back brick', step: 18 },
    { x: -2, y: 0, z: 36, w: 1, d: 2, h: 3, color: 'dark_gray', note: 'Left inner 1x2 upper chest core brick', step: 18 },
    { x: 1, y: 0, z: 36, w: 1, d: 2, h: 3, color: 'dark_gray', note: 'Right inner 1x2 upper chest core brick', step: 18 },
    { x: -1, y: 0, z: 36, w: 2, d: 2, h: 3, color: 'dark_gray', note: 'Lower 2x2 coat core brick', step: 18 },

    // --- Step 19: The Tip of the Beard ---
    { x: -1, y: -1, z: 36, w: 2, d: 1, h: 3, color: 'dark_gray', note: 'Hidden inner dark gray 1x2 lower neck support brick', step: 19 },
    { x: -3, y: 2, z: 36, w: 1, d: 1, h: 3, color: 'red', note: 'Left upper red 1x1 jacket front corner', step: 19 },
    { x: -2, y: 2, z: 36, w: 1, d: 1, h: 3, color: 'gray', shape: 'side_stud', facing: 'front', note: 'Upper left brass button side-stud socket', step: 19 },
    { x: -2, y: 3, z: 37, w: 1, d: 1, h: 1, color: 'yellow', shape: 'round', facing: 'front', note: 'Upper left yellow round brass button', step: 19 },
    { x: -1, y: 2, z: 36, w: 2, d: 1, h: 3, color: 'white', note: 'Lower white 1x2 beard brick between the buttons', step: 19 },
    { x: 1, y: 2, z: 36, w: 1, d: 1, h: 3, color: 'gray', shape: 'side_stud', facing: 'front', note: 'Upper right brass button side-stud socket', step: 19 },
    { x: 1, y: 3, z: 37, w: 1, d: 1, h: 1, color: 'yellow', shape: 'round', facing: 'front', note: 'Upper right yellow round brass button', step: 19 },
    { x: 2, y: 2, z: 36, w: 1, d: 1, h: 3, color: 'red', note: 'Right upper red 1x1 jacket front corner', step: 19 },

    // --- Step 20: The White Beard ---
    { x: -1, y: 0, z: 39, w: 2, d: 2, h: 3, color: 'dark_gray', note: 'Upper 2x2 coat core brick', step: 20 },
    { x: -1, y: -1, z: 39, w: 2, d: 1, h: 3, color: 'dark_gray', note: 'Hidden inner dark gray 1x2 upper neck support brick', step: 20 },
    { x: -1, y: -2, z: 39, w: 2, d: 1, h: 3, color: 'red', note: 'Center solid red 1x2 rear collar brick', step: 20 },
    { x: -3, y: -2, z: 39, w: 2, d: 4, h: 1, color: 'red', note: 'Left solid red 2x4 upper back lock plate', step: 20 },
    { x: 1, y: -2, z: 39, w: 2, d: 4, h: 1, color: 'red', note: 'Right solid red 2x4 upper back lock plate', step: 20 },
    { x: -3, y: 2, z: 39, w: 2, d: 1, h: 1, color: 'red', note: 'Left crisp red 1x2 front collar plate', step: 20 },
    { x: 1, y: 2, z: 39, w: 2, d: 1, h: 1, color: 'red', note: 'Right crisp red 1x2 front collar plate', step: 20 },
    { x: -1, y: 2, z: 39, w: 2, d: 1, h: 3, color: 'white', note: 'Upper white 1x2 beard brick', step: 20 },

    // --- Step 21: Shoulder Joints ---
    { x: -3, y: 0, z: 40, w: 1, d: 2, h: 1, color: 'dark_gray', shape: 'ball_joint', facing: 'left', tag: 'shoulder-ball-L', note: 'Left dark gray Mixel shoulder ball-joint plate', step: 21 },
    { x: 2, y: 0, z: 40, w: 1, d: 2, h: 1, color: 'dark_gray', shape: 'ball_joint', facing: 'right', tag: 'shoulder-ball-R', note: 'Right dark gray Mixel shoulder ball-joint plate', step: 21 },
    { x: -3, y: -2, z: 40, w: 2, d: 2, h: 1, color: 'yellow', note: 'Left rear golden yellow 2x2 shoulder trim plate', step: 21 },
    { x: 1, y: -2, z: 40, w: 2, d: 2, h: 1, color: 'yellow', note: 'Right rear golden yellow 2x2 shoulder trim plate', step: 21 },
    { x: -2, y: 0, z: 40, w: 1, d: 2, h: 1, color: 'gray', note: 'Left inner 1x2 shoulder spacer plate', step: 21 },
    { x: 1, y: 0, z: 40, w: 1, d: 2, h: 1, color: 'gray', note: 'Right inner 1x2 shoulder spacer plate', step: 21 },

    // --- Step 22: Yellow Trim ---
    { x: -3, y: 2, z: 40, w: 2, d: 1, h: 1, color: 'yellow', note: 'Upper left golden yellow 1x2 shoulder trim', step: 22 },
    { x: 1, y: 2, z: 40, w: 2, d: 1, h: 1, color: 'yellow', note: 'Upper right golden yellow 1x2 shoulder trim', step: 22 },

    // --- Step 23: Shoulder Caps ---
    { x: -3, y: -1, z: 41, w: 2, d: 4, h: 1, color: 'yellow', note: 'Left bright yellow 2x4 shoulder epaulet deck', step: 23 },
    { x: 1, y: -1, z: 41, w: 2, d: 4, h: 1, color: 'yellow', note: 'Right bright yellow 2x4 shoulder epaulet deck', step: 23 },
    { x: -3, y: -2, z: 41, w: 2, d: 1, h: 1, color: 'yellow', note: 'Left rear golden yellow 1x2 shoulder cap', step: 23 },
    { x: 1, y: -2, z: 41, w: 2, d: 1, h: 1, color: 'yellow', note: 'Right rear golden yellow 1x2 shoulder cap', step: 23 },

    // --- Step 24: Arm Sockets ---
    { x: 0, y: 0, z: 0, w: 1, d: 2, h: 1, color: 'dark_gray', shape: 'ball_socket', facing: 'right', tag: 'arm-socket-L', subassembly: 'arm-left', note: 'Left dark gray Mixel shoulder ball-socket', step: 24 },
    { x: 0, y: 0, z: 0, w: 1, d: 2, h: 1, color: 'dark_gray', shape: 'ball_socket', facing: 'left', tag: 'arm-socket-R', subassembly: 'arm-right', note: 'Right dark gray Mixel shoulder ball-socket', step: 24 },

    // --- Step 25: The Chin ---
    { x: -2, y: 1, z: 42, w: 4, d: 1, h: 1, color: 'tan', note: 'Tan 1x4 chin support', step: 25 },
    { x: -2, y: 2, z: 42, w: 4, d: 1, h: 1, color: 'tan', note: 'Tan 1x4 chin strip over the beard', step: 25 },

    // --- Step 26: Behind the Chin ---
    { x: -2, y: -1, z: 42, w: 4, d: 2, h: 1, color: 'tan', note: 'Tan 2x4 rear neck plate', step: 26 },

    // --- Step 27: The Smile ---
    { x: -1, y: -1, z: 43, w: 2, d: 2, h: 1, color: 'black', note: 'Black 2x2 rear support plate', step: 27 },
    { x: -3, y: -1, z: 43, w: 2, d: 4, h: 1, color: 'tan', note: 'Left tan 2x4 lower cheek plate', step: 27 },
    { x: 1, y: -1, z: 43, w: 2, d: 4, h: 1, color: 'tan', note: 'Right tan 2x4 lower cheek plate', step: 27 },
    { x: -1, y: 1, z: 43, w: 2, d: 1, h: 1, color: 'gray', note: 'Inner 1x2 spacer behind the smile', step: 27 },
    { x: -1, y: 2, z: 43, w: 2, d: 1, h: 1, color: 'red', note: 'Thin red 1x2 plate for the smile', step: 27 },

    // --- Step 28: A Row of Teeth ---
    { x: -1, y: -1, z: 44, w: 2, d: 2, h: 1, color: 'black', note: 'Black 2x2 upper support plate', step: 28 },
    { x: -3, y: -1, z: 44, w: 2, d: 4, h: 1, color: 'tan', note: 'Left tan 2x4 cheek and wig shelf plate', step: 28 },
    { x: 1, y: -1, z: 44, w: 2, d: 4, h: 1, color: 'tan', note: 'Right tan 2x4 cheek and wig shelf plate', step: 28 },
    { x: -1, y: 1, z: 44, w: 2, d: 1, h: 1, color: 'gray', note: 'Inner 1x2 spacer behind the teeth', step: 28 },
    { x: -1, y: 2, z: 44, w: 2, d: 1, h: 1, color: 'white', note: 'Thin white 1x2 plate for the teeth', step: 28 },

    // --- Step 29: Behind the Mustache ---
    { x: -2, y: 0, z: 45, w: 4, d: 1, h: 3, color: 'white', note: 'Lower white 1x4 head core brick', step: 29 },
    { x: -2, y: 1, z: 45, w: 4, d: 1, h: 3, color: 'tan', note: 'Lower tan 1x4 inner face backing brick', step: 29 },

    // --- Step 30: Mustache Base ---
    { x: -2, y: 2, z: 45, w: 4, d: 2, h: 1, color: 'black', note: 'Black 2x4 mustache base', step: 30 },

    // --- Step 31: White Curls ---
    { x: -3, y: 2, z: 45, w: 1, d: 1, h: 3, color: 'tan', note: 'Left lower tan 1x1 cheek brick', step: 31 },
    { x: 2, y: 2, z: 45, w: 1, d: 1, h: 3, color: 'tan', note: 'Right lower tan 1x1 cheek brick', step: 31 },
    { x: -3, y: -2, z: 45, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Left rear white 2x2 lower curly wig slope', step: 31 },
    { x: -1, y: -2, z: 45, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Center rear white 2x2 lower curly wig slope', step: 31 },
    { x: 1, y: -2, z: 45, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Right rear white 2x2 lower curly wig slope', step: 31 },
    { x: -4, y: 0, z: 45, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'left', note: 'Left white 2x2 wide lower side wig curl', step: 31 },
    { x: 2, y: 0, z: 45, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'right', note: 'Right white 2x2 wide lower side wig curl', step: 31 },

    // --- Step 32: The Straight Mustache ---
    { x: -2, y: 2, z: 46, w: 4, d: 1, h: 1, color: 'tan', note: 'Tan 1x4 upper lip backing plate', step: 32 },
    { x: -3, y: 3, z: 46, w: 6, d: 1, h: 1, color: 'black', note: 'Straight black 1x6 mustache strip', step: 32 },

    // --- Step 33: Tan Under-Nose Cheek Strip ---
    { x: -2, y: 2, z: 47, w: 4, d: 1, h: 1, color: 'tan', note: 'Clean tan 1x4 under-nose cheek strip', step: 33 },

    // --- Step 34: Mid-Head Lock Deck and Wig Curl Ridge ---
    { x: -3, y: -2, z: 48, w: 2, d: 4, h: 1, color: 'white', note: 'Left white 2x4 mid-wig curl ridge plate', step: 34 },
    { x: -1, y: -2, z: 48, w: 2, d: 4, h: 1, color: 'white', note: 'Center white 2x4 mid-head lock plate', step: 34 },
    { x: 1, y: -2, z: 48, w: 2, d: 4, h: 1, color: 'white', note: 'Right white 2x4 mid-wig curl ridge plate', step: 34 },
    { x: -3, y: 2, z: 48, w: 6, d: 1, h: 1, color: 'tan', note: 'Wide tan 1x6 mid-face tie strip', step: 34 },

    // --- Step 35: Upper Head Core and Tapered Curly White Wig Tier 2 ---
    { x: -2, y: 0, z: 49, w: 4, d: 2, h: 3, color: 'white', note: 'Upper white 2x4 head core brick', step: 35 },
    { x: -2, y: -2, z: 49, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Left rear white 2x2 tapered upper wig curl', step: 35 },
    { x: 0, y: -2, z: 49, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Right rear white 2x2 tapered upper wig curl', step: 35 },
    { x: -3, y: -2, z: 49, w: 1, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Left back corner white 1x2 upper wig curl', step: 35 },
    { x: 2, y: -2, z: 49, w: 1, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Right back corner white 1x2 upper wig curl', step: 35 },
    { x: -3, y: 0, z: 49, w: 1, d: 2, h: 3, color: 'white', note: 'Left vertical white 1x2 upper wig sideburn brick', step: 35 },
    { x: 2, y: 0, z: 49, w: 1, d: 2, h: 3, color: 'white', note: 'Right vertical white 1x2 upper wig sideburn brick', step: 35 },

    // --- Step 36: Expressive White Eyes, Pupils, and Sculpted Tan Nose ---
    { x: -3, y: 2, z: 49, w: 1, d: 1, h: 3, color: 'tan', note: 'Left tan 1x1 upper temple brick', step: 36 },
    { x: -2, y: 2, z: 49, w: 1, d: 1, h: 3, color: 'white', shape: 'side_stud', facing: 'front', note: 'Left white side-stud eye brick', step: 36 },
    { x: -2, y: 3, z: 50, w: 1, d: 1, h: 1, color: 'black', shape: 'round', facing: 'front', note: 'Left glossy black round eye pupil', step: 36 },
    { x: -1, y: 2, z: 49, w: 2, d: 2, h: 3, color: 'tan', shape: 'slope', facing: 'front', note: 'Sculpted protruding tan 2x2 sloped nose', step: 36 },
    { x: 1, y: 2, z: 49, w: 1, d: 1, h: 3, color: 'white', shape: 'side_stud', facing: 'front', note: 'Right white side-stud eye brick', step: 36 },
    { x: 1, y: 3, z: 50, w: 1, d: 1, h: 1, color: 'black', shape: 'round', facing: 'front', note: 'Right glossy black round eye pupil', step: 36 },
    { x: 2, y: 2, z: 49, w: 1, d: 1, h: 3, color: 'tan', note: 'Right tan 1x1 upper temple brick', step: 36 },

    // --- Step 37: Bold Black Eyebrows and Flush Wig Crown ---
    { x: -3, y: 2, z: 52, w: 2, d: 1, h: 1, color: 'black', note: 'Left bold black 1x2 eyebrow plate', step: 37 },
    { x: -1, y: 2, z: 52, w: 2, d: 1, h: 1, color: 'tan', note: 'Center tan 1x2 upper nose bridge plate', step: 37 },
    { x: 1, y: 2, z: 52, w: 2, d: 1, h: 1, color: 'black', note: 'Right bold black 1x2 eyebrow plate', step: 37 },
    { x: -3, y: -1, z: 52, w: 2, d: 1, h: 1, color: 'white', note: 'Left flush rear white 1x2 wig crown strip', step: 37 },
    { x: -1, y: -1, z: 52, w: 2, d: 1, h: 1, color: 'white', note: 'Center flush rear white 1x2 wig crown strip', step: 37 },
    { x: 1, y: -1, z: 52, w: 2, d: 1, h: 1, color: 'white', note: 'Right flush rear white 1x2 wig crown strip', step: 37 },
    { x: -3, y: 0, z: 52, w: 6, d: 2, h: 1, color: 'white', note: 'Mid white 2x6 wig crown plate', step: 37 },

    // --- Step 38: Tan Forehead Strip and Flush Hat Base ---
    { x: -3, y: 2, z: 53, w: 6, d: 1, h: 1, color: 'tan', note: 'Tan 1x6 forehead strip under visor', step: 38 },
    { x: -3, y: -1, z: 53, w: 6, d: 1, h: 1, color: 'white', note: 'Flush rear white 1x6 upper wig cap strip', step: 38 },
    { x: -3, y: 0, z: 53, w: 1, d: 2, h: 1, color: 'white', note: 'Left white 1x2 upper wig side cap', step: 38 },
    { x: -2, y: 0, z: 53, w: 4, d: 2, h: 1, color: 'gray', note: 'Hidden interior 2x4 upper head filler plate', step: 38 },
    { x: 2, y: 0, z: 53, w: 1, d: 2, h: 1, color: 'white', note: 'Right white 1x2 upper wig side cap', step: 38 },

    // --- Step 39: Flush-Back Black Shako Visor Brim ---
    { x: -3, y: -1, z: 54, w: 6, d: 1, h: 1, color: 'black', note: 'Flush rear black 1x6 shako brim base', step: 39 },
    { x: -3, y: 0, z: 54, w: 2, d: 4, h: 1, color: 'black', note: 'Left overhanging black 2x4 shako visor plate', step: 39 },
    { x: -1, y: 0, z: 54, w: 2, d: 4, h: 1, color: 'black', note: 'Center overhanging black 2x4 shako visor plate', step: 39 },
    { x: 1, y: 0, z: 54, w: 2, d: 4, h: 1, color: 'black', note: 'Right overhanging black 2x4 shako visor plate', step: 39 },

    // --- Step 40: Yellow Shako Hatband Lower ---
    { x: -3, y: -1, z: 55, w: 1, d: 4, h: 1, color: 'yellow', note: 'Left yellow 1x4 shako hatband lower strip', step: 40 },
    { x: 2, y: -1, z: 55, w: 1, d: 4, h: 1, color: 'yellow', note: 'Right yellow 1x4 shako hatband lower strip', step: 40 },
    { x: -2, y: 2, z: 55, w: 4, d: 1, h: 1, color: 'yellow', note: 'Front yellow 1x4 shako hatband lower strip', step: 40 },
    { x: -2, y: -1, z: 55, w: 4, d: 1, h: 1, color: 'yellow', note: 'Rear yellow 1x4 shako hatband lower strip', step: 40 },
    { x: -2, y: 0, z: 55, w: 4, d: 2, h: 1, color: 'gray', note: 'Hidden interior 2x4 hatband lower core plate', step: 40 },

    // --- Step 41: Yellow Shako Hatband Upper ---
    { x: -3, y: 1, z: 56, w: 6, d: 2, h: 1, color: 'yellow', note: 'Front yellow 2x6 shako hatband upper plate', step: 41 },
    { x: -3, y: 0, z: 56, w: 6, d: 1, h: 1, color: 'yellow', note: 'Mid yellow 1x6 shako hatband upper strip', step: 41 },
    { x: -3, y: -1, z: 56, w: 6, d: 1, h: 1, color: 'yellow', note: 'Rear yellow 1x6 shako hatband upper strip', step: 41 },

    // --- Step 42: Lower Black Shako Crown ---
    { x: -3, y: -1, z: 57, w: 2, d: 4, h: 3, color: 'black', note: 'Left lower black 2x4 shako crown brick', step: 42 },
    { x: -1, y: -1, z: 57, w: 2, d: 4, h: 3, color: 'black', note: 'Center lower black 2x4 shako crown brick', step: 42 },
    { x: 1, y: -1, z: 57, w: 2, d: 4, h: 3, color: 'black', note: 'Right lower black 2x4 shako crown brick', step: 42 },

    // --- Step 43: Mid Black Shako Crown and Inlaid Gold Crest ---
    { x: -3, y: -1, z: 60, w: 4, d: 2, h: 3, color: 'black', note: 'Back left mid black 2x4 shako crown brick', step: 43 },
    { x: 1, y: -1, z: 60, w: 2, d: 2, h: 3, color: 'black', note: 'Back right mid black 2x2 shako crown brick', step: 43 },
    { x: -3, y: 1, z: 60, w: 2, d: 2, h: 3, color: 'black', note: 'Front left mid black 2x2 shako crown brick', step: 43 },
    { x: 1, y: 1, z: 60, w: 2, d: 2, h: 3, color: 'black', note: 'Front right mid black 2x2 shako crown brick', step: 43 },
    { x: -1, y: 1, z: 60, w: 2, d: 1, h: 3, color: 'black', note: 'Hidden inner 1x2 mid shako core brick', step: 43 },
    { x: -1, y: 2, z: 60, w: 2, d: 1, h: 3, color: 'yellow', note: 'Inlaid golden yellow 1x2 shako front crest brick', step: 43 },

    // --- Step 44: Upper Black Shako Crown and White Plume Stem ---
    { x: -3, y: -1, z: 63, w: 2, d: 4, h: 3, color: 'black', note: 'Left upper black 2x4 shako crown brick', step: 44 },
    { x: 1, y: -1, z: 63, w: 2, d: 4, h: 3, color: 'black', note: 'Right upper black 2x4 shako crown brick', step: 44 },
    { x: -1, y: -1, z: 63, w: 2, d: 2, h: 3, color: 'black', note: 'Rear center upper black 2x2 shako brick', step: 44 },
    { x: -1, y: 1, z: 63, w: 2, d: 1, h: 3, color: 'black', note: 'Inner upper black 1x2 shako lock brick', step: 44 },
    { x: -1, y: 2, z: 63, w: 2, d: 1, h: 3, color: 'white', note: 'Front white 1x2 shako feather plume stem brick', step: 44 },

    // --- Step 45: Tall Upright White Feather Plume and Golden Epaulets ---
    { x: -1, y: 1, z: 66, w: 2, d: 2, h: 3, color: 'white', shape: 'slope', facing: 'back', note: 'Tall upright white 2x2 shako feather plume slope', step: 45 },
    { x: -1, y: 2, z: 69, w: 2, d: 1, h: 1, color: 'white', shape: 'tile', note: 'Smooth white 1x2 upright feather plume cap tile', step: 45 },
    { x: -1, y: 0, z: 1, w: 2, d: 2, h: 3, color: 'yellow', shape: 'slope', facing: 'left', subassembly: 'arm-left', note: 'Left golden yellow 2x2 sloped shoulder epaulet', step: 45 },
    { x: 0, y: 0, z: 1, w: 2, d: 2, h: 3, color: 'yellow', shape: 'slope', facing: 'right', subassembly: 'arm-right', note: 'Right golden yellow 2x2 sloped shoulder epaulet', step: 45 },

    // --- Step 46: Upper Red Soldier Sleeves ---
    { x: -1, y: 0, z: -3, w: 2, d: 2, h: 3, color: 'red', subassembly: 'arm-left', note: 'Left red 2x2 upper sleeve brick', step: 46 },
    { x: 0, y: 0, z: -3, w: 2, d: 2, h: 3, color: 'red', subassembly: 'arm-right', note: 'Right red 2x2 upper sleeve brick', step: 46 },

    // --- Step 47: Mid Red Soldier Sleeves ---
    { x: -1, y: 0, z: -6, w: 2, d: 2, h: 3, color: 'red', subassembly: 'arm-left', note: 'Left red 2x2 mid sleeve brick', step: 47 },
    { x: 0, y: 0, z: -6, w: 2, d: 2, h: 3, color: 'red', subassembly: 'arm-right', note: 'Right red 2x2 mid sleeve brick', step: 47 },

    // --- Step 48: Lower Red Forearm Sleeves ---
    { x: -1, y: 0, z: -9, w: 2, d: 2, h: 3, color: 'red', subassembly: 'arm-left', note: 'Left red 2x2 forearm sleeve brick', step: 48 },
    { x: 0, y: 0, z: -9, w: 2, d: 2, h: 3, color: 'red', subassembly: 'arm-right', note: 'Right red 2x2 forearm sleeve brick', step: 48 },

    // --- Step 49: Crisp White Wrist Cuffs ---
    { x: -1, y: 0, z: -10, w: 2, d: 2, h: 1, color: 'white', subassembly: 'arm-left', note: 'Left crisp white 2x2 wrist cuff plate', step: 49 },
    { x: 0, y: 0, z: -10, w: 2, d: 2, h: 1, color: 'white', subassembly: 'arm-right', note: 'Right crisp white 2x2 wrist cuff plate', step: 49 },

    // --- Step 50: Tan Soldier Palms ---
    { x: -1, y: 0, z: -11, w: 2, d: 2, h: 1, color: 'tan', subassembly: 'arm-left', note: 'Left tan 2x2 soldier hand palm plate', step: 50 },
    { x: 0, y: 0, z: -11, w: 2, d: 2, h: 1, color: 'tan', subassembly: 'arm-right', note: 'Right tan 2x2 soldier hand palm plate', step: 50 },

    // --- Step 51: Sculpted Tan Hand Tips ---
    { x: -1, y: 0, z: -12, w: 1, d: 2, h: 1, color: 'tan', subassembly: 'arm-left', note: 'Left outer tan 1x2 sculpted finger tip plate', step: 51 },
    { x: 1, y: 0, z: -12, w: 1, d: 2, h: 1, color: 'tan', subassembly: 'arm-right', note: 'Right outer tan 1x2 sculpted finger tip plate', step: 51 },
  ],
};
