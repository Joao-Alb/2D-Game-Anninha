import { createOverlay, removeOverlay } from './overlay.js';

export function createDebugPanel() {
  const overlay = createOverlay('debug-overlay');
  return { overlay, elapsedSeconds: 0, frameCount: 0 };
}

function formatPanelText(panel, rendererInfo) {
  const framesPerSecond = Math.round(panel.frameCount / panel.elapsedSeconds);
  return [
    `FPS: ${framesPerSecond}`,
    `calls: ${rendererInfo.render.calls}`,
    `triangles: ${rendererInfo.render.triangles}`,
    `geometries: ${rendererInfo.memory.geometries}`,
    `textures: ${rendererInfo.memory.textures}`,
  ].join('\n');
}

export function updateDebugPanel(panel, rendererInfo, delta, refreshSeconds) {
  panel.elapsedSeconds += delta;
  panel.frameCount += 1;
  if (panel.elapsedSeconds < refreshSeconds) {
    return;
  }
  panel.overlay.textContent = formatPanelText(panel, rendererInfo);
  panel.elapsedSeconds = 0;
  panel.frameCount = 0;
}

export function removeDebugPanel(panel) {
  removeOverlay(panel.overlay);
}
