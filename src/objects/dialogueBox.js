import { TEXTS } from '../config/texts.js';
import { createOverlay, addTextElement, setOverlayHidden, removeOverlay } from './overlay.js';

const NO_VALUE = null;

export function createDialogueBox() {
  const overlay = createOverlay('dialogue-overlay');
  const box = document.createElement('div');
  box.className = 'dialogue-box';
  overlay.appendChild(box);
  const nameElement = addTextElement(box, 'span', 'dialogue-name', '');
  const textElement = addTextElement(box, 'p', 'dialogue-text', '');
  addTextElement(box, 'span', 'dialogue-hint', TEXTS.dialogueHint);
  setOverlayHidden(overlay, true);

  return { overlay, nameElement, textElement, shownDialogue: NO_VALUE };
}

export function updateDialogueBox(dialogueBox, dialogue) {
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

export function removeDialogueBox(dialogueBox) {
  removeOverlay(dialogueBox.overlay);
}
