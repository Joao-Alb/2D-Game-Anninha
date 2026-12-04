import { TEXTS } from '../config/texts.js';
import { createOverlay, addTextElement, setOverlayHidden, removeOverlay } from './overlay.js';

const NO_VALUE = null;
const NO_OPACITY = -1;

export function createDialogueBox() {
  const fadeLayer = createOverlay('fade-overlay');
  const overlay = createOverlay('dialogue-overlay');
  const box = document.createElement('div');
  box.className = 'dialogue-box';
  overlay.appendChild(box);
  const nameElement = addTextElement(box, 'span', 'dialogue-name', '');
  const textElement = addTextElement(box, 'p', 'dialogue-text', '');
  addTextElement(box, 'span', 'dialogue-hint', TEXTS.dialogueHint);
  setOverlayHidden(overlay, true);

  return {
    fadeLayer,
    overlay,
    nameElement,
    textElement,
    shownDialogue: NO_VALUE,
    shownOpacity: NO_OPACITY,
  };
}

function updateDialogueText(dialogueBox, dialogue) {
  if (dialogueBox.shownDialogue === dialogue) {
    return;
  }
  dialogueBox.shownDialogue = dialogue;
  setOverlayHidden(dialogueBox.overlay, dialogue === NO_VALUE);
  if (dialogue === NO_VALUE) {
    return;
  }
  dialogueBox.nameElement.textContent = TEXTS[dialogue.speakerNameKey] ?? '';
  dialogueBox.textElement.textContent = TEXTS[dialogue.textKey] ?? '';
}

function updateFadeLayer(dialogueBox, fadeOpacity) {
  if (dialogueBox.shownOpacity === fadeOpacity) {
    return;
  }
  dialogueBox.shownOpacity = fadeOpacity;
  dialogueBox.fadeLayer.style.opacity = String(fadeOpacity);
}

export function updateDialogueBox(dialogueBox, dialogue, fadeOpacity) {
  updateDialogueText(dialogueBox, dialogue);
  updateFadeLayer(dialogueBox, fadeOpacity);
}

export function removeDialogueBox(dialogueBox) {
  removeOverlay(dialogueBox.fadeLayer);
  removeOverlay(dialogueBox.overlay);
}
