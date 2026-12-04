import * as THREE from 'three';
import { CYLINDER_SEGMENTS, SCENERY_GLOW_INTENSITY } from '../config/constants.js';
import { createResourceCache } from './resourceCache.js';

const resourceCache = createResourceCache();

const GEOMETRY_FACTORIES = {
  box: (size) => new THREE.BoxGeometry(size.width, size.height, size.depth),
  cylinder: (size) => new THREE.CylinderGeometry(size.radius, size.radius, size.height, CYLINDER_SEGMENTS),
  plane: (size) => new THREE.PlaneGeometry(size.width, size.height),
};

function getGeometry(item) {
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

function getMaterial(item) {
  const key = `material:${item.color}:${Boolean(item.glows)}`;
  return resourceCache.getOrCreate(key, () => createMaterial(item));
}

export function createSceneryMesh(item) {
  const mesh = new THREE.Mesh(getGeometry(item), getMaterial(item));
  mesh.position.set(item.position.x, item.position.y, item.position.z);
  mesh.rotation.order = 'YXZ';
  mesh.rotation.set(item.rotationX ?? 0, item.rotationY ?? 0, 0);
  return mesh;
}

export function disposeSceneryCache() {
  resourceCache.disposeAll();
}
