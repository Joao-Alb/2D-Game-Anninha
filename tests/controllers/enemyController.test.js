import { describe, it, expect } from 'vitest';
import {
  updateEnemies,
  damageEnemy,
  getEngagedEnemy,
  getEnemies,
  canBeHit,
} from '../../src/controllers/enemyController.js';
import { updateActorAnimations } from '../../src/controllers/actorAnimationController.js';
import { updateDamageTimers, isAlive } from '../../src/controllers/damageController.js';
import { startLevel, getActorById, getPlayer } from '../../src/controllers/levelController.js';
import { ENEMY_TYPES, ENEMY_STATES } from '../../src/config/enemyTypes.js';
import { ACTOR_POSES } from '../../src/config/actors.js';
import { DEFEAT_FALL_SECONDS, ATTACK_ANIMATION_SECONDS } from '../../src/config/actorAnimation.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';

const ROBOT = ENEMY_TYPES.robot;
const FRAME_SECONDS = 0.1;
const PRECISION_DIGITS = 5;
const QUARTER_TURN = Math.PI / 2;
const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
const OUTSIDE_AGGRO_X = ROBOT.aggroRange + 5;
const INSIDE_AGGRO_X = ROBOT.aggroRange - 1;
const INSIDE_ATTACK_X = ROBOT.attackRange - 1;
const HUGE_DAMAGE = 100000;
const FRAMES_BEFORE_SECOND_ATTACK = 10;
const FRAMES_AFTER_SECOND_ATTACK = 20;

function buildLevel(enemyX, overrides = {}) {
  return {
    bounds: WIDE_BOUNDS,
    scenery: [],
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    enemies: [{ id: 'robo1', type: 'robot', x: enemyX, z: 0, facing: 0 }],
    ...overrides,
  };
}

function startWithEnemyAt(enemyX, overrides) {
  startLevel(buildLevel(enemyX, overrides));
  return getActorById('robo1');
}

function startChasingAt(enemyX, overrides) {
  const enemy = startWithEnemyAt(enemyX, overrides);
  enemy.state = ENEMY_STATES.chasing;
  return enemy;
}

function runFrames(count) {
  for (let frame = 0; frame < count; frame += 1) {
    updateEnemies(FRAME_SECONDS);
    updateDamageTimers(FRAME_SECONDS);
  }
}

describe('enemy aggro', () => {
  it('stays still while the player is outside the aggro range', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    runFrames(10);
    expect(enemy.state).toBe(ENEMY_STATES.idle);
    expect(enemy.x).toBe(OUTSIDE_AGGRO_X);
    expect(enemy.moving).toBe(false);
  });

  it('starts chasing when the player enters the aggro range', () => {
    const enemy = startWithEnemyAt(INSIDE_AGGRO_X);
    updateEnemies(FRAME_SECONDS);
    expect(enemy.state).toBe(ENEMY_STATES.chasing);
    expect(getEngagedEnemy()).toBe(enemy);
  });

  it('has no engaged enemy while all of them are idle', () => {
    startWithEnemyAt(OUTSIDE_AGGRO_X);
    expect(getEngagedEnemy()).toBeNull();
  });

  it('waits for the attack cooldown before the first hit after the aggro', () => {
    startWithEnemyAt(INSIDE_ATTACK_X);
    updateEnemies(FRAME_SECONDS);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE);
  });
});

describe('enemy chase', () => {
  it('walks toward the player in proportion to the delta', () => {
    const enemy = startChasingAt(ROBOT.attackRange + 10);
    updateEnemies(FRAME_SECONDS);
    expect(enemy.x).toBeCloseTo(ROBOT.attackRange + 10 - ROBOT.speed * FRAME_SECONDS, PRECISION_DIGITS);
    expect(enemy.moving).toBe(true);
  });

  it('turns to face the player', () => {
    const enemy = startChasingAt(ROBOT.attackRange + 10);
    updateEnemies(FRAME_SECONDS);
    expect(enemy.facing).toBeCloseTo(-QUARTER_TURN, PRECISION_DIGITS);
  });

  it('does not move when the delta is zero', () => {
    const enemy = startChasingAt(ROBOT.attackRange + 10);
    updateEnemies(0);
    expect(enemy.x).toBe(ROBOT.attackRange + 10);
  });

  it('stops walking once inside the attack range', () => {
    const enemy = startChasingAt(ROBOT.attackRange + 3);
    runFrames(60);
    expect(enemy.moving).toBe(false);
    expect(enemy.x).toBeLessThanOrEqual(ROBOT.attackRange);
    expect(enemy.x).toBeGreaterThan(ROBOT.attackRange - ROBOT.speed * FRAME_SECONDS);
  });

  it('is stopped by solid scenery using its own radius', () => {
    const wall = { shape: 'box', size: { width: 2, height: 2, depth: 40 }, position: { x: 20, y: 1, z: 0 }, solid: true };
    const enemy = startChasingAt(ROBOT.attackRange + 30, { scenery: [wall] });
    runFrames(200);
    expect(enemy.x).toBeGreaterThanOrEqual(21 + ROBOT.radius);
  });
});

