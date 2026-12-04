import * as THREE from 'three';
import {
  MOON_LIGHT_COLOR,
  MOON_LIGHT_INTENSITY,
  MOON_LIGHT_POSITION,
  HEMISPHERE_SKY_COLOR,
  HEMISPHERE_GROUND_COLOR,
  HEMISPHERE_LIGHT_INTENSITY,
} from '../config/constants.js';

export function createLights() {
  const moonLight = new THREE.DirectionalLight(MOON_LIGHT_COLOR, MOON_LIGHT_INTENSITY);
  moonLight.position.set(MOON_LIGHT_POSITION.x, MOON_LIGHT_POSITION.y, MOON_LIGHT_POSITION.z);
  const hemisphereLight = new THREE.HemisphereLight(HEMISPHERE_SKY_COLOR, HEMISPHERE_GROUND_COLOR, HEMISPHERE_LIGHT_INTENSITY);
  return [moonLight, hemisphereLight];
}
