const JUCARA_TRUNK_COLOR = 0x4b4a3c;
const JUCARA_LEAF_COLOR = 0x1f5a2c;
const FERN_TRUNK_COLOR = 0x4a3a28;
const FERN_LEAF_COLOR = 0x2f7a35;

const CROSSED_FROND_ROTATION = Math.PI / 2;
const JUCARA_FROND_ROTATION = 0.3;
const FERN_FROND_TILT = -0.55;
const FERN_THIRD_TURN = (Math.PI * 2) / 3;
const FERN_TWO_THIRDS_TURN = (Math.PI * 4) / 3;

export const FOREST_PALM_PREFABS = {
  jucara: [
    {
      shape: 'cylinder',
      size: { radius: 0.2, height: 9 },
      offset: { x: 0, y: 4.5, z: 0 },
      color: JUCARA_TRUNK_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 1.2, height: 0.12, depth: 6 },
      offset: { x: 0, y: 9.1, z: 0 },
      rotationY: JUCARA_FROND_ROTATION,
      color: JUCARA_LEAF_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 1.2, height: 0.12, depth: 6 },
      offset: { x: 0, y: 9.2, z: 0 },
      rotationY: JUCARA_FROND_ROTATION + CROSSED_FROND_ROTATION,
      color: JUCARA_LEAF_COLOR,
      solid: false,
    },
  ],
  jucaraShort: [
    {
      shape: 'cylinder',
      size: { radius: 0.18, height: 5.5 },
      offset: { x: 0, y: 2.75, z: 0 },
      color: JUCARA_TRUNK_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 1, height: 0.12, depth: 4.8 },
      offset: { x: 0, y: 5.6, z: 0 },
      rotationY: JUCARA_FROND_ROTATION,
      color: JUCARA_LEAF_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 1, height: 0.12, depth: 4.8 },
      offset: { x: 0, y: 5.7, z: 0 },
      rotationY: JUCARA_FROND_ROTATION + CROSSED_FROND_ROTATION,
      color: JUCARA_LEAF_COLOR,
      solid: false,
    },
  ],
  giantFern: [
    {
      shape: 'cylinder',
      size: { radius: 0.28, height: 2.6 },
      offset: { x: 0, y: 1.3, z: 0 },
      color: FERN_TRUNK_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.9, height: 0.1, depth: 3.4 },
      offset: { x: 0, y: 3.5, z: 1.45 },
      rotationX: FERN_FROND_TILT,
      color: FERN_LEAF_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.9, height: 0.1, depth: 3.4 },
      offset: { x: 1.26, y: 3.5, z: -0.73 },
      rotationX: FERN_FROND_TILT,
      rotationY: FERN_THIRD_TURN,
      color: FERN_LEAF_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.9, height: 0.1, depth: 3.4 },
      offset: { x: -1.26, y: 3.5, z: -0.73 },
      rotationX: FERN_FROND_TILT,
      rotationY: FERN_TWO_THIRDS_TURN,
      color: FERN_LEAF_COLOR,
      solid: false,
    },
  ],
};
