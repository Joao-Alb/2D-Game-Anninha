import { BBQ_PREFABS } from './sceneryPrefabsBbq.js';
import { GARDEN_PREFABS } from './sceneryPrefabsGarden.js';
import { FOREST_PALM_PREFABS } from './sceneryPrefabsForestPalms.js';
import { FOREST_CROWN_PREFABS } from './sceneryPrefabsForestCrowns.js';

export const BODY_COLOR_KEY = 'bodyColor';

export const LABEL_SHAPE = 'label';
export const SPHERE_SHAPE = 'sphere';

export const SCENERY_SHAPES = ['box', 'cylinder', 'plane', SPHERE_SHAPE, LABEL_SHAPE];

const FLAT_ROTATION_X = -Math.PI / 2;
const DARK_STRUCTURE_COLOR = 0x1a1a22;

export const SCENERY_PREFABS = {
  ...BBQ_PREFABS,
  ...GARDEN_PREFABS,
  ...FOREST_PALM_PREFABS,
  ...FOREST_CROWN_PREFABS,
  car: [
    {
      shape: 'box',
      size: { width: 2, height: 0.5, depth: 3.8 },
      offset: { x: 0, y: 0.25, z: 0 },
      color: 0x111114,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 2.2, height: 0.9, depth: 4.4 },
      offset: { x: 0, y: 0.95, z: 0 },
      color: BODY_COLOR_KEY,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 1.9, height: 0.8, depth: 2.2 },
      offset: { x: 0, y: 1.8, z: -0.3 },
      color: 0x1c2433,
      solid: false,
    },
  ],
  streetLamp: [
    {
      shape: 'cylinder',
      size: { radius: 0.15, height: 7 },
      offset: { x: 0, y: 3.5, z: 0 },
      color: 0x333338,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 1.2, height: 0.3, depth: 0.6 },
      offset: { x: 0, y: 7.1, z: 0 },
      color: 0xfff2b0,
      glows: true,
      solid: false,
    },
  ],
  laneDash: [
    {
      shape: 'plane',
      size: { width: 0.3, height: 4 },
      offset: { x: 0, y: 0.05, z: 0 },
      rotationX: FLAT_ROTATION_X,
      color: 0xdddddd,
      solid: false,
    },
  ],
  driveInScreen: [
    {
      shape: 'box',
      size: { width: 26, height: 13, depth: 0.8 },
      offset: { x: 0, y: 14.5, z: 0 },
      color: DARK_STRUCTURE_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 24, height: 11, depth: 0.4 },
      offset: { x: 0, y: 14.5, z: 0.6 },
      color: 0xd5dbe8,
      glows: true,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 1.2, height: 8, depth: 1.2 },
      offset: { x: -8, y: 4, z: 0 },
      color: DARK_STRUCTURE_COLOR,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 1.2, height: 8, depth: 1.2 },
      offset: { x: 8, y: 4, z: 0 },
      color: DARK_STRUCTURE_COLOR,
      solid: true,
    },
  ],
  snackBar: [
    {
      shape: 'box',
      size: { width: 5, height: 3, depth: 4 },
      offset: { x: 0, y: 1.5, z: 0 },
      color: 0xb5453a,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 6, height: 0.4, depth: 5 },
      offset: { x: 0, y: 3.2, z: 0 },
      color: 0xf2e6c8,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 1, height: 1.5 },
      offset: { x: 0, y: 4.15, z: 0 },
      color: 0xffd54a,
      solid: false,
    },
  ],
};
