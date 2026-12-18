import * as THREE from 'three';
import { SERPENT_SEGMENT_COUNT, SERPENT_SEGMENT_SPACING, SERPENT_HEAD_OFFSET } from '../config/platformer/animation.js';
import { createDrawnPiece, applyDrawnActorPose } from './drawnActorBody.js';
import { getCrawlWaveHeight } from './crawlWave.js';

const FRONT_HEAD_WAVE_INDEX = -1;
const TAIL_HEAD_WAVE_INDEX = SERPENT_SEGMENT_COUNT;
const MIRRORED = -1;
const MIDDLE_SEGMENT_INDEX = (SERPENT_SEGMENT_COUNT - 1) / 2;

function getSegmentOffsetX(index) {
  return (index - MIDDLE_SEGMENT_INDEX) * SERPENT_SEGMENT_SPACING;
}

function createBodySegments(actor, bodySpriteId, drawings, resourceCache) {
  return Array.from({ length: SERPENT_SEGMENT_COUNT }, (_, index) => ({
    index,
    mesh: createDrawnPiece(actor, bodySpriteId, drawings, getSegmentOffsetX(index), resourceCache),
  }));
}

function createTailHead(actor, headSpriteId, drawings, resourceCache) {
  const mesh = createDrawnPiece(actor, headSpriteId, drawings, -SERPENT_HEAD_OFFSET, resourceCache);
  mesh.scale.x *= MIRRORED;
  return mesh;
}

export function createSerpentMesh(actor, spriteIds, drawings, resourceCache) {
  const [headSpriteId, bodySpriteId] = spriteIds;
  const group = new THREE.Group();
  const bodies = createBodySegments(actor, bodySpriteId, drawings, resourceCache);
  bodies.forEach(({ mesh }) => group.add(mesh));
  const frontHead = createDrawnPiece(actor, headSpriteId, drawings, SERPENT_HEAD_OFFSET, resourceCache);
  const tailHead = createTailHead(actor, headSpriteId, drawings, resourceCache);
  group.add(frontHead, tailHead);
  const meshes = [...bodies.map(({ mesh }) => mesh), frontHead, tailHead];
  return { group, bodies, frontHead, tailHead, meshes };
}

export function updateSerpentMesh(serpent, actor, hitTint) {
  const { bodies, frontHead, tailHead } = serpent;
  applyDrawnActorPose(serpent, actor, hitTint);
  bodies.forEach(({ index, mesh }) => {
    mesh.position.y = getCrawlWaveHeight(actor.walkCycleTime, index);
  });
  frontHead.position.y = getCrawlWaveHeight(actor.walkCycleTime, FRONT_HEAD_WAVE_INDEX);
  tailHead.position.y = getCrawlWaveHeight(actor.walkCycleTime, TAIL_HEAD_WAVE_INDEX);
}
