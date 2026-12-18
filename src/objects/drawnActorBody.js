import * as THREE from 'three';
import { RENDER_ORDER_BY_ROLE, HIT_TINT_COLOR } from '../config/platformer/view.js';
import { createDrawingMesh } from './drawingMesh.js';

const WHITE = new THREE.Color(0xffffff);
const HIT_TINT = new THREE.Color(HIT_TINT_COLOR);
const NO_OFFSET = 0;

export function createDrawnPiece(actor, spriteId, drawings, offsetX, resourceCache) {
  const materialId = `${actor.id}:${spriteId}`;
  const mesh = createDrawingMesh(spriteId, drawings[spriteId], RENDER_ORDER_BY_ROLE[actor.role], resourceCache, materialId);
  mesh.position.x = offsetX;
  return mesh;
}

function applyTint(meshes, hitTint, opacity) {
  meshes.forEach((mesh) => {
    mesh.material.color.lerpColors(WHITE, HIT_TINT, hitTint);
    mesh.material.opacity = opacity;
  });
}

export function applyDrawnActorPose({ group, meshes }, actor, hitTint, liftY = NO_OFFSET) {
  group.position.set(actor.x + actor.offsetX, actor.y + actor.offsetY + liftY, 0);
  group.rotation.z = actor.rotation;
  group.scale.set(actor.facing * actor.scaleX, actor.scaleY, 1);
  group.visible = actor.visible && actor.opacity > 0;
  applyTint(meshes, hitTint, Math.max(actor.opacity, 0));
}
