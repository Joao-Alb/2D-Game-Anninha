import * as THREE from 'three';
import { RENDER_ORDER } from '../config/platformer/view.js';
import { createDrawingMesh, getDrawingSize } from './drawingMesh.js';

const OUT_OF_SIGHT_Y = -100;

export function createProjectilePool(spriteId, drawing, capacity, resourceCache) {
  const group = new THREE.Group();
  const size = getDrawingSize(drawing);
  const meshes = Array.from({ length: capacity }, () => {
    const mesh = createDrawingMesh(spriteId, drawing, RENDER_ORDER.projectiles, resourceCache);
    mesh.visible = false;
    group.add(mesh);
    return mesh;
  });
  return { group, meshes, height: size.height };
}

export function updateProjectilePool(pool, projectiles) {
  pool.meshes.forEach((mesh, index) => {
    const projectile = projectiles[index];
    mesh.visible = projectile !== undefined;
    if (projectile === undefined) {
      mesh.position.y = OUT_OF_SIGHT_Y;
      return;
    }
    const widthTiles = Math.abs(mesh.scale.x);
    mesh.scale.x = projectile.direction * widthTiles;
    const halfHeight = pool.height / 2;
    mesh.rotation.z = projectile.tiltAngle;
    mesh.position.set(
      projectile.x + Math.sin(projectile.tiltAngle) * halfHeight,
      projectile.y - Math.cos(projectile.tiltAngle) * halfHeight,
      0,
    );
  });
}
