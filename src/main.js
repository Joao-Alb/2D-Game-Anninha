import * as THREE from 'three';
import './style.css';
import { DEBUG_ENABLED } from './config/debug.js';
import { PIXEL_ART_PIXEL_RATIO } from './config/platformer/view.js';
import { createDebugOverlay } from './screens/debugOverlay.js';
import { createMessageScreen } from './screens/messageScreen.js';
import { createPlatformerIntroScreen } from './screens/platformerIntroScreen.js';
import { createPlatformerPlayScreen } from './screens/platformerPlayScreen.js';

const SCREEN_FACTORIES = {
  intro: createPlatformerIntroScreen,
  level: createPlatformerPlayScreen,
  message: createMessageScreen,
};

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(PIXEL_ART_PIXEL_RATIO);
renderer.localClippingEnabled = true;
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const defaultCamera = new THREE.OrthographicCamera();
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
  const screen = await SCREEN_FACTORIES[name]({ canvas: renderer.domElement, goTo: showScreen, ...params });
  if (thisRequest !== lastScreenRequest) {
    screen.dispose();
    return;
  }
  activeScreen = screen;
}

function onWindowResize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  activeScreen?.resize?.(window.innerWidth, window.innerHeight);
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
    renderer.render(screen.scene, screen.camera ?? defaultCamera);
  }
  debugOverlay?.update(delta);
}
renderer.setAnimationLoop(animate);

showScreen('intro');
