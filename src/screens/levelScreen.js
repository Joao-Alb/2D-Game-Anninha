import * as THREE from 'three';
import { disposeGroundMesh } from '../objects/groundMesh.js';
import { updateProjectilePool } from '../objects/projectileMesh.js';
import { createResourceCache } from '../objects/resourceCache.js';
import { DEBUG_ENABLED } from '../config/debug.js';
import { getCurrentLevel, shouldLeaveLevel } from '../controllers/gameFlowController.js';
import { startLevel, getLevelActorIds } from '../controllers/levelController.js';
import { loadActorModels } from '../controllers/assetController.js';
import { resetInput } from '../controllers/inputController.js';
import { resetCamera } from '../controllers/cameraController.js';
import { clampFrameDelta } from '../controllers/actorMovementController.js';
import { setDebugEnabled } from '../controllers/debugController.js';
import { beginLevel, updateLevel } from '../controllers/levelFlowController.js';
import { resetProjectiles, getProjectiles } from '../controllers/projectileController.js';
import { buildLevelWorld, applyActors, applyCamera } from './levelWorld.js';
import { createLevelOverlays, removeLevelOverlays, applyHud, applyDialogue } from './levelOverlays.js';
import { bindLevelInput } from './levelInput.js';
import { goToNextScreen } from './navigation.js';

async function prepareLevel(level) {
  setDebugEnabled(DEBUG_ENABLED);
  startLevel(level);
  beginLevel();
  resetInput();
  resetCamera();
  resetProjectiles();
  await loadActorModels(getLevelActorIds());
}

export async function createLevelScreen({ camera, canvas, goTo }) {
  const level = getCurrentLevel();
  await prepareLevel(level);

  const resourceCache = createResourceCache();
  const world = buildLevelWorld(level, resourceCache);
  const overlays = createLevelOverlays(level);
  const unbindInput = bindLevelInput({ canvas, hintOverlay: overlays.hintOverlay, goTo });
  const cameraLookAtPoint = new THREE.Vector3();

  function applyWorld() {
    applyActors(world.actorMeshes);
    updateProjectilePool(world.projectilePool, getProjectiles());
    applyHud(overlays.hud);
    applyDialogue(overlays.dialogueBox);
    applyCamera(camera, cameraLookAtPoint);
  }

  function update(rawDelta) {
    const delta = clampFrameDelta(rawDelta);
    updateLevel(delta);
    if (shouldLeaveLevel()) {
      goToNextScreen(goTo);
      return;
    }
    applyWorld();
  }

  applyWorld();

  function dispose() {
    unbindInput();
    removeLevelOverlays(overlays);
    disposeGroundMesh(world.groundMesh);
    resourceCache.disposeAll();
  }

  return { scene: world.scene, update, dispose };
}
