import { describe, it, expect } from 'vitest';
import {
  validateLabelFields,
  validateSphereFields,
  validateBodyPart,
  validateActorBodyParts,
} from '../../src/controllers/shapeValidationController.js';
import { SCENERY_PREFABS } from '../../src/config/sceneryPrefabs.js';
import { ACTORS } from '../../src/config/actors.js';

const WHERE = 'part';
const ORIGIN = { x: 0, y: 0, z: 0 };

function buildLabel(overrides = {}) {
  return {
    shape: 'label',
    text: '2 DE MAIO',
    size: { width: 3, height: 1 },
    offset: ORIGIN,
    color: 0x222222,
    background: 0xffffff,
    ...overrides,
  };
}

describe('validateLabelFields', () => {
  it('accepts a complete label', () => {
    expect(validateLabelFields(buildLabel(), WHERE)).toEqual([]);
  });

  it('accepts black text on a black background because colors are only numbers', () => {
    expect(validateLabelFields(buildLabel({ color: 0, background: 0 }), WHERE)).toEqual([]);
  });

  it('reports a missing text', () => {
    expect(validateLabelFields(buildLabel({ text: undefined }), WHERE)).toHaveLength(1);
  });

  it('reports an empty text', () => {
    expect(validateLabelFields(buildLabel({ text: '' }), WHERE)).toHaveLength(1);
  });

  it('reports a zero or negative size', () => {
    expect(validateLabelFields(buildLabel({ size: { width: 0, height: 1 } }), WHERE)).toHaveLength(1);
    expect(validateLabelFields(buildLabel({ size: { width: 1, height: -2 } }), WHERE)).toHaveLength(1);
  });

  it('reports a size that is not a number', () => {
    expect(validateLabelFields(buildLabel({ size: { width: '3', height: 1 } }), WHERE)).toHaveLength(1);
  });

  it('reports a missing text color and a missing background color', () => {
    const problems = validateLabelFields(buildLabel({ color: undefined, background: undefined }), WHERE);
    expect(problems).toHaveLength(2);
  });
});

function buildSphere(overrides = {}) {
  return {
    shape: 'sphere',
    size: { radius: 1.2 },
    offset: ORIGIN,
    color: 0x58b13a,
    ...overrides,
  };
}

describe('validateSphereFields', () => {
  it('accepts a complete sphere', () => {
    expect(validateSphereFields(buildSphere(), WHERE)).toEqual([]);
  });

  it('accepts a black sphere because colors are only numbers', () => {
    expect(validateSphereFields(buildSphere({ color: 0 }), WHERE)).toEqual([]);
  });

  it('reports a zero or negative radius', () => {
    const expected = ['part: a sphere precisa de size.radius maior que 0'];
    expect(validateSphereFields(buildSphere({ size: { radius: 0 } }), WHERE)).toEqual(expected);
    expect(validateSphereFields(buildSphere({ size: { radius: -1 } }), WHERE)).toEqual(expected);
  });

  it('reports a radius that is not a number or is missing', () => {
    expect(validateSphereFields(buildSphere({ size: { radius: '1' } }), WHERE)).toHaveLength(1);
    expect(validateSphereFields(buildSphere({ size: {} }), WHERE)).toHaveLength(1);
  });

  it('reports a missing color', () => {
    expect(validateSphereFields(buildSphere({ color: undefined }), WHERE)).toEqual(['part: a sphere precisa de color numérica']);
  });

  it('reports both problems together', () => {
    expect(validateSphereFields(buildSphere({ size: { radius: 0 }, color: undefined }), WHERE)).toHaveLength(2);
  });
});

describe('validateBodyPart', () => {
  it('accepts a box part', () => {
    const part = { shape: 'box', size: { width: 1, height: 1, depth: 1 }, offset: ORIGIN, color: 0xffffff };
    expect(validateBodyPart(part, WHERE)).toEqual([]);
  });

  it('reports an unknown shape', () => {
    const problems = validateBodyPart({ shape: 'pyramid', size: {}, offset: ORIGIN }, WHERE);
    expect(problems).toEqual(['part: a forma "pyramid" não existe (use box, cylinder, plane, sphere, label)']);
  });

  it('reports a part without size or offset', () => {
    const problems = validateBodyPart({ shape: 'box', size: { width: 1, height: 1, depth: 1 } }, WHERE);
    expect(problems).toEqual(['part: a forma "box" precisa de size e offset']);
  });

  it('accepts a sphere part', () => {
    expect(validateBodyPart(buildSphere(), WHERE)).toEqual([]);
  });

  it('validates the sphere fields of a sphere part', () => {
    expect(validateBodyPart(buildSphere({ size: { radius: -2 } }), WHERE)).toHaveLength(1);
  });

  it('validates the label fields of a label part', () => {
    expect(validateBodyPart(buildLabel({ text: '' }), WHERE)).toHaveLength(1);
  });
});

describe('validateActorBodyParts', () => {
  it('accepts an actor without body parts', () => {
    expect(validateActorBodyParts('ela', undefined)).toEqual([]);
  });

  it('reports an empty list of body parts', () => {
    expect(validateActorBodyParts('ela', [])).toEqual(['actors.ela.bodyParts: precisa ser uma lista com pelo menos uma peça']);
  });

  it('reports body parts that are not a list', () => {
    expect(validateActorBodyParts('ela', {})).toHaveLength(1);
  });

  it('points to the position of the broken part', () => {
    const problems = validateActorBodyParts('ela', [buildLabel(), buildLabel({ text: '' })]);
    expect(problems).toEqual(['actors.ela.bodyParts[1]: o label precisa de text (um texto não vazio)']);
  });
});

describe('the game data', () => {
  Object.entries(SCENERY_PREFABS).forEach(([name, parts]) => {
    it(`has valid parts in the prefab "${name}"`, () => {
      const problems = parts.flatMap((part, index) => validateBodyPart(part, `${name}[${index}]`));
      expect(problems).toEqual([]);
    });
  });

  Object.entries(ACTORS).forEach(([actorId, actor]) => {
    it(`has valid body parts in the actor "${actorId}"`, () => {
      expect(validateActorBodyParts(actorId, actor.bodyParts)).toEqual([]);
    });
  });
});
