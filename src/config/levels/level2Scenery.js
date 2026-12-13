const QUARTER_TURN = Math.PI / 2;
const HALF_TURN = Math.PI;

export const LEVEL2_GARDEN_SCENERY = [
  { prefab: 'bbqHouse', x: -3.5, z: -11 },
  { prefab: 'pool', x: 8.8, z: 8.5 },
  { prefab: 'firePit', x: 11.5, z: -9.5 },
  { prefab: 'bench', x: 11.5, z: -13.1 },
  { prefab: 'bench', x: 7.9, z: -9.5, rotationY: QUARTER_TURN },
  { prefab: 'bench', x: 11.5, z: -5.9, rotationY: HALF_TURN },
  { prefab: 'longTable', x: -10.5, z: 4.5, rotationY: 0.3 },
  { prefab: 'sunLounger', x: 10.5, z: 14.4, rotationY: HALF_TURN },
  { prefab: 'sunLounger', x: 13.5, z: 14.4, rotationY: HALF_TURN },
];

export const LEVEL2_HEDGES = [
  { prefab: 'hedgeShort', x: -17.2, z: -13, rotationY: QUARTER_TURN },
  { prefab: 'hedge', x: -17.2, z: -5, rotationY: QUARTER_TURN },
  { prefab: 'hedge', x: -17.2, z: 5, rotationY: QUARTER_TURN },
  { prefab: 'hedgeShort', x: -17.2, z: 13, rotationY: QUARTER_TURN },
  { prefab: 'hedgeShort', x: 17.2, z: -13, rotationY: QUARTER_TURN },
  { prefab: 'hedge', x: 17.2, z: -5, rotationY: QUARTER_TURN },
  { prefab: 'hedge', x: 17.2, z: 5, rotationY: QUARTER_TURN },
  { prefab: 'hedgeShort', x: 17.2, z: 13, rotationY: QUARTER_TURN },
  { prefab: 'hedge', x: -13, z: 16.8 },
  { prefab: 'hedge', x: -3, z: 16.8 },
  { prefab: 'hedge', x: 7, z: 16.8 },
  { prefab: 'hedgeShort', x: 15, z: 16.8 },
  { prefab: 'hedge', x: -13, z: -16.8 },
  { prefab: 'hedge', x: -3, z: -16.8 },
  { prefab: 'hedge', x: 7, z: -16.8 },
  { prefab: 'hedgeShort', x: 15, z: -16.8 },
];

export const LEVEL2_BACKDROP = [
  {
    shape: 'box',
    size: { width: 100, height: 16, depth: 14 },
    position: { x: 0, y: 8, z: -42 },
    color: 0x0e1d16,
  },
];
