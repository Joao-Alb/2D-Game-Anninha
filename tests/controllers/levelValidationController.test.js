import { describe, it, expect } from 'vitest';
import { validateLevel, validateLevelGeometry, validateHiddenEnemiesAreRevealed } from '../../src/controllers/levelValidationController.js';
import { LEVELS } from '../../src/config/levels/index.js';
import { ACTORS } from '../../src/config/actors.js';
import { ENEMY_TYPES } from '../../src/config/enemyTypes.js';

const WIDE_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
const VALID_LABEL = {
  shape: 'label',
  text: '2',
  size: { width: 2, height: 1 },
  color: 0x000000,
  background: 0xffffff,
};

function buildLevel(overrides = {}) {
  return {
    id: 'testLevel',
    titleKey: 'level1Title',
    subtitleKey: 'level1Subtitle',
    groundSize: 300,
    bounds: WIDE_BOUNDS,
    player: { actorId: 'ela', x: 0, z: 0, facing: 0 },
    companions: [{ id: 'eu1', actorId: 'eu', x: 3, z: 0, facing: 0 }],
    enemies: [{ id: 'robo1', type: 'robot', x: 20, z: 0, facing: 0 }],
    scenery: [{ prefab: 'car', x: 5, z: 5 }],
    objective: { type: 'defeatAllEnemies' },
    ...overrides,
  };
}

function validateWithCutscene(steps) {
  return validateLevel(buildLevel({ cutscenes: { intro: steps } }));
}

function validateWithTrigger(trigger, cutscenes = { scene1: [{ type: 'wait', seconds: 1 }] }) {
  return validateLevel(buildLevel({ cutscenes, triggers: [trigger] }));
}

describe('every level of the game', () => {
  it('has at least one level', () => {
    expect(LEVELS.length).toBeGreaterThan(0);
  });

  LEVELS.forEach((level) => {
    it(`has no data problems in level "${level.id}"`, () => {
      expect(validateLevel(level)).toEqual([]);
    });
  });
});

describe('validateLevel with a correct level', () => {
  it('has no problems', () => {
    expect(validateLevel(buildLevel())).toEqual([]);
  });

  it('accepts a level with only the required fields', () => {
    const level = buildLevel({ companions: undefined, enemies: undefined, scenery: undefined });
    expect(validateLevel(level)).toEqual([]);
  });
});

