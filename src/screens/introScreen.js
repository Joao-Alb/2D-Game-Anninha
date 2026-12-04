import * as THREE from 'three';
import { INTRO_BACKGROUND_COLOR } from '../config/constants.js';
import { ACTOR_IDS } from '../config/actors.js';
import { TEXTS } from '../config/texts.js';
import { createOverlay, addTextElement, addButton, removeOverlay } from '../objects/overlay.js';
import { startGame } from '../controllers/gameFlowController.js';
import { loadActorModels } from '../controllers/assetController.js';
import { goToNextScreen } from './navigation.js';

export function createIntroScreen({ goTo }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INTRO_BACKGROUND_COLOR);

  loadActorModels(ACTOR_IDS);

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
