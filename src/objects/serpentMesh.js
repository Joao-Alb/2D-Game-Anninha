import * as THREE from 'three';
import { SERPENT_PIECE_OFFSETS, SERPENT_WAVE_HEIGHT } from '../config/platformer/animation.js';
import { createDrawnPiece, applyDrawnActorPose } from './drawnActorBody.js';
import { getCrawlWaveHeight } from './crawlWave.js';

const TAIL_HEAD_INDEX = 0;
const FRONT_HEAD_INDEX = SERPENT_PIECE_OFFSETS.length - 1;
const MIRRORED = -1;

function isHead(index) {
  return index === TAIL_HEAD_INDEX || index === FRONT_HEAD_INDEX;
}

function createPiece(actor, index, spriteIds, drawings, resourceCache) {
  const [headSpriteId, bodySpriteId] = spriteIds;
  const spriteId = isHead(index) ? headSpriteId : bodySpriteId;
  const mesh = createDrawnPiece(actor, spriteId, drawings, SERPENT_PIECE_OFFSETS[index], resourceCache);
  if (index === TAIL_HEAD_INDEX) {
    mesh.scale.x *= MIRRORED;
  }
  return mesh;
}

const PIECE_INDEXES = SERPENT_PIECE_OFFSETS.map((_, index) => index);
const BODY_INDEXES = PIECE_INDEXES.filter((index) => !isHead(index));
const HEAD_INDEXES = PIECE_INDEXES.filter(isHead);
const DRAW_ORDER = [...BODY_INDEXES, ...HEAD_INDEXES];

export function createSerpentMesh(actor, spriteIds, drawings, resourceCache) {
  const group = new THREE.Group();
  const meshes = [];
  DRAW_ORDER.forEach((index) => {
    meshes[index] = createPiece(actor, index, spriteIds, drawings, resourceCache);
    group.add(meshes[index]);
  });
  return { group, meshes };
}

function keepSerpentFromMirroring(serpent, actor) {
  serpent.group.scale.x = actor.scaleX;
}

export function updateSerpentMesh(serpent, actor, hitTint) {
  applyDrawnActorPose(serpent, actor, hitTint);
  keepSerpentFromMirroring(serpent, actor);
  serpent.meshes.forEach((mesh, index) => {
    const groundLift = actor.segments[index].y - actor.y;
    mesh.position.y = groundLift + getCrawlWaveHeight(actor.walkCycleTime, index, SERPENT_WAVE_HEIGHT);
  });
}
