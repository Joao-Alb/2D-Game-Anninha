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

export function createActorMesh(actorId, model, resourceCache) {
  const actorMesh = new THREE.Group();
  if (model) {
    actorMesh.add(createModelVisual(model));
  } else {
    actorMesh.add(createCapsuleVisual(actorId, resourceCache));
  }
  actorMesh.scale.setScalar(ACTORS[actorId].scale);
  return actorMesh;
}

export function updateActorMesh(actorMesh, actorState) {
  actorMesh.position.set(actorState.x, 0, actorState.z);
  actorMesh.rotation.y = actorState.facing;
}
