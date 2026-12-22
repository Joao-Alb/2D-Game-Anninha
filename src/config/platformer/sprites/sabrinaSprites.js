import { outlinedRect } from './shapeRects.js';
import { OUTLINE, SKIN, SKIN_SHADE, HAIR_BACK_RECTS, headRects } from './sabrinaHeadRects.js';

const LIME = '#b4e51f';
const LIME_LIGHT = '#e8ff72';
const LIME_DARK = '#78a80f';
const SILVER = '#dfe4ef';
const SILVER_DARK = '#a3acc2';
const MIC_BODY = '#cfd5e3';
const MIC_HEAD = '#f4f6fc';
const BOOT = '#f1f3f8';
const BOOT_SOLE = '#8c93a8';

const SABRINA_WIDTH = 28;
const SABRINA_HEIGHT = 34;
const BACK_ARM_X = 7;
const FRONT_ARM_X = 20;
const ARM_TOP = 17;
const ARM_WIDTH = 2;
const ARM_HEIGHT = 6;
const BACK_LEG_X = 11;
const FRONT_LEG_X = 16;
const LEG_TOP = 29;
const LEG_WIDTH = 3;
const LEG_HEIGHT = 2;
const BOOT_TOP = 31;
const BOOT_WIDTH = 4;

const SEQUIN_DOTS = [
  [12, 18],
  [14, 18],
  [16, 18],
  [13, 20],
  [15, 20],
  [17, 20],
];

const TOP_RECTS = [
  [10, 16, 10, 7, OUTLINE],
  [11, 17, 8, 5, LIME],
  [11, 21, 8, 1, LIME_DARK],
  ...SEQUIN_DOTS.map(([x, y]) => [x, y, 1, 1, LIME_LIGHT]),
  [11, 22, 8, 1, SKIN],
];

const BELT_STRAND_XS = [10, 12, 14, 16, 18];
const BELT_STRAND_HEIGHTS = [3, 2, 3, 2, 3];
const BELT_SHADOW_HEIGHTS = [1, 2, 1, 2, 1];
const HEM_STRAND_XS = [9, 11, 13, 15, 17, 19];

const SKIRT_RECTS = [
  [9, 23, 12, 5, LIME],
  [9, 27, 12, 1, LIME_DARK],
  [10, 23, 10, 1, SILVER],
  ...BELT_STRAND_XS.map((x, index) => [x, 24, 1, BELT_STRAND_HEIGHTS[index], SILVER]),
  ...BELT_STRAND_XS.map((x, index) => [x + 1, 24, 1, BELT_SHADOW_HEIGHTS[index], SILVER_DARK]),
  ...HEM_STRAND_XS.map((x) => [x, 28, 1, 2, SILVER]),
  ...HEM_STRAND_XS.map((x) => [x + 1, 28, 1, 1, SILVER_DARK]),
  [11, 25, 1, 1, LIME_LIGHT],
  [15, 25, 1, 1, LIME_LIGHT],
  [18, 26, 1, 1, LIME_LIGHT],
];

const SINGING_ARM_RECTS = [
  ...outlinedRect(19, 17, 5, 2, SKIN, OUTLINE),
  ...outlinedRect(22, 13, 2, 5, SKIN, OUTLINE),
  [18, 11, 5, 3, MIC_BODY],
  [17, 10, 3, 4, MIC_HEAD],
  [22, 13, 2, 2, SKIN],
];

const CARRIED_MIC_RECTS = [
  [23, 15, 2, 1, MIC_HEAD],
  [22, 16, 4, 2, MIC_HEAD],
  [23, 18, 2, 1, MIC_HEAD],
  [23, 19, 2, 1, SILVER_DARK],
  [23, 20, 2, 3, MIC_BODY],
];

function carriedArmRects(drop) {
  return [
    ...outlinedRect(FRONT_ARM_X, ARM_TOP + drop, ARM_WIDTH, ARM_HEIGHT, SKIN, OUTLINE),
    ...CARRIED_MIC_RECTS,
    [FRONT_ARM_X + 1, ARM_TOP + ARM_HEIGHT + drop, 3, 2, SKIN],
  ];
}

function backArmRects(drop) {
  return outlinedRect(BACK_ARM_X, ARM_TOP + drop, ARM_WIDTH, ARM_HEIGHT, SKIN, OUTLINE);
}

function legRects(x, lift) {
  return [
    ...outlinedRect(x, LEG_TOP, LEG_WIDTH, LEG_HEIGHT - lift, SKIN, OUTLINE),
    [x - 1, BOOT_TOP - lift, BOOT_WIDTH, 2, BOOT],
    [x - 1, BOOT_TOP + 2 - lift, BOOT_WIDTH + 1, 1, BOOT_SOLE],
  ];
}

function buildSabrinaRects({ backLegLift, frontLegLift, backArmDrop, frontArmDrop, singing }) {
  return [
    ...HAIR_BACK_RECTS,
    ...backArmRects(backArmDrop),
    ...legRects(BACK_LEG_X, backLegLift),
    ...legRects(FRONT_LEG_X, frontLegLift),
    ...TOP_RECTS,
    ...SKIRT_RECTS,
    [13, 15, 3, 2, SKIN_SHADE],
    ...headRects(),
    ...(singing ? SINGING_ARM_RECTS : carriedArmRects(frontArmDrop)),
  ];
}

const STEP_A_POSE = { backLegLift: 0, frontLegLift: 1, backArmDrop: 1, frontArmDrop: 0, singing: false };
const STEP_B_POSE = { backLegLift: 1, frontLegLift: 0, backArmDrop: 0, frontArmDrop: 1, singing: false };
const SINGING_A_POSE = { ...STEP_A_POSE, singing: true };
const SINGING_B_POSE = { ...STEP_B_POSE, singing: true };

function sabrinaSprite(pose) {
  return { width: SABRINA_WIDTH, height: SABRINA_HEIGHT, rects: buildSabrinaRects(pose) };
}

export const SABRINA_SPRITES = {
  sabrinaStepA: sabrinaSprite(STEP_A_POSE),
  sabrinaStepB: sabrinaSprite(STEP_B_POSE),
  sabrinaSingingA: sabrinaSprite(SINGING_A_POSE),
  sabrinaSingingB: sabrinaSprite(SINGING_B_POSE),
};
