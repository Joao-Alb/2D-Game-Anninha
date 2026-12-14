import { DEBUG_ENABLED } from '../config/debug.js';
import { getCurrentLevel, shouldLeaveLevel } from '../controllers/gameFlowController.js';
import { resetInput } from '../controllers/inputController.js';
import { setDebugEnabled } from '../controllers/debugController.js';
import { startPlatformerLevel } from '../controllers/platformerLevelController.js';
import { beginPlatformerLevel, updatePlatformerLevel } from '../controllers/platformerFlowController.js';
import { resetPlatformerProjectiles } from '../controllers/platformerProjectileController.js';
import { loadPixelAtlasTextures } from '../controllers/platformerAssetController.js';
import { getSpriteIdsOfLevel } from '../controllers/platformerArtController.js';
import { validatePlatformerLevel } from '../controllers/platformerValidationController.js';
import {
  setPlatformerViewport,
  getPlatformerViewHalfExtent,
  getPlatformerCameraPose,
} from '../controllers/platformerCameraController.js';
import { createResourceCache } from '../objects/resourceCache.js';
import { createPlatformerCamera, applyPlatformerCamera } from '../objects/platformerCamera.js';
import { applyDamageVignette, applyFade, applyDialogue } from './levelOverlays.js';
import { createPlatformerOverlays, removePlatformerOverlays, applyPlatformerHud } from './platformerOverlays.js';
import { buildPlatformerWorld, applyPlatformerWorld } from './platformerWorld.js';
import { bindPlatformerInput } from './platformerInput.js';
import { goToNextScreen } from './navigation.js';

function warnAboutLevelProblems(level) {
  validatePlatformerLevel(level).forEach((problem) => console.warn(`Platformer level "${level.id}": ${problem}`));
}

function preparePlatformerLevel(level) {
  warnAboutLevelProblems(level);
  setDebugEnabled(DEBUG_ENABLED);
  startPlatformerLevel(level);
  resetInput();
  resetPlatformerProjectiles();
  setPlatformerViewport(window.innerWidth, window.innerHeight);
  beginPlatformerLevel();
}

function createWorldApplier(world, overlays, camera) {
  return function applyWorld() {
    applyPlatformerWorld(world);
    applyPlatformerHud(overlays.hud);
    applyDamageVignette(overlays.damageVignette);
    applyFade(overlays.fadeLayer);
    applyDialogue(overlays.dialogueBox);
    applyPlatformerCamera(camera, getPlatformerViewHalfExtent(), getPlatformerCameraPose());
  };
}

export async function createPlatformerLevelScreen({ canvas, goTo }) {
  const level = getCurrentLevel();
  const textures = await loadPixelAtlasTextures();
  preparePlatformerLevel(level);

  const resourceCache = createResourceCache();
  const world = buildPlatformerWorld(level, textures, getSpriteIdsOfLevel(level), resourceCache);
  const overlays = createPlatformerOverlays(level);
  const camera = createPlatformerCamera();
  const unbindInput = bindPlatformerInput({ canvas, goTo });
  const applyWorld = createWorldApplier(world, overlays, camera);

  function update(delta) {
    updatePlatformerLevel(delta);
    if (shouldLeaveLevel()) {
      goToNextScreen(goTo);
      return;
    }
    applyWorld();
  }

  function resize(width, height) {
    setPlatformerViewport(width, height);
  }

  function dispose() {
    unbindInput();
    removePlatformerOverlays(overlays);
    resourceCache.disposeAll();
    Object.values(textures).forEach((texture) => texture.dispose());
  }

  applyWorld();
  return { scene: world.scene, camera, update, resize, dispose };
}
