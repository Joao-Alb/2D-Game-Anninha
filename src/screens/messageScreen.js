import * as THREE from 'three';
import { MESSAGE_BACKGROUND_COLOR } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createOverlay, addTextElement, addButton, removeOverlay } from '../objects/overlay.js';
import { tryConfirmMessage, startMessageDelay, updateMessageDelay, isMessageConfirmKey } from '../controllers/messageController.js';
import { goToNextScreen } from './navigation.js';

function bindConfirmKeys(confirmAndLeave) {
  function onKeyDown(event) {
    if (!isMessageConfirmKey(event.code)) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      confirmAndLeave();
    }
  }

  function onKeyUp(event) {
    if (isMessageConfirmKey(event.code)) {
      event.preventDefault();
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return function unbindConfirmKeys() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}

export function createMessageScreen({ goTo, titleKey, bodyKey, buttonKey }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(MESSAGE_BACKGROUND_COLOR);

  startMessageDelay();

  function confirmAndLeave() {
    if (tryConfirmMessage()) {
      goToNextScreen(goTo);
    }
  }

  const unbindConfirmKeys = bindConfirmKeys(confirmAndLeave);

  const overlay = createOverlay('message-overlay');
  addTextElement(overlay, 'h1', 'message-title', TEXTS[titleKey]);
  addTextElement(overlay, 'p', 'message-body', TEXTS[bodyKey]);
  addButton(overlay, TEXTS[buttonKey], confirmAndLeave);

  function update(delta) {
    updateMessageDelay(delta);
  }

  function dispose() {
    unbindConfirmKeys();
    removeOverlay(overlay);
  }

  return { scene, update, dispose };
}
