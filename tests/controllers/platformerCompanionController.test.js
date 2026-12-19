import { describe, it, expect } from 'vitest';
import { updatePlatformerCompanions, settleActorsOnGround } from '../../src/controllers/platformerCompanionController.js';
import { startPlatformerLevel, getPlatformerActorById, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import {
  COMPANION_FOLLOW_DISTANCE,
  COMPANION_TELEPORT_DISTANCE,
  WALK_SPEED,
} from '../../src/config/platformer/physics.js';
import { buildPlatformerLevel, buildMapRows, TEST_LEGEND, GROUND_TOP } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 1 / 60;
const PIT = { from: 14, to: 17 };

function startLevel({ map, companionX = 3, playerX = 5 } = {}) {
  startPlatformerLevel(
    buildPlatformerLevel({
      enemies: [],
      map: map ?? { rows: buildMapRows(), legend: TEST_LEGEND },
      player: { actorId: 'ela', x: playerX, y: GROUND_TOP, facing: 1 },
      companions: [{ id: 'eu1', actorId: 'eu', x: companionX, y: GROUND_TOP, facing: 1 }],
    }),
  );
  settleActorsOnGround(FRAME_SECONDS);
}

function getCompanion() {
  return getPlatformerActorById('eu1');
}

function runFrames(count) {
  for (let frame = 0; frame < count; frame += 1) {
    updatePlatformerCompanions(FRAME_SECONDS);
  }
}

describe('platformer companion following', () => {
  it('stays put when it is already close to the player', () => {
    startLevel({ companionX: 5 - COMPANION_FOLLOW_DISTANCE + 0.5 });
    const startX = getCompanion().x;
    runFrames(30);
    expect(getCompanion().x).toBe(startX);
    expect(getCompanion().moving).toBe(false);
  });

  it('walks toward a player that is far to its right', () => {
    startLevel({ companionX: 1, playerX: 12 });
    runFrames(30);
    expect(getCompanion().x).toBeCloseTo(1 + WALK_SPEED * 0.5, 0);
    expect(getCompanion().facing).toBe(1);
    expect(getCompanion().moving).toBe(true);
  });

  it('walks toward a player that is far to its left', () => {
    startLevel({ companionX: 20, playerX: 8 });
    runFrames(30);
    expect(getCompanion().x).toBeLessThan(20);
    expect(getCompanion().facing).toBe(-1);
  });

  it('stops near the player without passing them', () => {
    startLevel({ companionX: 1, playerX: 12 });
    runFrames(240);
    expect(getCompanion().x).toBeLessThan(getPlayerX());
    expect(Math.abs(getPlayerX() - getCompanion().x)).toBeLessThanOrEqual(COMPANION_FOLLOW_DISTANCE + 0.1);
  });

  it('faces the player when idle', () => {
    startLevel({ companionX: 4 });
    getCompanion().facing = -1;
    runFrames(2);
    expect(getCompanion().facing).toBe(1);
  });

  it('teleports next to the player when it is too far away', () => {
    startLevel({ companionX: 1, playerX: 1 + COMPANION_TELEPORT_DISTANCE + 5 });
    runFrames(1);
    expect(Math.abs(getCompanion().x - getPlayerX())).toBeLessThan(COMPANION_FOLLOW_DISTANCE);
  });
});

function getPlayerX() {
  return getPlatformerPlayer().x;
}

describe('platformer companion obstacles', () => {
  it('jumps over a wall in its way', () => {
    const rows = buildMapRows().map((row, index) => (index === 5 ? `${row.slice(0, 8)}G${row.slice(9)}` : row));
    startLevel({ map: { rows, legend: TEST_LEGEND }, companionX: 5, playerX: 16 });
    runFrames(120);
    expect(getCompanion().x).toBeGreaterThan(9);
  });

  it('jumps across a pool instead of falling in', () => {
    const rows = buildMapRows({ pit: PIT });
    startLevel({ map: { rows, legend: TEST_LEGEND }, companionX: 10, playerX: 26 });
    runFrames(240);
    expect(getCompanion().x).toBeGreaterThan(PIT.to);
    expect(getCompanion().y).toBe(GROUND_TOP);
  });

  it('goes back to safe ground if it ends up in the water', () => {
    const rows = buildMapRows({ pit: PIT });
    startLevel({ map: { rows, legend: TEST_LEGEND }, companionX: 12, playerX: 14 });
    const companion = getCompanion();
    companion.x = PIT.from + 1;
    companion.y = GROUND_TOP - 0.5;
    runFrames(2);
    expect(companion.y).toBe(GROUND_TOP);
    expect(companion.x).toBeLessThan(PIT.from + 1);
  });
});

describe('platformer npcs and companion following', () => {
  const NPC_X = 30;

  function startLevelWithNpc() {
    startPlatformerLevel(
      buildPlatformerLevel({
        enemies: [],
        npcs: [{ id: 'agune1', actorId: 'agune', x: NPC_X, y: GROUND_TOP, facing: -1, visible: true }],
      }),
    );
    settleActorsOnGround(FRAME_SECONDS);
  }

  it('does not make an npc follow the player', () => {
    startLevelWithNpc();
    runFrames(60);
    const npc = getPlatformerActorById('agune1');
    expect(npc.x).toBe(NPC_X);
    expect(npc.moving).toBe(false);
    expect(npc.facing).toBe(-1);
  });

  it('does not teleport an npc that is far from the player', () => {
    startLevelWithNpc();
    getPlatformerPlayer().x = NPC_X - COMPANION_TELEPORT_DISTANCE - 5;
    runFrames(1);
    expect(getPlatformerActorById('agune1').x).toBe(NPC_X);
  });

  it('lets an npc that starts in the air fall to the ground', () => {
    startPlatformerLevel(
      buildPlatformerLevel({
        enemies: [],
        npcs: [{ id: 'agune1', actorId: 'agune', x: NPC_X, y: GROUND_TOP + 3, visible: true }],
      }),
    );
    for (let frame = 0; frame < 120; frame += 1) {
      settleActorsOnGround(FRAME_SECONDS);
    }
    const npc = getPlatformerActorById('agune1');
    expect(npc.y).toBe(GROUND_TOP);
    expect(npc.onGround).toBe(true);
  });
});

describe('platformer floating actors', () => {
  const FLOATING_HEIGHT = GROUND_TOP + 8;
  const SAUCER = { id: 'disco1', actorId: 'discoVoador', x: 30, y: FLOATING_HEIGHT, visible: true };

  function startLevelWithSaucer() {
    startPlatformerLevel(buildPlatformerLevel({ enemies: [], npcs: [SAUCER] }));
  }

  it('keeps a floating actor in the air while the others settle on the ground', () => {
    startLevelWithSaucer();
    for (let frame = 0; frame < 120; frame += 1) {
      settleActorsOnGround(FRAME_SECONDS);
    }
    expect(getPlatformerActorById('disco1').y).toBe(FLOATING_HEIGHT);
    expect(getPlatformerPlayer().onGround).toBe(true);
  });
});
