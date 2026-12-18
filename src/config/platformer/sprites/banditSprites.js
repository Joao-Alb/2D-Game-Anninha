const OUTLINE = '#0d0d14';
const SKIN = '#f0c49a';
const SKIN_SHADE = '#c98f68';
const BEANIE = '#2b2d42';
const BEANIE_BAND = '#555a86';
const MASK = '#07070b';
const WHITE = '#ffffff';
const MOUTH = '#7a2a2a';
const SHIRT_BLACK = '#262636';
const SHIRT_WHITE = '#f4f4f4';
const PANTS = '#3a3d57';
const PANTS_SHADE = '#2a2c40';
const SHOE = '#0f0f16';
const SOLE = '#6a6e86';
const BELT = '#6b4f2a';
const BUCKLE = '#f0d060';
const SACK = '#c9a46a';
const SACK_SHADE = '#9c7a45';
const SACK_TIE = '#6b4f2a';
const DOLLAR = '#1f7a3e';

const BANDIT_WIDTH = 24;
const BANDIT_HEIGHT = 29;
const STRIPE_HEIGHT = 2;
const LEG_WIDTH = 4;
const LEG_TOP = 23;
const LEG_SHAFT_HEIGHT = 3;
const SHOE_HEIGHT = 3;
const LIFTED_LEG_SHIFT = 1;
const BACK_LEG_X = 9;
const FRONT_LEG_X = 14;
const ARM_WIDTH = 3;
const ARM_TOP = 16;
const SLEEVE_HEIGHT = 4;
const HAND_HEIGHT = 3;
const BACK_ARM_X = 7;
const FRONT_ARM_X = 18;
const ARM_DROP = 1;

function stripeRects(x, y, width, height) {
  const count = Math.ceil(height / STRIPE_HEIGHT);
  return Array.from({ length: count }, (_, index) => {
    const color = index % 2 === 0 ? SHIRT_WHITE : SHIRT_BLACK;
    const stripeHeight = Math.min(STRIPE_HEIGHT, height - index * STRIPE_HEIGHT);
    return [x, y + index * STRIPE_HEIGHT, width, stripeHeight, color];
  });
}

const SACK_RECTS = [
  [2, 10, 4, 3, OUTLINE],
  [3, 11, 2, 1, SACK_SHADE],
  [0, 12, 9, 12, OUTLINE],
  [1, 13, 7, 10, SACK],
  [1, 20, 7, 3, SACK_SHADE],
  [2, 13, 5, 1, SACK_TIE],
  [4, 14, 1, 7, DOLLAR],
  [3, 15, 3, 1, DOLLAR],
  [3, 16, 1, 1, DOLLAR],
  [3, 17, 3, 1, DOLLAR],
  [5, 18, 1, 1, DOLLAR],
  [3, 19, 3, 1, DOLLAR],
];

const TORSO_RECTS = [
  [8, 16, 11, 8, OUTLINE],
  ...stripeRects(9, 16, 9, 6),
  [9, 22, 9, 1, BELT],
  [13, 22, 2, 1, BUCKLE],
];

const BEANIE_RECTS = [
  [8, 0, 9, 1, OUTLINE],
  [7, 1, 11, 1, OUTLINE],
  [6, 2, 13, 5, OUTLINE],
  [8, 1, 9, 1, BEANIE],
  [7, 2, 11, 2, BEANIE],
  [7, 4, 11, 2, BEANIE_BAND],
];

const FACE_RECTS = [
  [7, 6, 12, 10, OUTLINE],
  [8, 7, 10, 8, SKIN],
  [8, 13, 10, 2, SKIN_SHADE],
  [9, 8, 3, 1, MASK],
  [14, 8, 3, 1, MASK],
  [7, 9, 12, 3, MASK],
  [9, 10, 3, 2, WHITE],
  [14, 10, 3, 2, WHITE],
  [11, 10, 1, 2, MASK],
  [16, 10, 1, 2, MASK],
  [16, 12, 2, 1, SKIN_SHADE],
  [11, 13, 5, 1, MOUTH],
  [12, 13, 3, 1, WHITE],
];

function armRects(x, drop) {
  const handTop = ARM_TOP + SLEEVE_HEIGHT + drop;
  return [
    [x - 1, ARM_TOP + drop, ARM_WIDTH + 2, SLEEVE_HEIGHT + 1, OUTLINE],
    ...stripeRects(x, ARM_TOP + 1 + drop, ARM_WIDTH, SLEEVE_HEIGHT - 1),
    [x - 1, handTop, ARM_WIDTH + 2, HAND_HEIGHT, OUTLINE],
    [x, handTop, ARM_WIDTH, HAND_HEIGHT - 1, SKIN],
  ];
}

function legRects(baseX, lift) {
  const x = lift > 0 ? baseX + LIFTED_LEG_SHIFT : baseX;
  const shaftHeight = LEG_SHAFT_HEIGHT - lift;
  const shoeTop = LEG_TOP + shaftHeight;
  return [
    [x - 1, LEG_TOP, LEG_WIDTH + 2, shaftHeight, OUTLINE],
    [x, LEG_TOP, LEG_WIDTH, shaftHeight, PANTS],
    [x + 2, LEG_TOP, 2, shaftHeight, PANTS_SHADE],
    [x - 1, shoeTop, LEG_WIDTH + 3, SHOE_HEIGHT, OUTLINE],
    [x, shoeTop, LEG_WIDTH + 2, 1, SHOE],
    [x, shoeTop + 1, LEG_WIDTH + 2, 1, SOLE],
  ];
}

function buildBanditRects({ backLegLift, frontLegLift, backArmDrop, frontArmDrop }) {
  return [
    ...legRects(BACK_LEG_X, backLegLift),
    ...legRects(FRONT_LEG_X, frontLegLift),
    ...SACK_RECTS,
    ...armRects(BACK_ARM_X, backArmDrop),
    ...TORSO_RECTS,
    ...BEANIE_RECTS,
    ...FACE_RECTS,
    ...armRects(FRONT_ARM_X, frontArmDrop),
  ];
}

const STEP_A_POSE = { backLegLift: 0, frontLegLift: 1, backArmDrop: ARM_DROP, frontArmDrop: 0 };
const STEP_B_POSE = { backLegLift: 1, frontLegLift: 0, backArmDrop: 0, frontArmDrop: ARM_DROP };

export const BANDIT_SPRITES = {
  banditStepA: { width: BANDIT_WIDTH, height: BANDIT_HEIGHT, rects: buildBanditRects(STEP_A_POSE) },
  banditStepB: { width: BANDIT_WIDTH, height: BANDIT_HEIGHT, rects: buildBanditRects(STEP_B_POSE) },
};
