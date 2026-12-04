import { DEBUG_PANEL_REFRESH_SECONDS } from '../config/debug.js';
import { createDebugPanel, updateDebugPanel, removeDebugPanel } from '../objects/debugPanel.js';

export function createDebugOverlay(renderer) {
  const panel = createDebugPanel();

  function update(delta) {
    updateDebugPanel(panel, renderer.info, delta, DEBUG_PANEL_REFRESH_SECONDS);
  }

  function dispose() {
    removeDebugPanel(panel);
  }

  return { update, dispose };
}
