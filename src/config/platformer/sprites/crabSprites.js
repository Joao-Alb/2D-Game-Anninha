import { ellipseRects, outlinedRect } from './shapeRects.js';

const OUTLINE = '#4a0f0f';
const SHELL = '#e03a2f';
const SHELL_LIGHT = '#ff6a50';
const SHELL_SHADE = '#a8231c';
const EYE_WHITE = '#ffffff';
const EYE_PUPIL = '#15101a';

const CRAB_WIDTH = 22;
const CRAB_HEIGHT = 16;
const BODY = { centerX: 11, centerY: 9, radiusX: 7, radiusY: 4 };
const EYE_XS = [8, 13];
const EYE_STALK_TOP = 3;
const EYE_STALK_HEIGHT = 3;
const CLAW = { width: 4, height: 4 };
const CLAW_XS = [1, 17];
const CLAW_ARM = { width: 2, height: 2 };
const LEG_XS = [6, 9, 12, 15];
const LEG_TOP = 13;
const LEG_WIDTH = 1;
const LEG_HEIGHT = 3;
const LEG_LIFT = 1;

function eyeRects(x) {
  return [
    [x, EYE_STALK_TOP + 1, 1, EYE_STALK_HEIGHT, OUTLINE],
    [x - 1, EYE_STALK_TOP - 1, 3, 3, EYE_WHITE],
    [x, EYE_STALK_TOP, 1, 1, EYE_PUPIL],
  ];
}

function clawRects(x, lift) {
  const top = CLAW.height - lift;
  const armX = x < BODY.centerX ? x + CLAW.width - 1 : x - 1;
  return [
    ...outlinedRect(x, top, CLAW.width, CLAW.height, SHELL_LIGHT, OUTLINE),
    [x + 1, top, 2, 1, SHELL_SHADE],
    ...outlinedRect(armX, top + CLAW.height, CLAW_ARM.width, CLAW_ARM.height, SHELL, OUTLINE),
  ];
}

function legRects(x, index, lifted) {
  const liftedHere = lifted === index % 2;
  const lift = liftedHere ? LEG_LIFT : 0;
  return [[x, LEG_TOP, LEG_WIDTH, LEG_HEIGHT - lift, OUTLINE]];
}

function buildCrabRects({ clawLift, liftedLegParity }) {
  const { centerX, centerY, radiusX, radiusY } = BODY;
  return [
    ...LEG_XS.flatMap((x, index) => legRects(x, index, liftedLegParity)),
    ...CLAW_XS.flatMap((x) => clawRects(x, clawLift)),
    ...EYE_XS.flatMap(eyeRects),
    ...ellipseRects(centerX, centerY, radiusX + 1, radiusY + 1, OUTLINE),
    ...ellipseRects(centerX, centerY, radiusX, radiusY, SHELL),
    ...ellipseRects(centerX, centerY + 2, radiusX - 2, radiusY - 2, SHELL_SHADE),
    ...ellipseRects(centerX - 2, centerY - 2, 3, 1, SHELL_LIGHT),
  ];
}

const STEP_A_POSE = { clawLift: 0, liftedLegParity: 0 };
const STEP_B_POSE = { clawLift: 1, liftedLegParity: 1 };

export const CRAB_SPRITES = {
  crabStepA: { width: CRAB_WIDTH, height: CRAB_HEIGHT, rects: buildCrabRects(STEP_A_POSE) },
  crabStepB: { width: CRAB_WIDTH, height: CRAB_HEIGHT, rects: buildCrabRects(STEP_B_POSE) },
};
