import { RENDER_ORDER } from '../config/platformer/view.js';
import { createDrawingMesh } from './drawingMesh.js';

export function createPropMesh(prop, drawings, resourceCache) {
  const frames = prop.sprites.map((spriteId) => {
    const frame = createDrawingMesh(spriteId, drawings[spriteId], RENDER_ORDER[prop.order], resourceCache);
    frame.position.set(prop.x, prop.y, 0);
    frame.visible = false;
    return frame;
  });
  frames[0].visible = true;
  return { frames, shownFrame: 0 };
}

export function updatePropMesh(propMesh, frameIndex) {
  if (propMesh.shownFrame === frameIndex) {
    return;
  }
  propMesh.frames[propMesh.shownFrame].visible = false;
  propMesh.frames[frameIndex].visible = true;
  propMesh.shownFrame = frameIndex;
}
