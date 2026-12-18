import { describe, it, expect } from 'vitest';
import {
  PLATFORMER_ACTORS,
  ACTOR_MESH_KINDS,
  ACTOR_NAME_KEYS,
  ACTOR_ROLES,
} from '../../src/config/platformer/actors.js';
import { PIXEL_ATLASES } from '../../src/config/platformer/atlas.js';
import { TEXTS } from '../../src/config/texts.js';

const ATLAS_MESH_KIND = 'atlas';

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

  it('has a role for npcs', () => {
    expect(ACTOR_ROLES.npc).toBe('npc');
  });
});
