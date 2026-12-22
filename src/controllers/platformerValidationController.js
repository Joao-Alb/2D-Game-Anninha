import { LEVEL_MESSAGE_KEYS } from '../config/flow.js';
import { PIXEL_ATLASES } from '../config/platformer/atlas.js';
import { PLATFORMER_ACTORS, DRAWN_ACTORS, PLAYER_ID, ACTOR_MESH_KINDS, SERPENT_MESH_KIND } from '../config/platformer/actors.js';
import { PLATFORMER_ENEMY_TYPES, ENEMY_LOCOMOTION } from '../config/platformer/enemyTypes.js';
import { LEAP_FIELDS } from '../config/platformer/leap.js';
import { PLATFORMER_WEAPONS } from '../config/platformer/weapons.js';
import { PIXEL_SPRITES } from '../config/platformer/sprites/index.js';
import { RENDER_ORDER } from '../config/platformer/view.js';
import { toTileMap } from '../mappers/tileMapMapper.js';
import { validateTextKey } from './textValidationController.js';
import { isKnownPlatformerObjectiveType } from './platformerObjectiveController.js';
import { isPlatformerAnimationAvailable } from './platformerAnimationController.js';
import { isPlatformerThinAirWellFormed } from './platformerThinAirController.js';
import { isKnownPlatformerTriggerType, isPlatformerTriggerConditionWellFormed } from './platformerTriggerController.js';
import {
  isKnownPlatformerStepType,
  isPlatformerStepWellFormed,
  getPlatformerStepActorReferences,
} from './platformerCutsceneStepsController.js';

const LEVEL_TEXT_FIELDS = ['titleKey', 'subtitleKey'];
const MESSAGE_OVERRIDE_KEYS = Object.values(LEVEL_MESSAGE_KEYS).flatMap(Object.values);
const ATLAS_TILE_COUNT = PIXEL_ATLASES.tiles.columns * PIXEL_ATLASES.tiles.rows;

function validateMap(level) {
  if (!Array.isArray(level.map?.rows) || level.map.rows.length === 0 || typeof level.map.legend !== 'object') {
    return ['map: a fase precisa de rows (lista de textos) e legend'];
  }
  const tileMap = toTileMap(level.map.rows, level.map.legend);
  const unknown = tileMap.unknownGlyphs.map((glyph) => `map: o caractere "${glyph}" não existe na legenda`);
  const badTiles = Object.entries(level.map.legend)
    .filter(([, entry]) => entry.tileIndex !== null && !(entry.tileIndex >= 0 && entry.tileIndex < ATLAS_TILE_COUNT))
    .map(([glyph]) => `map.legend: o caractere "${glyph}" aponta para um tile que não existe no atlas`);
  return [...unknown, ...badTiles];
}

function isInsideMap(level, spawn) {
  const columns = Math.max(0, ...level.map.rows.map((row) => row.length));
  return spawn.x >= 0 && spawn.x <= columns && spawn.y >= 0 && spawn.y <= level.map.rows.length;
}

function validateSpawn(level, spawn, where) {
  if (!Number.isFinite(spawn?.x) || !Number.isFinite(spawn?.y)) {
    return [`${where}: precisa de x e y numéricos`];
  }
  if (!isInsideMap(level, spawn)) {
    return [`${where}: a posição (${spawn.x}, ${spawn.y}) está fora do mapa`];
  }
  return [];
}

function validateActorSprite(actorId, where) {
  if (Object.hasOwn(PLATFORMER_ACTORS, actorId) || Object.hasOwn(DRAWN_ACTORS, actorId)) {
    return [];
  }
  return [`${where}: o ator "${actorId}" não existe em config/platformer/actors.js`];
}

function validateSpriteId(spriteId, where) {
  if (Object.hasOwn(PIXEL_SPRITES, spriteId)) {
    return [];
  }
  return [`${where}: o sprite "${spriteId}" não existe em config/platformer/sprites`];
}

function validateDefeatAnimation(enemyType, where) {
  if (isPlatformerAnimationAvailable(enemyType.defeatAnimation)) {
    return [];
  }
  return [`${where}.defeatAnimation: a animação "${enemyType.defeatAnimation}" não existe em config/platformer/animation.js`];
}

function validateKnownLocomotion(enemyType, where) {
  if (enemyType.locomotion === undefined || Object.hasOwn(ENEMY_LOCOMOTION, enemyType.locomotion)) {
    return [];
  }
  return [`${where}.locomotion: o modo "${enemyType.locomotion}" não existe em config/platformer/enemyTypes.js`];
}

