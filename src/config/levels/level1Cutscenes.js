const SCREEN_FRONT_CAMERA = {
  position: { x: 0, y: 7, z: 2 },
  lookAt: { x: 0, y: 9, z: -22 },
};
const CAMERA_RETURN_SECONDS = 1.2;
const ENTRANCE_WAYPOINT_LEFT_BEHIND_SCREEN = { x: -20, z: -28 };
const ENTRANCE_WAYPOINT_LEFT_OF_SCREEN = { x: -20, z: -15 };
const ENTRANCE_FINAL_POINT = { x: 0, z: -16 };
const ROBOT_ENTRANCE_SPEED = 6;

export const level1Intro = [
  { type: 'fade', to: 'black', seconds: 0 },
  { type: 'camera', ...SCREEN_FRONT_CAMERA },
  { type: 'fade', to: 'clear', seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level1IntroEuFirstMeeting' },
  { type: 'say', actorId: 'eu', textKey: 'level1IntroEuMoonlight' },
  { type: 'setVisible', actorId: 'robo', visible: true },
  { type: 'animate', actorId: 'robo', animation: 'shake', seconds: 1 },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'robo', textKey: 'level1IntroRoboTicket', seconds: 3 },
      { type: 'moveActor', actorId: 'robo', to: ENTRANCE_WAYPOINT_LEFT_BEHIND_SCREEN, speed: ROBOT_ENTRANCE_SPEED },
    ],
  },
  { type: 'moveActor', actorId: 'robo', to: ENTRANCE_WAYPOINT_LEFT_OF_SCREEN, speed: ROBOT_ENTRANCE_SPEED },
  { type: 'moveActor', actorId: 'robo', to: ENTRANCE_FINAL_POINT, speed: ROBOT_ENTRANCE_SPEED },
  { type: 'face', actorId: 'robo', target: 'ela' },
  { type: 'animate', actorId: 'ela', animation: 'jump', seconds: 0.5 },
  { type: 'say', actorId: 'ela', textKey: 'level1IntroElaReaction' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level1RobotHalfLife = [
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level1RobotHalfLifeEu' },
      { type: 'animate', actorId: 'robo', animation: 'shake', seconds: 1 },
    ],
  },
];

export const level1Victory = [
  { type: 'wait', seconds: 0.8 },
  {
    type: 'parallel',
    steps: [
      { type: 'animate', actorId: 'robo', animation: 'fall', seconds: 0.6 },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: 1.2 },
    ],
  },
  { type: 'say', actorId: 'eu', textKey: 'level1VictoryEu' },
  { type: 'say', actorId: 'ela', textKey: 'level1VictoryEla' },
  { type: 'fade', to: 'black', seconds: 1.5 },
];
