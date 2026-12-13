import * as THREE from 'three';
import {
  CYLINDER_SEGMENTS,
  SPHERE_WIDTH_SEGMENTS,
  SPHERE_HEIGHT_SEGMENTS,
  SCENERY_GLOW_INTENSITY,
  SCENERY_ROTATION_ORDER,
} from '../config/constants.js';
import { LABEL_SHAPE, SPHERE_SHAPE } from '../config/sceneryPrefabs.js';
import { getLabelMaterial } from './labelMaterial.js';

const createPlaneGeometry = (size) => new THREE.PlaneGeometry(size.width, size.height);

export const GEOMETRY_FACTORIES = {
  box: (size) => new THREE.BoxGeometry(size.width, size.height, size.depth),
  cylinder: (size) => new THREE.CylinderGeometry(size.radius, size.radius, size.height, CYLINDER_SEGMENTS),
  plane: createPlaneGeometry,
  [SPHERE_SHAPE]: (size) => new THREE.SphereGeometry(size.radius, SPHERE_WIDTH_SEGMENTS, SPHERE_HEIGHT_SEGMENTS),
  [LABEL_SHAPE]: createPlaneGeometry,
};

function getGeometry(item, resourceCache) {
  const createGeometry = GEOMETRY_FACTORIES[item.shape];
  if (!createGeometry) {
    throw new Error(`Unknown scenery shape: ${item.shape}`);
  }
  const key = `geometry:${item.shape}:${Object.values(item.size).join('x')}`;
  return resourceCache.getOrCreate(key, () => createGeometry(item.size));
}

function createMaterial(item) {
  const material = new THREE.MeshLambertMaterial({ color: item.color });
  if (item.glows) {
    material.emissive = new THREE.Color(item.color);
    material.emissiveIntensity = SCENERY_GLOW_INTENSITY;
  }
  return material;
}

function getMaterial(item, resourceCache) {
  if (item.shape === LABEL_SHAPE) {
    return getLabelMaterial(item, resourceCache);
  }
  const key = `material:${item.color}:${Boolean(item.glows)}`;
  return resourceCache.getOrCreate(key, () => createMaterial(item));
}

export function createSceneryMesh(item, resourceCache) {
  const mesh = new THREE.Mesh(getGeometry(item, resourceCache), getMaterial(item, resourceCache));
  mesh.position.set(item.position.x, item.position.y, item.position.z);
  mesh.rotation.order = SCENERY_ROTATION_ORDER;
  mesh.rotation.set(item.rotationX ?? 0, item.rotationY ?? 0, 0);
  return mesh;
}
