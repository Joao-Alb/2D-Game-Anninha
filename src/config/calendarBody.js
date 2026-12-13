const PAPER_COLOR = 0xf4f1ea;
const HEADER_RED_COLOR = 0xc0392b;
const DARK_METAL_COLOR = 0x2b2b30;
const INK_COLOR = 0x222222;
const RING_ROTATION_X = Math.PI / 2;
const FRONT_FACE_Z = 0.32;

export const CALENDAR_BODY_PARTS = [
  {
    shape: 'box',
    size: { width: 0.7, height: 1, depth: 0.6 },
    offset: { x: -1, y: 0.5, z: 0 },
    color: DARK_METAL_COLOR,
  },
  {
    shape: 'box',
    size: { width: 0.7, height: 1, depth: 0.6 },
    offset: { x: 1, y: 0.5, z: 0 },
    color: DARK_METAL_COLOR,
  },
  {
    shape: 'box',
    size: { width: 4, height: 5, depth: 0.6 },
    offset: { x: 0, y: 3.5, z: 0 },
    color: PAPER_COLOR,
  },
  {
    shape: 'box',
    size: { width: 4.1, height: 1.1, depth: 0.7 },
    offset: { x: 0, y: 5.45, z: 0 },
    color: HEADER_RED_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: 0.18, height: 0.9 },
    offset: { x: -1.1, y: 6, z: 0 },
    rotationX: RING_ROTATION_X,
    color: DARK_METAL_COLOR,
  },
  {
    shape: 'cylinder',
    size: { radius: 0.18, height: 0.9 },
    offset: { x: 1.1, y: 6, z: 0 },
    rotationX: RING_ROTATION_X,
    color: DARK_METAL_COLOR,
  },
  {
    shape: 'label',
    text: '2',
    size: { width: 3.2, height: 2.4 },
    offset: { x: 0, y: 3.6, z: FRONT_FACE_Z },
    color: HEADER_RED_COLOR,
    background: PAPER_COLOR,
  },
  {
    shape: 'label',
    text: 'DE MAIO',
    size: { width: 3.4, height: 0.9 },
    offset: { x: 0, y: 2, z: FRONT_FACE_Z },
    color: INK_COLOR,
    background: PAPER_COLOR,
  },
];
