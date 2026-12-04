import * as THREE from 'three';
import { PROJECTILE_SEGMENTS, PROJECTILE_GLOW_INTENSITY } from '../config/constants.js';

function getProjectileGeometry(projectileType, resourceCache) {
  const key = `geometry:projectile:${projectileType.size}`;
  return resourceCache.getOrCreate(key, () => (
    new THREE.SphereGeometry(projectileType.size, PROJECTILE_SEGMENTS, PROJECTILE_SEGMENTS)
  ));
}

function createProjectileMaterial(color) {
  return new THREE.MeshLambertMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: PROJECTILE_GLOW_INTENSITY,
  });
}

function getProjectileMaterial(projectileType, resourceCache) {
  const key = `material:projectile:${projectileType.color}`;
  return resourceCache.getOrCreate(key, () => createProjectileMaterial(projectileType.color));
}

function createHiddenMesh(geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.visible = false;
  return mesh;
}

export function createProjectilePool(projectileType, capacity, resourceCache) {
  const group = new THREE.Group();
  if (!projectileType) {
    return { group, meshes: [] };
  }
  const geometry = getProjectileGeometry(projectileType, resourceCache);
  const material = getProjectileMaterial(projectileType, resourceCache);
  const meshes = Array.from({ length: capacity }, () => createHiddenMesh(geometry, material));
  group.add(...meshes);
  return { group, meshes };
}

export function updateProjectilePool(pool, projectiles) {
  pool.meshes.forEach((mesh, index) => {
    const projectile = projectiles[index];
    mesh.visible = projectile !== undefined;
    if (projectile) {
      mesh.position.set(projectile.x, projectile.y, projectile.z);
    }
  });
}
