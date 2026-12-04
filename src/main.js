import * as THREE from 'three';
import './style.css';
import { CAMERA_FOV, CAMERA_NEAR, CAMERA_FAR, CAMERA_DISTANCE } from './config/renderer.js';
import { createGameScreen } from './screens/gameScreen.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(CAMERA_FOV, window.innerWidth / window.innerHeight, CAMERA_NEAR, CAMERA_FAR);
camera.position.z = CAMERA_DISTANCE;

const clock = new THREE.Clock();
const screen = createGameScreen();

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onWindowResize);

function animate() {
  const delta = clock.getDelta();
  screen.update(delta);
  renderer.render(screen.scene, camera);
}
renderer.setAnimationLoop(animate);