describe('enemy attack', () => {
  it('hits the player when inside the attack range and ready', () => {
    const enemy = startChasingAt(INSIDE_ATTACK_X);
    updateEnemies(FRAME_SECONDS);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - ROBOT.damage);
    expect(enemy.attackCooldownRemaining).toBeGreaterThan(0);
  });

  it('does not hit again before the attack cooldown ends', () => {
    startChasingAt(INSIDE_ATTACK_X);
    runFrames(FRAMES_BEFORE_SECOND_ATTACK);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - ROBOT.damage);
  });

  it('hits again after the attack cooldown ends', () => {
    startChasingAt(INSIDE_ATTACK_X);
    runFrames(FRAMES_AFTER_SECOND_ATTACK);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE - 2 * ROBOT.damage);
  });

  it('does not hit from outside the attack range', () => {
    startChasingAt(ROBOT.attackRange + 10);
    updateEnemies(FRAME_SECONDS);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('does not hit a player that is invulnerable but still restarts the cooldown', () => {
    const enemy = startChasingAt(INSIDE_ATTACK_X);
    getPlayer().invulnerableRemaining = 1;
    updateEnemies(FRAME_SECONDS);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE);
    expect(enemy.attackCooldownRemaining).toBe(ROBOT.attackCooldown);
  });

  it('starts the attack animation when it hits', () => {
    const enemy = startChasingAt(INSIDE_ATTACK_X);
    updateEnemies(FRAME_SECONDS);
    expect(enemy.attackAnimationRemaining).toBe(ATTACK_ANIMATION_SECONDS);
  });

  it('does not start the attack animation while the cooldown is running', () => {
    const enemy = startChasingAt(INSIDE_ATTACK_X);
    enemy.attackCooldownRemaining = 1;
    updateEnemies(FRAME_SECONDS);
    expect(enemy.attackAnimationRemaining).toBe(0);
  });

  it('shows the attack clip after hitting and the walk clip while chasing', () => {
    const attacker = startChasingAt(INSIDE_ATTACK_X);
    updateEnemies(FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(attacker.clip).toBe('attack');
    const chaser = startChasingAt(ROBOT.attackRange + 10);
    updateEnemies(FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(chaser.clip).toBe('walk');
  });

  it('never takes the player life below zero', () => {
    startChasingAt(INSIDE_ATTACK_X);
    getPlayer().life = 1;
    runFrames(100);
    expect(getPlayer().life).toBe(0);
  });
});

describe('enemy damage and defeat', () => {
  it('loses life when damaged', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, 2);
    expect(enemy.life).toBe(ROBOT.maxLife - 2);
    expect(enemy.hitFlashRemaining).toBeGreaterThan(0);
  });

  it('takes damage from consecutive hits without invulnerability', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, 2);
    damageEnemy(enemy, 3);
    expect(enemy.life).toBe(ROBOT.maxLife - 5);
  });

  it('starts chasing when damaged from far away', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, 1);
    expect(enemy.state).toBe(ENEMY_STATES.chasing);
  });

  it('is defeated when the life reaches zero', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    expect(enemy.life).toBe(0);
    expect(enemy.state).toBe(ENEMY_STATES.defeated);
    expect(isAlive(enemy)).toBe(false);
  });

  it('starts falling when defeated and is still standing until the fall ends', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    expect(enemy.pose).toBe(ACTOR_POSES.standing);
    damageEnemy(enemy, HUGE_DAMAGE);
    expect(enemy.pose).toBe(ACTOR_POSES.standing);
    expect(enemy.animation).toEqual({ name: 'fall', elapsed: 0, duration: DEFEAT_FALL_SECONDS });
  });

  it('ends lying down once the fall animation completes', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    updateActorAnimations(DEFEAT_FALL_SECONDS);
    expect(enemy.pose).toBe(ACTOR_POSES.lying);
    expect(enemy.animation).toBeNull();
  });

  it('stays lying and does not fall again when updated after the fall', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    updateActorAnimations(DEFEAT_FALL_SECONDS);
    updateEnemies(FRAME_SECONDS);
    damageEnemy(enemy, 1);
    expect(enemy.pose).toBe(ACTOR_POSES.lying);
    expect(enemy.animation).toBeNull();
  });

  it('keeps the fall clip for a defeated enemy', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    updateActorAnimations(FRAME_SECONDS);
    updateActorAnimations(DEFEAT_FALL_SECONDS);
    updateEnemies(FRAME_SECONDS);
    updateActorAnimations(FRAME_SECONDS);
    expect(enemy.clip).toBe('fall');
  });

  it('does not restart the fall when the defeated enemy is updated again', () => {
    const enemy = startWithEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    enemy.animation.elapsed = 0.3;
    updateEnemies(FRAME_SECONDS);
    expect(enemy.animation.elapsed).toBe(0.3);
  });

  it('stays standing while alive', () => {
    const enemy = startChasingAt(ROBOT.attackRange + 10);
    runFrames(5);
    expect(enemy.pose).toBe(ACTOR_POSES.standing);
  });

  it('becomes defeated on update when its life was already zero', () => {
    const enemy = startChasingAt(INSIDE_ATTACK_X);
    enemy.life = 0;
    updateEnemies(FRAME_SECONDS);
    expect(enemy.state).toBe(ENEMY_STATES.defeated);
  });

  it('does not walk or attack when defeated', () => {
    const enemy = startWithEnemyAt(INSIDE_ATTACK_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    runFrames(30);
    expect(enemy.x).toBe(INSIDE_ATTACK_X);
    expect(enemy.moving).toBe(false);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('is not the engaged enemy once defeated', () => {
    const enemy = startChasingAt(INSIDE_ATTACK_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    expect(getEngagedEnemy()).toBeNull();
  });

  it('lists only the enemies of the level', () => {
    startWithEnemyAt(OUTSIDE_AGGRO_X);
    expect(getEnemies().map((enemy) => enemy.id)).toEqual(['robo1']);
  });
});

function startInvisibleEnemyAt(enemyX) {
  return startWithEnemyAt(enemyX, {
    enemies: [{ id: 'robo1', type: 'robot', x: enemyX, z: 0, facing: 0, visible: false }],
  });
}

describe('invisible enemy', () => {
  it('does not start chasing even with the player in the aggro range', () => {
    const enemy = startInvisibleEnemyAt(INSIDE_AGGRO_X);
    updateEnemies(FRAME_SECONDS);
    expect(enemy.state).toBe(ENEMY_STATES.idle);
  });

  it('does not walk or attack while chasing', () => {
    const enemy = startInvisibleEnemyAt(INSIDE_ATTACK_X);
    enemy.state = ENEMY_STATES.chasing;
    runFrames(30);
    expect(enemy.x).toBe(INSIDE_ATTACK_X);
    expect(getPlayer().life).toBe(PLAYER_MAX_LIFE);
  });

  it('takes no damage', () => {
    const enemy = startInvisibleEnemyAt(OUTSIDE_AGGRO_X);
    damageEnemy(enemy, HUGE_DAMAGE);
    expect(enemy.life).toBe(ROBOT.maxLife);
    expect(enemy.state).toBe(ENEMY_STATES.idle);
  });

  it('is never the engaged enemy', () => {
    const enemy = startInvisibleEnemyAt(INSIDE_ATTACK_X);
    enemy.state = ENEMY_STATES.chasing;
    expect(getEngagedEnemy()).toBeNull();
  });

  it('cannot be hit, but a visible living enemy can', () => {
    const enemy = startInvisibleEnemyAt(OUTSIDE_AGGRO_X);
    expect(canBeHit(enemy)).toBe(false);
    enemy.visible = true;
    expect(canBeHit(enemy)).toBe(true);
  });

  it('acts normally once it becomes visible', () => {
    const enemy = startInvisibleEnemyAt(INSIDE_AGGRO_X);
    enemy.visible = true;
    updateEnemies(FRAME_SECONDS);
    expect(enemy.state).toBe(ENEMY_STATES.chasing);
  });
});
