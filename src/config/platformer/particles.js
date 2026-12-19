export const MAX_ALIVE_PARTICLES = 90;

export const PARTICLE_SPREAD_STEPS = {
  angle: 0.618034,
  speed: 0.754878,
  spin: 0.569840,
  offset: 0.430160,
};

export const PARTICLE_EFFECTS = {
  rocks: {
    spriteIds: ['rockChunk', 'rockPebble', 'dirtClod'],
    spawnWidth: 2.4,
    minSpeed: 8,
    maxSpeed: 20,
    minAngle: Math.PI * 0.12,
    maxAngle: Math.PI * 0.88,
    gravity: 30,
    maxSpinSpeed: 12,
    lifeSeconds: 2,
  },
  sparks: {
    spriteIds: ['sparkBig', 'sparkSmall'],
    spawnWidth: 1.2,
    minSpeed: 5,
    maxSpeed: 12,
    minAngle: Math.PI * 0.1,
    maxAngle: Math.PI * 0.9,
    gravity: 24,
    maxSpinSpeed: 6,
    lifeSeconds: 0.9,
  },
};

export const PARTICLE_SPRITE_IDS = [...new Set(Object.values(PARTICLE_EFFECTS).flatMap((effect) => effect.spriteIds))];
