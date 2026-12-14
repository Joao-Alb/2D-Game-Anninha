import * as THREE from 'three';
import { HIT_TINT_COLOR, RENDER_ORDER } from '../config/platformer/view.js';
import { PLATFORMER_ACTORS } from '../config/platformer/actors.js';
import { createAtlasSprite, setAtlasSpriteFrame } from './atlasSprite.js';

const WHITE = new THREE.Color(0xffffff);
const HIT_TINT = new THREE.Color(HIT_TINT_COLOR);
const ORDER_BY_ROLE = {
  player: RENDER_ORDER.player,
  companion: RENDER_ORDER.companion,
  enemy: RENDER_ORDER.enemy,
};

export function createPlatformerActorMesh(actor, atlases, textures, resourceCache) {
  const definition = PLATFORMER_ACTORS[actor.actorId];
  const mesh = createAtlasSprite(
    {
      id: `actor:${actor.id}`,
      atlas: atlases[definition.atlas],
      texture: textures[definition.atlas],
      widthTiles: definition.spriteTiles.width,
      heightTiles: definition.spriteTiles.height,
      order: ORDER_BY_ROLE[actor.role],
    },
    resourceCache,
  );
  mesh.userData.atlas = atlases[definition.atlas];
  mesh.userData.texture = textures[definition.atlas];
  return mesh;
}

export function updatePlatformerActorMesh(mesh, actor, hitTint, opacity) {
  const definition = PLATFORMER_ACTORS[actor.actorId];
  const { atlas, texture, widthTiles } = mesh.userData;
  setAtlasSpriteFrame(mesh, atlas, texture, actor.frameIndex);
  mesh.position.set(actor.x + actor.offsetX, actor.y + actor.offsetY - definition.spriteBottomOffset, 0);
  mesh.scale.x = actor.facing * widthTiles;
  mesh.visible = actor.visible && actor.opacity > 0;
  mesh.material.opacity = opacity;
  mesh.material.color.lerpColors(WHITE, HIT_TINT, hitTint);
}
