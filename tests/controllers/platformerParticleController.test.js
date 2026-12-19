import { describe, it, expect, beforeEach } from 'vitest';
import {
  spawnPlatformerBurst,
  updatePlatformerParticles,
  resetPlatformerParticles,
  getPlatformerParticles,
  isPlatformerParticleEffectAvailable,
} from '../../src/controllers/platformerParticleController.js';
import { MAX_ALIVE_PARTICLES, PARTICLE_EFFECTS, PARTICLE_SPRITE_IDS } from '../../src/config/platformer/particles.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';

const ROCKS = PARTICLE_EFFECTS.rocks;
const SPARKS = PARTICLE_EFFECTS.sparks;
const ORIGIN = { x: 50, y: 3 };
const BURST = { ...ORIGIN, count: 30, effect: 'rocks' };
const FRAME_SECONDS = 1 / 60;
const FINE_FRAME_SECONDS = 1 / 240;
const CLOSE_ENOUGH_TILES = 0.2;
const HALF_SECOND = 0.5;

function fly(seconds, frameSeconds = FRAME_SECONDS) {
  const frames = Math.round(seconds / frameSeconds);
  for (let frame = 0; frame < frames; frame += 1) {
    updatePlatformerParticles(frameSeconds);
  }
}

describe('platformer particle effects', () => {
  it('knows the rocks effect and nothing else', () => {
    expect(isPlatformerParticleEffectAvailable('rocks')).toBe(true);
    expect(isPlatformerParticleEffectAvailable('confetti')).toBe(false);
  });

  it('draws every effect only with sprites that exist', () => {
    PARTICLE_SPRITE_IDS.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
    expect(PARTICLE_SPRITE_IDS).toEqual(expect.arrayContaining(ROCKS.spriteIds));
  });
});

describe('spawning a burst', () => {
  beforeEach(resetPlatformerParticles);

  it('creates as many particles as asked, at the ground spot of the burst', () => {
    spawnPlatformerBurst(BURST);
    const particles = getPlatformerParticles();
    expect(particles).toHaveLength(BURST.count);
    particles.forEach((particle) => {
      expect(particle.y).toBe(ORIGIN.y);
      expect(Math.abs(particle.x - ORIGIN.x)).toBeLessThanOrEqual(ROCKS.spawnWidth / 2);
    });
  });

  it('throws the rocks up and to both sides, never down', () => {
    spawnPlatformerBurst(BURST);
    const particles = getPlatformerParticles();
    particles.forEach((particle) => expect(particle.velocityY).toBeGreaterThan(0));
    expect(particles.some((particle) => particle.velocityX > 0)).toBe(true);
    expect(particles.some((particle) => particle.velocityX < 0)).toBe(true);
  });

  it('gives each rock its own speed, with every speed inside the effect range', () => {
    spawnPlatformerBurst(BURST);
    const speeds = getPlatformerParticles().map((particle) => Math.hypot(particle.velocityX, particle.velocityY));
    expect(new Set(speeds.map((speed) => speed.toFixed(3))).size).toBeGreaterThan(1);
    speeds.forEach((speed) => {
      expect(speed).toBeGreaterThanOrEqual(ROCKS.minSpeed - CLOSE_ENOUGH_TILES);
      expect(speed).toBeLessThanOrEqual(ROCKS.maxSpeed + CLOSE_ENOUGH_TILES);
    });
  });

  it('uses every sprite of the effect', () => {
    spawnPlatformerBurst(BURST);
    const used = new Set(getPlatformerParticles().map((particle) => particle.spriteId));
    expect(used).toEqual(new Set(ROCKS.spriteIds));
  });

  it('spins the rocks in both directions', () => {
    spawnPlatformerBurst(BURST);
    const spins = getPlatformerParticles().map((particle) => particle.spinSpeed);
    expect(spins.some((spin) => spin > 0)).toBe(true);
    expect(spins.some((spin) => spin < 0)).toBe(true);
  });

  it('makes two bursts in a row look different from each other', () => {
    spawnPlatformerBurst(BURST);
    spawnPlatformerBurst(BURST);
    const particles = getPlatformerParticles();
    expect(particles[0].velocityX).not.toBe(particles[BURST.count].velocityX);
  });

  it('makes the same burst again after a reset, so it is predictable', () => {
    spawnPlatformerBurst(BURST);
    const firstRun = getPlatformerParticles().map((particle) => particle.velocityX);
    resetPlatformerParticles();
    spawnPlatformerBurst(BURST);
    expect(getPlatformerParticles().map((particle) => particle.velocityX)).toEqual(firstRun);
  });

  it('never keeps more particles than the limit', () => {
    spawnPlatformerBurst({ ...BURST, count: MAX_ALIVE_PARTICLES });
    spawnPlatformerBurst(BURST);
    expect(getPlatformerParticles()).toHaveLength(MAX_ALIVE_PARTICLES);
  });

  it('creates nothing for a burst of zero rocks', () => {
    spawnPlatformerBurst({ ...BURST, count: 0 });
    expect(getPlatformerParticles()).toHaveLength(0);
  });

  it('forgets every particle on reset', () => {
    spawnPlatformerBurst(BURST);
    resetPlatformerParticles();
    expect(getPlatformerParticles()).toHaveLength(0);
  });
});

