import * as THREE from 'three';
import { INTRO_BACKGROUND_COLOR } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { PLATFORMER_LEVELS } from '../config/platformer/levels/index.js';
import { createOverlay, addTextElement, addButton, removeOverlay } from '../objects/overlay.js';
import { startGame, selectLevels } from '../controllers/gameFlowController.js';
import { goToNextScreen } from './navigation.js';

export function createPlatformerIntroScreen({ goTo }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INTRO_BACKGROUND_COLOR);
  selectLevels(PLATFORMER_LEVELS);

  function onStartClick() {
    startGame();
    goToNextScreen(goTo);
  }

  const overlay = createOverlay('intro-overlay');
  addTextElement(overlay, 'p', 'intro-message', TEXTS.introMessage);
  addButton(overlay, TEXTS.startButton, onStartClick);

  function update() {}

  function dispose() {
    removeOverlay(overlay);
  }

  return { scene, update, dispose };
}
