import { TORSO, STEP_A_POSE, STEP_B_POSE } from './beachFigureShape.js';
import { friendSprite } from './beachFriendSprites.js';

const SEQUIN = '#ffe6ff';

const DANCER_OUTFIT = {
  hair: { color: '#1d1520', shine: '#4a3a5e', longBack: true },
  skin: '#c98f68',
  skinShade: '#a8714f',
  top: '#1b1b26',
  topShade: '#0d0d14',
  bottom: '#ff4fb0',
  bottomShade: '#c9367f',
  sleeveRows: 0,
  topRows: 4,
  bottomTop: 18,
  bottomRows: 4,
  bottomInset: -1,
};

const ALT_DANCER_OUTFIT = {
  hair: { color: '#e8c76a', shine: '#fff0a8', longBack: false },
  skin: '#f2c9a5',
  skinShade: '#d1a47f',
  top: '#ff4fb0',
  topShade: '#c9367f',
  bottom: '#1b1b26',
  bottomShade: '#0d0d14',
  sleeveRows: 1,
  topRows: TORSO.height - 1,
  bottomTop: 19,
  bottomRows: 3,
  bottomInset: 0,
};

const SEQUIN_DOTS = [
  [9, 16],
  [12, 15],
  [11, 18],
  [13, 20],
];

function sequinRects() {
  return SEQUIN_DOTS.map(([x, y]) => [x, y, 1, 1, SEQUIN]);
}

function dancerSprite(outfit, pose) {
  const sprite = friendSprite(outfit, pose);
  return { ...sprite, rects: [...sprite.rects, ...sequinRects()] };
}

export const DANCER_SPRITES = {
  dancerStepA: dancerSprite(DANCER_OUTFIT, STEP_A_POSE),
  dancerStepB: dancerSprite(DANCER_OUTFIT, STEP_B_POSE),
  dancerAltStepA: dancerSprite(ALT_DANCER_OUTFIT, STEP_A_POSE),
  dancerAltStepB: dancerSprite(ALT_DANCER_OUTFIT, STEP_B_POSE),
};
