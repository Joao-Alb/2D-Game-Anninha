import { describe, it, expect } from 'vitest';
import {
  startPlatformerLevel,
  getPlatformerActors,
  getPlatformerActorById,
} from '../../src/controllers/platformerLevelController.js';
import { ACTOR_ROLES } from '../../src/config/platformer/actors.js';
import { COMPANION_BODY_SIZE } from '../../src/config/platformer/physics.js';
import { buildPlatformerLevel, GROUND_TOP } from '../helpers/platformerFixtures.js';

const NPC_X = 12;

function buildNpcSpawn(overrides = {}) {
  return { id: 'agune1', actorId: 'agune', x: NPC_X, y: GROUND_TOP, facing: -1, visible: true, ...overrides };
}

describe('platformer level npcs', () => {
  it('builds an npc actor with the given position and facing', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [buildNpcSpawn()] }));
    const npc = getPlatformerActorById('agune1');
    expect(npc.role).toBe(ACTOR_ROLES.npc);
    expect(npc.actorId).toBe('agune');
    expect(npc.x).toBe(NPC_X);
    expect(npc.y).toBe(GROUND_TOP);
    expect(npc.facing).toBe(-1);
    expect(npc.visible).toBe(true);
  });

  it('gives the npc the body size of a companion', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [buildNpcSpawn()] }));
    const npc = getPlatformerActorById('agune1');
    expect(npc.width).toBe(COMPANION_BODY_SIZE.width);
    expect(npc.height).toBe(COMPANION_BODY_SIZE.height);
  });

  it('keeps an npc hidden when the level says so', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [buildNpcSpawn({ visible: false })] }));
    expect(getPlatformerActorById('agune1').visible).toBe(false);
  });

  it('shows the npc by default and faces right by default', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [{ id: 'agune1', actorId: 'agune', x: NPC_X, y: GROUND_TOP }] }));
    const npc = getPlatformerActorById('agune1');
    expect(npc.visible).toBe(true);
    expect(npc.facing).toBe(1);
  });

  it('builds a level without npcs', () => {
    startPlatformerLevel(buildPlatformerLevel());
    const roles = getPlatformerActors().map((actor) => actor.role);
    expect(roles).not.toContain(ACTOR_ROLES.npc);
    expect(roles).toContain(ACTOR_ROLES.player);
  });

  it('does not make the npc an enemy or a companion', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [buildNpcSpawn()] }));
    const npcs = getPlatformerActors().filter((actor) => actor.role === ACTOR_ROLES.npc);
    expect(npcs).toHaveLength(1);
    expect(npcs[0].life).toBeUndefined();
  });
});

describe('platformer actors start standing', () => {
  it('starts every actor with normal size and the standing pose', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [buildNpcSpawn()] }));
    getPlatformerActors().forEach((actor) => {
      expect(actor.pose).toBe('standing');
      expect(actor.poseAmount).toBe(0);
      expect(actor.scaleX).toBe(1);
      expect(actor.scaleY).toBe(1);
    });
  });
});
