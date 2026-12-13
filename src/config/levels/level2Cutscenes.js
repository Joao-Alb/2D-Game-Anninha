const WIDE_VIEW_OF_GARDEN = {
  position: { x: 0, y: 18, z: 26 },
  lookAt: { x: 0, y: -8, z: -4 },
};
const VIEW_OF_FIRE_PIT = {
  position: { x: 11.5, y: 5, z: 1.5 },
  lookAt: { x: 11.5, y: -1, z: -9.5 },
};
const VIEW_OF_COUPLE = {
  position: { x: 11.5, y: 3.4, z: -4.1 },
  lookAt: { x: 11.5, y: -0.2, z: -11.9 },
};
const VIEW_OF_CATERPILLAR_ARRIVAL = {
  position: { x: -3, y: 6, z: 7 },
  lookAt: { x: -12, y: 1, z: -8 },
};
const VIEW_OF_CATERPILLAR_CLOSE = {
  position: { x: 9, y: 4, z: -4 },
  lookAt: { x: -1.5, y: 1, z: -3 },
};

const ELA_SEAT = { x: 12.9, z: -11.9 };
const EU_SEAT = { x: 10.1, z: -11.9 };
const CATERPILLAR_BESIDE_HOUSE_WAYPOINT = { x: -13.2, z: -2 };
const CATERPILLAR_LAWN_POINT = { x: -1.5, z: -2 };
const CATERPILLAR_ENTRANCE_SPEED = 6;

const CAMERA_CUT_SECONDS = 1;
const CAMERA_RETURN_SECONDS = 1.2;
const PAUSE_AFTER_REFUSAL_SECONDS = 1.5;
const PAUSE_AFTER_SILENCE_SECONDS = 1;
const SILENCE_LINE_SECONDS = 1.8;

export const level2Intro = [
  { type: 'fade', to: 'black', seconds: 0 },
  { type: 'camera', ...WIDE_VIEW_OF_GARDEN, seconds: 0 },
  { type: 'fade', to: 'clear', seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEuDate' },
  { type: 'say', actorId: 'ela', textKey: 'level2IntroElaCorrection' },
  { type: 'camera', ...VIEW_OF_FIRE_PIT, seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEuSitDown' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level2Proposal = [
  { type: 'teleport', actorId: 'ela', ...ELA_SEAT },
  { type: 'teleport', actorId: 'eu', ...EU_SEAT },
  { type: 'face', actorId: 'ela', target: 'eu' },
  { type: 'face', actorId: 'eu', target: 'ela' },
  { type: 'camera', ...VIEW_OF_COUPLE, seconds: CAMERA_CUT_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level2ProposalEuAsk' },
  { type: 'say', actorId: 'ela', textKey: 'level2ProposalElaNo' },
  { type: 'wait', seconds: PAUSE_AFTER_REFUSAL_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level2ProposalEuSilence', seconds: SILENCE_LINE_SECONDS },
  { type: 'wait', seconds: PAUSE_AFTER_SILENCE_SECONDS },
  { type: 'say', actorId: 'ela', textKey: 'level2ProposalElaAsk' },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level2ProposalEuAccept' },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: 1.2 },
    ],
  },
  { type: 'say', actorId: 'eu', textKey: 'level2ProposalEuMidnight' },
  { type: 'say', actorId: 'ela', textKey: 'level2ProposalElaAgreeDayOne' },
  { type: 'camera', ...VIEW_OF_CATERPILLAR_ARRIVAL, seconds: CAMERA_CUT_SECONDS },
  { type: 'setVisible', actorId: 'taturana1', visible: true },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level2CaterpillarEuRemember' },
      {
        type: 'moveActor',
        actorId: 'taturana1',
        to: CATERPILLAR_BESIDE_HOUSE_WAYPOINT,
        speed: CATERPILLAR_ENTRANCE_SPEED,
      },
    ],
  },
  { type: 'moveActor', actorId: 'taturana1', to: CATERPILLAR_LAWN_POINT, speed: CATERPILLAR_ENTRANCE_SPEED },
  { type: 'face', actorId: 'taturana1', target: 'ela' },
  { type: 'camera', ...VIEW_OF_CATERPILLAR_CLOSE, seconds: CAMERA_CUT_SECONDS },
  { type: 'say', actorId: 'ela', textKey: 'level2CaterpillarElaSize' },
  { type: 'say', actorId: 'eu', textKey: 'level2CaterpillarEuMemory' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level2CaterpillarHalfLife = [
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'ela', textKey: 'level2HalfLifeEla' },
      { type: 'animate', actorId: 'taturana1', animation: 'shake', seconds: 1 },
    ],
  },
  { type: 'say', actorId: 'eu', textKey: 'level2HalfLifeEu' },
];

export const level2Victory = [
  { type: 'wait', seconds: 0.8 },
  {
    type: 'parallel',
    steps: [
      { type: 'animate', actorId: 'taturana1', animation: 'fall', seconds: 0.8 },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: 1.2 },
    ],
  },
  { type: 'say', actorId: 'eu', textKey: 'level2VictoryEu' },
  { type: 'say', actorId: 'ela', textKey: 'level2VictoryEla' },
  { type: 'fade', to: 'black', seconds: 1.5 },
];
