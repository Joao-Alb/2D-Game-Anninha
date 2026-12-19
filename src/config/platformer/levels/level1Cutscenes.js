const SCREEN_CAMERA_X = 80;
const ENTRANCE_CAMERA_X = 71;
const FACE_OFF_CAMERA_X = 66;
const ROBOT_COLLAPSE_WAIT_SECONDS = 1.4;
const GROUND_Y = 3;
export const ROBOT_EMERGE_X = 76;

const CAMERA_PAN_SECONDS = 1.2;
const FACE_OFF_PAN_SECONDS = 0.8;
const INTRO_PAN_SECONDS = 2.5;
const CAMERA_RETURN_SECONDS = 1.2;
const GROUND_RUMBLE_SECONDS = 1.2;
const ROBOT_EMERGE_SECONDS = 1.4;
const ELA_HOP_SECONDS = 0.8;
const EU_HOP_SECONDS = 1.2;
const RUMBLE_ROCK_COUNT = 10;
const EMERGE_ROCK_COUNT = 36;
const LANDING_ROCK_COUNT = 20;
const VICTORY_FADE_SECONDS = 1.5;

export const level1Intro = [
  { type: 'fade', to: 'black', seconds: 0 },
  { type: 'fade', to: 'clear', seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level1IntroEuFirstMeeting' },
  { type: 'cameraPan', x: SCREEN_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level1IntroEuMoonlight' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

const ROBOT_ROCKS = { type: 'burst', x: ROBOT_EMERGE_X, y: GROUND_Y, effect: 'rocks' };

export const level1RobotEntrance = [
  { type: 'cameraPan', x: ENTRANCE_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
  {
    type: 'parallel',
    steps: [
      { ...ROBOT_ROCKS, count: RUMBLE_ROCK_COUNT },
      { type: 'animate', actorId: 'ela', animation: 'shake', seconds: GROUND_RUMBLE_SECONDS },
      { type: 'animate', actorId: 'eu', animation: 'shake', seconds: GROUND_RUMBLE_SECONDS },
    ],
  },
  { type: 'setVisible', actorId: 'robo1', visible: true },
  {
    type: 'parallel',
    steps: [
      { ...ROBOT_ROCKS, count: EMERGE_ROCK_COUNT },
      { type: 'animate', actorId: 'robo1', animation: 'emerge', seconds: ROBOT_EMERGE_SECONDS },
    ],
  },
  { ...ROBOT_ROCKS, count: LANDING_ROCK_COUNT },
  { type: 'face', actorId: 'robo1', target: 'ela' },
  { type: 'cameraPan', x: FACE_OFF_CAMERA_X, seconds: FACE_OFF_PAN_SECONDS },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'ela', textKey: 'level1IntroElaReaction' },
      { type: 'animate', actorId: 'ela', animation: 'hop', seconds: ELA_HOP_SECONDS },
    ],
  },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level1Victory = [
  { type: 'wait', seconds: ROBOT_COLLAPSE_WAIT_SECONDS },
  { type: 'animate', actorId: 'eu', animation: 'hop', seconds: EU_HOP_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level1VictoryEu' },
  { type: 'say', actorId: 'ela', textKey: 'level1VictoryEla' },
  { type: 'fade', to: 'black', seconds: VICTORY_FADE_SECONDS },
];
