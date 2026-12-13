const SALMON_WALL_COLOR = 0xd98a7b;
const ROOF_BROWN_COLOR = 0x3b2417;
const WHITE_BRICK_COLOR = 0xe8e4da;
const WOOD_COLOR = 0x6b4a2f;
const DARK_DOOR_COLOR = 0x2a1a14;
const STONE_BEIGE_COLOR = 0xc9b48f;
const STONE_GRAY_COLOR = 0x6e665c;
const LAMP_COLOR = 0xffd27a;
const POOL_WATER_COLOR = 0x2480c0;
const COAL_COLOR = 0xff5a14;
const FLAME_COLOR = 0xffa020;
const FLAME_TIP_COLOR = 0xffc040;

const ROOF_TILT = 0.35;
const POOL_LOBE_OFFSET = 3.5;

export const BBQ_PREFABS = {
  bbqHouse: [
    {
      shape: 'box',
      size: { width: 13, height: 0.2, depth: 9 },
      offset: { x: 0, y: 0.1, z: 0 },
      color: STONE_BEIGE_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 12, height: 4, depth: 0.4 },
      offset: { x: 0, y: 2.2, z: -3.8 },
      color: SALMON_WALL_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 0.4, height: 4, depth: 8 },
      offset: { x: -5.8, y: 2.2, z: 0 },
      color: SALMON_WALL_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 4, height: 4, depth: 8 },
      offset: { x: 4, y: 2.2, z: 0 },
      color: SALMON_WALL_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 1.2, height: 2.4, depth: 0.1 },
      offset: { x: 4, y: 1.4, z: 4.05 },
      color: DARK_DOOR_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 2.2, height: 3.4, depth: 1.8 },
      offset: { x: -4.4, y: 1.9, z: -2.9 },
      color: WHITE_BRICK_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 0.8, height: 2.4, depth: 0.8 },
      offset: { x: -4.4, y: 5.4, z: -3 },
      color: WHITE_BRICK_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 5, height: 1.1, depth: 1 },
      offset: { x: -0.5, y: 0.75, z: -2.9 },
      color: WOOD_COLOR,
      solid: true,
    },
    {
      shape: 'cylinder',
      size: { radius: 0.25, height: 4 },
      offset: { x: -5.8, y: 2.2, z: 3.9 },
      color: SALMON_WALL_COLOR,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 0.25, height: 4 },
      offset: { x: -1.8, y: 2.2, z: 3.9 },
      color: SALMON_WALL_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 14.4, height: 0.35, depth: 5.6 },
      offset: { x: 0, y: 5.25, z: 2.6 },
      rotationX: ROOF_TILT,
      color: ROOF_BROWN_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 14.4, height: 0.35, depth: 5.6 },
      offset: { x: 0, y: 5.25, z: -2.6 },
      rotationX: -ROOF_TILT,
      color: ROOF_BROWN_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.5, height: 0.35, depth: 0.5 },
      offset: { x: -2.5, y: 3.6, z: 2.8 },
      color: LAMP_COLOR,
      glows: true,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.5, height: 0.35, depth: 0.5 },
      offset: { x: -3.5, y: 3.6, z: -1 },
      color: LAMP_COLOR,
      glows: true,
      solid: false,
    },
  ],
  pool: [
    {
      shape: 'cylinder',
      size: { radius: 5.2, height: 0.2 },
      offset: { x: -POOL_LOBE_OFFSET, y: 0.1, z: 0 },
      color: STONE_BEIGE_COLOR,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 5.2, height: 0.2 },
      offset: { x: POOL_LOBE_OFFSET, y: 0.1, z: 0 },
      color: STONE_BEIGE_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 7, height: 0.2, depth: 8.4 },
      offset: { x: 0, y: 0.1, z: 0 },
      color: STONE_BEIGE_COLOR,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 4, height: 0.1 },
      offset: { x: -POOL_LOBE_OFFSET, y: 0.2, z: 0 },
      color: POOL_WATER_COLOR,
      glows: true,
      solid: true,
    },
    {
      shape: 'cylinder',
      size: { radius: 4, height: 0.1 },
      offset: { x: POOL_LOBE_OFFSET, y: 0.2, z: 0 },
      color: POOL_WATER_COLOR,
      glows: true,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 7, height: 0.1, depth: 5.4 },
      offset: { x: 0, y: 0.2, z: 0 },
      color: POOL_WATER_COLOR,
      glows: true,
      solid: true,
    },
  ],
  firePit: [
    {
      shape: 'cylinder',
      size: { radius: 1.2, height: 0.4 },
      offset: { x: 0, y: 0.2, z: 0 },
      color: STONE_GRAY_COLOR,
      solid: true,
    },
    {
      shape: 'cylinder',
      size: { radius: 0.9, height: 0.3 },
      offset: { x: 0, y: 0.4, z: 0 },
      color: COAL_COLOR,
      glows: true,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.5, height: 0.9, depth: 0.5 },
      offset: { x: 0, y: 0.85, z: 0 },
      rotationY: 0.4,
      color: FLAME_COLOR,
      glows: true,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 0.35, height: 1.2, depth: 0.35 },
      offset: { x: 0, y: 1, z: 0 },
      rotationY: 1.2,
      color: FLAME_TIP_COLOR,
      glows: true,
      solid: false,
    },
  ],
};
