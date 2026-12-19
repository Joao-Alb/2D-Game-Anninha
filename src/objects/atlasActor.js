import * as THREE from 'three';
import { HIT_TINT_COLOR, RENDER_ORDER_BY_ROLE } from '../config/platformer/view.js';
import { PLATFORMER_ACTORS } from '../config/platformer/actors.js';
import { createAtlasSprite, setAtlasSpriteFrame } from './atlasSprite.js';
import { attachGroundClip, setGroundClip } from './groundClip.js';

const WHITE = new THREE.Color(0xffffff);
const HIT_TINT = new THREE.Color(HIT_TINT_COLOR);
export function createAtlasActor(actor, atlases, textures, resourceCache) {
  const definition = PLATFORMER_ACTORS[actor.actorId];
  const mesh = createAtlasSprite(
    {
      id: `actor:${actor.id}`,
      atlas: atlases[definition.atlas],
      texture: textures[definition.atlas],
      widthTiles: definition.spriteTiles.width,
      heightTiles: definition.spriteTiles.height,
      order: RENDER_ORDER_BY_ROLE[actor.role],
    },
    resourceCache,
  );
  mesh.userData.atlas = atlases[definition.atlas];
  mesh.userData.texture = textures[definition.atlas];
  attachGroundClip(mesh.material);
  return mesh;
}

export function updateAtlasActor(mesh, actor, hitTint, opacity, mirror) {
  const definition = PLATFORMER_ACTORS[actor.actorId];
  const { atlas, texture, widthTiles, heightTiles } = mesh.userData;
  setAtlasSpriteFrame(mesh, atlas, texture, actor.frameIndex);
  mesh.scale.y = heightTiles * actor.scaleY;
  const halfHeight = mesh.scale.y / 2;
  const pivotShiftX = Math.sin(actor.rotation) * halfHeight;
  const pivotShiftY = (1 - Math.cos(actor.rotation)) * halfHeight;
  mesh.position.set(
    actor.x + actor.offsetX + pivotShiftX,
    actor.y + actor.offsetY - definition.spriteBottomOffset + pivotShiftY,
    0,
  );
  mesh.rotation.z = actor.rotation;
  mesh.scale.x = mirror * widthTiles * actor.scaleX;
  mesh.visible = actor.visible && actor.opacity > 0;
  mesh.material.opacity = opacity;
  mesh.material.color.lerpColors(WHITE, HIT_TINT, hitTint);
  setGroundClip(mesh.material, actor.clipBelowY);
}
