import { describe, it, expect } from 'vitest';
import { isPlatformerLevelWon, isPlatformerLevelLost } from '../../src/controllers/platformerObjectiveController.js';
import { startPlatformerLevel, getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { buildPlatformerLevel, GROUND_TOP } from '../helpers/platformerFixtures.js';

const NPC_SPAWN = { id: 'agune1', actorId: 'agune', x: 12, y: GROUND_TOP, facing: 1, visible: true };

describe('platformer objective with npcs', () => {
  it('wins a level whose only other actors are npcs and companions', () => {
    startPlatformerLevel(buildPlatformerLevel({ enemies: [], npcs: [NPC_SPAWN] }));
    expect(isPlatformerLevelWon()).toBe(true);
  });

  it('does not win while an enemy is alive, even with npcs around', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [NPC_SPAWN] }));
    expect(isPlatformerLevelWon()).toBe(false);
  });

  it('does not lose the level because of an npc', () => {
    startPlatformerLevel(buildPlatformerLevel({ npcs: [NPC_SPAWN] }));
    expect(getPlatformerActorById('agune1').life).toBeUndefined();
    expect(isPlatformerLevelLost()).toBe(false);
  });
});
