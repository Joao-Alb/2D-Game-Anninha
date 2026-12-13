const WIDE_VIEW_OF_GARDEN = {
  position: { x: 2, y: 9, z: 12 },
  lookAt: { x: 2, y: -2, z: -18 },
};
const VIEW_OF_FIRE_PIT = {
  position: { x: 8, y: 5, z: 9 },
  lookAt: { x: 8, y: -1, z: -2 },
};
const VIEW_OF_COUPLE = {
  position: { x: 8, y: 3.4, z: 3.4 },
  lookAt: { x: 8, y: -0.2, z: -4.4 },
};
const VIEW_OF_CALENDAR_ARRIVAL = {
  position: { x: 4, y: 7, z: 8 },
  lookAt: { x: 16, y: 0, z: -16 },
};
const VIEW_OF_CALENDAR_CLOSE = {
  position: { x: 12, y: 4.5, z: 3 },
  lookAt: { x: 20, y: 0.5, z: -6 },
};

const ELA_SEAT = { x: 9.4, z: -4.4 };
const EU_SEAT = { x: 6.6, z: -4.4 };
const CALENDAR_BEHIND_HOUSE_WAYPOINT = { x: 24, z: -28 };
const CALENDAR_LAWN_POINT = { x: 21, z: -6 };
const CALENDAR_ENTRANCE_SPEED = 6;

const CAMERA_CUT_SECONDS = 1;
const CAMERA_RETURN_SECONDS = 1.2;
const PAUSE_AFTER_REFUSAL_SECONDS = 1.5;
const PAUSE_AFTER_SILENCE_SECONDS = 1;
const SILENCE_LINE_SECONDS = 1.8;
const CALENDAR_LINE_SECONDS = 3;

export const level2Intro = [
  { type: 'fade', to: 'black', seconds: 0 },
  { type: 'camera', ...WIDE_VIEW_OF_GARDEN, seconds: 0 },
  { type: 'fade', to: 'clear', seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEuDate' },
  { type: 'say', actorId: 'ela', textKey: 'level2IntroElaPlan' },
  { type: 'camera', ...VIEW_OF_FIRE_PIT, seconds: 1.5 },
  { type: 'say', actorId: 'eu', textKey: 'level2IntroEuSit' },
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
  { type: 'camera', ...VIEW_OF_CALENDAR_ARRIVAL, seconds: CAMERA_CUT_SECONDS },
  { type: 'setVisible', actorId: 'calendario1', visible: true },
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'calendario1', textKey: 'level2CalendarAppears', seconds: CALENDAR_LINE_SECONDS },
      {
        type: 'moveActor',
        actorId: 'calendario1',
        to: CALENDAR_BEHIND_HOUSE_WAYPOINT,
        speed: CALENDAR_ENTRANCE_SPEED,
      },
    ],
  },
  { type: 'moveActor', actorId: 'calendario1', to: CALENDAR_LAWN_POINT, speed: CALENDAR_ENTRANCE_SPEED },
  { type: 'face', actorId: 'calendario1', target: 'ela' },
  { type: 'camera', ...VIEW_OF_CALENDAR_CLOSE, seconds: CAMERA_CUT_SECONDS },
  { type: 'say', actorId: 'eu', textKey: 'level2CalendarEuFight' },
  { type: 'cameraFollow', seconds: CAMERA_RETURN_SECONDS },
];

export const level2CalendarHalfLife = [
  {
    type: 'parallel',
    steps: [
      { type: 'say', actorId: 'calendario1', textKey: 'level2HalfLifeCalendar', seconds: CALENDAR_LINE_SECONDS },
      { type: 'animate', actorId: 'calendario1', animation: 'shake', seconds: 1 },
    ],
  },
  { type: 'say', actorId: 'ela', textKey: 'level2HalfLifeEla' },
  { type: 'say', actorId: 'eu', textKey: 'level2HalfLifeEu' },
];

export const level2Victory = [
  { type: 'wait', seconds: 0.8 },
  {
    type: 'parallel',
    steps: [
      { type: 'animate', actorId: 'calendario1', animation: 'fall', seconds: 0.8 },
      { type: 'animate', actorId: 'eu', animation: 'hop', seconds: 1.2 },
    ],
  },
  { type: 'say', actorId: 'eu', textKey: 'level2VictoryEu' },
  { type: 'say', actorId: 'ela', textKey: 'level2VictoryEla' },
  { type: 'fade', to: 'black', seconds: 1.5 },
];
