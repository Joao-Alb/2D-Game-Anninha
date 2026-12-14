import * as THREE from 'three';
import { CAMERA_DEPTH } from '../config/platformer/view.js';

const CAMERA_NEAR = 0.1;
const CAMERA_FAR = CAMERA_DEPTH * 2;

export function createPlatformerCamera() {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, CAMERA_NEAR, CAMERA_FAR);
  camera.position.z = CAMERA_DEPTH;
  return camera;
}

export function applyPlatformerCamera(camera, halfExtent, pose) {
  camera.left = -halfExtent.halfWidth;
  camera.right = halfExtent.halfWidth;
  camera.top = halfExtent.halfHeight;
  camera.bottom = -halfExtent.halfHeight;
  camera.position.x = pose.x;
  camera.position.y = pose.y;
  camera.updateProjectionMatrix();
}