function validateSerpentLocomotion(enemyType, where) {
  const isSerpent = ACTOR_MESH_KINDS[enemyType.actorId] === SERPENT_MESH_KIND;
  if (!isSerpent || enemyType.locomotion === ENEMY_LOCOMOTION.slither) {
    return [];
  }
  return [`${where}.locomotion: o ator "${enemyType.actorId}" é uma cobra e precisa de locomotion "${ENEMY_LOCOMOTION.slither}"`];
}

function validateLocomotion(enemyType, where) {
  return [...validateKnownLocomotion(enemyType, where), ...validateSerpentLocomotion(enemyType, where)];
}

function isPositiveNumber(value) {
  return Number.isFinite(value) && value > 0;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateLeapFields(leap, where) {
  return LEAP_FIELDS.filter((field) => !isPositiveNumber(leap[field])).map(
    (field) => `${where}.leap.${field}: precisa ser um número maior que zero`,
  );
}

function validateLeapWithLocomotion(enemyType, where) {
  if (enemyType.locomotion !== ENEMY_LOCOMOTION.slither) {
    return [];
  }
  return [`${where}.leap: não pode ser usado junto com locomotion "${ENEMY_LOCOMOTION.slither}"`];
}

function validateLeap(enemyType, where) {
  if (enemyType.leap === undefined) {
    return [];
  }
  if (!isPlainObject(enemyType.leap)) {
    return [`${where}.leap: precisa ser um objeto`];
  }
  return [...validateLeapFields(enemyType.leap, where), ...validateLeapWithLocomotion(enemyType, where)];
}

function validateEnemyType(enemyTypeName, where) {
  const enemyType = PLATFORMER_ENEMY_TYPES[enemyTypeName];
  const sprites = enemyType.spriteIds.flatMap((spriteId) => validateSpriteId(spriteId, `${where}.spriteIds`));
  return [
    ...sprites,
    ...validateDefeatAnimation(enemyType, where),
    ...validateLocomotion(enemyType, where),
    ...validateLeap(enemyType, where),
  ];
}

function validateEnemy(level, enemy, index) {
  const where = `enemies[${index}]`;
  if (!Object.hasOwn(PLATFORMER_ENEMY_TYPES, enemy.type)) {
    return [`${where}: o tipo "${enemy.type}" não existe em config/platformer/enemyTypes.js`];
  }
  return [
    ...validateSpawn(level, enemy, where),
    ...validateTextKey(`${where}.nameKey`, PLATFORMER_ENEMY_TYPES[enemy.type].nameKey),
    ...validateEnemyType(enemy.type, where),
  ];
}

function validateActors(level) {
  const companions = (level.companions ?? []).flatMap((companion, index) => [
    ...validateSpawn(level, companion, `companions[${index}]`),
    ...validateActorSprite(companion.actorId, `companions[${index}]`),
  ]);
  const npcs = (level.npcs ?? []).flatMap((npc, index) => [
    ...validateSpawn(level, npc, `npcs[${index}]`),
    ...validateActorSprite(npc.actorId, `npcs[${index}]`),
  ]);
  const enemies = (level.enemies ?? []).flatMap((enemy, index) => validateEnemy(level, enemy, index));
  return [
    ...validateSpawn(level, level.player, 'player'),
    ...validateActorSprite(level.player?.actorId, 'player'),
    ...companions,
    ...npcs,
    ...enemies,
  ];
}

function validateTexts(level) {
  const fields = LEVEL_TEXT_FIELDS.flatMap((field) => validateTextKey(field, level[field]));
  const overrides = Object.entries(level.messages ?? {}).flatMap(([field, textKey]) => {
    if (!MESSAGE_OVERRIDE_KEYS.includes(field)) {
      return [`messages.${field}: campo desconhecido`];
    }
    return validateTextKey(`messages.${field}`, textKey);
  });
  return [...fields, ...overrides];
}

function validateBackdrop(level) {
  const layers = (level.layers ?? []).flatMap((layer) => validateDrawable(layer, layer.sprite, `layers.${layer.id}`));
  const props = (level.props ?? []).flatMap((prop) =>
    prop.sprites.flatMap((spriteId) => validateDrawable(prop, spriteId, `props.${prop.id}`)),
  );
  return [...layers, ...props];
}

function validateDrawable(item, spriteId, where) {
  const problems = validateSpriteId(spriteId, where);
  if (!Object.hasOwn(RENDER_ORDER, item.order)) {
    problems.push(`${where}: a ordem "${item.order}" não existe em RENDER_ORDER`);
  }
  return problems;
}

function validateWeapon(weaponName) {
  if (weaponName === undefined) {
    return [];
  }
  if (!Object.hasOwn(PLATFORMER_WEAPONS, weaponName)) {
    return [`playerWeapon: a arma "${weaponName}" não existe em config/platformer/weapons.js`];
  }
  return validateSpriteId(PLATFORMER_WEAPONS[weaponName].spriteId, `playerWeapon "${weaponName}"`);
}

function validateThinAir(level) {
  if (level.thinAir === undefined || isPlatformerThinAirWellFormed(level.thinAir)) {
    return [];
  }
  return ['thinAir: precisa de lifeLossPerSecond maior que zero e minLife entre zero e a vida máxima'];
}

function validateTileTint(level) {
  if (level.tileTint === undefined || Number.isFinite(level.tileTint)) {
    return [];
  }
  return ['tileTint: precisa ser um número (cor)'];
}

function validateWeaponAndObjective(level) {
  const problems = validateWeapon(level.playerWeapon);
  if (!isKnownPlatformerObjectiveType(level.objective?.type)) {
    problems.push(`objective: o tipo "${level.objective?.type}" não existe`);
  }
  return problems;
}

function collectActorReferences(level) {
  const enemyIds = (level.enemies ?? []).map((enemy) => enemy.id);
  const companionIds = (level.companions ?? []).map((companion) => companion.id);
  const npcIds = (level.npcs ?? []).map((npc) => npc.id);
  const actorIds = [level.player, ...(level.companions ?? []), ...(level.npcs ?? [])].map((actor) => actor.actorId);
  return [PLAYER_ID, ...companionIds, ...npcIds, ...enemyIds, ...actorIds];
}

function collectLifeReferences(level) {
  const enemyIds = (level.enemies ?? []).map((enemy) => enemy.id);
  return [PLAYER_ID, level.player.actorId, ...enemyIds];
}

function validateRestoreLifeTarget(step, where, level) {
  if (step.type !== 'restoreLife' || typeof step.target !== 'string') {
    return [];
  }
  const exists = collectActorReferences(level).includes(step.target);
  if (!exists || collectLifeReferences(level).includes(step.target)) {
    return [];
  }
  return [`${where}: o ator "${step.target}" não tem vida`];
}

function validateStep(step, where, level) {
  if (!isKnownPlatformerStepType(step.type)) {
    return [`${where}: o passo "${step.type}" não existe`];
  }
  const problems = [];
  if (!isPlatformerStepWellFormed(step)) {
    problems.push(`${where}: o passo "${step.type}" está mal formado`);
  }
  const references = collectActorReferences(level);
  getPlatformerStepActorReferences(step)
    .filter((reference) => !references.includes(reference))
    .forEach((reference) => problems.push(`${where}: o ator "${reference}" não existe nesta fase`));
  problems.push(...validateRestoreLifeTarget(step, where, level));
  const children = (step.steps ?? []).flatMap((child, index) => validateStep(child, `${where}.steps[${index}]`, level));
  return [...problems, ...children];
}

function validateCutscenes(level) {
  return Object.entries(level.cutscenes ?? {}).flatMap(([name, steps]) =>
    steps.flatMap((step, index) => validateStep(step, `cutscenes.${name}[${index}]`, level)),
  );
}

function validateTrigger(level, trigger, index) {
  const where = `triggers[${index}]`;
  const problems = [];
  if (!isKnownPlatformerTriggerType(trigger.when?.type)) {
    return [`${where}: a condição "${trigger.when?.type}" não existe`];
  }
  if (!isPlatformerTriggerConditionWellFormed(trigger.when)) {
    problems.push(`${where}: a condição "${trigger.when.type}" está mal formada`);
  }
  if (!Object.hasOwn(level.cutscenes ?? {}, trigger.cutscene)) {
    problems.push(`${where}: a cutscene "${trigger.cutscene}" não existe em cutscenes`);
  }
  return problems;
}

export function validatePlatformerLevel(level) {
  return [
    ...validateMap(level),
    ...validateActors(level),
    ...validateTexts(level),
    ...validateBackdrop(level),
    ...validateWeaponAndObjective(level),
    ...validateThinAir(level),
    ...validateTileTint(level),
    ...validateCutscenes(level),
    ...(level.triggers ?? []).flatMap((trigger, index) => validateTrigger(level, trigger, index)),
  ];
}