describe('moving the particles', () => {
  beforeEach(resetPlatformerParticles);

  it('lifts a rock first and then pulls it down with gravity', () => {
    spawnPlatformerBurst({ ...BURST, count: 1 });
    const [rock] = getPlatformerParticles();
    const launchSpeedY = rock.velocityY;
    updatePlatformerParticles(FRAME_SECONDS);
    expect(rock.y).toBeGreaterThan(ORIGIN.y);
    expect(rock.velocityY).toBeCloseTo(launchSpeedY - ROCKS.gravity * FRAME_SECONDS, 5);
  });

  it('moves a rock sideways at a constant speed', () => {
    spawnPlatformerBurst({ ...BURST, count: 1 });
    const [rock] = getPlatformerParticles();
    const startX = rock.x;
    const speedX = rock.velocityX;
    updatePlatformerParticles(HALF_SECOND / 10);
    expect(rock.x).toBeCloseTo(startX + speedX * (HALF_SECOND / 10), 5);
    expect(rock.velocityX).toBe(speedX);
  });

  it('turns the rock while it flies', () => {
    spawnPlatformerBurst({ ...BURST, count: 1 });
    const [rock] = getPlatformerParticles();
    updatePlatformerParticles(FRAME_SECONDS);
    expect(rock.rotation).toBeCloseTo(rock.spinSpeed * FRAME_SECONDS, 5);
  });

  it('removes a rock when it lands back on the ground', () => {
    spawnPlatformerBurst(BURST);
    fly(ROCKS.lifeSeconds / 2);
    expect(getPlatformerParticles().length).toBeLessThan(BURST.count);
    getPlatformerParticles().forEach((particle) => expect(particle.y).toBeGreaterThan(ORIGIN.y));
  });

  it('removes every rock by the end of the effect life, none flying forever', () => {
    spawnPlatformerBurst(BURST);
    fly(ROCKS.lifeSeconds + FRAME_SECONDS);
    expect(getPlatformerParticles()).toHaveLength(0);
  });

  it('removes a rock that outlives its life even if it is still in the air', () => {
    spawnPlatformerBurst({ ...BURST, count: 1 });
    const [rock] = getPlatformerParticles();
    rock.gravity = 0;
    fly(ROCKS.lifeSeconds + FRAME_SECONDS);
    expect(getPlatformerParticles()).toHaveLength(0);
  });

  it('flies about the same with small and with big frames', () => {
    spawnPlatformerBurst({ ...BURST, count: 1 });
    const [bigFrames] = getPlatformerParticles();
    fly(HALF_SECOND / 2, FRAME_SECONDS);
    const bigFramesPosition = { x: bigFrames.x, y: bigFrames.y };
    resetPlatformerParticles();
    spawnPlatformerBurst({ ...BURST, count: 1 });
    const [smallFrames] = getPlatformerParticles();
    fly(HALF_SECOND / 2, FINE_FRAME_SECONDS);
    expect(smallFrames.x).toBeCloseTo(bigFramesPosition.x, 1);
    expect(smallFrames.y).toBeCloseTo(bigFramesPosition.y, 0);
  });

  it('does nothing when there are no particles', () => {
    updatePlatformerParticles(FRAME_SECONDS);
    expect(getPlatformerParticles()).toHaveLength(0);
  });
});

describe('the sparks effect', () => {
  const SPARK_BURST = { ...ORIGIN, count: 20, effect: 'sparks' };

  beforeEach(resetPlatformerParticles);

  it('is a known effect drawn with sprites that exist', () => {
    expect(isPlatformerParticleEffectAvailable('sparks')).toBe(true);
    expect(PARTICLE_SPRITE_IDS).toEqual(expect.arrayContaining(SPARKS.spriteIds));
    SPARKS.spriteIds.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
  });

  it('throws big and small sparks up and to both sides', () => {
    spawnPlatformerBurst(SPARK_BURST);
    const particles = getPlatformerParticles();
    expect(new Set(particles.map((particle) => particle.spriteId))).toEqual(new Set(SPARKS.spriteIds));
    particles.forEach((particle) => expect(particle.velocityY).toBeGreaterThan(0));
    expect(particles.some((particle) => particle.velocityX > 0)).toBe(true);
    expect(particles.some((particle) => particle.velocityX < 0)).toBe(true);
  });

  it('lasts less than the rocks and is gone after its life', () => {
    expect(SPARKS.lifeSeconds).toBeLessThan(ROCKS.lifeSeconds);
    spawnPlatformerBurst(SPARK_BURST);
    fly(SPARKS.lifeSeconds + FRAME_SECONDS);
    expect(getPlatformerParticles()).toHaveLength(0);
  });
});
