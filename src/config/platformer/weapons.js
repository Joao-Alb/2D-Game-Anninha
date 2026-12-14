export const PLATFORMER_WEAPONS = {
  skewer: {
    speed: 20,
    damage: 1,
    cooldown: 0.32,
    maxDistance: 30,
    width: 0.9,
    height: 0.3,
    spawnOffset: 0.6,
    spawnHeightRatio: 0.55,
    spriteId: 'skewer',
  },
  popcorn: {
    speed: 24,
    damage: 1,
    cooldown: 0.25,
    maxDistance: 30,
    width: 0.55,
    height: 0.4,
    spawnOffset: 0.6,
    spawnHeightRatio: 0.55,
    spriteId: 'popcorn',
  },
};

export const MAX_ALIVE_PROJECTILES = 12;
export const PROJECTILE_MAX_STEP = 0.4;
