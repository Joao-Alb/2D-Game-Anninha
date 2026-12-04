import * as THREE from 'three';
import { LIGHT_COLOR, LIGHT_INTENSITY, AMBIENT_LIGHT_INTENSITY, LIGHT_POSITION_X, LIGHT_POSITION_Y, LIGHT_POSITION_Z } from '../config/constants.js';

export function createLights() {
  const directionalLight = new THREE.DirectionalLight(LIGHT_COLOR, LIGHT_INTENSITY);
  directionalLight.position.set(LIGHT_POSITION_X, LIGHT_POSITION_Y, LIGHT_POSITION_Z);
  const ambientLight = new THREE.AmbientLight(LIGHT_COLOR, AMBIENT_LIGHT_INTENSITY);
  return [directionalLight, ambientLight];
}
