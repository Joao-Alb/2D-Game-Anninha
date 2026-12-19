import { DEFEAT_FALL_SECONDS } from '../animation.js';
import {
  ISA_ID,
  KAYNA_ID,
  RODRIGO_ID,
  DUDA_ID,
  REINALDO_ID,
  DUDA_ROBOT_ID,
  REINALDO_ROBOT_ID,
  ARENA_FLOOR_Y,
  ARENA_FRIEND_XS,
} from './level5Cast.js';

const INTRO_CAMERA_X = 40;
const REVEAL_CAMERA_X = 78;
const VICTORY_CAMERA_X = 74;
const VICTORY_EU_X = 74.3;
const VICTORY_ELA_X = 75.9;
const SPARK_COUNT = 18;
const SPARK_HEIGHT = 0.7;

const INTRO_PAN_SECONDS = 2.5;
const INTRO_HOLD_SECONDS = 0.6;
const CAMERA_RETURN_SECONDS = 1.2;
const INSTANT_SECONDS = 0;
const FADE_IN_SECONDS = 1.5;
const SCENE_FADE_SECONDS = 0.8;
const SHAKE_SECONDS = 1.4;
const HUDDLE_SECONDS = 0.6;
const CHEER_HOP_SECONDS = 1;

export const level5Intro = [
  { type: 'fade', to: 'black', seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: FADE_IN_SECONDS },
  { type: 'narrate', textKey: 'level5IntroNarrationYear' },
  { type: 'narrate', textKey: 'level5IntroNarrationFriends' },
  { type: 'cameraPan', x: INTRO_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'wait', seconds: INTRO_HOLD_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

function sparksAt(actorId) {
  return { type: 'burst', x: ARENA_FRIEND_XS[actorId], y: ARENA_FLOOR_Y + SPARK_HEIGHT, count: SPARK_COUNT, effect: 'sparks' };
}

const FRIENDS_TO_ARENA = [ISA_ID, KAYNA_ID, RODRIGO_ID, DUDA_ID, REINALDO_ID].flatMap((actorId) => [
  { type: 'teleport', actorId, x: ARENA_FRIEND_XS[actorId], y: ARENA_FLOOR_Y },
  { type: 'face', actorId, target: 'ela' },
]);

const ROBOTS_APPEAR = [
  { type: 'setVisible', actorId: DUDA_ID, visible: false },
  { type: 'setVisible', actorId: REINALDO_ID, visible: false },
  { type: 'setVisible', actorId: DUDA_ROBOT_ID, visible: true },
  { type: 'setVisible', actorId: REINALDO_ROBOT_ID, visible: true },
  sparksAt(DUDA_ID),
  sparksAt(REINALDO_ID),
];

export const level5RobotReveal = [
  { type: 'fade', to: 'black', seconds: SCENE_FADE_SECONDS },
  ...FRIENDS_TO_ARENA,
  { type: 'cameraPan', x: REVEAL_CAMERA_X, seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: SCENE_FADE_SECONDS },
  {
    type: 'parallel',
    steps: [
      { type: 'animate', actorId: DUDA_ID, animation: 'shake', seconds: SHAKE_SECONDS },
      { type: 'animate', actorId: REINALDO_ID, animation: 'shake', seconds: SHAKE_SECONDS },
      sparksAt(DUDA_ID),
      sparksAt(REINALDO_ID),
    ],
  },
  { type: 'narrate', textKey: 'level5RevealNarration' },
  { type: 'say', actorId: 'eu', textKey: 'level5RevealEuRobots' },
  { type: 'parallel', steps: ROBOTS_APPEAR },
  { type: 'say', actorId: ISA_ID, speakerNameKey: 'isaKaynaAndRodrigoName', textKey: 'level5RevealFriendsProtect' },
  {
    type: 'parallel',
    steps: [
      { type: 'setPose', actorId: ISA_ID, pose: 'sitting' },
      { type: 'setPose', actorId: KAYNA_ID, pose: 'sitting' },
      { type: 'setPose', actorId: RODRIGO_ID, pose: 'sitting' },
      { type: 'wait', seconds: HUDDLE_SECONDS },
    ],
  },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level5Victory = [
  { type: 'wait', seconds: DEFEAT_FALL_SECONDS },
  { type: 'fade', to: 'black', seconds: SCENE_FADE_SECONDS },
  { type: 'setPose', actorId: ISA_ID, pose: 'standing' },
  { type: 'setPose', actorId: KAYNA_ID, pose: 'standing' },
  { type: 'setPose', actorId: RODRIGO_ID, pose: 'standing' },
  { type: 'teleport', actorId: 'eu', x: VICTORY_EU_X, y: ARENA_FLOOR_Y },
  { type: 'teleport', actorId: 'ela', x: VICTORY_ELA_X, y: ARENA_FLOOR_Y },
  { type: 'face', actorId: ISA_ID, target: 'ela' },
  { type: 'face', actorId: KAYNA_ID, target: 'ela' },
  { type: 'face', actorId: RODRIGO_ID, target: 'ela' },
  { type: 'face', actorId: 'eu', target: ISA_ID },
  { type: 'face', actorId: 'ela', target: ISA_ID },
  { type: 'cameraPan', x: VICTORY_CAMERA_X, seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: SCENE_FADE_SECONDS },
  {
    type: 'parallel',
    steps: [
      { type: 'animate', actorId: ISA_ID, animation: 'hop', seconds: CHEER_HOP_SECONDS },
      { type: 'animate', actorId: KAYNA_ID, animation: 'hop', seconds: CHEER_HOP_SECONDS },
      { type: 'animate', actorId: RODRIGO_ID, animation: 'hop', seconds: CHEER_HOP_SECONDS },
    ],
  },
  { type: 'say', actorId: 'ela', textKey: 'level5VictoryElaFriends' },
  { type: 'fade', to: 'black', seconds: SCENE_FADE_SECONDS },
];
