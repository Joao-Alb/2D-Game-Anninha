import { DEFEAT_FALL_SECONDS } from '../animation.js';
import { BANDIT_IDS, CAR_STOP_X } from './level3Cast.js';

const GROUND_Y = 3;
const STREET_CAMERA_X = 40;
const ENTRANCE_CAMERA_X = 88;
const FACE_OFF_CAMERA_X = 76;
const FINALE_CAMERA_X = 83;
const BANDIT_ENTRANCE_SPEED = 6;
const BANDIT_ARENA_XS = [74, 77, 80, 83, 86];
const FINALE_ELA_X = 80.6;
const FINALE_EU_X = 78.8;
const CAR_BRAKE_X = 94;
const AGUNE_MEET_X = 83.4;
const CAR_ENTRY_SPEED = 12;
const CAR_BRAKE_SPEED = 4;

const INTRO_PAN_SECONDS = 2.5;
const INTRO_STREET_HOLD_SECONDS = 0.8;
const CAMERA_PAN_SECONDS = 1.2;
const FACE_OFF_PAN_SECONDS = 0.8;
const CAMERA_RETURN_SECONDS = 1.2;
const INSTANT_SECONDS = 0;
const BANDIT_ROBBERY_SECONDS = 3;
const CHEER_HOP_SECONDS = 1;
const FINALE_FADE_SECONDS = 1.2;
const FADE_IN_SECONDS = 1.5;

export const level3Intro = [
  { type: 'fade', to: 'black', seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: FADE_IN_SECONDS },
  { type: 'narrate', textKey: 'level3IntroNarrationShow' },
  { type: 'narrate', textKey: 'level3IntroNarrationUber' },
  { type: 'narrate', textKey: 'level3IntroNarrationAgune' },
  { type: 'cameraPan', x: STREET_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'wait', seconds: INTRO_STREET_HOLD_SECONDS },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

const BANDIT_APPEARANCES = BANDIT_IDS.map((actorId) => ({ type: 'setVisible', actorId, visible: true }));

const BANDIT_WALKS = BANDIT_IDS.map((actorId, index) => ({
  type: 'moveActor',
  actorId,
  x: BANDIT_ARENA_XS[index],
  speed: BANDIT_ENTRANCE_SPEED,
}));

export const level3BanditEntrance = [
  { type: 'cameraPan', x: ENTRANCE_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
  ...BANDIT_APPEARANCES,
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'bandido1', textKey: 'level3BanditRobbery', seconds: BANDIT_ROBBERY_SECONDS },
      ...BANDIT_WALKS,
    ],
  },
  { type: 'cameraPan', x: FACE_OFF_CAMERA_X, seconds: FACE_OFF_PAN_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level3BanditEuRescue' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level3Victory = [
  { type: 'wait', seconds: DEFEAT_FALL_SECONDS },
  { type: 'say', actorId: 'ela', textKey: 'level3VictoryElaProud' },
  { type: 'fade', to: 'black', seconds: FINALE_FADE_SECONDS },
  { type: 'teleport', actorId: 'ela', x: FINALE_ELA_X, y: GROUND_Y },
  { type: 'teleport', actorId: 'eu', x: FINALE_EU_X, y: GROUND_Y },
  { type: 'face', actorId: 'ela', target: 'carro1' },
  { type: 'face', actorId: 'eu', target: 'carro1' },
  { type: 'setVisible', actorId: 'carro1', visible: true },
  { type: 'cameraPan', x: FINALE_CAMERA_X, seconds: INSTANT_SECONDS },
  { type: 'fade', to: 'clear', seconds: FINALE_FADE_SECONDS },
  { type: 'moveActor', actorId: 'carro1', x: CAR_BRAKE_X, speed: CAR_ENTRY_SPEED },
  { type: 'moveActor', actorId: 'carro1', x: CAR_STOP_X, speed: CAR_BRAKE_SPEED },
  { type: 'setVisible', actorId: 'agune1', visible: true },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'agune1', textKey: 'level3VictoryAguneRide' },
      { type: 'moveActor', actorId: 'agune1', x: AGUNE_MEET_X },
    ],
  },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level3VictoryEuCheer' },
      { type: 'animate', actorId: 'ela', animation: 'hop', seconds: CHEER_HOP_SECONDS },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: CHEER_HOP_SECONDS },
    ],
  },
  { type: 'say', actorId: 'ela', textKey: 'level3VictoryElaCheer' },
  { type: 'fade', to: 'black', seconds: FADE_IN_SECONDS },
];