describe('validateLevel texts', () => {
  it('reports a title key that is missing in TEXTS', () => {
    const problems = validateLevel(buildLevel({ titleKey: 'noSuchTitle' }));
    expect(problems).toEqual(['titleKey: o texto "noSuchTitle" não existe em texts.js']);
  });

  it('reports a level without subtitle key', () => {
    const problems = validateLevel(buildLevel({ subtitleKey: undefined }));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('subtitleKey');
  });

  it('reports a say step with a text key that is missing in TEXTS', () => {
    const problems = validateWithCutscene([{ type: 'say', actorId: 'eu', textKey: 'noSuchLine' }]);
    expect(problems).toEqual(['cutscenes.intro[0].textKey: o texto "noSuchLine" não existe em texts.js']);
  });

  it('reports a say step inside a parallel step with its position', () => {
    const problems = validateWithCutscene([
      { type: 'wait', seconds: 1 },
      { type: 'parallel', steps: [{ type: 'say', actorId: 'eu', textKey: 'noSuchLine' }] },
    ]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('cutscenes.intro[1].steps[0].textKey');
  });

  it('reports the message override keys that are missing in TEXTS', () => {
    const problems = validateLevel(buildLevel({ messages: { victoryTitleKey: 'noSuchTitle', victoryBodyKey: 'victoryBody' } }));
    expect(problems).toEqual(['messages.victoryTitleKey: o texto "noSuchTitle" não existe em texts.js']);
  });

  it('reports a message override key that does not exist', () => {
    const problems = validateLevel(buildLevel({ messages: { victoryColorKey: 'victoryBody' } }));
    expect(problems).toEqual(['messages: a chave "victoryColorKey" não existe']);
  });
});

describe('validateLevel actors, enemies and scenery', () => {
  it('reports an unknown enemy type', () => {
    const level = buildLevel({ enemies: [{ id: 'dragon1', type: 'dragon', x: 0, z: 0, facing: 0 }] });
    expect(validateLevel(level)).toEqual(['enemies[0]: o tipo de inimigo "dragon" não existe em enemyTypes.js']);
  });

  it('reports an unknown actor for the player and the companions', () => {
    const level = buildLevel({
      player: { actorId: 'ghost', x: 0, z: 0, facing: 0 },
      companions: [{ id: 'x1', actorId: 'phantom', x: 0, z: 0, facing: 0 }],
    });
    const problems = validateLevel(level);
    expect(problems).toContain('player: o ator "ghost" não existe em actors.js');
    expect(problems).toContain('companions[0]: o ator "phantom" não existe em actors.js');
  });

  it('reports a level without player', () => {
    expect(validateLevel(buildLevel({ player: undefined }))).toEqual(['player: a fase precisa de um player']);
  });

  it('reports an unknown prefab', () => {
    const level = buildLevel({ scenery: [{ prefab: 'spaceship', x: 0, z: 0 }] });
    expect(validateLevel(level)).toEqual(['scenery[0]: o prefab "spaceship" não existe em sceneryPrefabs.js']);
  });

  it('reports an unknown scenery shape', () => {
    const level = buildLevel({ scenery: [{ shape: 'pyramid', size: {}, position: { x: 0, y: 0, z: 0 } }] });
    expect(validateLevel(level)).toEqual(['scenery[0]: a forma "pyramid" não existe (use box, cylinder, plane, sphere, label)']);
  });

  it('reports a scenery shape without size or position', () => {
    const level = buildLevel({ scenery: [{ shape: 'box', size: { width: 1, height: 1, depth: 1 } }] });
    expect(validateLevel(level)).toEqual(['scenery[0]: a forma "box" precisa de size e position']);
  });

  it('accepts a loose scenery shape that is complete', () => {
    const shape = { shape: 'box', size: { width: 1, height: 1, depth: 1 }, position: { x: 0, y: 0.5, z: 0 }, color: 0xffffff };
    expect(validateLevel(buildLevel({ scenery: [shape] }))).toEqual([]);
  });

  it('accepts a loose label scenery item that is complete', () => {
    const label = { ...VALID_LABEL, position: { x: 0, y: 1, z: 0 } };
    expect(validateLevel(buildLevel({ scenery: [label] }))).toEqual([]);
  });

  it('reports a loose label without text', () => {
    const label = { ...VALID_LABEL, text: '', position: { x: 0, y: 1, z: 0 } };
    const problems = validateLevel(buildLevel({ scenery: [label] }));
    expect(problems).toEqual(['scenery[0]: o label precisa de text (um texto não vazio)']);
  });

  it('accepts a loose sphere scenery item that is complete', () => {
    const sphere = { shape: 'sphere', size: { radius: 1.5 }, position: { x: 0, y: 1.5, z: 0 }, color: 0x58b13a };
    expect(validateLevel(buildLevel({ scenery: [sphere] }))).toEqual([]);
  });

  it('reports a loose sphere with a zero radius and without color', () => {
    const sphere = { shape: 'sphere', size: { radius: 0 }, position: { x: 0, y: 1, z: 0 } };
    const problems = validateLevel(buildLevel({ scenery: [sphere] }));
    expect(problems).toEqual([
      'scenery[0]: a sphere precisa de size.radius maior que 0',
      'scenery[0]: a sphere precisa de color numérica',
    ]);
  });

  it('reports an actor whose body parts are invalid', () => {
    const originalBodyParts = ACTORS.eu.bodyParts;
    ACTORS.eu.bodyParts = [{ shape: 'label', text: 'X', size: { width: 1, height: 1 }, offset: { x: 0, y: 0, z: 0 } }];
    const problems = validateLevel(buildLevel());
    ACTORS.eu.bodyParts = originalBodyParts;
    expect(problems).toEqual([
      'actors.eu.bodyParts[0]: o label precisa de color (cor do texto) numérica',
      'actors.eu.bodyParts[0]: o label precisa de background (cor de fundo) numérica',
    ]);
  });

  it('reports an unknown player weapon', () => {
    const problems = validateLevel(buildLevel({ playerWeapon: 'laser' }));
    expect(problems).toEqual(['playerWeapon: o projétil "laser" não existe em projectileTypes.js']);
  });

  it('reports a missing enemy name key only once even with several enemies of the type', () => {
    const originalNameKey = ENEMY_TYPES.robot.nameKey;
    ENEMY_TYPES.robot.nameKey = 'noSuchName';
    const enemy = { type: 'robot', x: 0, z: 0, facing: 0 };
    const problems = validateLevel(buildLevel({ enemies: [{ id: 'a', ...enemy }, { id: 'b', ...enemy }] }));
    ENEMY_TYPES.robot.nameKey = originalNameKey;
    expect(problems).toEqual(['enemyTypes.robot.nameKey: o texto "noSuchName" não existe em texts.js']);
  });

  it('reports an actor name key that is missing in TEXTS', () => {
    const originalNameKey = ACTORS.eu.nameKey;
    ACTORS.eu.nameKey = 'noSuchName';
    const problems = validateLevel(buildLevel());
    ACTORS.eu.nameKey = originalNameKey;
    expect(problems).toEqual(['actors.eu.nameKey: o texto "noSuchName" não existe em texts.js']);
  });
});

describe('validateLevel objective', () => {
  it('reports an unknown objective', () => {
    const problems = validateLevel(buildLevel({ objective: { type: 'danceUntilDawn' } }));
    expect(problems).toEqual(['objective: o objetivo "danceUntilDawn" não existe']);
  });

  it('reports a level without objective', () => {
    expect(validateLevel(buildLevel({ objective: undefined }))).toEqual(['objective: a fase precisa de um objetivo']);
  });
});

describe('validateLevel cutscene steps', () => {
  it('reports an unknown step type', () => {
    const problems = validateWithCutscene([{ type: 'dance' }]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('cutscenes.intro[0]: o passo "dance" não existe');
  });

  it('reports a step that is not an object', () => {
    expect(validateWithCutscene([null])).toHaveLength(1);
  });

  it('reports a step actor that does not exist in the level', () => {
    const problems = validateWithCutscene([{ type: 'teleport', actorId: 'ghost', x: 1, z: 1 }]);
    expect(problems).toEqual(['cutscenes.intro[0]: o ator "ghost" não existe nesta fase']);
  });

  it('reports a face target that does not exist in the level', () => {
    const problems = validateWithCutscene([{ type: 'face', actorId: 'eu', target: 'ghost' }]);
    expect(problems).toEqual(['cutscenes.intro[0]: o ator "ghost" não existe nesta fase']);
  });

  it('accepts actors by instance id, by definition id and the player id', () => {
    const problems = validateWithCutscene([
      { type: 'teleport', actorId: 'robo1', x: 1, z: 1 },
      { type: 'teleport', actorId: 'robo', x: 1, z: 1 },
      { type: 'teleport', actorId: 'player', x: 1, z: 1 },
      { type: 'face', actorId: 'eu', target: { x: 3, z: 3 } },
    ]);
    expect(problems).toEqual([]);
  });

  it('reports a step with incomplete data', () => {
    const problems = validateWithCutscene([
      { type: 'moveActor', actorId: 'eu' },
      { type: 'animate', actorId: 'eu', animation: 'moonwalk' },
      { type: 'fade', to: 'purple' },
    ]);
    expect(problems).toHaveLength(3);
    expect(problems[0]).toContain('cutscenes.intro[0]: o passo "moveActor" está com dados faltando');
  });

  it('accepts procedural animations and clips of the target actor', () => {
    const problems = validateWithCutscene([
      { type: 'animate', actorId: 'ela', animation: 'jump' },
      { type: 'animate', actorId: 'robo1', animation: 'dance' },
      { type: 'animate', actorId: 'robo', animation: 'wave', seconds: 2 },
    ]);
    expect(problems).toEqual([]);
  });

  it('reports a clip animation the target actor does not have, listing the available ones', () => {
    const problems = validateWithCutscene([{ type: 'animate', actorId: 'ela', animation: 'dance' }]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('cutscenes.intro[0]: o ator "ela" não tem a animação "dance"');
    expect(problems[0]).toContain('disponíveis: jump, spin, shake, hop, fall');
  });

  it('resolves the target actor through its instance id', () => {
    const problems = validateWithCutscene([{ type: 'animate', actorId: 'eu1', animation: 'dance' }]);
    expect(problems[0]).toContain('o ator "eu1" não tem a animação "dance"');
  });

  it('resolves the player id to the player actor', () => {
    const problems = validateWithCutscene([{ type: 'animate', actorId: 'player', animation: 'dance' }]);
    expect(problems[0]).toContain('não tem a animação "dance"');
  });

  it('checks the animation of steps inside a parallel step', () => {
    const problems = validateWithCutscene([
      { type: 'parallel', steps: [{ type: 'animate', actorId: 'eu', animation: 'dance' }] },
    ]);
    expect(problems[0]).toContain('cutscenes.intro[0].steps[0]');
  });

  it('reports the problems of the steps inside a parallel step', () => {
    const problems = validateWithCutscene([
      { type: 'parallel', steps: [{ type: 'dance' }, { type: 'teleport', actorId: 'ghost', x: 1, z: 1 }] },
    ]);
    expect(problems).toHaveLength(2);
    expect(problems[1]).toContain('cutscenes.intro[0].steps[1]');
  });

  it('reports a cutscene that is not a list', () => {
    const problems = validateLevel(buildLevel({ cutscenes: { intro: 'not a list' } }));
    expect(problems).toEqual(['cutscenes.intro: precisa ser uma lista de passos']);
  });

  it('validates every cutscene of the level, not only the standard names', () => {
    const problems = validateLevel(buildLevel({ cutscenes: { robotHalfLife: [{ type: 'dance' }] } }));
    expect(problems[0]).toContain('cutscenes.robotHalfLife[0]');
  });
});

describe('validateLevel triggers', () => {
  const VALID_TRIGGER = { id: 'half', when: { type: 'enemyLifeBelow', actorId: 'robo1', ratio: 0.5 }, cutscene: 'scene1' };

  it('accepts a correct trigger', () => {
    expect(validateWithTrigger(VALID_TRIGGER)).toEqual([]);
  });

  it('reports an unknown condition type', () => {
    const problems = validateWithTrigger({ ...VALID_TRIGGER, when: { type: 'moonRises' } });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('triggers[0]: a condição "moonRises" não existe');
  });

  it('reports a condition with missing data', () => {
    const problems = validateWithTrigger({ ...VALID_TRIGGER, when: { type: 'playerInArea' } });
    expect(problems).toEqual(['triggers[0]: a condição "playerInArea" está com dados faltando ou inválidos']);
  });

  it('reports a condition that points to an actor that does not exist', () => {
    const problems = validateWithTrigger({ ...VALID_TRIGGER, when: { type: 'enemyLifeBelow', actorId: 'ghost', ratio: 0.5 } });
    expect(problems).toEqual(['triggers[0]: o ator "ghost" não existe nesta fase']);
  });

  it('reports a trigger that points to a cutscene that does not exist', () => {
    const problems = validateWithTrigger({ ...VALID_TRIGGER, cutscene: 'scene2' });
    expect(problems).toEqual(['triggers[0]: a cutscene "scene2" não existe em cutscenes']);
  });

  it('reports a trigger in a level without cutscenes', () => {
    const problems = validateLevel(buildLevel({ triggers: [VALID_TRIGGER] }));
    expect(problems).toEqual(['triggers[0]: a cutscene "scene1" não existe em cutscenes']);
  });

  it('reports a trigger without id', () => {
    const problems = validateWithTrigger({ ...VALID_TRIGGER, id: undefined });
    expect(problems).toEqual(['triggers[0]: o gatilho precisa de um id']);
  });

  it('reports triggers that are not a list', () => {
    expect(validateLevel(buildLevel({ triggers: VALID_TRIGGER }))).toEqual(['triggers: precisa ser uma lista']);
  });

  it('reports a trigger without condition', () => {
    const problems = validateWithTrigger({ ...VALID_TRIGGER, when: undefined });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('triggers[0]');
  });
});

describe('validateLevel trigger shape and enemy count', () => {
  const VALID_TRIGGER = { id: 'half', when: { type: 'enemiesDefeated', count: 1 }, cutscene: 'scene1' };

  it('reports a trigger that is null or not an object without throwing', () => {
    const level = buildLevel({ cutscenes: { scene1: [] }, triggers: [null, 'trigger'] });
    expect(validateLevel(level)).toEqual([
      'triggers[0]: o gatilho precisa ser um objeto',
      'triggers[1]: o gatilho precisa ser um objeto',
    ]);
  });

  it('accepts enemiesDefeated with a count equal to the number of enemies', () => {
    expect(validateWithTrigger(VALID_TRIGGER)).toEqual([]);
  });

  it('reports enemiesDefeated with a count above the number of enemies', () => {
    const problems = validateWithTrigger({ ...VALID_TRIGGER, when: { type: 'enemiesDefeated', count: 2 } });
    expect(problems).toEqual(['triggers[0]: a condição pede 2 inimigos derrotados, mas a fase só tem 1']);
  });

  it('counts zero enemies when the level has no enemies list', () => {
    const level = buildLevel({ enemies: undefined, cutscenes: { scene1: [] }, triggers: [VALID_TRIGGER] });
    expect(validateLevel(level)).toEqual(['triggers[0]: a condição pede 1 inimigos derrotados, mas a fase só tem 0']);
  });
});

describe('validateLevelGeometry', () => {
  it('has no problems when every number is valid', () => {
    expect(validateLevelGeometry(buildLevel())).toEqual([]);
  });

  it('reports a player position that is not a number', () => {
    const level = buildLevel({ player: { actorId: 'ela', x: '0', z: undefined, facing: 0 } });
    expect(validateLevelGeometry(level)).toEqual(['player.x: precisa ser um número', 'player.z: precisa ser um número']);
  });

  it('reports each bounds field that is not a number', () => {
    const level = buildLevel({ bounds: { minX: -10, maxX: 'ten', minZ: NaN } });
    expect(validateLevelGeometry(level)).toEqual([
      'bounds.maxX: precisa ser um número',
      'bounds.minZ: precisa ser um número',
      'bounds.maxZ: precisa ser um número',
    ]);
  });

  it('reports all bounds fields when bounds is missing or null', () => {
    expect(validateLevelGeometry(buildLevel({ bounds: undefined }))).toHaveLength(4);
    expect(validateLevelGeometry(buildLevel({ bounds: null }))).toHaveLength(4);
  });

  it('reports a ground size that is missing or not a number', () => {
    expect(validateLevelGeometry(buildLevel({ groundSize: undefined }))).toEqual(['groundSize: precisa ser um número']);
    expect(validateLevelGeometry(buildLevel({ groundSize: 'big' }))).toEqual(['groundSize: precisa ser um número']);
  });

  it('does not throw when the level has no player', () => {
    expect(validateLevelGeometry(buildLevel({ player: undefined }))).toEqual([]);
  });

  it('is part of validateLevel', () => {
    expect(validateLevel(buildLevel({ groundSize: undefined }))).toEqual(['groundSize: precisa ser um número']);
  });
});

describe('validateHiddenEnemiesAreRevealed', () => {
  const HIDDEN_ENEMY = { id: 'robo1', type: 'robot', x: 20, z: 0, facing: 0, visible: false };
  const REVEAL_BY_ID = { type: 'setVisible', actorId: 'robo1', visible: true };
  const REVEAL_BY_TYPE = { type: 'setVisible', actorId: 'robo', visible: true };

  function buildHiddenLevel(steps) {
    return buildLevel({ enemies: [HIDDEN_ENEMY], cutscenes: { intro: steps } });
  }

  it('accepts a visible enemy without any cutscene', () => {
    expect(validateHiddenEnemiesAreRevealed(buildLevel())).toEqual([]);
  });

  it('reports a hidden enemy that no cutscene reveals', () => {
    const problems = validateHiddenEnemiesAreRevealed(buildLevel({ enemies: [HIDDEN_ENEMY] }));
    expect(problems).toEqual(['enemies[0]: o inimigo "robo1" começa escondido e nenhuma cutscene o mostra com setVisible']);
  });

  it('accepts a hidden enemy revealed by its instance id', () => {
    expect(validateHiddenEnemiesAreRevealed(buildHiddenLevel([REVEAL_BY_ID]))).toEqual([]);
  });

  it('accepts a hidden enemy revealed by the actor id of its type', () => {
    expect(validateHiddenEnemiesAreRevealed(buildHiddenLevel([REVEAL_BY_TYPE]))).toEqual([]);
  });

  it('accepts a reveal inside a parallel step', () => {
    const steps = [{ type: 'parallel', steps: [{ type: 'wait', seconds: 1 }, REVEAL_BY_ID] }];
    expect(validateHiddenEnemiesAreRevealed(buildHiddenLevel(steps))).toEqual([]);
  });

  it('accepts a reveal in any cutscene of the level', () => {
    const level = buildLevel({ enemies: [HIDDEN_ENEMY], cutscenes: { intro: [], victory: [REVEAL_BY_ID] } });
    expect(validateHiddenEnemiesAreRevealed(level)).toEqual([]);
  });

  it('reports an enemy that is only hidden again or revealed for another actor', () => {
    const steps = [
      { type: 'setVisible', actorId: 'robo1', visible: false },
      { type: 'setVisible', actorId: 'eu', visible: true },
      { type: 'setVisible', visible: true },
    ];
    expect(validateHiddenEnemiesAreRevealed(buildHiddenLevel(steps))).toHaveLength(1);
  });

  it('does not throw with malformed cutscenes', () => {
    const level = buildLevel({ enemies: [HIDDEN_ENEMY], cutscenes: { intro: 'not a list', other: [null, 7] } });
    expect(validateHiddenEnemiesAreRevealed(level)).toHaveLength(1);
  });

  it('is part of validateLevel', () => {
    const problems = validateLevel(buildLevel({ enemies: [HIDDEN_ENEMY] }));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('começa escondido');
  });
});
