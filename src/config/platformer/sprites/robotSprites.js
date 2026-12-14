const OUTLINE = '#1c2030';
const METAL = '#8f98ab';
const METAL_LIGHT = '#c4ccdc';
const METAL_DARK = '#555d72';
const RUST = '#a65f38';
const VISOR = '#0d1019';
const EYE_GLOW = '#ffe45c';
const EYE_CORE = '#ffffff';
const ANTENNA_LIGHT = '#ff3b3b';
const ANTENNA_SHINE = '#ff9b9b';
const PANEL_GREEN = '#5cff8a';

const ROBOT_WIDTH = 60;
const ROBOT_HEIGHT = 90;
const LEG_WIDTH = 14;
const LEG_TOP = 74;
const LEG_SHAFT_HEIGHT = 8;
const FOOT_HEIGHT = 8;
const LIFTED_LEG_SHIFT = 2;
const LEFT_LEG_X = 12;
const RIGHT_LEG_X = 34;
const ARM_WIDTH = 8;
const ARM_TOP = 52;
const ARM_HEIGHT = 20;
const CLAW_HEIGHT = 6;
const LEFT_ARM_X = 1;
const RIGHT_ARM_X = 51;
const SHOULDER_TOP = 46;
const SHOULDER_HEIGHT = 8;
const HIP_RECT = [14, 74, 32, 3, METAL_DARK];

const ANTENNA_RECTS = [
  [28, 6, 4, 8, OUTLINE],
  [29, 6, 2, 8, METAL_DARK],
  [26, 0, 8, 6, OUTLINE],
  [27, 1, 6, 4, ANTENNA_LIGHT],
  [28, 1, 2, 2, ANTENNA_SHINE],
];

const HEAD_RECTS = [
  [6, 22, 4, 10, OUTLINE],
  [7, 23, 2, 8, METAL_DARK],
  [50, 22, 4, 10, OUTLINE],
  [51, 23, 2, 8, METAL_DARK],
  [10, 14, 40, 24, OUTLINE],
  [12, 16, 36, 20, METAL],
  [12, 16, 36, 3, METAL_LIGHT],
  [12, 33, 36, 3, METAL_DARK],
  [16, 20, 30, 12, VISOR],
  [22, 22, 9, 8, EYE_GLOW],
  [25, 24, 3, 4, EYE_CORE],
  [35, 22, 9, 8, EYE_GLOW],
  [38, 24, 3, 4, EYE_CORE],
  [24, 33, 14, 2, OUTLINE],
  [24, 38, 12, 4, OUTLINE],
  [26, 38, 8, 4, METAL_DARK],
];

const TORSO_RECTS = [
  [6, 42, 48, 32, OUTLINE],
  [8, 44, 44, 28, METAL],
  [9, 44, 5, 28, METAL_LIGHT],
  [44, 44, 8, 28, METAL_DARK],
  [8, 51, 44, 2, OUTLINE],
  [8, 53, 44, 1, METAL_LIGHT],
  [8, 63, 44, 2, OUTLINE],
  [8, 65, 44, 1, METAL_LIGHT],
  [8, 70, 44, 2, METAL_DARK],
  [22, 55, 16, 6, OUTLINE],
  [24, 56, 12, 4, VISOR],
  [25, 57, 2, 2, ANTENNA_LIGHT],
  [29, 57, 2, 2, EYE_GLOW],
  [33, 57, 2, 2, PANEL_GREEN],
  [38, 45, 8, 5, RUST],
  [12, 67, 6, 3, RUST],
];

function armRects(x, drop) {
  const clawTop = ARM_TOP + ARM_HEIGHT + drop;
  return [
    [x - 1, SHOULDER_TOP, ARM_WIDTH + 2, SHOULDER_HEIGHT, OUTLINE],
    [x, SHOULDER_TOP + 1, ARM_WIDTH, SHOULDER_HEIGHT - 2, METAL_DARK],
    [x, ARM_TOP + drop, ARM_WIDTH, ARM_HEIGHT, OUTLINE],
    [x + 1, ARM_TOP + 1 + drop, ARM_WIDTH - 2, ARM_HEIGHT - 2, METAL],
    [x + 5, ARM_TOP + 1 + drop, 2, ARM_HEIGHT - 2, METAL_DARK],
    [x, clawTop, ARM_WIDTH, CLAW_HEIGHT, OUTLINE],
    [x + 2, clawTop + 2, 4, 4, VISOR],
  ];
}

function legRects(baseX, lift) {
  const x = lift > 0 ? baseX + LIFTED_LEG_SHIFT : baseX;
  const shaftHeight = LEG_SHAFT_HEIGHT - lift;
  const footTop = LEG_TOP + LEG_SHAFT_HEIGHT - lift;
  return [
    [x, LEG_TOP, LEG_WIDTH, shaftHeight, OUTLINE],
    [x + 2, LEG_TOP + 2, 10, shaftHeight - 2, METAL],
    [x + 8, LEG_TOP + 2, 4, shaftHeight - 2, METAL_DARK],
    [x - 2, footTop, LEG_WIDTH + 4, FOOT_HEIGHT, OUTLINE],
    [x, footTop + 2, LEG_WIDTH, 4, METAL_DARK],
    [x, footTop + 2, LEG_WIDTH, 1, METAL],
  ];
}

function buildRobotRects({ leftLegLift, rightLegLift, leftArmDrop, rightArmDrop }) {
  return [
    ...ANTENNA_RECTS,
    ...HEAD_RECTS,
    ...TORSO_RECTS,
    HIP_RECT,
    ...legRects(LEFT_LEG_X, leftLegLift),
    ...legRects(RIGHT_LEG_X, rightLegLift),
    ...armRects(LEFT_ARM_X, leftArmDrop),
    ...armRects(RIGHT_ARM_X, rightArmDrop),
  ];
}

const STEP_A_POSE = { leftLegLift: 0, rightLegLift: 5, leftArmDrop: 4, rightArmDrop: 0 };
const STEP_B_POSE = { leftLegLift: 5, rightLegLift: 0, leftArmDrop: 0, rightArmDrop: 4 };

export const ROBOT_SPRITES = {
  robotStepA: { width: ROBOT_WIDTH, height: ROBOT_HEIGHT, rects: buildRobotRects(STEP_A_POSE) },
  robotStepB: { width: ROBOT_WIDTH, height: ROBOT_HEIGHT, rects: buildRobotRects(STEP_B_POSE) },
};
