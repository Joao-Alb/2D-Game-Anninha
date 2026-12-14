import { LEVEL_TITLE_SECONDS } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createHud, updateHud, removeHud } from '../objects/hud.js';
import { createDamageVignette, updateDamageVignette, removeDamageVignette } from '../objects/damageVignette.js';
import { createFadeLayer, updateFadeLayer, removeFadeLayer } from '../objects/fadeLayer.js';
import { createDialogueBox, updateDialogueBox, removeDialogueBox } from '../objects/dialogueBox.js';
import { createPixelVignette, removePixelVignette } from '../objects/pixelVignette.js';
import { createOverlay, addTextElement, setOverlayVariable, removeOverlay } from '../objects/overlay.js';
import { getPlatformerHudState } from '../controllers/platformerHudController.js';
import { getCurrentDialogue } from '../controllers/dialogueController.js';
import { getDamageVignetteOpacity } from '../controllers/damageFeedbackController.js';
import { getFadeOpacity } from '../controllers/fadeController.js';

function createTitleOverlay(level) {
  const overlay = createOverlay('level-title-overlay');
  setOverlayVariable(overlay, '--title-seconds', `${LEVEL_TITLE_SECONDS}s`);
  addTextElement(overlay, 'h1', 'level-title', TEXTS[level.titleKey]);
  addTextElement(overlay, 'p', 'level-subtitle', TEXTS[level.subtitleKey]);
  return overlay;
}

function createHintOverlay() {
  const overlay = createOverlay('level-hint-overlay platformer-hint-overlay');
  addTextElement(overlay, 'p', 'level-hint', TEXTS.platformerControlsHint);
  return overlay;
}

export function createPlatformerOverlays(level) {
  return {
    pixelVignette: createPixelVignette(),
    titleOverlay: createTitleOverlay(level),
    hintOverlay: createHintOverlay(),
    damageVignette: createDamageVignette(),
    hud: createHud(TEXTS.playerLifeLabel),
    fadeLayer: createFadeLayer(),
    dialogueBox: createDialogueBox(),
  };
}

export function removePlatformerOverlays(overlays) {
  removePixelVignette(overlays.pixelVignette);
  removeOverlay(overlays.titleOverlay);
  removeOverlay(overlays.hintOverlay);
  removeDamageVignette(overlays.damageVignette);
  removeHud(overlays.hud);
  removeFadeLayer(overlays.fadeLayer);
  removeDialogueBox(overlays.dialogueBox);
}

export function applyPlatformerHud(hud) {
  updateHud(hud, getPlatformerHudState());
}

export function applyDamageVignette(damageVignette) {
  updateDamageVignette(damageVignette, getDamageVignetteOpacity());
}

export function applyFade(fadeLayer) {
  updateFadeLayer(fadeLayer, getFadeOpacity());
}

export function applyDialogue(dialogueBox) {
  updateDialogueBox(dialogueBox, getCurrentDialogue());
}
