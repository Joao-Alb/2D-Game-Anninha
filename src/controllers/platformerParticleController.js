import { MAX_ALIVE_PARTICLES, PARTICLE_EFFECTS, PARTICLE_SPREAD_STEPS } from '../config/platformer/particles.js';
import { lerp } from './easingController.js';

const HALF = 0.5;
const SPIN_DIRECTIONS = [1, -1];

let particles = [];
let spawnedCount = 0;

export function resetPlatformerParticles() {
  particles = [];
  spawnedCount = 0;
}

export function getPlatformerParticles() {
  return particles;
}

export function isPlatformerParticleEffectAvailable(effectName) {
  return Object.hasOwn(PARTICLE_EFFECTS, effectName);
}

function getSpread(sequenceNumber, spreadStep) {
  return ((sequenceNumber + 1) * spreadStep) % 1;
}

function buildParticle(effect, origin, sequenceNumber) {
  const angle = lerp(effect.minAngle, effect.maxAngle, getSpread(sequenceNumber, PARTICLE_SPREAD_STEPS.angle));
  const speed = lerp(effect.minSpeed, effect.maxSpeed, getSpread(sequenceNumber, PARTICLE_SPREAD_STEPS.speed));
  const spinDirection = SPIN_DIRECTIONS[sequenceNumber % SPIN_DIRECTIONS.length];
  const sideOffset = (getSpread(sequenceNumber, PARTICLE_SPREAD_STEPS.offset) - HALF) * effect.spawnWidth;
  return {
    spriteId: effect.spriteIds[sequenceNumber % effect.spriteIds.length],
    x: origin.x + sideOffset,
    y: origin.y,
    floorY: origin.y,
    velocityX: Math.cos(angle) * speed,
    velocityY: Math.sin(angle) * speed,
    gravity: effect.gravity,
    rotation: 0,
    spinSpeed: spinDirection * getSpread(sequenceNumber, PARTICLE_SPREAD_STEPS.spin) * effect.maxSpinSpeed,
    ageSeconds: 0,
    lifeSeconds: effect.lifeSeconds,
  };
}

export function spawnPlatformerBurst({ x, y, count, effect }) {
  const effectDefinition = PARTICLE_EFFECTS[effect];
  for (let index = 0; index < count && particles.length < MAX_ALIVE_PARTICLES; index += 1) {
    particles.push(buildParticle(effectDefinition, { x, y }, spawnedCount));
    spawnedCount += 1;
  }
}

function advanceParticle(particle, delta) {
  particle.ageSeconds += delta;
  particle.velocityY -= particle.gravity * delta;
  particle.x += particle.velocityX * delta;
  particle.y += particle.velocityY * delta;
  particle.rotation += particle.spinSpeed * delta;
}

function hasLanded(particle) {
  return particle.velocityY < 0 && particle.y <= particle.floorY;
}

function isParticleDone(particle) {
  return particle.ageSeconds >= particle.lifeSeconds || hasLanded(particle);
}

export function updatePlatformerParticles(delta) {
  particles.forEach((particle) => advanceParticle(particle, delta));
  particles = particles.filter((particle) => !isParticleDone(particle));
}
