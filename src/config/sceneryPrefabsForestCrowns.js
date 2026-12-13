const EMBAUBA_TRUNK_COLOR = 0x9c9a8e;
const EMBAUBA_CROWN_COLOR = 0x47703f;
const IPE_TRUNK_COLOR = 0x4a3626;
const IPE_CROWN_COLOR = 0x2e5e30;
const IPE_CROWN_ALT_COLOR = 0x3d6b2a;

export const FOREST_CROWN_PREFABS = {
  embauba: [
    {
      shape: 'cylinder',
      size: { radius: 0.16, height: 7 },
      offset: { x: 0, y: 3.5, z: 0 },
      color: EMBAUBA_TRUNK_COLOR,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 2.8, height: 0.7 },
      offset: { x: 0, y: 7.3, z: 0 },
      color: EMBAUBA_CROWN_COLOR,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 1.7, height: 0.7 },
      offset: { x: 0, y: 7.9, z: 0 },
      color: EMBAUBA_CROWN_COLOR,
      solid: false,
    },
  ],
  embaubaTall: [
    {
      shape: 'cylinder',
      size: { radius: 0.18, height: 10 },
      offset: { x: 0, y: 5, z: 0 },
      color: EMBAUBA_TRUNK_COLOR,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 3.1, height: 0.8 },
      offset: { x: 0, y: 10.3, z: 0 },
      color: EMBAUBA_CROWN_COLOR,
      solid: false,
    },
    {
      shape: 'cylinder',
      size: { radius: 1.9, height: 0.8 },
      offset: { x: 0, y: 11, z: 0 },
      color: EMBAUBA_CROWN_COLOR,
      solid: false,
    },
  ],
  ipe: [
    {
      shape: 'cylinder',
      size: { radius: 0.3, height: 4.6 },
      offset: { x: 0, y: 2.3, z: 0 },
      color: IPE_TRUNK_COLOR,
      solid: false,
    },
    {
      shape: 'sphere',
      size: { radius: 2.9 },
      offset: { x: 0, y: 6.2, z: 0 },
      color: IPE_CROWN_COLOR,
      solid: false,
    },
    {
      shape: 'sphere',
      size: { radius: 2 },
      offset: { x: 1.6, y: 7.4, z: 0.6 },
      color: IPE_CROWN_COLOR,
      solid: false,
    },
  ],
  ipeAlt: [
    {
      shape: 'cylinder',
      size: { radius: 0.3, height: 4.6 },
      offset: { x: 0, y: 2.3, z: 0 },
      color: IPE_TRUNK_COLOR,
      solid: false,
    },
    {
      shape: 'sphere',
      size: { radius: 2.9 },
      offset: { x: 0, y: 6.2, z: 0 },
      color: IPE_CROWN_ALT_COLOR,
      solid: false,
    },
    {
      shape: 'sphere',
      size: { radius: 2 },
      offset: { x: 1.6, y: 7.4, z: 0.6 },
      color: IPE_CROWN_ALT_COLOR,
      solid: false,
    },
  ],
};
