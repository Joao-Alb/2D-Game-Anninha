import { LEVEL_TITLE_SECONDS } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createHud, updateHud, removeHud } from '../objects/hud.js';
import { createOverlay, addTextElement, setOverlayVariable, removeOverlay } from '../objects/overlay.js';
import { getPlayer } from '../controllers/levelController.js';
import { getEngagedEnemy, getEnemyType } from '../controllers/enemyController.js';
import { getLifeRatio } from '../controllers/damageController.js';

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

export function createLevelOverlays(level) {
  return {
    titleOverlay: createTitleOverlay(level),
    hintOverlay: createHintOverlay(),
    hud: createHud(TEXTS.playerLifeLabel),
  };
}

export function removeLevelOverlays({ titleOverlay, hintOverlay, hud }) {
  removeOverlay(titleOverlay);
  removeOverlay(hintOverlay);
  removeHud(hud);
}

export function applyHud(hud) {
  const playerRatio = getLifeRatio(getPlayer());
  const enemy = getEngagedEnemy();
  if (!enemy) {
    updateHud(hud, playerRatio, null, 0);
    return;
  }
  updateHud(hud, playerRatio, TEXTS[getEnemyType(enemy).nameKey], getLifeRatio(enemy));
}
