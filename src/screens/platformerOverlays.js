import { TEXTS } from '../config/texts.js';
import { createHud, updateHud, removeHud } from '../objects/hud.js';
import { createDamageVignette, removeDamageVignette } from '../objects/damageVignette.js';
import { createFadeLayer, removeFadeLayer } from '../objects/fadeLayer.js';
import { createDialogueBox, removeDialogueBox } from '../objects/dialogueBox.js';
import { createPixelVignette, removePixelVignette } from '../objects/pixelVignette.js';
import { createOverlay, addTextElement, removeOverlay } from '../objects/overlay.js';
import { getPlatformerHudState } from '../controllers/platformerHudController.js';
import { createTitleOverlay } from './levelOverlays.js';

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
