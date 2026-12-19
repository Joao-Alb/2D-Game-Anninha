import * as THREE from 'three';

export function attachGroundClip(material) {
  material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
}

export function setGroundClip(material, clipBelowY) {
  material.clippingPlanes[0].constant = -clipBelowY;
}
