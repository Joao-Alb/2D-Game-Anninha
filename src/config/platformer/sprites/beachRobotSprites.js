import { outlinedRect } from './shapeRects.js';
import { DUDA_HAIR, REINALDO_HAIR, hairBackRects, hairFrontRects } from './beachHairRects.js';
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

const OUTLINE = '#1b1f26';
const METAL = '#a3acb6';
const METAL_LIGHT = '#d3dae1';
const METAL_SHADE = '#747e8a';
const JOINT = '#4a525c';
const VISOR_GLOW = '#ff2a2a';
const VISOR_DARK = '#6a0f12';
const LED_GREEN = '#5df08a';
const FOOT_METAL = '#3d444d';

const HEAD_BOX = { x: HEAD.centerX - HEAD.radiusX, y: HEAD.centerY - HEAD.radiusY, width: HEAD.radiusX * 2 + 1, height: HEAD.radiusY * 2 + 1 };
const VISOR = { x: 9, y: 7, width: 8, height: 3 };
const GRILLE = { x: 12, y: 11, width: 4, height: 1 };
const RIVET_XS = [HEAD_BOX.x + 1, HEAD_BOX.x + HEAD_BOX.width - 2];
const RIVET_Y = HEAD_BOX.y + 2;
const CHEST_PANEL = { x: TORSO.x + 1, y: TORSO.y + 2, width: 5, height: 4 };
const LED = { x: CHEST_PANEL.x + 1, y: CHEST_PANEL.y + 1, size: 1 };

function legRects(x, lift) {
  return outlinedRect(x, LEG.y, LEG.width, LEG.height - lift, METAL_SHADE, OUTLINE);
}

function footRects(x, lift) {
  return outlinedRect(x - FOOT_SHIFT, FOOT.y - lift, FOOT.width, FOOT.height, FOOT_METAL, OUTLINE);
}

function armRects(x, drop) {
  return [
    ...outlinedRect(x, ARM.y + drop, ARM.width, ARM.height, METAL, OUTLINE),
    [x, ARM.y + drop + 2, ARM.width, 1, JOINT],
  ];
}

function torsoRects() {
  return [
    ...outlinedRect(TORSO.x, TORSO.y, TORSO.width, TORSO.height, METAL, OUTLINE),
    [TORSO.x, TORSO.y, TORSO.width, 1, METAL_LIGHT],
    [TORSO.x, TORSO.y + TORSO.height - 1, TORSO.width, 1, METAL_SHADE],
    ...outlinedRect(CHEST_PANEL.x, CHEST_PANEL.y, CHEST_PANEL.width, CHEST_PANEL.height, METAL_SHADE, OUTLINE),
    [LED.x, LED.y, LED.size, LED.size, LED_GREEN],
    [LED.x + 2, LED.y + 1, LED.size, LED.size, VISOR_GLOW],
  ];
}

function headRects() {
  return [
    ...outlinedRect(HEAD_BOX.x, HEAD_BOX.y, HEAD_BOX.width, HEAD_BOX.height, METAL, OUTLINE),
    [HEAD_BOX.x, HEAD_BOX.y + HEAD_BOX.height - 1, HEAD_BOX.width, 1, METAL_SHADE],
    ...RIVET_XS.map((x) => [x, RIVET_Y, 1, 1, JOINT]),
    [VISOR.x - 1, VISOR.y - 1, VISOR.width + 2, VISOR.height + 2, OUTLINE],
    [VISOR.x, VISOR.y, VISOR.width, VISOR.height, VISOR_DARK],
    [VISOR.x + 1, VISOR.y + 1, VISOR.width - 2, 1, VISOR_GLOW],
    [GRILLE.x, GRILLE.y, GRILLE.width, GRILLE.height, JOINT],
  ];
}

function buildRobotRects(hair, pose) {
  return [
    ...hairBackRects(hair),
    ...legRects(BACK_LEG_X, pose.backLegLift),
    ...legRects(FRONT_LEG_X, pose.frontLegLift),
    ...footRects(BACK_LEG_X, pose.backLegLift),
    ...footRects(FRONT_LEG_X, pose.frontLegLift),
    ...armRects(BACK_ARM_X, pose.backArmDrop),
    ...torsoRects(),
    ...armRects(FRONT_ARM_X, pose.frontArmDrop),
    [NECK.x, NECK.y, NECK.width, NECK.height, JOINT],
    ...headRects(),
    ...hairFrontRects(hair),
  ];
}

function robotSprite(hair, pose) {
  return { width: FIGURE_WIDTH, height: FIGURE_HEIGHT, rects: buildRobotRects(hair, pose) };
}

export const BEACH_ROBOT_SPRITES = {
  roboDudaStepA: robotSprite(DUDA_HAIR, STEP_A_POSE),
  roboDudaStepB: robotSprite(DUDA_HAIR, STEP_B_POSE),
  roboReinaldoStepA: robotSprite(REINALDO_HAIR, STEP_A_POSE),
  roboReinaldoStepB: robotSprite(REINALDO_HAIR, STEP_B_POSE),
};
