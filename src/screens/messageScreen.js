import * as THREE from 'three';
import { MESSAGE_BACKGROUND_COLOR } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createOverlay, addTextElement, addButton, removeOverlay } from '../objects/overlay.js';
import { confirmMessage } from '../controllers/gameFlowController.js';
import { goToNextScreen } from './navigation.js';

export function createMessageScreen({ goTo, titleKey, bodyKey, buttonKey }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(MESSAGE_BACKGROUND_COLOR);

  function onButtonClick() {
    confirmMessage();
    goToNextScreen(goTo);
  }

  const overlay = createOverlay('message-overlay');
  addTextElement(overlay, 'h1', 'message-title', TEXTS[titleKey]);
  addTextElement(overlay, 'p', 'message-body', TEXTS[bodyKey]);
  addButton(overlay, TEXTS[buttonKey], onButtonClick);

  function update() {}

  function dispose() {
    removeOverlay(overlay);
  }

  return { scene, update, dispose };
}
