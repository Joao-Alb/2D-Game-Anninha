import { DEFEAT_FALL_SECONDS } from '../animation.js';

const ARENA_FLOOR_Y = 8;
const ENTRANCE_CAMERA_X = 87;
const FACE_OFF_CAMERA_X = 80;
const AMARU_ARENA_X = 88;
const AMARU_ENTRANCE_SPEED = 4;
const INTRO_CAMERA_X = 84;
const MUNA_CAMERA_X = 82;
const MUNA_ELA_X = 79;
const MUNA_EU_X = 81.2;
const MUNA_AMARU_X = 92.5;
const WOMAN_STOP_X = 77;
const WOMAN_EXIT_X = 64;
const WOMAN_WALK_SPEED = 3.5;
const WOMAN_EXIT_SPEED = 5;
const SUMMIT_CAMERA_X = 90;
const SUMMIT_ELA_X = 94.4;
const SUMMIT_EU_X = 92.6;
const SUMMIT_WALK_SPEED = 6;
const SITTING_POSE = 'sitting';
const STANDING_POSE = 'standing';

const INTRO_PAN_SECONDS = 3;
const INTRO_SUMMIT_HOLD_SECONDS = 0.8;
const CAMERA_PAN_SECONDS = 1.2;
const FACE_OFF_PAN_SECONDS = 0.8;
const CAMERA_RETURN_SECONDS = 1.2;
const INSTANT_SECONDS = 0;
const AMARU_SHAKE_SECONDS = 1;
const MUNA_FADE_SECONDS = 0.6;
const WORRY_HOP_SECONDS = 0.6;
const RECOVERY_HOP_SECONDS = 1;
const SUMMIT_PAN_SECONDS = 1.5;
const CHEER_HOP_SECONDS = 1;
const FADE_IN_SECONDS = 1.5;
const FINALE_FADE_SECONDS = 1.5;

export const level4Intro = [
  { type: 'fade', to: 'black', seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: FADE_IN_SECONDS },
  { type: 'narrate', textKey: 'level4IntroNarrationPeru' },
  { type: 'narrate', textKey: 'level4IntroNarrationAltitude' },
  { type: 'narrate', textKey: 'level4IntroNarrationAir' },
  { type: 'cameraPan', x: INTRO_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'wait', seconds: INTRO_SUMMIT_HOLD_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level4AmaruEntrance = [
  { type: 'cameraPan', x: ENTRANCE_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
  { type: 'setVisible', actorId: 'amaru1', visible: true },
  { type: 'animate', actorId: 'amaru1', animation: 'shake', seconds: AMARU_SHAKE_SECONDS },
  { type: 'narrate', textKey: 'level4AmaruNarration' },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'amaru1', textKey: 'level4AmaruLine' },
      { type: 'moveActor', actorId: 'amaru1', x: AMARU_ARENA_X, speed: AMARU_ENTRANCE_SPEED },
    ],
  },
  { type: 'cameraPan', x: FACE_OFF_CAMERA_X, seconds: FACE_OFF_PAN_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level4MunaRescue = [
  { type: 'fade', to: 'black', seconds: MUNA_FADE_SECONDS },
  { type: 'teleport', actorId: 'ela', x: MUNA_ELA_X, y: ARENA_FLOOR_Y },
  { type: 'teleport', actorId: 'eu', x: MUNA_EU_X, y: ARENA_FLOOR_Y },
  { type: 'teleport', actorId: 'amaru1', x: MUNA_AMARU_X, y: ARENA_FLOOR_Y },
  { type: 'face', actorId: 'ela', target: 'amaru1' },
  { type: 'face', actorId: 'eu', target: 'ela' },
  { type: 'face', actorId: 'amaru1', target: 'ela' },
  { type: 'cameraPan', x: MUNA_CAMERA_X, seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: MUNA_FADE_SECONDS },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'ela', textKey: 'level4MunaElaBreath' },
      { type: 'setPose', actorId: 'ela', pose: SITTING_POSE },
    ],
  },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level4MunaEuWorry' },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: WORRY_HOP_SECONDS },
    ],
  },
  { type: 'setVisible', actorId: 'senhora1', visible: true },
  { type: 'moveActor', actorId: 'senhora1', x: WOMAN_STOP_X, speed: WOMAN_WALK_SPEED },
  { type: 'face', actorId: 'senhora1', target: 'ela' },
  { type: 'say', actorId: 'senhora1', textKey: 'level4MunaWomanOffer' },
  { type: 'narrate', textKey: 'level4MunaNarration' },
  { type: 'restoreLife', target: 'player' },
  { type: 'setPose', actorId: 'ela', pose: STANDING_POSE },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'ela', textKey: 'level4MunaElaBack' },
      { type: 'animate', actorId: 'ela', animation: 'hop', seconds: RECOVERY_HOP_SECONDS },
      { type: 'moveActor', actorId: 'senhora1', x: WOMAN_EXIT_X, speed: WOMAN_EXIT_SPEED },
    ],
  },
  { type: 'setVisible', actorId: 'senhora1', visible: false },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level4Victory = [
  { type: 'wait', seconds: DEFEAT_FALL_SECONDS },
  {
    type: 'parallel',
    steps: [
      { type: 'cameraPan', x: SUMMIT_CAMERA_X, seconds: SUMMIT_PAN_SECONDS },
      { type: 'moveActor', actorId: 'ela', x: SUMMIT_ELA_X, speed: SUMMIT_WALK_SPEED },
      { type: 'moveActor', actorId: 'eu', x: SUMMIT_EU_X, speed: SUMMIT_WALK_SPEED },
    ],
  },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'ela', textKey: 'level4VictoryElaTop' },
      { type: 'animate', actorId: 'ela', animation: 'hop', seconds: CHEER_HOP_SECONDS },
    ],
  },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level4VictoryEuProud' },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: CHEER_HOP_SECONDS },
    ],
  },
  { type: 'fade', to: 'black', seconds: FINALE_FADE_SECONDS },
];
