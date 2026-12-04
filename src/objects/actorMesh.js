import * as THREE from 'three';
import { ACTORS } from '../config/actors.js';
import {
  CAPSULE_RADIUS_RATIO,
  CAPSULE_RADIAL_SEGMENTS,
  CAPSULE_CAP_SEGMENTS,
  NOSE_SIZE,
  NOSE_DEPTH,
  NOSE_HEIGHT_RATIO,
  NOSE_COLOR,
} from '../config/constants.js';
import { HIT_FLASH_SCALE_BOOST } from '../config/actorAnimation.js';
import { HIT_FLASH_SECONDS } from '../config/combat.js';
import { applyActorAnimation } from './actorAnimation.js';

function getCapsuleGeometry(actorId, resourceCache) {
  const { height } = ACTORS[actorId];
  const radius = height * CAPSULE_RADIUS_RATIO;
  const bodyLength = height - 2 * radius;
  return resourceCache.getOrCreate(`geometry:capsule:${actorId}`, () => (
    new THREE.CapsuleGeometry(radius, bodyLength, CAPSULE_CAP_SEGMENTS, CAPSULE_RADIAL_SEGMENTS)
  ));
}

function getColorMaterial(color, resourceCache) {
  return resourceCache.getOrCreate(`material:${color}`, () => new THREE.MeshLambertMaterial({ color }));
}

function getNoseGeometry(resourceCache) {
  return resourceCache.getOrCreate('geometry:nose', () => new THREE.BoxGeometry(NOSE_SIZE, NOSE_SIZE, NOSE_DEPTH));
}

function createCapsuleVisual(actorId, resourceCache) {
  const { height, placeholderColor } = ACTORS[actorId];
  const visual = new THREE.Group();

  const body = new THREE.Mesh(getCapsuleGeometry(actorId, resourceCache), getColorMaterial(placeholderColor, resourceCache));
  body.position.y = height / 2;
  visual.add(body);

  const nose = new THREE.Mesh(getNoseGeometry(resourceCache), getColorMaterial(NOSE_COLOR, resourceCache));
  nose.position.set(0, height * NOSE_HEIGHT_RATIO, height * CAPSULE_RADIUS_RATIO);
  visual.add(nose);

  return visual;
}

function createModelVisual(model) {
  const clone = model.clone();
  const box = new THREE.Box3().setFromObject(clone);
  const center = box.getCenter(new THREE.Vector3());
  clone.position.set(-center.x, -box.min.y, -center.z);

  const visual = new THREE.Group();
  visual.add(clone);
  return visual;
}

function getHalfDepth(visual) {
  const size = new THREE.Box3().setFromObject(visual).getSize(new THREE.Vector3());
  return size.z / 2;
}

export function createActorMesh(actorId, model, resourceCache) {
  const actorMesh = new THREE.Group();
  const visual = model ? createModelVisual(model) : createCapsuleVisual(actorId, resourceCache);
  actorMesh.add(visual);
  actorMesh.scale.setScalar(ACTORS[actorId].scale);
  actorMesh.userData.visual = visual;
  actorMesh.userData.lyingHeight = getHalfDepth(visual);
  return actorMesh;
}

function getHitScale(actorState) {
  const flashRatio = actorState.hitFlashRemaining / HIT_FLASH_SECONDS;
  return ACTORS[actorState.actorId].scale * (1 + HIT_FLASH_SCALE_BOOST * flashRatio);
}

export function updateActorMesh(actorMesh, actorState) {
  actorMesh.visible = actorState.visible;
  actorMesh.position.set(actorState.x, 0, actorState.z);
  actorMesh.rotation.y = actorState.facing;
  actorMesh.scale.setScalar(getHitScale(actorState));
  applyActorAnimation(actorMesh.userData.visual, actorState, actorMesh.userData.lyingHeight);
}
