import { createOverlay, removeOverlay } from './overlay.js';

export function createPixelVignette() {
  return createOverlay('pixel-vignette-overlay');
}

export function removePixelVignette(overlay) {
  removeOverlay(overlay);
}
