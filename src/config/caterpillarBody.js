const GREEN_COLOR = 0x58b13a;
const YELLOW_COLOR = 0xe6c93a;
const SPINE_COLOR = 0xf08a24;
const EYE_WHITE_COLOR = 0xffffff;
const PUPIL_COLOR = 0x111111;

const SEGMENT_RADIUS = 1.1;
const HEAD_RADIUS = 1.4;
const SPINE_RADIUS = 0.1;
const SPINE_HEIGHT = 0.8;
const SPINE_SIDE_OFFSET = 0.45;
const SPINE_CENTER_Y = 2.45;
const EYE_RADIUS = 0.4;
const PUPIL_RADIUS = 0.2;
const HEAD_Z = 2.7;

export const CATERPILLAR_BODY_PARTS = [
  {
    shape: 'sphere',
    size: { radius: SEGMENT_RADIUS },
    offset: { x: 0, y: SEGMENT_RADIUS, z: -2.95 },
    color: GREEN_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: SEGMENT_RADIUS },
    offset: { x: 0, y: SEGMENT_RADIUS, z: -1.9 },
    color: YELLOW_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: SEGMENT_RADIUS },
    offset: { x: 0, y: SEGMENT_RADIUS, z: -0.85 },
    color: GREEN_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: SEGMENT_RADIUS },
    offset: { x: 0, y: SEGMENT_RADIUS, z: 0.2 },
    color: YELLOW_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: SEGMENT_RADIUS },
    offset: { x: 0, y: SEGMENT_RADIUS, z: 1.25 },
    color: GREEN_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: HEAD_RADIUS },
    offset: { x: 0, y: HEAD_RADIUS, z: HEAD_Z },
    color: YELLOW_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: EYE_RADIUS },
    offset: { x: -0.56, y: 1.89, z: 3.89 },
    color: EYE_WHITE_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: EYE_RADIUS },
    offset: { x: 0.56, y: 1.89, z: 3.89 },
    color: EYE_WHITE_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: PUPIL_RADIUS },
    offset: { x: -0.69, y: 2, z: 4.17 },
    color: PUPIL_COLOR,
  },
  {
    shape: 'sphere',
    size: { radius: PUPIL_RADIUS },
    offset: { x: 0.69, y: 2, z: 4.17 },
    color: PUPIL_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: -SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: -2.95 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: -2.95 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: -SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: -1.9 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: -1.9 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: -SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: -0.85 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: -0.85 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: -SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: 0.2 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: 0.2 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: -SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: 1.25 },
    color: SPINE_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: SPINE_RADIUS, height: SPINE_HEIGHT },
    offset: { x: SPINE_SIDE_OFFSET, y: SPINE_CENTER_Y, z: 1.25 },
    color: SPINE_COLOR,
  },
];
