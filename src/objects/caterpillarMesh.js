import * as THREE from 'three';
import {
  CATERPILLAR_SEGMENT_COUNT,
  CATERPILLAR_SEGMENT_SPACING,
  CATERPILLAR_HEAD_OFFSET,
  CATERPILLAR_FIRST_BODY_OFFSET,
  CRAWL_WAVE_SPEED,
  CRAWL_WAVE_PHASE,
  CRAWL_WAVE_HEIGHT,
} from '../config/platformer/animation.js';
import { createDrawnPiece, applyDrawnEnemyPose } from './drawnEnemyBody.js';

const HEAD_WAVE_INDEX = -1;

function createBodySegments(actor, drawings, resourceCache) {
  const indexes = Array.from({ length: CATERPILLAR_SEGMENT_COUNT }, (_, index) => index).reverse();
  return indexes.map((index) => {
    const offsetX = CATERPILLAR_FIRST_BODY_OFFSET - index * CATERPILLAR_SEGMENT_SPACING;
    return { index, mesh: createDrawnPiece(actor, 'caterpillarBody', drawings, offsetX, resourceCache) };
  });
}

export function createCaterpillarMesh(actor, drawings, resourceCache) {
  const group = new THREE.Group();
  const bodies = createBodySegments(actor, drawings, resourceCache);
  bodies.forEach(({ mesh }) => group.add(mesh));
  const head = createDrawnPiece(actor, 'caterpillarHead', drawings, CATERPILLAR_HEAD_OFFSET, resourceCache);
  group.add(head);
  const meshes = [...bodies.map(({ mesh }) => mesh), head];
  return { group, bodies, head, meshes };
}

function getWaveHeight(walkCycleTime, segmentIndex) {
  return Math.max(0, Math.sin(walkCycleTime * CRAWL_WAVE_SPEED - segmentIndex * CRAWL_WAVE_PHASE)) * CRAWL_WAVE_HEIGHT;
}

export function updateCaterpillarMesh(caterpillar, actor, hitTint) {
  const { bodies, head } = caterpillar;
  applyDrawnEnemyPose(caterpillar, actor, hitTint);
  bodies.forEach(({ index, mesh }) => {
    mesh.position.y = getWaveHeight(actor.walkCycleTime, index);
  });
  head.position.y = getWaveHeight(actor.walkCycleTime, HEAD_WAVE_INDEX);
}
