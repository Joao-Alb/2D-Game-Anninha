import * as THREE from 'three';
import { FOG_NEAR, FOG_FAR } from '../config/constants.js';

export function applySky(scene, skyColor) {
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.Fog(skyColor, FOG_NEAR, FOG_FAR);
}
