import { DEFEAT_FALL_SECONDS } from '../animation.js';
import { FRIEND_IDS, SAUCER_ID, ET_ID, ARENA_FLOOR_Y, SAUCER_HOVER_X, SAUCER_HOVER_Y } from './level6Cast.js';

const INTRO_CAMERA_X = 44;
const ENTRANCE_CAMERA_X = 87;
const FACE_OFF_CAMERA_X = 80;
const SAUCER_SKY_Y = 16;
const SAUCER_DESCENT_SPEED = 5;
const SAUCER_DEPARTURE = { x: 104, y: 26, speed: 7 };
const FINALE_CAMERA_X = 88;
const FINALE_FRIEND_XS = [82.5, 84, 85.5, 87];
const FINALE_EU_X = 89;
const FINALE_ELA_X = 90.5;
const FINALE_LOOK_AT_X = 120;

const INTRO_PAN_SECONDS = 3;
const INTRO_HOLD_SECONDS = 0.8;
const CAMERA_PAN_SECONDS = 1.2;
const FACE_OFF_PAN_SECONDS = 0.8;
const CAMERA_RETURN_SECONDS = 1.2;
const INSTANT_SECONDS = 0;
const ET_HOP_SECONDS = 1;
const FADE_IN_SECONDS = 1.5;
const FINALE_FADE_SECONDS = 1.2;
const CHEER_HOP_SECONDS = 1;

export const level6Intro = [
  { type: 'fade', to: 'black', seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: FADE_IN_SECONDS },
  { type: 'narrate', textKey: 'level6IntroNarrationYear' },
  { type: 'narrate', textKey: 'level6IntroNarrationFriends' },
  { type: 'say', actorId: 'eu', textKey: 'level6IntroEuLegend' },
  { type: 'say', actorId: 'ela', textKey: 'level6IntroElaLegend' },
  { type: 'cameraPan', x: INTRO_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'wait', seconds: INTRO_HOLD_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level6SaucerEntrance = [
  { type: 'cameraPan', x: ENTRANCE_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
  { type: 'teleport', actorId: SAUCER_ID, x: SAUCER_HOVER_X, y: SAUCER_SKY_Y },
  { type: 'setVisible', actorId: SAUCER_ID, visible: true },
  { type: 'moveActor', actorId: SAUCER_ID, x: SAUCER_HOVER_X, y: SAUCER_HOVER_Y, speed: SAUCER_DESCENT_SPEED },
  { type: 'setVisible', actorId: ET_ID, visible: true },
  { type: 'animate', actorId: ET_ID, animation: 'hop', seconds: ET_HOP_SECONDS },
  { type: 'narrate', textKey: 'level6SaucerNarration' },
  { type: 'face', actorId: 'ela', target: ET_ID },
  { type: 'cameraPan', x: FACE_OFF_CAMERA_X, seconds: FACE_OFF_PAN_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

const FRIENDS_ARRIVE = FRIEND_IDS.flatMap((actorId, index) => [
  { type: 'teleport', actorId, x: FINALE_FRIEND_XS[index], y: ARENA_FLOOR_Y },
  { type: 'face', actorId, target: { x: FINALE_LOOK_AT_X } },
]);

const FRIENDS_CHEER = FRIEND_IDS.map((actorId) => ({
  type: 'animate',
  actorId,
  animation: 'hop',
  seconds: CHEER_HOP_SECONDS,
}));

export const level6Victory = [
  { type: 'wait', seconds: DEFEAT_FALL_SECONDS },
  { type: 'moveActor', actorId: SAUCER_ID, x: SAUCER_DEPARTURE.x, y: SAUCER_DEPARTURE.y, speed: SAUCER_DEPARTURE.speed },
  { type: 'setVisible', actorId: SAUCER_ID, visible: false },
  { type: 'say', actorId: 'ela', textKey: 'level6VictoryElaGone' },
  { type: 'fade', to: 'black', seconds: FINALE_FADE_SECONDS },
  ...FRIENDS_ARRIVE,
  { type: 'teleport', actorId: 'eu', x: FINALE_EU_X, y: ARENA_FLOOR_Y },
  { type: 'teleport', actorId: 'ela', x: FINALE_ELA_X, y: ARENA_FLOOR_Y },
  { type: 'face', actorId: 'eu', target: { x: FINALE_LOOK_AT_X } },
  { type: 'face', actorId: 'ela', target: { x: FINALE_LOOK_AT_X } },
  { type: 'cameraPan', x: FINALE_CAMERA_X, seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: FINALE_FADE_SECONDS },
  {
    type: 'parallel',
    steps: [{ type: 'say', actorId: 'eu', textKey: 'level6VictoryEuSunset' }, ...FRIENDS_CHEER],
  },
  { type: 'fade', to: 'black', seconds: FINALE_FADE_SECONDS },
];
