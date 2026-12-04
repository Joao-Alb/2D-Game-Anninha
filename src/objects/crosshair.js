import {
  CROSSHAIR_COLOR,
  CROSSHAIR_OUTLINE_COLOR,
  CROSSHAIR_RING_SIZE_PX,
  CROSSHAIR_RING_THICKNESS_PX,
  CROSSHAIR_DOT_SIZE_PX,
} from '../config/crosshair.js';
import { setOverlayVariable, setOverlayHidden, removeOverlay } from './overlay.js';

const NO_VISIBILITY = null;

function applyCrosshairStyle(element) {
  setOverlayVariable(element, '--crosshair-color', CROSSHAIR_COLOR);
  setOverlayVariable(element, '--crosshair-outline-color', CROSSHAIR_OUTLINE_COLOR);
  setOverlayVariable(element, '--crosshair-ring-size', `${CROSSHAIR_RING_SIZE_PX}px`);
  setOverlayVariable(element, '--crosshair-ring-thickness', `${CROSSHAIR_RING_THICKNESS_PX}px`);
  setOverlayVariable(element, '--crosshair-dot-size', `${CROSSHAIR_DOT_SIZE_PX}px`);
}

export function createCrosshair() {
  const element = document.createElement('div');
  element.className = 'crosshair overlay-hidden';
  applyCrosshairStyle(element);
  document.body.appendChild(element);
  return { element, shownVisibility: NO_VISIBILITY };
}

export function setCrosshairVisible(crosshair, visible) {
  if (crosshair.shownVisibility === visible) {
    return;
  }
  crosshair.shownVisibility = visible;
  setOverlayHidden(crosshair.element, !visible);
}

export function disposeCrosshair(crosshair) {
  removeOverlay(crosshair.element);
}
