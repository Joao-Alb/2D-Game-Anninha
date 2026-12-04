export const ENEMY_STATES = {
  idle: 'idle',
  chasing: 'chasing',
  defeated: 'defeated',
};

export const ENEMY_TYPES = {
  robot: {
    actorId: 'robo',
    nameKey: 'robotName',
    maxLife: 15,
    speed: 3.2,
    radius: 1.8,
    damage: 20,
    attackRange: 3.5,
    attackCooldown: 1.4,
    aggroRange: 26,
  },
};
