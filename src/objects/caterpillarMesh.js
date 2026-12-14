import * as THREE from 'three';
import { RENDER_ORDER, HIT_TINT_COLOR } from '../config/platformer/view.js';
import {
  CATERPILLAR_SEGMENT_COUNT,
  CATERPILLAR_SEGMENT_SPACING,
  CATERPILLAR_HEAD_OFFSET,
  CATERPILLAR_FIRST_BODY_OFFSET,
  CRAWL_WAVE_SPEED,
  CRAWL_WAVE_PHASE,
  CRAWL_WAVE_HEIGHT,
} from '../config/platformer/animation.js';
import { createDrawingMesh } from './drawingMesh.js';

const WHITE = new THREE.Color(0xffffff);
const HIT_TINT = new THREE.Color(HIT_TINT_COLOR);
const HEAD_WAVE_INDEX = -1;

function createSegment(actor, spriteId, drawings, offsetX, resourceCache) {
  const materialId = `${actor.id}:${spriteId}`;
  const mesh = createDrawingMesh(spriteId, drawings[spriteId], RENDER_ORDER.enemy, resourceCache, materialId);
  mesh.position.x = offsetX;
  return mesh;
}

function createBodySegments(actor, drawings, resourceCache) {
  const indexes = Array.from({ length: CATERPILLAR_SEGMENT_COUNT }, (_, index) => index).reverse();
  return indexes.map((index) => {
    const offsetX = CATERPILLAR_FIRST_BODY_OFFSET - index * CATERPILLAR_SEGMENT_SPACING;
    return { index, mesh: createSegment(actor, 'caterpillarBody', drawings, offsetX, resourceCache) };
  });
}

export function createCaterpillarMesh(actor, drawings, resourceCache) {
  const group = new THREE.Group();
  const bodies = createBodySegments(actor, drawings, resourceCache);
  bodies.forEach(({ mesh }) => group.add(mesh));
  const head = createSegment(actor, 'caterpillarHead', drawings, CATERPILLAR_HEAD_OFFSET, resourceCache);
  group.add(head);
  const meshes = [...bodies.map(({ mesh }) => mesh), head];
  return { group, bodies, head, meshes };
}

function getWaveHeight(crawlTime, segmentIndex) {
  return Math.max(0, Math.sin(crawlTime * CRAWL_WAVE_SPEED - segmentIndex * CRAWL_WAVE_PHASE)) * CRAWL_WAVE_HEIGHT;
}

function applyTint(meshes, hitTint, opacity) {
  meshes.forEach((mesh) => {
    mesh.material.color.lerpColors(WHITE, HIT_TINT, hitTint);
    mesh.material.opacity = opacity;
  });
}

export function updateCaterpillarMesh(caterpillar, actor, hitTint) {
  const { group, bodies, head } = caterpillar;
  group.position.set(actor.x + actor.offsetX, actor.y + actor.offsetY, 0);
  group.scale.x = actor.facing;
  group.visible = actor.visible && actor.opacity > 0;
  bodies.forEach(({ index, mesh }) => {
    mesh.position.y = getWaveHeight(actor.crawlTime, index);
  });
  head.position.y = getWaveHeight(actor.crawlTime, HEAD_WAVE_INDEX);
  applyTint(caterpillar.meshes, hitTint, Math.max(actor.opacity, 0));
}
