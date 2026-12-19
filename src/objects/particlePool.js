import * as THREE from 'three';
import { RENDER_ORDER } from '../config/platformer/view.js';
import { getDrawingMaterial, getDrawingSize } from './drawingMesh.js';
import { createBottomCenterPlane } from './spriteMaterial.js';

const HALF = 0.5;

function createLooks(spriteIds, drawings, resourceCache) {
  return Object.fromEntries(
    spriteIds.map((spriteId) => [
      spriteId,
      { material: getDrawingMaterial(spriteId, drawings[spriteId], resourceCache), size: getDrawingSize(drawings[spriteId]) },
    ]),
  );
}

export function createParticlePool(spriteIds, drawings, capacity, resourceCache) {
  const looks = createLooks(spriteIds, drawings, resourceCache);
  const geometry = resourceCache.getOrCreate('drawing:geometry', createBottomCenterPlane);
  const group = new THREE.Group();
  const meshes = Array.from({ length: capacity }, () => {
    const mesh = new THREE.Mesh(geometry, looks[spriteIds[0]].material);
    mesh.renderOrder = RENDER_ORDER.particles;
    mesh.visible = false;
    group.add(mesh);
    return mesh;
  });
  return { group, meshes, looks };
}

function showParticle(mesh, particle, look) {
  const halfHeight = look.size.height * HALF;
  mesh.material = look.material;
  mesh.scale.set(look.size.width, look.size.height, 1);
  mesh.rotation.z = particle.rotation;
  mesh.position.set(
    particle.x + Math.sin(particle.rotation) * halfHeight,
    particle.y - Math.cos(particle.rotation) * halfHeight,
    0,
  );
}

export function updateParticlePool(pool, particles) {
  pool.meshes.forEach((mesh, index) => {
    const particle = particles[index];
    mesh.visible = particle !== undefined;
    if (particle !== undefined) {
      showParticle(mesh, particle, pool.looks[particle.spriteId]);
    }
  });
}
