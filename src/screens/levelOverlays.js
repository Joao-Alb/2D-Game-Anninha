import { LEVEL_TITLE_SECONDS } from '../config/constants.js';
import { TEXTS } from '../config/texts.js';
import { createHud, updateHud, removeHud } from '../objects/hud.js';
import { createDialogueBox, updateDialogueBox, removeDialogueBox } from '../objects/dialogueBox.js';
import { createOverlay, addTextElement, setOverlayVariable, removeOverlay } from '../objects/overlay.js';
import { getHudState } from '../controllers/hudController.js';
import { getCurrentDialogue, getFadeOpacity } from '../controllers/cutsceneController.js';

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
    dialogueBox: createDialogueBox(),
  };
}

export function removeLevelOverlays({ titleOverlay, hintOverlay, hud, dialogueBox }) {
  removeOverlay(titleOverlay);
  removeOverlay(hintOverlay);
  removeHud(hud);
  removeDialogueBox(dialogueBox);
}

export function applyHud(hud) {
  updateHud(hud, getHudState());
}

export function applyDialogue(dialogueBox) {
  updateDialogueBox(dialogueBox, getCurrentDialogue(), getFadeOpacity());
}
