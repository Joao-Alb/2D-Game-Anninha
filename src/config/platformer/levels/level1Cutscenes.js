const SCREEN_CAMERA_X = 80;
const ENTRANCE_CAMERA_X = 84;
const ROBOT_ARENA_X = 72;
const FACE_OFF_CAMERA_X = 66;
const ROBOT_ENTRANCE_SPEED = 6;
const ROBOT_COLLAPSE_WAIT_SECONDS = 1.4;

const CAMERA_PAN_SECONDS = 1.2;
const FACE_OFF_PAN_SECONDS = 0.8;
const INTRO_PAN_SECONDS = 2.5;
const CAMERA_RETURN_SECONDS = 1.2;
const ROBOT_SHAKE_SECONDS = 1;
const ROBOT_TICKET_SECONDS = 3;
const ELA_HOP_SECONDS = 0.8;
const EU_HOP_SECONDS = 1.2;
const HALF_LIFE_SHAKE_SECONDS = 1;
const VICTORY_FADE_SECONDS = 1.5;

export const level1Intro = [
  { type: 'fade', to: 'black', seconds: 0 },
  { type: 'fade', to: 'clear', seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level1IntroEuFirstMeeting' },
  { type: 'cameraPan', x: SCREEN_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level1IntroEuMoonlight' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level1RobotEntrance = [
  { type: 'cameraPan', x: ENTRANCE_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
  { type: 'setVisible', actorId: 'robo1', visible: true },
  { type: 'animate', actorId: 'robo1', animation: 'shake', seconds: ROBOT_SHAKE_SECONDS },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'robo1', textKey: 'level1IntroRoboTicket', seconds: ROBOT_TICKET_SECONDS },
      { type: 'moveActor', actorId: 'robo1', x: ROBOT_ARENA_X, speed: ROBOT_ENTRANCE_SPEED },
    ],
  },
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

export const level1RobotHalfLife = [
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level1RobotHalfLifeEu' },
      { type: 'animate', actorId: 'robo1', animation: 'shake', seconds: HALF_LIFE_SHAKE_SECONDS },
    ],
  },
];

export const level1Victory = [
  { type: 'wait', seconds: ROBOT_COLLAPSE_WAIT_SECONDS },
  { type: 'animate', actorId: 'eu', animation: 'hop', seconds: EU_HOP_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level1VictoryEu' },
  { type: 'say', actorId: 'ela', textKey: 'level1VictoryEla' },
  { type: 'fade', to: 'black', seconds: VICTORY_FADE_SECONDS },
];
