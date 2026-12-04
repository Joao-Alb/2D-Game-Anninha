import { setOverlayHidden } from '../objects/overlay.js';
import { handleTestKey, shouldLeaveLevel } from '../controllers/gameFlowController.js';
import {
  pressKey,
  releaseKey,
  releaseAllKeys,
  pressMouseButton,
  releaseMouseButton,
  setPointerLocked,
} from '../controllers/inputController.js';
import { rotateCamera } from '../controllers/cameraController.js';
import { handleCutsceneKey, handleCutsceneMouse } from '../controllers/cutsceneController.js';
import { goToNextScreen } from './navigation.js';

function bindKeyboard(goTo) {
  function onKeyDown(event) {
    handleTestKey(event.code);
    handleCutsceneKey(event.code, event.repeat);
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

function bindPointerLock(canvas, hintOverlay) {
  async function onCanvasClick() {
    try {
      await canvas.requestPointerLock();
    } catch (error) {
      console.warn('Pointer lock was not granted', error);
    }
  }

  function onPointerLockChange() {
    const isLocked = document.pointerLockElement === canvas;
    setPointerLocked(isLocked);
    setOverlayHidden(hintOverlay, isLocked);
  }

  canvas.addEventListener('click', onCanvasClick);
  document.addEventListener('pointerlockchange', onPointerLockChange);

  return function unbindPointerLock() {
    canvas.removeEventListener('click', onCanvasClick);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
  };
}

function bindMouseActions(canvas) {
  function onMouseDown(event) {
    handleCutsceneMouse(event.button);
    pressMouseButton(event.button);
  }

  function onMouseUp(event) {
    releaseMouseButton(event.button);
  }

  function onMouseMove(event) {
    rotateCamera(event.movementX, event.movementY);
  }

  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  document.addEventListener('mousemove', onMouseMove);

  return function unbindMouseActions() {
    canvas.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('mousemove', onMouseMove);
  };
}

export function bindLevelInput({ canvas, hintOverlay, goTo }) {
  const unbindKeyboard = bindKeyboard(goTo);
  const unbindPointerLock = bindPointerLock(canvas, hintOverlay);
  const unbindMouseActions = bindMouseActions(canvas);

  return function unbind() {
    unbindKeyboard();
    unbindPointerLock();
    unbindMouseActions();
    document.exitPointerLock();
    releaseAllKeys();
    setPointerLocked(false);
  };
}
