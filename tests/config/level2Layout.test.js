import { describe, it, expect } from 'vitest';
import { level2 } from '../../src/config/levels/level2.js';
import { getSolidSceneryItems } from '../../src/controllers/sceneryController.js';
import { buildObstacles, isPositionBlocked, isOutsideBounds } from '../../src/controllers/collisionController.js';
import { ENEMY_TYPES } from '../../src/config/enemyTypes.js';
import { PLAYER_COLLISION_RADIUS, COMPANION_COLLISION_RADIUS } from '../../src/config/movement.js';

const PLAYER_CLEARANCE = 2;

const obstacles = buildObstacles(getSolidSceneryItems(level2));
const proposalArea = level2.triggers.find((trigger) => trigger.id === 'proposal').when.area;
const caterpillar = level2.enemies.find((enemy) => enemy.type === 'caterpillar');

function findPrefabLines(prefabName) {
  return level2.scenery.filter((item) => item.prefab === prefabName);
}

function isInsideArea(point, area) {
  return point.x >= area.minX && point.x <= area.maxX && point.z >= area.minZ && point.z <= area.maxZ;
}

describe('level 2 layout seen from the player spawn looking at -z', () => {
  const [house] = findPrefabLines('bbqHouse');
  const [pool] = findPrefabLines('pool');
  const [firePit] = findPrefabLines('firePit');

  it('puts the house at the back left', () => {
    expect(house.x).toBeLessThan(0);
    expect(house.z).toBeLessThan(0);
  });

  it('puts the pool and the sun loungers at the front right', () => {
    expect(pool.x).toBeGreaterThan(0);
    expect(pool.z).toBeGreaterThan(0);
    findPrefabLines('sunLounger').forEach((lounger) => {
      expect(lounger.x).toBeGreaterThan(0);
      expect(lounger.z).toBeGreaterThan(0);
    });
  });

  it('puts the fire pit and the benches at the back right', () => {
    [firePit, ...findPrefabLines('bench')].forEach((item) => {
      expect(item.x).toBeGreaterThan(0);
      expect(item.z).toBeLessThan(0);
    });
  });
});

describe('level 2 proposal trigger', () => {
  it('has an area that contains every bench', () => {
    findPrefabLines('bench').forEach((bench) => {
      expect(isInsideArea(bench, proposalArea)).toBe(true);
    });
  });

  it('has an area that contains the fire pit', () => {
    expect(isInsideArea(findPrefabLines('firePit')[0], proposalArea)).toBe(true);
  });

  it('has an area that does not contain the player spawn', () => {
    expect(isInsideArea(level2.player, proposalArea)).toBe(false);
  });

  it('has an area inside the level bounds', () => {
    expect(isOutsideBounds({ x: proposalArea.minX, z: proposalArea.minZ }, level2.bounds)).toBe(false);
    expect(isOutsideBounds({ x: proposalArea.maxX, z: proposalArea.maxZ }, level2.bounds)).toBe(false);
  });
});

describe('level 2 spawn points', () => {
  it('keeps the player spawn free of solid scenery and of the pool water with room to walk', () => {
    expect(isPositionBlocked(level2.player, PLAYER_COLLISION_RADIUS + PLAYER_CLEARANCE, obstacles)).toBe(false);
  });

  it('keeps every companion spawn free of solid scenery', () => {
    level2.companions.forEach((companion) => {
      expect(isPositionBlocked(companion, COMPANION_COLLISION_RADIUS + PLAYER_CLEARANCE, obstacles)).toBe(false);
    });
  });

  it('hides the caterpillar where its body does not touch any solid scenery', () => {
    expect(caterpillar.visible).toBe(false);
    expect(isPositionBlocked(caterpillar, ENEMY_TYPES.caterpillar.radius, obstacles)).toBe(false);
  });
});
