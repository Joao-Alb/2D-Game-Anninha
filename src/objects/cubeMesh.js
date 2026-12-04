import * as THREE from 'three';
import { CUBE_COLOR, CUBE_SIZE } from '../config/constants.js';

export function createCubeMesh() {
  const geometry = new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE);
  const material = new THREE.MeshStandardMaterial({ color: CUBE_COLOR });
  return new THREE.Mesh(geometry, material);
}

export function updateCubeMesh(mesh, rotation) {
  mesh.rotation.x = rotation;
  mesh.rotation.y = rotation;
}
