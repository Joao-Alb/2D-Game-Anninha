import { ellipseRects, outlinedRect } from './shapeRects.js';
import { DUDA_HAIR, REINALDO_HAIR, RODRIGO_HAIR, hairBackRects, hairFrontRects } from './beachHairRects.js';
import {
  FIGURE_WIDTH,
  FIGURE_HEIGHT,
  HEAD,
  NECK,
  TORSO,
  ARM,
  BACK_ARM_X,
  FRONT_ARM_X,
  LEG,
  BACK_LEG_X,
  FRONT_LEG_X,
  FOOT,
  FOOT_SHIFT,
  STEP_A_POSE,
  STEP_B_POSE,
} from './beachFigureShape.js';

const OUTLINE = '#2a1a2e';
const EYE = '#1d1520';
const MOUTH = '#8a3a2a';
const SANDAL = '#f2f2f2';

const DUDA_OUTFIT = {
  hair: DUDA_HAIR,
  skin: '#d9a37c',
  skinShade: '#b98260',
  top: '#ff6f61',
  topShade: '#d94f45',
  bottom: '#2ec4b6',
  bottomShade: '#1f9a8e',
  sleeveRows: 0,
  topRows: 4,
  bottomTop: 18,
  bottomRows: 4,
  bottomInset: -2,
};
const REINALDO_OUTFIT = {
  hair: REINALDO_HAIR,
  skin: '#b97a52',
  skinShade: '#965f3d',
  top: '#f2c94c',
  topShade: '#d1a82e',
  bottom: '#3a6fd8',
  bottomShade: '#2a52a8',
  sleeveRows: 2,
  topRows: TORSO.height,
  bottomTop: 19,
  bottomRows: 3,
  bottomInset: 0,
};
export const RODRIGO_OUTFIT = {
  hair: RODRIGO_HAIR,
  skin: '#e2b48c',
  skinShade: '#c0926c',
  top: '#59b36a',
  topShade: '#3f9150',
  bottom: '#f08a3c',
  bottomShade: '#c76a24',
  sleeveRows: 1,
  topRows: TORSO.height - 1,
  bottomTop: 18,
  bottomRows: 4,
  bottomInset: -1,
};

const CROUCH_DROP_ROWS = 5;
const FACE_EYE = [14, 8, 1, 2, EYE];
const FACE_MOUTH = [14, 11, 2, 1, MOUTH];

function legRects(x, lift, outfit) {
  return outlinedRect(x, LEG.y, LEG.width, LEG.height - lift, outfit.skin, OUTLINE);
}

function footRects(x, lift) {
  return outlinedRect(x - FOOT_SHIFT, FOOT.y - lift, FOOT.width, FOOT.height, SANDAL, OUTLINE);
}

function armRects(x, drop, outfit) {
  const arm = outlinedRect(x, ARM.y + drop, ARM.width, ARM.height, outfit.skin, OUTLINE);
  if (outfit.sleeveRows === 0) {
    return arm;
  }
  return [...arm, [x, ARM.y + drop, ARM.width, outfit.sleeveRows, outfit.top]];
}

function torsoRects(outfit) {
  return [
    ...outlinedRect(TORSO.x, TORSO.y, TORSO.width, TORSO.height, outfit.skin, OUTLINE),
    [TORSO.x, TORSO.y, TORSO.width, outfit.topRows, outfit.top],
    [TORSO.x, TORSO.y + outfit.topRows - 1, TORSO.width, 1, outfit.topShade],
  ];
}

function bottomRects(outfit) {
  const x = TORSO.x + outfit.bottomInset;
  const width = TORSO.width - outfit.bottomInset * 2;
  return [
    ...outlinedRect(x, outfit.bottomTop, width, outfit.bottomRows, outfit.bottom, OUTLINE),
    [x, outfit.bottomTop + outfit.bottomRows - 1, width, 1, outfit.bottomShade],
  ];
}

function headRects(outfit) {
  const { centerX, centerY, radiusX, radiusY } = HEAD;
  return [
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, outfit.skin),
    FACE_EYE,
    FACE_MOUTH,
  ];
}

function buildFriendRects(outfit, pose) {
  return [
    ...hairBackRects(outfit.hair),
    ...legRects(BACK_LEG_X, pose.backLegLift, outfit),
    ...legRects(FRONT_LEG_X, pose.frontLegLift, outfit),
    ...footRects(BACK_LEG_X, pose.backLegLift),
    ...footRects(FRONT_LEG_X, pose.frontLegLift),
    ...armRects(BACK_ARM_X, pose.backArmDrop, outfit),
    ...torsoRects(outfit),
    ...bottomRects(outfit),
    ...armRects(FRONT_ARM_X, pose.frontArmDrop, outfit),
    [NECK.x, NECK.y, NECK.width, NECK.height, outfit.skinShade],
    ...headRects(outfit),
    ...hairFrontRects(outfit.hair),
  ];
}

function shiftDown(rects, rows) {
  return rects.map(([x, y, width, height, color]) => [x, y + rows, width, height, color]);
}

function buildCrouchedRects(outfit) {
  const upperBody = [
    ...hairBackRects(outfit.hair),
    ...armRects(BACK_ARM_X, 0, outfit),
    ...torsoRects(outfit),
    ...bottomRects(outfit),
    ...armRects(FRONT_ARM_X, 0, outfit),
    [NECK.x, NECK.y, NECK.width, NECK.height, outfit.skinShade],
    ...headRects(outfit),
    ...hairFrontRects(outfit.hair),
  ];
  return [...shiftDown(upperBody, CROUCH_DROP_ROWS), ...footRects(BACK_LEG_X, 0), ...footRects(FRONT_LEG_X, 0)];
}

export function friendSprite(outfit, pose) {
  return { width: FIGURE_WIDTH, height: FIGURE_HEIGHT, rects: buildFriendRects(outfit, pose) };
}

export const BEACH_FRIEND_SPRITES = {
  dudaStepA: friendSprite(DUDA_OUTFIT, STEP_A_POSE),
  dudaStepB: friendSprite(DUDA_OUTFIT, STEP_B_POSE),
  reinaldoStepA: friendSprite(REINALDO_OUTFIT, STEP_A_POSE),
  reinaldoStepB: friendSprite(REINALDO_OUTFIT, STEP_B_POSE),
  rodrigoStepA: friendSprite(RODRIGO_OUTFIT, STEP_A_POSE),
  rodrigoStepB: friendSprite(RODRIGO_OUTFIT, STEP_B_POSE),
  rodrigoCrouched: { width: FIGURE_WIDTH, height: FIGURE_HEIGHT, rects: buildCrouchedRects(RODRIGO_OUTFIT) },
};
