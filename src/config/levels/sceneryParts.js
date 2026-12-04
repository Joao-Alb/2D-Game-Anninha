const CAR_CHASSIS_COLOR = 0x111114;
const CAR_CABIN_COLOR = 0x1c2433;
const LAMP_POLE_COLOR = 0x333338;
const LAMP_HEAD_COLOR = 0xfff2b0;
const LANE_DASH_COLOR = 0xdddddd;
const FLAT_ROTATION_X = -Math.PI / 2;

export function buildCar(x, z, bodyColor) {
  return [
    {
      shape: 'box',
      size: { width: 2, height: 0.5, depth: 3.8 },
      position: { x, y: 0.25, z },
      color: CAR_CHASSIS_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 2.2, height: 0.9, depth: 4.4 },
      position: { x, y: 0.95, z },
      color: bodyColor,
      solid: true,
    },
    {
      shape: 'box',
      size: { width: 1.9, height: 0.8, depth: 2.2 },
      position: { x, y: 1.8, z: z - 0.3 },
      color: CAR_CABIN_COLOR,
      solid: false,
    },
  ];
}

export function buildStreetLamp(x, z) {
  return [
    {
      shape: 'cylinder',
      size: { radius: 0.15, height: 7 },
      position: { x, y: 3.5, z },
      color: LAMP_POLE_COLOR,
      solid: false,
    },
    {
      shape: 'box',
      size: { width: 1.2, height: 0.3, depth: 0.6 },
      position: { x, y: 7.1, z },
      color: LAMP_HEAD_COLOR,
      glows: true,
      solid: false,
    },
  ];
}

export function buildLaneDash(z) {
  return {
    shape: 'plane',
    size: { width: 0.3, height: 4 },
    position: { x: 0, y: 0.05, z },
    rotationX: FLAT_ROTATION_X,
    color: LANE_DASH_COLOR,
    solid: false,
  };
}
