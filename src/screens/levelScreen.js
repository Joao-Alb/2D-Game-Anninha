import * as THREE from 'three';
import { ACTOR_IDS } from '../config/actors.js';
import { ENEMY_TYPES } from '../config/enemyTypes.js';
import { LEVEL_CAMERA_OFFSET, LEVEL_CAMERA_LOOK_HEIGHT, LEVEL_CAMERA_LOOK_AHEAD } from '../config/renderer.js';
import { LEVEL_TITLE_SECONDS } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createLights } from '../objects/lights.js';
import { applySky } from '../objects/sky.js';
import { createGroundMesh, disposeGroundMesh } from '../objects/groundMesh.js';
import { createSceneryMesh, disposeSceneryCache } from '../objects/sceneryMesh.js';
import { createActorMesh, updateActorMesh, disposeActorMeshCache } from '../objects/actorMesh.js';
import { createOverlay, addTextElement, setOverlayVariable, removeOverlay } from '../objects/overlay.js';
import { getCurrentLevel, handleTestKey } from '../controllers/gameFlowController.js';
import { loadActorModels, getActorModel } from '../controllers/assetController.js';
import { goToNextScreen } from './navigation.js';

function pointCameraAtPlayer(camera, playerStart) {
  camera.position.set(
    playerStart.x + LEVEL_CAMERA_OFFSET.x,
    LEVEL_CAMERA_OFFSET.y,
    playerStart.z + LEVEL_CAMERA_OFFSET.z,
  );
  camera.lookAt(playerStart.x, LEVEL_CAMERA_LOOK_HEIGHT, playerStart.z - LEVEL_CAMERA_LOOK_AHEAD);
}

function createTitleOverlay(level) {
  const overlay = createOverlay('level-title-overlay');
  setOverlayVariable(overlay, '--title-seconds', `${LEVEL_TITLE_SECONDS}s`);
  addTextElement(overlay, 'h1', 'level-title', TEXTS[level.titleKey]);
  addTextElement(overlay, 'p', 'level-subtitle', TEXTS[level.subtitleKey]);
  return overlay;
}

export async function createLevelScreen({ camera, goTo }) {
  const level = getCurrentLevel();
  await loadActorModels(ACTOR_IDS);

  const scene = new THREE.Scene();
  applySky(scene, level.skyColor);
  scene.add(...createLights());

  const groundMesh = createGroundMesh(level.groundColor, level.groundSize);
  scene.add(groundMesh);
  level.scenery.forEach((item) => scene.add(createSceneryMesh(item)));

  const actorEntries = [];

  function addActor(actorId, actorState) {
    const mesh = createActorMesh(actorId, getActorModel(actorId));
    scene.add(mesh);
    actorEntries.push({ mesh, actorState });
  }

  addActor('ela', { ...level.playerStart });
  addActor('eu', { ...level.companionStart });
  level.enemies.forEach((enemy) => addActor(ENEMY_TYPES[enemy.type].actorId, { ...enemy }));

  function updateActors() {
    actorEntries.forEach(({ mesh, actorState }) => updateActorMesh(mesh, actorState));
  }

  updateActors();
  pointCameraAtPlayer(camera, level.playerStart);
  const titleOverlay = createTitleOverlay(level);

  function onKeyDown(event) {
    if (handleTestKey(event.code)) {
      goToNextScreen(goTo);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function update() {
    updateActors();
  }

  function dispose() {
    window.removeEventListener('keydown', onKeyDown);
    removeOverlay(titleOverlay);
    disposeGroundMesh(groundMesh);
    disposeSceneryCache();
    disposeActorMeshCache();
  }

  return { scene, update, dispose };
}
