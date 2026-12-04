import { createOverlay, removeOverlay } from './overlay.js';

const NO_OPACITY = -1;

export function createFadeLayer() {
  return { overlay: createOverlay('fade-overlay'), shownOpacity: NO_OPACITY };
}

export function updateFadeLayer(fadeLayer, opacity) {
  if (fadeLayer.shownOpacity === opacity) {
    return;
  }
  fadeLayer.shownOpacity = opacity;
  fadeLayer.overlay.style.opacity = String(opacity);
}

export function removeFadeLayer(fadeLayer) {
  removeOverlay(fadeLayer.overlay);
}
