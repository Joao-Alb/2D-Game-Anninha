import * as THREE from 'three';
import { RENDER_ORDER, GLOW_TEXTURE_PIXELS } from '../config/platformer/view.js';
import { createBottomCenterPlane } from './spriteMaterial.js';

const GLOW_CENTER_ALPHA = 1;
const GLOW_MIDDLE_ALPHA = 0.35;
const GLOW_MIDDLE_STOP = 0.45;
const GLOW_EDGE_ALPHA = 0;

function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = GLOW_TEXTURE_PIXELS;
  canvas.height = GLOW_TEXTURE_PIXELS;
  const context = canvas.getContext('2d');
  const half = GLOW_TEXTURE_PIXELS / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, `rgba(255, 255, 255, ${GLOW_CENTER_ALPHA})`);
  gradient.addColorStop(GLOW_MIDDLE_STOP, `rgba(255, 255, 255, ${GLOW_MIDDLE_ALPHA})`);
  gradient.addColorStop(1, `rgba(255, 255, 255, ${GLOW_EDGE_ALPHA})`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, GLOW_TEXTURE_PIXELS, GLOW_TEXTURE_PIXELS);
  return new THREE.CanvasTexture(canvas);
}

function createGlowMaterial(texture, light) {
  return new THREE.MeshBasicMaterial({
    map: texture,
    color: light.color,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    opacity: light.intensity,
  });
}

export function createLightGlow(light, resourceCache) {
  const geometry = resourceCache.getOrCreate('drawing:geometry', createBottomCenterPlane);
  const texture = resourceCache.getOrCreate('glow:texture', createGlowTexture);
  const material = resourceCache.getOrCreate(`glow:${light.id}:material`, () => createGlowMaterial(texture, light));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(light.radius * 2, light.radius * 2, 1);
  mesh.position.set(light.x, light.y - light.radius, 0);
  mesh.renderOrder = RENDER_ORDER.glow;
  return { mesh, intensity: light.intensity, flicker: light.flicker };
}

export function updateLightGlow(glow, flickerFactor) {
  const factor = glow.flicker ? flickerFactor : 1;
  glow.mesh.material.opacity = glow.intensity * factor;
}
