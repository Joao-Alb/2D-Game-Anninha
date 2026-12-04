import * as THREE from 'three';
import './style.css';
import { CAMERA_FOV, CAMERA_NEAR, CAMERA_FAR, MAX_PIXEL_RATIO } from './config/renderer.js';
import { DEBUG_ENABLED } from './config/debug.js';
import { createDebugOverlay } from './screens/debugOverlay.js';
import { createIntroScreen } from './screens/introScreen.js';
import { createLevelScreen } from './screens/levelScreen.js';
import { createMessageScreen } from './screens/messageScreen.js';

const SCREEN_FACTORIES = {
  intro: createIntroScreen,
  level: createLevelScreen,
  message: createMessageScreen,
};

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(CAMERA_FOV, window.innerWidth / window.innerHeight, CAMERA_NEAR, CAMERA_FAR);
const timer = new THREE.Timer();
timer.connect(document);

const debugOverlay = DEBUG_ENABLED ? createDebugOverlay(renderer) : null;

let activeScreen = null;
let lastScreenRequest = 0;

function disposeActiveScreen() {
  if (activeScreen) {
    activeScreen.dispose();
    activeScreen = null;
  }
}

async function showScreen(name, params = {}) {
  lastScreenRequest = lastScreenRequest + 1;
  const thisRequest = lastScreenRequest;
  disposeActiveScreen();
  const screen = await SCREEN_FACTORIES[name]({ camera, canvas: renderer.domElement, goTo: showScreen, ...params });
  if (thisRequest !== lastScreenRequest) {
    screen.dispose();
    return;
  }
  activeScreen = screen;
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onWindowResize);

function animate(timestamp) {
  timer.update(timestamp);
  const screen = activeScreen;
  if (!screen) {
    return;
  }
  const delta = timer.getDelta();
  screen.update(delta);
  if (screen === activeScreen) {
    renderer.render(screen.scene, camera);
  }
  debugOverlay?.update(delta);
}
renderer.setAnimationLoop(animate);

showScreen('intro');
