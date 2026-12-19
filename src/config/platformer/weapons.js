export const POPCORN_DAMAGE = 1;
export const PISTOL_DAMAGE = 1;
export const SLING_DAMAGE = 1;
export const QUARTZ_CHIP_DAMAGE = 1;
export const WATER_GUN_DAMAGE = 1;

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
    damage: POPCORN_DAMAGE,
    cooldown: 0.25,
    maxDistance: 30,
    width: 0.55,
    height: 0.4,
    spawnOffset: 0.6,
    spawnHeightRatio: 0.55,
    spriteId: 'popcorn',
  },
  pistol: {
    speed: 26,
    damage: PISTOL_DAMAGE,
    cooldown: 0.25,
    maxDistance: 30,
    width: 0.4,
    height: 0.25,
    spawnOffset: 0.6,
    spawnHeightRatio: 0.55,
    spriteId: 'pistolShot',
  },
  sling: {
    speed: 22,
    damage: SLING_DAMAGE,
    cooldown: 0.3,
    maxDistance: 30,
    width: 0.35,
    height: 0.25,
    spawnOffset: 0.6,
    spawnHeightRatio: 0.55,
    spriteId: 'slingPebble',
  },
  quartzChip: {
    speed: 22,
    damage: QUARTZ_CHIP_DAMAGE,
    cooldown: 0.3,
    maxDistance: 30,
    width: 0.35,
    height: 0.25,
    spawnOffset: 0.6,
    spawnHeightRatio: 0.55,
    spriteId: 'quartzChip',
  },
  waterGun: {
    speed: 22,
    damage: WATER_GUN_DAMAGE,
    cooldown: 0.3,
    maxDistance: 30,
    width: 0.35,
    height: 0.25,
    spawnOffset: 0.6,
    spawnHeightRatio: 0.55,
    spriteId: 'waterDrop',
  },
};

export const MAX_ALIVE_PROJECTILES = 12;
export const PROJECTILE_MAX_STEP = 0.4;
export const AUTO_AIM_RANGE = 14;
export const SHOT_FACING_HOLD_SECONDS = 0.3;
