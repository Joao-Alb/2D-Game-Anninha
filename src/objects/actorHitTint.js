import * as THREE from 'three';
import { BODY_FLASH_COLOR } from '../config/damageFeedback.js';

const NO_TINT = 0;
const flashColor = new THREE.Color(BODY_FLASH_COLOR);

function toTintableMaterial(material, entries) {
  if (!material.emissive) {
    return material;
  }
  const ownMaterial = material.clone();
  entries.push({ material: ownMaterial, baseEmissive: ownMaterial.emissive.clone() });
  return ownMaterial;
}

function replaceMeshMaterials(mesh, entries) {
  if (Array.isArray(mesh.material)) {
    mesh.material = mesh.material.map((material) => toTintableMaterial(material, entries));
    return;
  }
  mesh.material = toTintableMaterial(mesh.material, entries);
}

export function createActorHitTint(root) {
  const entries = [];
  root.traverse((child) => {
    if (child.isMesh) {
      replaceMeshMaterials(child, entries);
    }
  });
  return { entries, shownAmount: NO_TINT };
}

export function setActorHitTint(hitTint, amount) {
  if (hitTint.shownAmount === amount) {
    return;
  }
  hitTint.shownAmount = amount;
  hitTint.entries.forEach(({ material, baseEmissive }) => {
    material.emissive.copy(baseEmissive).lerp(flashColor, amount);
  });
}

export function disposeActorHitTint(hitTint) {
  hitTint.entries.forEach(({ material }) => material.dispose());
}
