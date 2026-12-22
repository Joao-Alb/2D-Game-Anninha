import { DEFEAT_FALL_SECONDS } from '../animation.js';
import {
  GROUND_Y,
  STAGE_X,
  SINGER_ID,
  SABRINA_ID,
  SABRINA_LANDING_X,
  DANCER_IDS,
  DANCER_ARENA_XS,
} from './level7Cast.js';

const INTRO_CAMERA_X = STAGE_X - 2;
const ENTRANCE_CAMERA_X = STAGE_X - 3;
const FACE_OFF_CAMERA_X = 82;
const SABRINA_DESCENT_SPEED = 7;
const DANCER_ENTRANCE_SPEED = 6;

const INTRO_PAN_SECONDS = 3.5;
const INTRO_STAGE_HOLD_SECONDS = 1;
const CAMERA_PAN_SECONDS = 1.2;
const FACE_OFF_PAN_SECONDS = 0.8;
const CAMERA_RETURN_SECONDS = 1.2;
const INSTANT_SECONDS = 0;
const FADE_IN_SECONDS = 1.5;
const SABRINA_HOP_SECONDS = 1;
const CHEER_HOP_SECONDS = 1;
const FINALE_FADE_SECONDS = 1.2;

export const level7Intro = [
  { type: 'fade', to: 'black', seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: FADE_IN_SECONDS },
  { type: 'narrate', textKey: 'level7IntroNarrationShow' },
  { type: 'narrate', textKey: 'level7IntroNarrationReturn' },
  { type: 'cameraPan', x: INTRO_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'wait', seconds: INTRO_STAGE_HOLD_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

const DANCER_APPEARANCES = DANCER_IDS.map((actorId) => ({ type: 'setVisible', actorId, visible: true }));

const DANCER_WALKS = DANCER_IDS.map((actorId, index) => ({
  type: 'moveActor',
  actorId,
  x: DANCER_ARENA_XS[index],
  speed: DANCER_ENTRANCE_SPEED,
}));

export const level7SabrinaEntrance = [
  { type: 'cameraPan', x: ENTRANCE_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
  { type: 'narrate', textKey: 'level7EntranceNarration' },
  { type: 'say', actorId: SINGER_ID, textKey: 'level7SabrinaPlease' },
  { type: 'moveActor', actorId: SINGER_ID, x: SABRINA_LANDING_X, y: GROUND_Y, speed: SABRINA_DESCENT_SPEED },
  { type: 'setVisible', actorId: SINGER_ID, visible: false },
  { type: 'setVisible', actorId: SABRINA_ID, visible: true },
  ...DANCER_APPEARANCES,
  {
    type: 'parallel',
    steps: [{ type: 'animate', actorId: SABRINA_ID, animation: 'hop', seconds: SABRINA_HOP_SECONDS }, ...DANCER_WALKS],
  },
  { type: 'cameraPan', x: FACE_OFF_CAMERA_X, seconds: FACE_OFF_PAN_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level7Victory = [
  { type: 'wait', seconds: DEFEAT_FALL_SECONDS },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'ela', textKey: 'level7VictoryElaBestShow' },
      { type: 'animate', actorId: 'ela', animation: 'hop', seconds: CHEER_HOP_SECONDS },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: CHEER_HOP_SECONDS },
    ],
  },
  { type: 'fade', to: 'black', seconds: FINALE_FADE_SECONDS },
];
