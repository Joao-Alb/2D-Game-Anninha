import * as THREE from 'three';
import { MAX_ALIVE_PROJECTILES } from '../config/platformer/weapons.js';
import { PIXEL_ATLASES } from '../config/platformer/atlas.js';
import { ACTOR_MESH_KINDS } from '../config/platformer/actors.js';
import { createTileMapMesh } from '../objects/tileMapMesh.js';
import { createParallaxLayer, updateParallaxLayer } from '../objects/parallaxLayer.js';
import { createPropMesh, updatePropMesh } from '../objects/propMesh.js';
import { createLightGlow, updateLightGlow } from '../objects/lightGlow.js';
import { createPlatformerActorMesh, updatePlatformerActorMesh } from '../objects/platformerActorMesh.js';
import { createCaterpillarMesh, updateCaterpillarMesh } from '../objects/caterpillarMesh.js';
import { createSkewerPool, updateSkewerPool } from '../objects/skewerPool.js';
import { getSpriteDrawing } from '../controllers/platformerArtController.js';
import { getPlatformerTileMap, getMapColumns } from '../controllers/platformerMapController.js';
import { getPlatformerActors, getPlatformerActorById } from '../controllers/platformerLevelController.js';
import { getPlatformerProjectiles } from '../controllers/platformerProjectileController.js';
import { getPlatformerHitTint, getPlatformerActorOpacity } from '../controllers/platformerFeedbackController.js';
import { getPlatformerCameraX } from '../controllers/platformerCameraController.js';
import { getFlameFrameIndex, getGlowFlicker } from '../controllers/platformerAmbientController.js';

const ACTOR_BUILDERS = {
  atlas: (actor, context) => ({
    mesh: createPlatformerActorMesh(actor, PIXEL_ATLASES, context.textures, context.resourceCache),
    object: null,
  }),
  caterpillar: (actor, context) => {
    const caterpillar = createCaterpillarMesh(actor, context.drawings, context.resourceCache);
    return { mesh: caterpillar.group, object: caterpillar };
  },
};

const ACTOR_UPDATERS = {
  atlas: (entry, actor) => updatePlatformerActorMesh(entry.mesh, actor, getPlatformerHitTint(actor), getPlatformerActorOpacity(actor)),
  caterpillar: (entry, actor) => updateCaterpillarMesh(entry.object, actor, getPlatformerHitTint(actor)),
};

function drawingsOfLevel(spriteIds) {
  return Object.fromEntries(spriteIds.map((spriteId) => [spriteId, getSpriteDrawing(spriteId)]));
}

function addBackdrop(scene, level, drawings, resourceCache) {
  const layers = (level.layers ?? []).map((layer) => createParallaxLayer(layer, drawings[layer.sprite], getMapColumns(), resourceCache));
  layers.forEach(({ mesh }) => scene.add(mesh));
  const props = (level.props ?? []).map((prop) => createPropMesh(prop, drawings, resourceCache));
  props.forEach(({ frames }) => scene.add(...frames));
  const glows = (level.lights ?? []).map((light) => createLightGlow(light, resourceCache));
  glows.forEach(({ mesh }) => scene.add(mesh));
  return { layers, props, glows };
}

function addActors(scene, context) {
  return getPlatformerActors().map((actor) => {
    const kind = ACTOR_MESH_KINDS[actor.actorId];
    const entry = { id: actor.id, kind, ...ACTOR_BUILDERS[kind](actor, context) };
    scene.add(entry.mesh);
    return entry;
  });
}

export function buildPlatformerWorld(level, textures, spriteIds, resourceCache) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(level.skyColor);
  const drawings = drawingsOfLevel(spriteIds);
  const backdrop = addBackdrop(scene, level, drawings, resourceCache);
  scene.add(createTileMapMesh(getPlatformerTileMap().tiles, PIXEL_ATLASES.tiles, textures.tiles, resourceCache));
  const actors = addActors(scene, { textures, drawings, resourceCache });
  const skewerPool = createSkewerPool(drawings.skewer, MAX_ALIVE_PROJECTILES, resourceCache);
  scene.add(skewerPool.group);
  return { scene, ...backdrop, actors, skewerPool };
}

export function applyPlatformerWorld(world) {
  const cameraX = getPlatformerCameraX();
  world.layers.forEach((layer) => updateParallaxLayer(layer, cameraX));
  world.props.forEach((prop) => updatePropMesh(prop, getFlameFrameIndex(prop.frames.length)));
  world.glows.forEach((glow) => updateLightGlow(glow, getGlowFlicker()));
  world.actors.forEach((entry) => ACTOR_UPDATERS[entry.kind](entry, getPlatformerActorById(entry.id)));
  updateSkewerPool(world.skewerPool, getPlatformerProjectiles());
}
