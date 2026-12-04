import * as THREE from 'three';
import { MAX_ALIVE_PROJECTILES } from '../config/combat.js';
import { createLights } from '../objects/lights.js';
import { applySky } from '../objects/sky.js';
import { createGroundMesh } from '../objects/groundMesh.js';
import { createSceneryMesh } from '../objects/sceneryMesh.js';
import { createActorMesh, updateActorMesh, disposeActorMesh } from '../objects/actorMesh.js';
import { createProjectilePool } from '../objects/projectileMesh.js';
import { getActors, getActorById, getPlayer } from '../controllers/levelController.js';
import { getSceneryItems } from '../controllers/sceneryController.js';
import { getActorModel } from '../controllers/assetController.js';
import { getActorHitTint } from '../controllers/damageFeedbackController.js';
import { getCameraPose } from '../controllers/cameraController.js';
import { getPlayerWeaponType } from '../controllers/projectileController.js';

function createLevelScene(level) {
  const scene = new THREE.Scene();
  applySky(scene, level.skyColor);
  scene.add(...createLights());
  return scene;
}

function addScenery(scene, level, resourceCache) {
  getSceneryItems(level).forEach((item) => scene.add(createSceneryMesh(item, resourceCache)));
}

function addActors(scene, resourceCache) {
  return getActors().map((actor) => {
    const mesh = createActorMesh(actor.actorId, getActorModel(actor.actorId), resourceCache);
    scene.add(mesh);
    return { id: actor.id, mesh };
  });
}

export function buildLevelWorld(level, resourceCache) {
  const scene = createLevelScene(level);
  const groundMesh = createGroundMesh(level.groundColor, level.groundSize);
  scene.add(groundMesh);
  addScenery(scene, level, resourceCache);
  const actorMeshes = addActors(scene, resourceCache);
  const projectilePool = createProjectilePool(getPlayerWeaponType(), MAX_ALIVE_PROJECTILES, resourceCache);
  scene.add(projectilePool.group);
  return { scene, groundMesh, actorMeshes, projectilePool };
}

export function applyActors(actorMeshes, delta) {
  actorMeshes.forEach(({ id, mesh }) => {
    const actor = getActorById(id);
    updateActorMesh(mesh, actor, delta, getActorHitTint(actor));
  });
}

export function disposeActors(actorMeshes) {
  actorMeshes.forEach(({ mesh }) => disposeActorMesh(mesh));
}

export function applyCamera(camera, lookAtPoint) {
  const pose = getCameraPose(getPlayer());
  camera.position.set(pose.position.x, pose.position.y, pose.position.z);
  lookAtPoint.set(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
  camera.lookAt(lookAtPoint);
}
