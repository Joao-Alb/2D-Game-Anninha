const GROUND_Y = 3;
const ELA_SEAT = { x: 81, y: GROUND_Y };
const EU_SEAT = { x: 79.2, y: GROUND_Y };
const BENCHES_CAMERA_X = 80.5;
const INTRO_BENCHES_CAMERA_X = 76;
const CATERPILLAR_ARRIVAL_CAMERA_X = 72;
const CATERPILLAR_OFFSCREEN = { x: 52, y: GROUND_Y };
const CATERPILLAR_LAWN_X = 66;
const CATERPILLAR_BESIDE_SCREEN_X = 60;
const CATERPILLAR_ENTRANCE_SPEED = 6;

const CAMERA_PAN_SECONDS = 1;
const INTRO_PAN_SECONDS = 2;
const CAMERA_RETURN_SECONDS = 1.2;
const PAUSE_AFTER_REFUSAL_SECONDS = 1.5;
const PAUSE_AFTER_SILENCE_SECONDS = 1;
const SILENCE_LINE_SECONDS = 1.8;

export const level2Intro = [
  { type: 'fade', to: 'black', seconds: 0 },
  { type: 'fade', to: 'clear', seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEuDate' },
  { type: 'say', actorId: 'ela', textKey: 'level2IntroElaCorrection' },
  { type: 'cameraPan', x: INTRO_BENCHES_CAMERA_X, seconds: INTRO_PAN_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEuSitDown' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level2Proposal = [
  { type: 'teleport', actorId: 'ela', ...ELA_SEAT },
  { type: 'teleport', actorId: 'eu', ...EU_SEAT },
  { type: 'face', actorId: 'ela', target: 'eu' },
  { type: 'face', actorId: 'eu', target: 'ela' },
  { type: 'cameraPan', x: BENCHES_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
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
  { type: 'cameraPan', x: CATERPILLAR_ARRIVAL_CAMERA_X, seconds: CAMERA_PAN_SECONDS },
  { type: 'teleport', actorId: 'taturana1', ...CATERPILLAR_OFFSCREEN },
  { type: 'setVisible', actorId: 'taturana1', visible: true },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'eu', textKey: 'level2CaterpillarEuRemember' },
      {
        type: 'moveActor',
        actorId: 'taturana1',
        x: CATERPILLAR_BESIDE_SCREEN_X,
        speed: CATERPILLAR_ENTRANCE_SPEED,
      },
    ],
  },
  { type: 'moveActor', actorId: 'taturana1', x: CATERPILLAR_LAWN_X, speed: CATERPILLAR_ENTRANCE_SPEED },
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
