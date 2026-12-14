import { LEVEL_TITLE_SECONDS } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createHud, updateHud, removeHud } from '../objects/hud.js';
import { createCrosshair, setCrosshairVisible, disposeCrosshair } from '../objects/crosshair.js';
import { createDamageVignette, updateDamageVignette, removeDamageVignette } from '../objects/damageVignette.js';
import { createFadeLayer, updateFadeLayer, removeFadeLayer } from '../objects/fadeLayer.js';
import { createDialogueBox, updateDialogueBox, removeDialogueBox } from '../objects/dialogueBox.js';
import { createOverlay, addTextElement, setOverlayVariable, removeOverlay } from '../objects/overlay.js';
import { getHudState } from '../controllers/hudController.js';
import { getCurrentDialogue } from '../controllers/dialogueController.js';
import { getDamageVignetteOpacity } from '../controllers/damageFeedbackController.js';
import { getFadeOpacity } from '../controllers/fadeController.js';
import { getCrosshairVisible } from '../controllers/crosshairController.js';

export function createTitleOverlay(level) {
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
    damageVignette: createDamageVignette(),
    hud: createHud(TEXTS.playerLifeLabel),
    crosshair: createCrosshair(),
    fadeLayer: createFadeLayer(),
    dialogueBox: createDialogueBox(),
  };
}

export function removeLevelOverlays({ titleOverlay, hintOverlay, damageVignette, hud, crosshair, fadeLayer, dialogueBox }) {
  removeOverlay(titleOverlay);
  removeOverlay(hintOverlay);
  removeDamageVignette(damageVignette);
  removeHud(hud);
  disposeCrosshair(crosshair);
  removeFadeLayer(fadeLayer);
  removeDialogueBox(dialogueBox);
}

export function applyHud(hud) {
  updateHud(hud, getHudState());
}

export function applyCrosshair(crosshair) {
  setCrosshairVisible(crosshair, getCrosshairVisible());
}

export function applyDialogue(dialogueBox) {
  updateDialogueBox(dialogueBox, getCurrentDialogue());
}

export function applyFade(fadeLayer) {
  updateFadeLayer(fadeLayer, getFadeOpacity());
}

export function applyDamageVignette(damageVignette) {
  updateDamageVignette(damageVignette, getDamageVignetteOpacity());
}
