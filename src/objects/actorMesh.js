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
import { createResourceCache } from './resourceCache.js';

const resourceCache = createResourceCache();

function getCapsuleGeometry(actorId) {
  const { height } = ACTORS[actorId];
  const radius = height * CAPSULE_RADIUS_RATIO;
  const bodyLength = height - 2 * radius;
  return resourceCache.getOrCreate(`geometry:capsule:${actorId}`, () => (
    new THREE.CapsuleGeometry(radius, bodyLength, CAPSULE_CAP_SEGMENTS, CAPSULE_RADIAL_SEGMENTS)
  ));
}

function getColorMaterial(color) {
  return resourceCache.getOrCreate(`material:${color}`, () => new THREE.MeshLambertMaterial({ color }));
}

function getNoseGeometry() {
  return resourceCache.getOrCreate('geometry:nose', () => new THREE.BoxGeometry(NOSE_SIZE, NOSE_SIZE, NOSE_DEPTH));
}

function createCapsuleVisual(actorId) {
  const { height, placeholderColor } = ACTORS[actorId];
  const visual = new THREE.Group();

  const body = new THREE.Mesh(getCapsuleGeometry(actorId), getColorMaterial(placeholderColor));
  body.position.y = height / 2;
  visual.add(body);

  const nose = new THREE.Mesh(getNoseGeometry(), getColorMaterial(NOSE_COLOR));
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

export function createActorMesh(actorId, model) {
  const actorMesh = new THREE.Group();
  if (model) {
    actorMesh.add(createModelVisual(model));
  } else {
    actorMesh.add(createCapsuleVisual(actorId));
  }
  actorMesh.scale.setScalar(ACTORS[actorId].scale);
  return actorMesh;
}

export function updateActorMesh(actorMesh, actorState) {
  actorMesh.position.set(actorState.x, 0, actorState.z);
  actorMesh.rotation.y = actorState.facing;
}

export function disposeActorMeshCache() {
  resourceCache.disposeAll();
}
