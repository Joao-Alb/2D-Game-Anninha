import { describe, it, expect } from 'vitest';
import { ENEMY_TYPES } from '../../src/config/enemyTypes.js';
import { ACTORS } from '../../src/config/actors.js';
import { TEXTS } from '../../src/config/texts.js';

const NUMBER_FIELDS = ['maxLife', 'speed', 'radius', 'damage', 'attackRange', 'attackCooldown', 'aggroRange'];

describe('enemy types', () => {
  Object.entries(ENEMY_TYPES).forEach(([typeName, enemyType]) => {
    it(`gives the type "${typeName}" a positive number for every numeric field`, () => {
      NUMBER_FIELDS.forEach((field) => {
        expect(enemyType[field], `${typeName}.${field}`).toBeGreaterThan(0);
      });
    });

    it(`draws the type "${typeName}" with an actor that exists`, () => {
      expect(ACTORS[enemyType.actorId]).toBeDefined();
    });

    it(`names the type "${typeName}" with a text that exists`, () => {
      expect(TEXTS[enemyType.nameKey]).toBeTypeOf('string');
    });
  });

  it('has the caterpillar enemy drawn by the taturana actor', () => {
    expect(ENEMY_TYPES.caterpillar.actorId).toBe('taturana');
    expect(ACTORS.taturana.bodyParts.length).toBeGreaterThan(0);
    expect(TEXTS[ACTORS.taturana.nameKey]).toBe('Taturana');
  });

  it('lets the caterpillar attack from the tip of its head', () => {
    const { attackRange, radius } = ENEMY_TYPES.caterpillar;
    expect(attackRange).toBeGreaterThan(radius);
  });
});
