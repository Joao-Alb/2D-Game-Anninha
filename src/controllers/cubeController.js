import { CUBE_ROTATION_SPEED } from '../config/constants.js';

let cubeRotation = 0;

export function getCubeRotation() {
  return cubeRotation;
}

export function resetCubeRotation() {
  cubeRotation = 0;
}

export function advanceCubeRotation(deltaSeconds) {
  cubeRotation = cubeRotation + CUBE_ROTATION_SPEED * deltaSeconds;
}
