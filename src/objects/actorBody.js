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
import { createSceneryMesh } from './sceneryMesh.js';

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

function createBodyPartsVisual(bodyParts, resourceCache) {
  const visual = new THREE.Group();
  bodyParts.forEach(({ offset, ...partFields }) => {
    visual.add(createSceneryMesh({ ...partFields, position: offset }, resourceCache));
  });
  return visual;
}

export function createBodyVisual(actorId, resourceCache) {
  const { bodyParts } = ACTORS[actorId];
  if (bodyParts) {
    return createBodyPartsVisual(bodyParts, resourceCache);
  }
  return createCapsuleVisual(actorId, resourceCache);
}
