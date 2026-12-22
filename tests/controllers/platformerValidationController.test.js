import { describe, it, expect } from 'vitest';
import { validatePlatformerLevel } from '../../src/controllers/platformerValidationController.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { buildPlatformerLevel, buildMapRows, TEST_LEGEND, GROUND_TOP } from '../helpers/platformerFixtures.js';

function validateWith(overrides) {
  return validatePlatformerLevel(buildPlatformerLevel(overrides));
}

function validateWhileChanging(target, field, value, overrides) {
  const originalValue = target[field];
  target[field] = value;
  try {
    return validateWith(overrides).join();
  } finally {
    target[field] = originalValue;
  }
}

const AMARU_LEVEL = { enemies: [{ id: 'amaru1', type: 'amaru', x: 30, y: GROUND_TOP, facing: 1, visible: true }] };

describe('validatePlatformerLevel', () => {
  it('accepts a correct level', () => {
    expect(validateWith({})).toEqual([]);
  });

  it('reports a map glyph that is not in the legend', () => {
    const rows = buildMapRows().map((row, index) => (index === 0 ? `?${row.slice(1)}` : row));
    expect(validateWith({ map: { rows, legend: TEST_LEGEND } })[0]).toContain('"?"');
  });

  it('reports a map without rows', () => {
    expect(validateWith({ map: { rows: [], legend: TEST_LEGEND } })[0]).toContain('map');
  });

  it('reports a legend tile that does not exist in the atlas', () => {
    const legend = { ...TEST_LEGEND, G: { tileIndex: 9999, solid: true } };
    expect(validateWith({ map: { rows: buildMapRows(), legend } }).join()).toContain('atlas');
  });

  it('reports a spawn outside the map', () => {
    expect(validateWith({ player: { actorId: 'ela', x: 500, y: 3 } }).join()).toContain('fora do mapa');
  });

  it('reports a spawn without coordinates', () => {
    expect(validateWith({ player: { actorId: 'ela' } }).join()).toContain('player');
  });

  it('reports an unknown actor', () => {
    expect(validateWith({ player: { actorId: 'ghost', x: 5, y: 3 } }).join()).toContain('ghost');
  });

  it('reports an unknown enemy type', () => {
    const enemies = [{ id: 'x', type: 'dragon', x: 5, y: 3 }];
    expect(validateWith({ enemies }).join()).toContain('dragon');
  });

  it('reports a missing text key in the title and in messages', () => {
    expect(validateWith({ titleKey: 'missingTitle' }).join()).toContain('missingTitle');
    expect(validateWith({ messages: { victoryTitleKey: 'missingText' } }).join()).toContain('missingText');
    expect(validateWith({ messages: { whatever: 'level2Title' } }).join()).toContain('desconhecido');
  });

  it('reports a missing text key in a cutscene line', () => {
    const cutscenes = { intro: [{ type: 'say', actorId: 'ela', textKey: 'missingText' }] };
    expect(validateWith({ cutscenes }).join()).toContain('mal formado');
  });

  it('accepts a narration with a text key and reports one with a missing text key', () => {
    const goodCutscenes = { intro: [{ type: 'narrate', textKey: 'level2Title' }] };
    expect(validateWith({ cutscenes: goodCutscenes }).join()).not.toContain('narrate');
    const badCutscenes = { intro: [{ type: 'narrate', textKey: 'missingText' }] };
    expect(validateWith({ cutscenes: badCutscenes }).join()).toContain('narrate');
  });

  it('reports a cutscene step with an unknown type', () => {
    expect(validateWith({ cutscenes: { intro: [{ type: 'dance' }] } }).join()).toContain('dance');
  });

  it('reports a cutscene step that talks about an actor that is not in the level', () => {
    const cutscenes = { intro: [{ type: 'face', actorId: 'ela', target: 'nobody' }] };
    expect(validateWith({ cutscenes }).join()).toContain('nobody');
  });

  it('reports problems inside parallel steps', () => {
    const cutscenes = { intro: [{ type: 'parallel', steps: [{ type: 'dance' }] }] };
    expect(validateWith({ cutscenes }).join()).toContain('steps[0]');
  });

  it('reports a trigger that points to a missing cutscene', () => {
    const triggers = [{ id: 't', when: { type: 'playerInArea', area: { minX: 1, maxX: 2 } }, cutscene: 'gone' }];
    expect(validateWith({ triggers }).join()).toContain('gone');
  });

  it('reports a trigger with an unknown or badly formed condition', () => {
    const cutscenes = { c: [{ type: 'wait', seconds: 1 }] };
    const unknown = [{ id: 't', when: { type: 'nope' }, cutscene: 'c' }];
    const badlyFormed = [{ id: 't', when: { type: 'playerInArea' }, cutscene: 'c' }];
    expect(validateWith({ cutscenes, triggers: unknown }).join()).toContain('nope');
    expect(validateWith({ cutscenes, triggers: badlyFormed }).join()).toContain('mal formada');
  });

  it('reports an unknown sprite or render order in the backdrop', () => {
    const layers = [{ id: 'l', sprite: 'missingSprite', order: 'sky', worldSpeed: 0, repeat: true, bottom: 0 }];
    const props = [{ id: 'p', sprites: ['bench'], order: 'nowhere', x: 1, y: 3 }];
    const problems = validateWith({ layers, props }).join();
    expect(problems).toContain('missingSprite');
    expect(problems).toContain('nowhere');
  });

  it('reports an unknown weapon and an unknown objective', () => {
    const problems = validateWith({ playerWeapon: 'bazooka', objective: { type: 'nothing' } }).join();
    expect(problems).toContain('bazooka');
    expect(problems).toContain('nothing');
  });

  it('reports a defeat animation of an enemy type that does not exist', () => {
    const problems = validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'defeatAnimation', 'explode', {});
    expect(problems).toContain('explode');
    expect(problems).toContain('defeatAnimation');
  });

  it('reports a locomotion of an enemy type that does not exist', () => {
    const problems = validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'locomotion', 'fly', {});
    expect(problems).toContain('fly');
    expect(problems).toContain('locomotion');
  });

  it('accepts the slither locomotion', () => {
    expect(validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'locomotion', 'slither', {})).toBe('');
  });

  it('accepts a serpent that slithers', () => {
    expect(validateWith(AMARU_LEVEL)).toEqual([]);
  });

  it('reports a serpent enemy type that does not slither', () => {
    const missing = validateWhileChanging(PLATFORMER_ENEMY_TYPES.amaru, 'locomotion', undefined, AMARU_LEVEL);
    expect(missing).toContain('amaru');
    expect(missing).toContain('slither');
    const wrongMode = validateWhileChanging(PLATFORMER_ENEMY_TYPES.amaru, 'locomotion', 'fly', AMARU_LEVEL);
    expect(wrongMode).toContain('slither');
  });

  it('accepts an enemy type with a well formed leap', () => {
    const leap = { cooldownSeconds: 3, triggerDistance: 6, durationSeconds: 0.8, height: 2.6 };
    expect(validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'leap', leap, {})).toBe('');
  });

  it('reports a leap field that is missing or not positive', () => {
    const leap = { cooldownSeconds: 3, triggerDistance: -1, durationSeconds: 0.8 };
    const problems = validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'leap', leap, {});
    expect(problems).toContain('leap.triggerDistance');
    expect(problems).toContain('leap.height');
    expect(problems).not.toContain('leap.cooldownSeconds');
  });

  it('reports a leap that is null or not an object', () => {
    const nullLeap = validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'leap', null, {});
    expect(nullLeap).toContain('leap: precisa ser um objeto');
    const booleanLeap = validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'leap', true, {});
    expect(booleanLeap).toContain('leap: precisa ser um objeto');
  });

  it('reports a leap combined with the slither locomotion', () => {
    const originalLeap = PLATFORMER_ENEMY_TYPES.amaru.leap;
    PLATFORMER_ENEMY_TYPES.amaru.leap = { cooldownSeconds: 3, triggerDistance: 6, durationSeconds: 0.8, height: 2.6 };
    try {
      expect(validateWith(AMARU_LEVEL).join()).toContain('leap');
    } finally {
      PLATFORMER_ENEMY_TYPES.amaru.leap = originalLeap;
    }
  });

  it('reports an enemy type sprite that does not exist', () => {
    const problems = validateWhileChanging(PLATFORMER_ENEMY_TYPES.caterpillar, 'spriteIds', ['ghostSprite'], {});
    expect(problems).toContain('ghostSprite');
    expect(problems).toContain('spriteIds');
  });

  it('reports a weapon sprite that does not exist', () => {
    const problems = validateWhileChanging(PLATFORMER_WEAPONS.skewer, 'spriteId', 'ghostSprite', {});
    expect(problems).toContain('ghostSprite');
    expect(problems).toContain('skewer');
  });

  it('does not check enemy types that the level does not use', () => {
    const problems = validateWhileChanging(PLATFORMER_ENEMY_TYPES.robot, 'defeatAnimation', 'explode', {});
    expect(problems).toBe('');
  });

  it('accepts a level without weapon', () => {
    expect(validateWith({ playerWeapon: undefined })).toEqual([]);
  });

  it('accepts a level with npcs and cutscene steps that use them', () => {
    const npcs = [{ id: 'agune1', actorId: 'agune', x: 12, y: 3, facing: -1, visible: false }];
    const cutscenes = {
      intro: [
        { type: 'setVisible', actorId: 'agune1', visible: true },
        { type: 'moveActor', actorId: 'agune1', x: 20 },
        { type: 'face', actorId: 'ela', target: 'agune1' },
        { type: 'teleport', actorId: 'agune', x: 15, y: 3 },
      ],
    };
    expect(validateWith({ npcs, cutscenes })).toEqual([]);
  });

  it('reports an npc with an actor that does not exist', () => {
    const npcs = [{ id: 'ghost1', actorId: 'ghost', x: 12, y: 3 }];
    const problems = validateWith({ npcs }).join();
    expect(problems).toContain('npcs[0]');
    expect(problems).toContain('ghost');
  });

  it('reports an npc outside the map', () => {
    const npcs = [{ id: 'agune1', actorId: 'agune', x: 500, y: 3 }];
    const problems = validateWith({ npcs }).join();
    expect(problems).toContain('npcs[0]');
    expect(problems).toContain('fora do mapa');
  });

  it('reports an npc without coordinates', () => {
    const npcs = [{ id: 'agune1', actorId: 'agune' }];
    expect(validateWith({ npcs }).join()).toContain('npcs[0]');
  });

  it('reports a cutscene step about an npc that the level does not have', () => {
    const cutscenes = { intro: [{ type: 'setVisible', actorId: 'agune1', visible: true }] };
    expect(validateWith({ cutscenes }).join()).toContain('agune1');
  });

  it('accepts a drawn npc, thin air, a tile tint and the steps setPose and restoreLife', () => {
    const npcs = [{ id: 'senhora1', actorId: 'senhora', x: 12, y: 3, facing: -1, visible: false }];
    const cutscenes = {
      intro: [
        { type: 'setPose', actorId: 'ela', pose: 'sitting' },
        { type: 'restoreLife', target: 'player' },
        { type: 'setVisible', actorId: 'senhora1', visible: true },
      ],
    };
    const thinAir = { lifeLossPerSecond: 0.5, minLife: 35 };
    expect(validateWith({ npcs, cutscenes, thinAir, tileTint: 0xffffff })).toEqual([]);
  });

  it('reports a thin air with a loss that is zero or a minimum life that is too high', () => {
    expect(validateWith({ thinAir: { lifeLossPerSecond: 0, minLife: 10 } }).join()).toContain('thinAir');
    expect(validateWith({ thinAir: { lifeLossPerSecond: 1, minLife: 1000 } }).join()).toContain('thinAir');
    expect(validateWith({ thinAir: { lifeLossPerSecond: 1 } }).join()).toContain('thinAir');
  });

  it('reports a tile tint that is not a number', () => {
    expect(validateWith({ tileTint: 'white' }).join()).toContain('tileTint');
  });

  it('reports a setPose with a pose that does not exist and a restoreLife with a target that does not exist', () => {
    const cutscenes = {
      intro: [
        { type: 'setPose', actorId: 'ela', pose: 'flying' },
        { type: 'restoreLife', target: 'ghost1' },
        { type: 'restoreLife' },
      ],
    };
    const problems = validateWith({ cutscenes });
    expect(problems.filter((problem) => problem.includes('mal formado'))).toHaveLength(2);
    expect(problems.join()).toContain('ghost1');
  });

  it('reports a restoreLife aimed at an actor that has no life bar', () => {
    const cutscenes = { intro: [{ type: 'restoreLife', target: 'eu1' }] };
    const problems = validateWith({ cutscenes });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('o ator "eu1" não tem vida');
  });

  it('accepts a restoreLife aimed at the player, at the player actor and at an enemy', () => {
    const cutscenes = {
      intro: [
        { type: 'restoreLife', target: 'player' },
        { type: 'restoreLife', target: 'ela' },
        { type: 'restoreLife', target: 'taturana1' },
      ],
    };
    expect(validateWith({ cutscenes })).toEqual([]);
  });

  it('accepts a burst of rocks, a robot that emerges and a car that is a drawn npc', () => {
    const npcs = [{ id: 'carro1', actorId: 'carroAgune', x: 12, y: 3, facing: -1, visible: false }];
    const cutscenes = {
      intro: [
        { type: 'burst', x: 20, y: 3, count: 12, effect: 'rocks' },
        { type: 'animate', actorId: 'taturana1', animation: 'emerge', seconds: 1 },
        { type: 'moveActor', actorId: 'carro1', x: 20, speed: 8 },
      ],
    };
    expect(validateWith({ npcs, cutscenes })).toEqual([]);
  });

  it('reports a burst with an effect that does not exist, without a position or with a bad count', () => {
    const cutscenes = {
      intro: [
        { type: 'burst', x: 20, y: 3, count: 5, effect: 'confetti' },
        { type: 'burst', y: 3, count: 5, effect: 'rocks' },
        { type: 'burst', x: 20, y: 3, count: 0, effect: 'rocks' },
        { type: 'burst', x: 20, y: 3, count: 2.5, effect: 'rocks' },
        { type: 'burst', x: 20, y: 3, effect: 'rocks' },
      ],
    };
    const problems = validateWith({ cutscenes });
    expect(problems).toHaveLength(5);
    problems.forEach((problem) => expect(problem).toContain('burst'));
  });

  it('reports problems of a burst inside a parallel step', () => {
    const cutscenes = { intro: [{ type: 'parallel', steps: [{ type: 'burst', x: 1, y: 3, count: 1, effect: 'nope' }] }] };
    expect(validateWith({ cutscenes }).join()).toContain('steps[0]');
  });
});

describe('validatePlatformerLevel moveActor with a height', () => {
  const moveActorWith = (fields) => ({ intro: [{ type: 'moveActor', actorId: 'ela', x: 20, ...fields }] });

  it('accepts a moveActor step with a numeric y', () => {
    expect(validateWith({ cutscenes: moveActorWith({ y: 12 }) })).toEqual([]);
  });

  it('reports a moveActor step whose y is not a number', () => {
    expect(validateWith({ cutscenes: moveActorWith({ y: 'high' }) }).join()).toContain('mal formado');
  });
});
