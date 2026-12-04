import { DAMAGE_VIGNETTE_COLOR } from '../config/damageFeedback.js';
import { createOverlay, setOverlayVariable, removeOverlay } from './overlay.js';

const NO_OPACITY = -1;

export function createDamageVignette() {
  const overlay = createOverlay('damage-vignette-overlay');
  setOverlayVariable(overlay, '--damage-vignette-color', DAMAGE_VIGNETTE_COLOR);
  return { overlay, shownOpacity: NO_OPACITY };
}

export function updateDamageVignette(damageVignette, opacity) {
  if (damageVignette.shownOpacity === opacity) {
    return;
  }
  damageVignette.shownOpacity = opacity;
  damageVignette.overlay.style.opacity = String(opacity);
}

export function removeDamageVignette(damageVignette) {
  removeOverlay(damageVignette.overlay);
}
