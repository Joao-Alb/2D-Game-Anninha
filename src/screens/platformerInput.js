import { handleTestKey, shouldLeaveLevel } from '../controllers/gameFlowController.js';
import {
  pressKey,
  releaseKey,
  releaseAllKeys,
  pressPointerButton,
  releasePointerButton,
} from '../controllers/inputController.js';
import { handlePlatformerCutsceneKey, handlePlatformerCutsceneMouse } from '../controllers/platformerCutsceneController.js';
import { goToNextScreen } from './navigation.js';

function bindKeyboard(goTo) {
  function onKeyDown(event) {
    handleTestKey(event.code);
    handlePlatformerCutsceneKey(event.code, event.repeat);
    pressKey(event.code);
    if (shouldLeaveLevel()) {
      goToNextScreen(goTo);
    }
  }

  function onKeyUp(event) {
    releaseKey(event.code);
  }

  function onWindowBlur() {
    releaseAllKeys();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onWindowBlur);

  return function unbindKeyboard() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onWindowBlur);
  };
}

function bindMouse(canvas) {
  function onMouseDown(event) {
    handlePlatformerCutsceneMouse(event.button);
    pressPointerButton(event.button);
  }

  function onMouseUp(event) {
    releasePointerButton(event.button);
  }

  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return function unbindMouse() {
    canvas.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
  };
}

export function bindPlatformerInput({ canvas, goTo }) {
  const unbindKeyboard = bindKeyboard(goTo);
  const unbindMouse = bindMouse(canvas);

  return function unbind() {
    unbindKeyboard();
    unbindMouse();
    releaseAllKeys();
  };
}
