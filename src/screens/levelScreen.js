import * as THREE from 'three';
import { LEVEL_CAMERA_OFFSET, LEVEL_CAMERA_LOOK_HEIGHT, LEVEL_CAMERA_LOOK_AHEAD } from '../config/renderer.js';
import { LEVEL_TITLE_SECONDS } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createLights } from '../objects/lights.js';
import { applySky } from '../objects/sky.js';
import { createGroundMesh, disposeGroundMesh } from '../objects/groundMesh.js';
import { createSceneryMesh } from '../objects/sceneryMesh.js';
import { createActorMesh, updateActorMesh } from '../objects/actorMesh.js';
import { createResourceCache } from '../objects/resourceCache.js';
import { createOverlay, addTextElement, setOverlayVariable, removeOverlay } from '../objects/overlay.js';
import { getCurrentLevel, handleTestKey, isPlayingLevel } from '../controllers/gameFlowController.js';
import { startLevel, getActors, getActorById, getPlayer, getLevelActorIds } from '../controllers/levelController.js';
import { getSceneryItems } from '../controllers/sceneryController.js';
import { loadActorModels, getActorModel } from '../controllers/assetController.js';
import { goToNextScreen } from './navigation.js';

function pointCameraAtPlayer(camera, player) {
  camera.position.set(
    player.x + LEVEL_CAMERA_OFFSET.x,
    LEVEL_CAMERA_OFFSET.y,
    player.z + LEVEL_CAMERA_OFFSET.z,
  );
  camera.lookAt(player.x, LEVEL_CAMERA_LOOK_HEIGHT, player.z - LEVEL_CAMERA_LOOK_AHEAD);
}

function createTitleOverlay(level) {
  const overlay = createOverlay('level-title-overlay');
  setOverlayVariable(overlay, '--title-seconds', `${LEVEL_TITLE_SECONDS}s`);
  addTextElement(overlay, 'h1', 'level-title', TEXTS[level.titleKey]);
  addTextElement(overlay, 'p', 'level-subtitle', TEXTS[level.subtitleKey]);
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

export async function createLevelScreen({ camera, goTo }) {
  const level = getCurrentLevel();
  startLevel(level);
  await loadActorModels(getLevelActorIds());

  const resourceCache = createResourceCache();
  const scene = createLevelScene(level);
  const groundMesh = createGroundMesh(level.groundColor, level.groundSize);
  scene.add(groundMesh);
  addScenery(scene, level, resourceCache);
  const actorMeshes = addActors(scene, resourceCache);

  function updateActors() {
    actorMeshes.forEach(({ id, mesh }) => updateActorMesh(mesh, getActorById(id)));
  }

  updateActors();
  pointCameraAtPlayer(camera, getPlayer());
  const titleOverlay = createTitleOverlay(level);

  function onKeyDown(event) {
    handleTestKey(event.code);
    if (!isPlayingLevel()) {
      goToNextScreen(goTo);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function dispose() {
    window.removeEventListener('keydown', onKeyDown);
    removeOverlay(titleOverlay);
    disposeGroundMesh(groundMesh);
    resourceCache.disposeAll();
  }

  return { scene, update: updateActors, dispose };
}
