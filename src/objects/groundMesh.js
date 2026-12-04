import * as THREE from 'three';
import { GROUND_ROTATION_X } from '../config/constants.js';

export function createGroundMesh(groundColor, groundSize) {
  const geometry = new THREE.PlaneGeometry(groundSize, groundSize);
  geometry.rotateX(GROUND_ROTATION_X);
  const material = new THREE.MeshLambertMaterial({ color: groundColor });
  return new THREE.Mesh(geometry, material);
}

export function disposeGroundMesh(groundMesh) {
  groundMesh.geometry.dispose();
  groundMesh.material.dispose();
}
