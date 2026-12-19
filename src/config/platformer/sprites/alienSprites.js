import { ellipseRects, outlinedRect } from './shapeRects.js';

const OUTLINE = '#10281a';
const SKIN = '#6ed26a';
const SKIN_LIGHT = '#a6f08a';
const SKIN_SHADE = '#3f9a4a';
const EYE = '#0b0b14';
const EYE_SHINE = '#ffffff';
const MOUTH = '#2a6a36';
const SUIT = '#5b4fa0';
const SUIT_LIGHT = '#8b7fd8';
const SUIT_DARK = '#3d3470';
const BOOT = '#2b2450';

const ETZINHO_WIDTH = 20;
const ETZINHO_HEIGHT = 26;
const ETZINHO_HEAD = { centerX: 10, centerY: 13, radiusX: 8, radiusY: 7 };
const ETZINHO_ANTENNA_XS = [4, 13];
const ETZINHO_ANTENNA_TIP_SIZE = 3;
const ETZINHO_ANTENNA_BASE_Y = 1;
const ETZINHO_ANTENNA_STALK_LENGTH = 4;
const ETZINHO_EYES = [
  { x: 4, shineX: 6 },
  { x: 11, shineX: 13 },
];
const ETZINHO_MOUTH = [9, 18, 3, 1, MOUTH];
const ETZINHO_TORSO = { x: 7, y: 21, width: 6, height: 3 };
const ETZINHO_ARM = { y: 21, width: 2, height: 3 };
const ETZINHO_ARM_XS = [4, 14];
const ETZINHO_LEG = { y: 23, width: 3, height: 2 };
const ETZINHO_LEG_XS = [7, 10];

function antennaRects(x, lift) {
  const tipY = ETZINHO_ANTENNA_BASE_Y + lift;
  return [
    [x + 1, tipY + ETZINHO_ANTENNA_TIP_SIZE, 1, ETZINHO_ANTENNA_STALK_LENGTH, OUTLINE],
    ...outlinedRect(x, tipY, ETZINHO_ANTENNA_TIP_SIZE, ETZINHO_ANTENNA_TIP_SIZE, SKIN_LIGHT, OUTLINE),
  ];
}

function etzinhoEyeRects({ x, shineX }) {
  return [
    [x + 1, 11, 3, 1, EYE],
    [x, 12, 5, 3, EYE],
    [x + 1, 15, 3, 1, EYE],
    [shineX, 12, 1, 1, EYE_SHINE],
  ];
}

function etzinhoHeadRects() {
  const { centerX, centerY, radiusX, radiusY } = ETZINHO_HEAD;
  return [
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY + 1, radiusX, radiusY, SKIN_SHADE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, SKIN),
    ...ellipseRects(centerX - 3, centerY - 4, 2, 1, SKIN_LIGHT),
    ...ETZINHO_EYES.flatMap(etzinhoEyeRects),
    ETZINHO_MOUTH,
  ];
}

function etzinhoLimbRects({ backArmDrop, frontArmDrop, backLegLift, frontLegLift }) {
  const [backArmX, frontArmX] = ETZINHO_ARM_XS;
  const [backLegX, frontLegX] = ETZINHO_LEG_XS;
  return [
    ...outlinedRect(backLegX, ETZINHO_LEG.y, ETZINHO_LEG.width, ETZINHO_LEG.height - backLegLift, SKIN_SHADE, OUTLINE),
    ...outlinedRect(frontLegX, ETZINHO_LEG.y, ETZINHO_LEG.width, ETZINHO_LEG.height - frontLegLift, SKIN_SHADE, OUTLINE),
    ...outlinedRect(backArmX, ETZINHO_ARM.y + backArmDrop, ETZINHO_ARM.width, ETZINHO_ARM.height, SKIN_SHADE, OUTLINE),
    ...outlinedRect(frontArmX, ETZINHO_ARM.y + frontArmDrop, ETZINHO_ARM.width, ETZINHO_ARM.height, SKIN_SHADE, OUTLINE),
  ];
}

function buildEtzinhoRects(pose) {
  const [leftAntennaX, rightAntennaX] = ETZINHO_ANTENNA_XS;
  return [
    ...antennaRects(leftAntennaX, pose.antennaLift),
    ...antennaRects(rightAntennaX, pose.antennaLift),
    ...etzinhoLimbRects(pose),
    ...outlinedRect(ETZINHO_TORSO.x, ETZINHO_TORSO.y, ETZINHO_TORSO.width, ETZINHO_TORSO.height, SKIN, OUTLINE),
    ...etzinhoHeadRects(),
  ];
}

const ETZINHO_STEP_A = { antennaLift: 0, backArmDrop: 1, frontArmDrop: 0, backLegLift: 0, frontLegLift: 1 };
const ETZINHO_STEP_B = { antennaLift: 1, backArmDrop: 0, frontArmDrop: 1, backLegLift: 1, frontLegLift: 0 };

