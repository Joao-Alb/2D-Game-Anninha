import { describe, it, expect, beforeEach } from 'vitest';
import { updatePlatformerPlayer, damagePlatformerPlayer } from '../../src/controllers/platformerPlayerController.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { pressKey, releaseAllKeys, resetInput, setInputEnabled } from '../../src/controllers/inputController.js';
import { WALK_SPEED, WATER_DAMAGE } from '../../src/config/platformer/physics.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { buildPlatformerLevel, buildMapRows, TEST_LEGEND, GROUND_TOP } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 1 / 60;
const PIT = { from: 10, to: 14 };

function startFlatLevel() {
  startPlatformerLevel(buildPlatformerLevel({ enemies: [] }));
}

function startLevelWithPool() {
  const rows = buildMapRows({ pit: PIT });
  startPlatformerLevel(buildPlatformerLevel({ enemies: [], map: { rows, legend: TEST_LEGEND } }));
}

function runFrames(count) {
  for (let frame = 0; frame < count; frame += 1) {
    updatePlatformerPlayer(FRAME_SECONDS);
  }
}

describe('updatePlatformerPlayer', () => {
  beforeEach(() => {
    resetInput();
    startFlatLevel();
    runFrames(2);
  });

  it('does not move without input', () => {
    runFrames(30);
    expect(getPlatformerPlayer().x).toBe(5);
    expect(getPlatformerPlayer().moving).toBe(false);
  });

  it('walks right with D', () => {
    pressKey('KeyD');
    runFrames(60);
    expect(getPlatformerPlayer().x).toBeCloseTo(5 + WALK_SPEED, 1);
    expect(getPlatformerPlayer().moving).toBe(true);
  });

  it('walks left with the left arrow and faces left', () => {
    pressKey('ArrowLeft');
    runFrames(30);
    expect(getPlatformerPlayer().x).toBeLessThan(5);
    expect(getPlatformerPlayer().facing).toBe(-1);
  });

  it('stands still when both directions are pressed', () => {
    pressKey('KeyA');
    pressKey('KeyD');
    runFrames(30);
    expect(getPlatformerPlayer().x).toBe(5);
  });

  it('jumps with W, Space or the up arrow', () => {
    ['KeyW', 'Space', 'ArrowUp'].forEach((code) => {
      startFlatLevel();
      resetInput();
      runFrames(2);
      pressKey(code);
      runFrames(5);
      expect(getPlatformerPlayer().y).toBeGreaterThan(GROUND_TOP);
      releaseAllKeys();
    });
  });

  it('does not walk or jump while input is disabled', () => {
    setInputEnabled(false);
    pressKey('KeyD');
    pressKey('Space');
    runFrames(30);
    expect(getPlatformerPlayer().x).toBe(5);
    expect(getPlatformerPlayer().y).toBe(GROUND_TOP);
  });
});

describe('platformer player and the pool', () => {
  beforeEach(() => {
    resetInput();
    startLevelWithPool();
    runFrames(2);
  });

  it('loses a little life and returns to the last safe ground after falling in the water', () => {
    const player = getPlatformerPlayer();
    player.x = PIT.from - 0.3;
    runFrames(2);
    pressKey('KeyD');
    runFrames(90);
    expect(player.life).toBe(PLAYER_MAX_LIFE - WATER_DAMAGE);
    expect(player.x).toBeLessThan(PIT.from + 0.5);
    expect(player.y).toBe(GROUND_TOP);
  });

  it('can cross the pool with a jump without losing life', () => {
    const player = getPlatformerPlayer();
    player.x = PIT.from - 0.5;
    runFrames(2);
    pressKey('KeyD');
    pressKey('Space');
    runFrames(80);
    expect(player.life).toBe(PLAYER_MAX_LIFE);
    expect(player.x).toBeGreaterThan(PIT.to);
  });

  it('does not take the water damage twice while invulnerable', () => {
    const player = getPlatformerPlayer();
    expect(damagePlatformerPlayer(WATER_DAMAGE)).toBe(true);
    expect(damagePlatformerPlayer(WATER_DAMAGE)).toBe(false);
    expect(player.life).toBe(PLAYER_MAX_LIFE - WATER_DAMAGE);
  });
});
