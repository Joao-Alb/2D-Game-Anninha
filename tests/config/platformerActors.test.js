import { describe, it, expect } from 'vitest';
import {
  PLATFORMER_ACTORS,
  ACTOR_MESH_KINDS,
  ACTOR_NAME_KEYS,
  ACTOR_ROLES,
  DRAWN_ACTORS,
  FACING_LEFT,
  FACING_RIGHT,
} from '../../src/config/platformer/actors.js';
import { PIXEL_ATLASES } from '../../src/config/platformer/atlas.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import { TEXTS } from '../../src/config/texts.js';
import { toPixelDrawing } from '../../src/mappers/pixelArtMapper.js';

const ATLAS_MESH_KIND = 'atlas';
const STEPPED_MESH_KIND = 'stepped';
const MIN_STEP_FRAMES = 2;
const SERPENT_MESH_KIND = 'serpent';

describe('platformer actors', () => {
  Object.entries(PLATFORMER_ACTORS).forEach(([actorId, definition]) => {
    it(`draws "${actorId}" from the atlas with a name and frames that exist`, () => {
      const atlas = PIXEL_ATLASES[definition.atlas];
      const frameCount = atlas.columns * atlas.rows;
      const allFrames = Object.values(definition.frames).flat();
      expect(ACTOR_MESH_KINDS[actorId]).toBe(ATLAS_MESH_KIND);
      expect(TEXTS[ACTOR_NAME_KEYS[actorId]]).toBeTruthy();
      allFrames.forEach((frame) => expect(frame).toBeLessThan(frameCount));
    });
  });

  it('gives the agune frames that are different from ela and eu', () => {
    const framesOf = (actorId) => Object.values(PLATFORMER_ACTORS[actorId].frames).flat();
    const others = [...framesOf('ela'), ...framesOf('eu')];
    framesOf('agune').forEach((frame) => expect(others).not.toContain(frame));
  });

  it('says which side the art of every atlas actor looks at', () => {
    Object.values(PLATFORMER_ACTORS).forEach((definition) => {
      expect([FACING_LEFT, FACING_RIGHT]).toContain(definition.artFacing);
    });
  });

  it('has a role for npcs', () => {
    expect(ACTOR_ROLES.npc).toBe('npc');
  });
});

describe('platformer drawn actors', () => {
  Object.entries(DRAWN_ACTORS).forEach(([actorId, definition]) => {
    it(`draws "${actorId}" in steps from sprites that exist, with a name and a step time`, () => {
      expect(ACTOR_MESH_KINDS[actorId]).toBe(STEPPED_MESH_KIND);
      expect(TEXTS[ACTOR_NAME_KEYS[actorId]]).toBeTruthy();
      expect(definition.spriteIds.length).toBeGreaterThanOrEqual(MIN_STEP_FRAMES);
      definition.spriteIds.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
      expect(definition.stepSeconds).toBeGreaterThan(0);
    });
  });

  it('does not repeat an actor between the atlas actors and the drawn actors', () => {
    Object.keys(DRAWN_ACTORS).forEach((actorId) => expect(Object.hasOwn(PLATFORMER_ACTORS, actorId)).toBe(false));
  });

  it('draws the car of agune in two frames with different wheels, in the same size', () => {
    expect(DRAWN_ACTORS.carroAgune.spriteIds).toEqual(['aguneCarStepA', 'aguneCarStepB']);
    const [first, second] = DRAWN_ACTORS.carroAgune.spriteIds.map((spriteId) => toPixelDrawing(PIXEL_SPRITES[spriteId], PIXEL_SPRITES));
    expect(first.width).toBe(second.width);
    expect(first.height).toBe(second.height);
    expect(first.rects).not.toEqual(second.rects);
    expect(TEXTS[ACTOR_NAME_KEYS.carroAgune]).toBe('Carro do Agune');
  });

  it('names the old woman "Senhora"', () => {
    expect(TEXTS[ACTOR_NAME_KEYS.senhora]).toBe('Senhora');
  });
});

describe('platformer enemy types', () => {
  Object.entries(PLATFORMER_ENEMY_TYPES).forEach(([typeName, enemyType]) => {
    it(`gives the enemy "${typeName}" a mesh kind and the name text of its actor`, () => {
      expect(Object.hasOwn(ACTOR_MESH_KINDS, enemyType.actorId)).toBe(true);
      expect(ACTOR_NAME_KEYS[enemyType.actorId]).toBe(enemyType.nameKey);
      expect(TEXTS[enemyType.nameKey]).toBeTruthy();
    });
  });

  Object.entries(PLATFORMER_ENEMY_TYPES)
    .filter(([, enemyType]) => ACTOR_MESH_KINDS[enemyType.actorId] === STEPPED_MESH_KIND)
    .forEach(([typeName, enemyType]) => {
      it(`gives the stepped enemy "${typeName}" step frames that exist and a step time`, () => {
        expect(enemyType.spriteIds.length).toBeGreaterThanOrEqual(MIN_STEP_FRAMES);
        enemyType.spriteIds.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
        expect(enemyType.stepSeconds).toBeGreaterThan(0);
      });
    });

  it('names the robot "Robô"', () => {
    expect(TEXTS[ACTOR_NAME_KEYS.robo]).toBe('Robô');
  });

  it('names the bandit "Bandido" and draws it in steps', () => {
    expect(PLATFORMER_ENEMY_TYPES.bandit.actorId).toBe('bandido');
    expect(TEXTS[ACTOR_NAME_KEYS.bandido]).toBe('Bandido');
    expect(ACTOR_MESH_KINDS.bandido).toBe(STEPPED_MESH_KIND);
  });

  it('names the Amaru "Amaru" and draws it as a serpent with a head and a body', () => {
    expect(PLATFORMER_ENEMY_TYPES.amaru.actorId).toBe('amaru');
    expect(TEXTS[ACTOR_NAME_KEYS.amaru]).toBe('Amaru');
    expect(ACTOR_MESH_KINDS.amaru).toBe(SERPENT_MESH_KIND);
    PLATFORMER_ENEMY_TYPES.amaru.spriteIds.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
  });
});
