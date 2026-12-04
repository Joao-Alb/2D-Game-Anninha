import * as THREE from 'three';
import { LEVEL_TITLE_SECONDS } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createLights } from '../objects/lights.js';
import { applySky } from '../objects/sky.js';
import { createGroundMesh, disposeGroundMesh } from '../objects/groundMesh.js';
import { createSceneryMesh } from '../objects/sceneryMesh.js';
import { createActorMesh, updateActorMesh } from '../objects/actorMesh.js';
import { createResourceCache } from '../objects/resourceCache.js';
import {
  createOverlay,
  addTextElement,
  setOverlayVariable,
  setOverlayHidden,
  removeOverlay,
} from '../objects/overlay.js';
import { getCurrentLevel, handleTestKey, isPlayingLevel } from '../controllers/gameFlowController.js';
import { startLevel, getActors, getActorById, getPlayer, getLevelActorIds } from '../controllers/levelController.js';
import { getSceneryItems } from '../controllers/sceneryController.js';
import { loadActorModels, getActorModel } from '../controllers/assetController.js';
import { resetInput, pressKey, releaseKey, releaseAllKeys } from '../controllers/inputController.js';
import { resetCamera, rotateCamera, setCameraControlActive, getCameraPose } from '../controllers/cameraController.js';
import { updatePlayer } from '../controllers/playerController.js';
import { updateCompanions } from '../controllers/companionController.js';
import { goToNextScreen } from './navigation.js';

function createTitleOverlay(level) {
  const overlay = createOverlay('level-title-overlay');
  setOverlayVariable(overlay, '--title-seconds', `${LEVEL_TITLE_SECONDS}s`);
  addTextElement(overlay, 'h1', 'level-title', TEXTS[level.titleKey]);
  addTextElement(overlay, 'p', 'level-subtitle', TEXTS[level.subtitleKey]);
  return overlay;
}

function createHintOverlay() {
  const overlay = createOverlay('level-hint-overlay');
  addTextElement(overlay, 'p', 'level-hint', TEXTS.controlsHint);
  return overlay;
}

function addScenery(scene, level, resourceCache) {
  getSceneryItems(level).forEach((item) => scene.add(createSceneryMesh(item, resourceCache)));
}

function addActors(scene, resourceCache) {
  return getActors().map((actor) => {
    const mesh = createActorMesh(actor.actorId, getActorModel(actor.actorId), resourceCache);
    scene.add(mesh);
    return { id: actor.id, mesh };
  });
}

function createLevelScene(level) {
  const scene = new THREE.Scene();
  applySky(scene, level.skyColor);
  scene.add(...createLights());
  return scene;
}

export async function createLevelScreen({ camera, canvas, goTo }) {
  const level = getCurrentLevel();
  startLevel(level);
  resetInput();
  resetCamera();
  await loadActorModels(getLevelActorIds());

  const resourceCache = createResourceCache();
  const scene = createLevelScene(level);
  const groundMesh = createGroundMesh(level.groundColor, level.groundSize);
  scene.add(groundMesh);
  addScenery(scene, level, resourceCache);
  const actorMeshes = addActors(scene, resourceCache);
  const cameraLookAtPoint = new THREE.Vector3();

  function applyActors() {
    actorMeshes.forEach(({ id, mesh }) => updateActorMesh(mesh, getActorById(id)));
  }

  function applyCamera() {
    const pose = getCameraPose(getPlayer());
    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    cameraLookAtPoint.set(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
    camera.lookAt(cameraLookAtPoint);
  }

  function update(delta) {
    updatePlayer(delta);
    updateCompanions(delta);
    applyActors();
    applyCamera();
  }

  applyActors();
  applyCamera();
  const titleOverlay = createTitleOverlay(level);
  const hintOverlay = createHintOverlay();

  function onKeyDown(event) {
    handleTestKey(event.code);
    pressKey(event.code);
    if (!isPlayingLevel()) {
      goToNextScreen(goTo);
    }
  }

  function onKeyUp(event) {
    releaseKey(event.code);
  }

  function onWindowBlur() {
    releaseAllKeys();
  }

  async function onCanvasClick() {
    try {
      await canvas.requestPointerLock();
    } catch (error) {
      console.warn('Pointer lock was not granted', error);
    }
  }

  function onMouseMove(event) {
    rotateCamera(event.movementX, event.movementY);
  }

  function onPointerLockChange() {
    const isLocked = document.pointerLockElement === canvas;
    setCameraControlActive(isLocked);
    setOverlayHidden(hintOverlay, isLocked);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onWindowBlur);
  canvas.addEventListener('click', onCanvasClick);
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('pointerlockchange', onPointerLockChange);

  function dispose() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onWindowBlur);
    canvas.removeEventListener('click', onCanvasClick);
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    document.exitPointerLock();
    releaseAllKeys();
    setCameraControlActive(false);
    removeOverlay(titleOverlay);
    removeOverlay(hintOverlay);
    disposeGroundMesh(groundMesh);
    resourceCache.disposeAll();
  }

  return { scene, update, dispose };
}
