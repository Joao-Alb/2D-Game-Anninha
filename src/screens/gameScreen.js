import * as THREE from 'three';
import { BACKGROUND_COLOR } from '../config/constants.js';
import { createCubeMesh, updateCubeMesh } from '../objects/cubeMesh.js';
import { createLights } from '../objects/lights.js';
import { advanceCubeRotation, getCubeRotation } from '../controllers/cubeController.js';

export function createGameScreen() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BACKGROUND_COLOR);

  const cubeMesh = createCubeMesh();
  scene.add(cubeMesh);
  scene.add(...createLights());

  function update(delta) {
    advanceCubeRotation(delta);
    updateCubeMesh(cubeMesh, getCubeRotation());
  }

  function dispose() {
    cubeMesh.geometry.dispose();
    cubeMesh.material.dispose();
  }

  return { scene, update, dispose };
}
