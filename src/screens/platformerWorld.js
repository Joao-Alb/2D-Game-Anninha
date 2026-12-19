import * as THREE from 'three';
import { MAX_ALIVE_PROJECTILES } from '../config/platformer/weapons.js';
import { MAX_ALIVE_PARTICLES, PARTICLE_SPRITE_IDS } from '../config/platformer/particles.js';
import { PIXEL_ATLASES } from '../config/platformer/atlas.js';
import { ACTOR_MESH_KINDS } from '../config/platformer/actors.js';
import { createTileMapMesh } from '../objects/tileMapMesh.js';
import { createParallaxLayer, updateParallaxLayer } from '../objects/parallaxLayer.js';
import { createPropMesh, updatePropMesh } from '../objects/propMesh.js';
import { createLightGlow, updateLightGlow } from '../objects/lightGlow.js';
import { createAtlasActor, updateAtlasActor } from '../objects/atlasActor.js';
import { createCaterpillarMesh, updateCaterpillarMesh } from '../objects/caterpillarMesh.js';
import { createSerpentMesh, updateSerpentMesh } from '../objects/serpentMesh.js';
import { createSteppedEnemyMesh, updateSteppedEnemyMesh } from '../objects/steppedEnemyMesh.js';
import { createProjectilePool, updateProjectilePool } from '../objects/projectilePool.js';
import { createParticlePool, updateParticlePool } from '../objects/particlePool.js';
import { getSpriteDrawing, getPlatformerTileTint } from '../controllers/platformerArtController.js';
import { getPlatformerTileMap, getMapColumns } from '../controllers/platformerMapController.js';
import { getPlatformerActors, getPlatformerActorById } from '../controllers/platformerLevelController.js';
import { getPlatformerStepBob, getPlatformerStepLook, getPlatformerSpriteMirror } from '../controllers/platformerAnimationController.js';
import { getPlatformerEnemyType } from '../controllers/platformerEnemyController.js';
import { getPlatformerProjectiles, getPlatformerWeapon } from '../controllers/platformerProjectileController.js';
import { getPlatformerParticles } from '../controllers/platformerParticleController.js';
import { getPlatformerHitTint, getPlatformerActorOpacity } from '../controllers/platformerFeedbackController.js';
import { getPlatformerCameraX } from '../controllers/platformerCameraController.js';
import { getFlameFrameIndex, getGlowFlicker } from '../controllers/platformerAmbientController.js';

const ACTOR_BUILDERS = {
  atlas: (actor, context) => ({
    mesh: createAtlasActor(actor, PIXEL_ATLASES, context.textures, context.resourceCache),
    object: null,
  }),
  caterpillar: (actor, context) => {
    const caterpillar = createCaterpillarMesh(actor, context.drawings, context.resourceCache);
    return { mesh: caterpillar.group, object: caterpillar };
  },
  serpent: (actor, context) => {
    const { spriteIds } = getPlatformerEnemyType(actor);
    const serpent = createSerpentMesh(actor, spriteIds, context.drawings, context.resourceCache);
    return { mesh: serpent.group, object: serpent };
  },
  stepped: (actor, context) => {
    const { spriteIds } = getPlatformerStepLook(actor);
    const stepped = createSteppedEnemyMesh(actor, spriteIds, context.drawings, context.resourceCache);
    return { mesh: stepped.group, object: stepped };
  },
};

const ACTOR_UPDATERS = {
  atlas: (entry, actor) =>
    updateAtlasActor(entry.mesh, actor, getPlatformerHitTint(actor), getPlatformerActorOpacity(actor), getPlatformerSpriteMirror(actor)),
  caterpillar: (entry, actor) =>
    updateCaterpillarMesh(entry.object, actor, getPlatformerHitTint(actor), getPlatformerSpriteMirror(actor)),
  serpent: (entry, actor) => updateSerpentMesh(entry.object, actor, getPlatformerHitTint(actor)),
  stepped: (entry, actor) =>
    updateSteppedEnemyMesh(
      entry.object,
      actor,
      getPlatformerHitTint(actor),
      getPlatformerSpriteMirror(actor),
      getPlatformerStepBob(actor),
    ),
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
  const tileMap = createTileMapMesh(
    getPlatformerTileMap().tiles,
    PIXEL_ATLASES.tiles,
    textures.tiles,
    getPlatformerTileTint(level),
    resourceCache,
  );
  scene.add(tileMap);
  const actors = addActors(scene, { textures, drawings, resourceCache });
  const { spriteId } = getPlatformerWeapon();
  const projectilePool = createProjectilePool(spriteId, drawings[spriteId], MAX_ALIVE_PROJECTILES, resourceCache);
  scene.add(projectilePool.group);
  const particlePool = createParticlePool(PARTICLE_SPRITE_IDS, drawings, MAX_ALIVE_PARTICLES, resourceCache);
  scene.add(particlePool.group);
  return { scene, ...backdrop, actors, projectilePool, particlePool };
}

export function applyPlatformerWorld(world) {
  const cameraX = getPlatformerCameraX();
  world.layers.forEach((layer) => updateParallaxLayer(layer, cameraX));
  world.props.forEach((prop) => updatePropMesh(prop, getFlameFrameIndex(prop.frames.length)));
  world.glows.forEach((glow) => updateLightGlow(glow, getGlowFlicker()));
  world.actors.forEach((entry) => ACTOR_UPDATERS[entry.kind](entry, getPlatformerActorById(entry.id)));
  updateProjectilePool(world.projectilePool, getPlatformerProjectiles());
  updateParticlePool(world.particlePool, getPlatformerParticles());
}
