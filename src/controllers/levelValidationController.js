import { ACTORS, PLAYER_ID } from '../config/actors.js';
import { ENEMY_TYPES } from '../config/enemyTypes.js';
import { SCENERY_PREFABS, SCENERY_SHAPES, LABEL_SHAPE } from '../config/sceneryPrefabs.js';
import { PROJECTILE_TYPES } from '../config/projectileTypes.js';
import { LEVEL_MESSAGE_KEYS } from '../config/flow.js';
import { isKnownObjectiveType } from './objectiveController.js';
import { validateCutscenes, validateTriggers, collectCutsceneSteps } from './cutsceneValidationController.js';
import { validateTextKey } from './textValidationController.js';
import { validateLabelFields, validateActorBodyParts } from './shapeValidationController.js';

const LEVEL_TEXT_FIELDS = ['titleKey', 'subtitleKey'];
const BOUNDS_FIELDS = ['minX', 'maxX', 'minZ', 'maxZ'];
const MESSAGE_OVERRIDE_KEYS = Object.values(LEVEL_MESSAGE_KEYS).flatMap(Object.values);

function validateActorDefinition(actorId, where) {
  if (!Object.hasOwn(ACTORS, actorId)) {
    return [`${where}: o ator "${actorId}" não existe em actors.js`];
  }
  return [
    ...validateTextKey(`actors.${actorId}.nameKey`, ACTORS[actorId].nameKey),
    ...validateActorBodyParts(actorId, ACTORS[actorId].bodyParts),
  ];
}

function validatePlayer(level) {
  if (level.player === undefined) {
    return ['player: a fase precisa de um player'];
  }
  return validateActorDefinition(level.player.actorId, 'player');
}

function validateCompanions(level) {
  return (level.companions ?? []).flatMap((companion, index) =>
    validateActorDefinition(companion.actorId, `companions[${index}]`),
  );
}

function validateEnemy(enemy, index) {
  const where = `enemies[${index}]`;
  if (!Object.hasOwn(ENEMY_TYPES, enemy.type)) {
    return [`${where}: o tipo de inimigo "${enemy.type}" não existe em enemyTypes.js`];
  }
  const enemyType = ENEMY_TYPES[enemy.type];
  return [
    ...validateTextKey(`enemyTypes.${enemy.type}.nameKey`, enemyType.nameKey),
    ...validateActorDefinition(enemyType.actorId, where),
  ];
}

function validateEnemies(level) {
  return (level.enemies ?? []).flatMap(validateEnemy);
}

function validateSceneryItem(item, index) {
  const where = `scenery[${index}]`;
  if (item.prefab !== undefined) {
    return validatePrefabLine(item, where);
  }
  if (!SCENERY_SHAPES.includes(item.shape)) {
    return [`${where}: a forma "${item.shape}" não existe (use ${SCENERY_SHAPES.join(', ')})`];
  }
  if (!item.size || !item.position) {
    return [`${where}: a forma "${item.shape}" precisa de size e position`];
  }
  if (item.shape === LABEL_SHAPE) {
    return validateLabelFields(item, where);
  }
  return [];
}

function validatePrefabLine(item, where) {
  if (Object.hasOwn(SCENERY_PREFABS, item.prefab)) {
    return [];
  }
  return [`${where}: o prefab "${item.prefab}" não existe em sceneryPrefabs.js`];
}

function validateScenery(level) {
  return (level.scenery ?? []).flatMap(validateSceneryItem);
}

function validatePlayerWeapon(level) {
  if (level.playerWeapon === undefined || Object.hasOwn(PROJECTILE_TYPES, level.playerWeapon)) {
    return [];
  }
  return [`playerWeapon: o projétil "${level.playerWeapon}" não existe em projectileTypes.js`];
}

function validateObjective(level) {
  if (level.objective === undefined) {
    return ['objective: a fase precisa de um objetivo'];
  }
  if (!isKnownObjectiveType(level.objective.type)) {
    return [`objective: o objetivo "${level.objective.type}" não existe`];
  }
  return [];
}

function validateMessage([key, textKey]) {
  if (!MESSAGE_OVERRIDE_KEYS.includes(key)) {
    return [`messages: a chave "${key}" não existe`];
  }
  return validateTextKey(`messages.${key}`, textKey);
}

function validateMessages(level) {
  return Object.entries(level.messages ?? {}).flatMap(validateMessage);
}

function validateLevelTexts(level) {
  return LEVEL_TEXT_FIELDS.flatMap((field) => validateTextKey(field, level[field]));
}

function collectActorReferences(level) {
  const enemies = level.enemies ?? [];
  const companions = level.companions ?? [];
  return [
    PLAYER_ID,
    level.player?.actorId,
    ...companions.flatMap((companion) => [companion.id, companion.actorId]),
    ...enemies.flatMap((enemy) => [enemy.id, ENEMY_TYPES[enemy.type]?.actorId]),
  ];
}

function validateNumberField(where, value) {
  if (Number.isFinite(value)) {
    return [];
  }
  return [`${where}: precisa ser um número`];
}

export function validateLevelGeometry(level) {
  const playerFields = level.player === undefined ? [] : ['x', 'z'].map((field) => [`player.${field}`, level.player[field]]);
  const boundsFields = BOUNDS_FIELDS.map((field) => [`bounds.${field}`, level.bounds?.[field]]);
  const numberFields = [...playerFields, ...boundsFields, ['groundSize', level.groundSize]];
  return numberFields.flatMap(([where, value]) => validateNumberField(where, value));
}

function collectRevealedActorReferences(level) {
  return collectCutsceneSteps(level)
    .filter((step) => step.type === 'setVisible' && step.visible === true)
    .map((step) => step.actorId)
    .filter((actorId) => typeof actorId === 'string');
}

function isEnemyRevealed(enemy, revealedReferences) {
  const typeActorId = ENEMY_TYPES[enemy.type]?.actorId;
  return revealedReferences.includes(enemy.id) || revealedReferences.includes(typeActorId);
}

export function validateHiddenEnemiesAreRevealed(level) {
  const revealedReferences = collectRevealedActorReferences(level);
  return (level.enemies ?? []).flatMap((enemy, index) => {
    if (enemy.visible !== false || isEnemyRevealed(enemy, revealedReferences)) {
      return [];
    }
    return [`enemies[${index}]: o inimigo "${enemy.id}" começa escondido e nenhuma cutscene o mostra com setVisible`];
  });
}

function removeDuplicates(problems) {
  return [...new Set(problems)];
}

export function validateLevel(level) {
  const actorReferences = collectActorReferences(level);
  return removeDuplicates([
    ...validateLevelTexts(level),
    ...validateLevelGeometry(level),
    ...validatePlayer(level),
    ...validateCompanions(level),
    ...validateEnemies(level),
    ...validateHiddenEnemiesAreRevealed(level),
    ...validateScenery(level),
    ...validatePlayerWeapon(level),
    ...validateObjective(level),
    ...validateMessages(level),
    ...validateCutscenes(level, actorReferences),
    ...validateTriggers(level, actorReferences),
  ]);
}