const ET_WIDTH = 44;
const ET_HEIGHT = 60;
const ET_HEAD = { centerX: 22, centerY: 19, radiusX: 19, radiusY: 17 };
const ET_EYES = [
  { centerX: 13, centerY: 21, shineX: 10 },
  { centerX: 31, centerY: 21, shineX: 28 },
];
const ET_EYE_RADIUS = { x: 7, y: 6 };
const ET_MOUTH = [18, 31, 8, 1, MOUTH];
const ET_NOSTRILS = [
  [21, 27, 1, 1, MOUTH],
  [23, 27, 1, 1, MOUTH],
];
const ET_NECK = { x: 19, y: 35, width: 6, height: 3 };
const ET_TORSO = { x: 14, y: 37, width: 16, height: 13 };
const ET_CHEST_PANEL = [18, 40, 8, 6, SUIT_LIGHT];
const ET_BELT = [14, 47, 16, 2, SUIT_DARK];
const ET_ARM = { y: 38, width: 5, height: 11 };
const ET_ARM_XS = [8, 31];
const ET_LEG = { y: 50, width: 6, height: 6 };
const ET_LEG_XS = [15, 23];
const ET_BOOT = { y: 56, width: 8, height: 3 };
const ET_BOOT_SHIFT = 1;

function etEyeRects({ centerX, centerY, shineX }) {
  return [
    ...ellipseRects(centerX, centerY, ET_EYE_RADIUS.x, ET_EYE_RADIUS.y, EYE),
    [shineX, centerY - 3, 2, 2, EYE_SHINE],
  ];
}

function etHeadRects() {
  const { centerX, centerY, radiusX, radiusY } = ET_HEAD;
  return [
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY + 1, radiusX, radiusY, SKIN_SHADE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, SKIN),
    ...ellipseRects(centerX - 6, centerY - 10, 6, 2, SKIN_LIGHT),
    ...ET_EYES.flatMap(etEyeRects),
    ...ET_NOSTRILS,
    ET_MOUTH,
  ];
}

function etLimbRects({ backArmDrop, frontArmDrop, backLegLift, frontLegLift }) {
  const [backArmX, frontArmX] = ET_ARM_XS;
  const [backLegX, frontLegX] = ET_LEG_XS;
  return [
    ...outlinedRect(backLegX, ET_LEG.y, ET_LEG.width, ET_LEG.height - backLegLift, SUIT_DARK, OUTLINE),
    ...outlinedRect(frontLegX, ET_LEG.y, ET_LEG.width, ET_LEG.height - frontLegLift, SUIT_DARK, OUTLINE),
    ...outlinedRect(backLegX - ET_BOOT_SHIFT, ET_BOOT.y - backLegLift, ET_BOOT.width, ET_BOOT.height, BOOT, OUTLINE),
    ...outlinedRect(frontLegX - ET_BOOT_SHIFT, ET_BOOT.y - frontLegLift, ET_BOOT.width, ET_BOOT.height, BOOT, OUTLINE),
    ...outlinedRect(backArmX, ET_ARM.y + backArmDrop, ET_ARM.width, ET_ARM.height, SKIN_SHADE, OUTLINE),
    ...outlinedRect(frontArmX, ET_ARM.y + frontArmDrop, ET_ARM.width, ET_ARM.height, SKIN_SHADE, OUTLINE),
  ];
}

function buildEtRects(pose) {
  return [
    ...etLimbRects(pose),
    ...outlinedRect(ET_NECK.x, ET_NECK.y, ET_NECK.width, ET_NECK.height, SKIN_SHADE, OUTLINE),
    ...outlinedRect(ET_TORSO.x, ET_TORSO.y, ET_TORSO.width, ET_TORSO.height, SUIT, OUTLINE),
    ET_CHEST_PANEL,
    ET_BELT,
    ...etHeadRects(),
  ];
}

const ET_STEP_A = { backArmDrop: 2, frontArmDrop: 0, backLegLift: 0, frontLegLift: 2 };
const ET_STEP_B = { backArmDrop: 0, frontArmDrop: 2, backLegLift: 2, frontLegLift: 0 };

export const ALIEN_SPRITES = {
  etzinhoStepA: { width: ETZINHO_WIDTH, height: ETZINHO_HEIGHT, rects: buildEtzinhoRects(ETZINHO_STEP_A) },
  etzinhoStepB: { width: ETZINHO_WIDTH, height: ETZINHO_HEIGHT, rects: buildEtzinhoRects(ETZINHO_STEP_B) },
  etStepA: { width: ET_WIDTH, height: ET_HEIGHT, rects: buildEtRects(ET_STEP_A) },
  etStepB: { width: ET_WIDTH, height: ET_HEIGHT, rects: buildEtRects(ET_STEP_B) },
};
