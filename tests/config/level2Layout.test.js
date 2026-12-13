import { describe, it, expect } from 'vitest';
import { level2 } from '../../src/config/levels/level2.js';
import { getSolidSceneryItems, getSceneryItems } from '../../src/controllers/sceneryController.js';
import { buildObstacles, isPositionBlocked, isOutsideBounds } from '../../src/controllers/collisionController.js';
import { SCENERY_PREFABS } from '../../src/config/sceneryPrefabs.js';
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

const EDGE_INSET = 0.4;
const EDGE_SAMPLE_STEP = 0.5;
const EDGE_PROBE_RADIUS = 0.1;
const PATH_SAMPLE_STEP = 0.5;
const HEDGE_PREFABS = ['hedge', 'hedgeShort'];
const OVERLAP_TOLERANCE = 0.001;
const FOREST_PREFABS = ['jucara', 'jucaraShort', 'giantFern', 'embauba', 'embaubaTall', 'ipe', 'ipeYellow'];

function buildRange(start, end, step) {
  const points = [];
  for (let value = start; value <= end; value += step) {
    points.push(value);
  }
  return points;
}

function buildPerimeterPoints(bounds) {
  const xs = buildRange(bounds.minX, bounds.maxX, EDGE_SAMPLE_STEP);
  const zs = buildRange(bounds.minZ, bounds.maxZ, EDGE_SAMPLE_STEP);
  return [
    ...xs.map((x) => ({ x, z: bounds.minZ + EDGE_INSET })),
    ...xs.map((x) => ({ x, z: bounds.maxZ - EDGE_INSET })),
    ...zs.map((z) => ({ x: bounds.minX + EDGE_INSET, z })),
    ...zs.map((z) => ({ x: bounds.maxX - EDGE_INSET, z })),
  ];
}

function buildHedgeFootprint(line) {
  const { width, depth } = SCENERY_PREFABS[line.prefab][0].size;
  const isTurned = Boolean(line.rotationY);
  const halfX = (isTurned ? depth : width) / 2;
  const halfZ = (isTurned ? width : depth) / 2;
  return { minX: line.x - halfX, maxX: line.x + halfX, minZ: line.z - halfZ, maxZ: line.z + halfZ };
}

function footprintsOverlap(first, second) {
  return (
    first.minX < second.maxX - OVERLAP_TOLERANCE &&
    first.maxX > second.minX + OVERLAP_TOLERANCE &&
    first.minZ < second.maxZ - OVERLAP_TOLERANCE &&
    first.maxZ > second.minZ + OVERLAP_TOLERANCE
  );
}

function collectMoveTargets(steps, actorId) {
  return steps.flatMap((step) => {
    if (step.type === 'parallel') {
      return collectMoveTargets(step.steps, actorId);
    }
    if (step.type === 'moveActor' && step.actorId === actorId) {
      return [step.to];
    }
    return [];
  });
}

function buildPathPoints(from, to) {
  const distance = Math.hypot(to.x - from.x, to.z - from.z);
  const stepCount = Math.ceil(distance / PATH_SAMPLE_STEP);
  return buildRange(0, stepCount, 1).map((step) => ({
    x: from.x + ((to.x - from.x) * step) / stepCount,
    z: from.z + ((to.z - from.z) * step) / stepCount,
  }));
}

describe('level 2 perimeter', () => {
  it('is closed by hedges with no gap along the bounds', () => {
    buildPerimeterPoints(level2.bounds).forEach((point) => {
      expect(isPositionBlocked(point, EDGE_PROBE_RADIUS, obstacles)).toBe(true);
    });
  });

  it('has no hedge overlapping another hedge', () => {
    const footprints = level2.scenery.filter((item) => HEDGE_PREFABS.includes(item.prefab)).map(buildHedgeFootprint);
    footprints.forEach((footprint, index) => {
      footprints.slice(index + 1).forEach((other) => {
        expect(footprintsOverlap(footprint, other)).toBe(false);
      });
    });
  });

  it('keeps every solid piece of the garden inside the bounds', () => {
    const gardenLines = level2.scenery.filter((item) => item.prefab && !HEDGE_PREFABS.includes(item.prefab));
    getSolidSceneryItems({ scenery: gardenLines }).forEach((item) => {
      expect(isOutsideBounds({ x: item.position.x, z: item.position.z }, level2.bounds)).toBe(false);
    });
  });
});

describe('level 2 forest', () => {
  const forestLines = level2.scenery.filter((item) => FOREST_PREFABS.includes(item.prefab));

  it('has a dense ring of trees', () => {
    expect(forestLines.length).toBeGreaterThanOrEqual(40);
  });

  it('keeps every tree outside the playable bounds', () => {
    forestLines.forEach((tree) => {
      expect(isOutsideBounds(tree, level2.bounds)).toBe(true);
    });
  });

  it('keeps the trees inside the ground', () => {
    const halfGround = level2.groundSize / 2;
    forestLines.forEach((tree) => {
      expect(Math.abs(tree.x)).toBeLessThan(halfGround);
      expect(Math.abs(tree.z)).toBeLessThan(halfGround);
    });
  });

  it('does not use solid parts, so trees never block anyone', () => {
    const solidParts = getSceneryItems({ scenery: forestLines }).filter((item) => item.solid);
    expect(solidParts).toHaveLength(0);
  });
});

describe('level 2 caterpillar entrance', () => {
  const entranceTargets = collectMoveTargets(level2.cutscenes.proposal, caterpillar.id);
  const entranceRoute = [caterpillar, ...entranceTargets];

  it('walks to at least one point', () => {
    expect(entranceTargets.length).toBeGreaterThan(0);
  });

  it('has a free path with room for its body from the hiding place to the lawn', () => {
    entranceRoute.slice(1).forEach((target, index) => {
      buildPathPoints(entranceRoute[index], target).forEach((point) => {
        expect(isPositionBlocked(point, ENEMY_TYPES.caterpillar.radius, obstacles)).toBe(false);
        expect(isOutsideBounds(point, level2.bounds)).toBe(false);
      });
    });
  });
});
