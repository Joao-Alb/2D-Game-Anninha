const WOOD_COLOR = 0x6b4a2f;
const DARK_WOOD_COLOR = 0x4a3220;
const DARK_METAL_COLOR = 0x2b2b30;
const HEDGE_COLOR = 0x1f4a26;

const LOUNGER_BACK_TILT = 0.8;

export const GARDEN_PREFABS = {
  bench: [
    {
      shape: 'box',
      size: { width: 3.2, height: 0.15, depth: 1 },
      offset: { x: 0, y: 0.55, z: 0 },
      color: WOOD_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 3.2, height: 0.9, depth: 0.12 },
      offset: { x: 0, y: 1, z: -0.5 },
      color: WOOD_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.12, height: 0.55, depth: 1 },
      offset: { x: -1.5, y: 0.275, z: 0 },
      color: DARK_WOOD_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.12, height: 0.55, depth: 1 },
      offset: { x: 1.5, y: 0.275, z: 0 },
      color: DARK_WOOD_COLOR,
      solid: false,
    },
  ],
  longTable: [
    {
      shape: 'box',
      size: { width: 5, height: 0.12, depth: 1.3 },
      offset: { x: 0, y: 0.9, z: 0 },
      color: WOOD_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 0.12, height: 0.9, depth: 1.2 },
      offset: { x: -2.2, y: 0.45, z: 0 },
      color: DARK_METAL_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.12, height: 0.9, depth: 1.2 },
      offset: { x: 2.2, y: 0.45, z: 0 },
      color: DARK_METAL_COLOR,
      solid: false,
    },
  ],
  sunLounger: [
    {
      shape: 'box',
      size: { width: 0.8, height: 0.1, depth: 1.4 },
      offset: { x: 0, y: 0.35, z: 0.3 },
      color: WOOD_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 0.8, height: 0.1, depth: 1.1 },
      offset: { x: 0, y: 0.65, z: -0.9 },
      rotationX: LOUNGER_BACK_TILT,
      color: WOOD_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.7, height: 0.35, depth: 0.1 },
      offset: { x: 0, y: 0.175, z: 0.9 },
      color: DARK_WOOD_COLOR,
      solid: false,
    },
  ],
  hedge: [
    {
      shape: 'box',
      size: { width: 10, height: 2.2, depth: 1.6 },
      offset: { x: 0, y: 1.1, z: 0 },
      color: HEDGE_COLOR,
      solid: true,
    },
  ],
  hedgeShort: [
    {
      shape: 'box',
      size: { width: 6, height: 2.2, depth: 1.6 },
      offset: { x: 0, y: 1.1, z: 0 },
      color: HEDGE_COLOR,
      solid: true,
    },
  ],
};
