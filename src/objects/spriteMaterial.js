import * as THREE from 'three';

export function createSpriteMaterial(texture, color = 0xffffff) {
  return new THREE.MeshBasicMaterial({
    map: texture,
    color,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
}

export function createBottomCenterPlane() {
  const geometry = new THREE.PlaneGeometry(1, 1);
  geometry.translate(0, 0.5, 0);
  return geometry;
}
