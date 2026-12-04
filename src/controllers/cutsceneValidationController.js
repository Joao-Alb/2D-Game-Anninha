import { ENEMY_TYPES } from '../config/enemyTypes.js';
import { PLAYER_ID } from '../config/actors.js';
import { isKnownStepType, isStepWellFormed, isStepSupportedByActor, getStepActorReferences } from './cutsceneStepsController.js';
import { getAvailableAnimations } from './actorAnimationController.js';
import { isKnownTriggerType, isTriggerConditionWellFormed } from './triggerController.js';
import { validateTextKey } from './textValidationController.js';

function isObject(value) {
  return typeof value === 'object' && value !== null;
}

function validateStepTexts(step, where) {
  if (step.textKey === undefined) {
    return [];
  }
  return validateTextKey(`${where}.textKey`, step.textKey);
}

function validateStepActors(step, where, actorReferences) {
  return getStepActorReferences(step)
    .filter((reference) => !actorReferences.includes(reference))
    .map((reference) => `${where}: o ator "${reference}" não existe nesta fase`);
}

function treatReferenceAsActorDefinitionId(reference) {
  return reference;
}

function findActorDefinitionId(level, reference) {
  if (reference === PLAYER_ID) {
    return level.player?.actorId;
  }
  const companion = (level.companions ?? []).find((candidate) => candidate.id === reference);
  if (companion) {
    return companion.actorId;
  }
  const enemy = (level.enemies ?? []).find((candidate) => candidate.id === reference);
  if (enemy) {
    return ENEMY_TYPES[enemy.type]?.actorId;
  }
  return treatReferenceAsActorDefinitionId(reference);
}

function validateStepSupport(step, where, level) {
  const actorDefinitionId = findActorDefinitionId(level, step.actorId);
  if (isStepSupportedByActor(step, actorDefinitionId)) {
    return [];
  }
  const available = getAvailableAnimations(actorDefinitionId).join(', ');
  return [`${where}: o ator "${step.actorId}" não tem a animação "${step.animation}" (disponíveis: ${available})`];
}

function validateChildSteps(step, where, actorReferences, level) {
  if (!Array.isArray(step.steps)) {
    return [];
  }
  return step.steps.flatMap((child, index) => validateStep(child, `${where}.steps[${index}]`, actorReferences, level));
}

function validateStep(step, where, actorReferences, level) {
  if (!isObject(step) || !isKnownStepType(step.type)) {
    return [`${where}: o passo "${step?.type}" não existe (veja os tipos em docs/COMO-CRIAR-FASE.md)`];
  }
  const problems = [...validateStepTexts(step, where), ...validateStepActors(step, where, actorReferences)];
  if (problems.length === 0 && !isStepWellFormed(step)) {
    problems.push(`${where}: o passo "${step.type}" está com dados faltando ou inválidos`);
  }
  if (problems.length === 0) {
    problems.push(...validateStepSupport(step, where, level));
  }
  return [...problems, ...validateChildSteps(step, where, actorReferences, level)];
}

function validateCutscene(name, steps, actorReferences, level) {
  if (!Array.isArray(steps)) {
    return [`cutscenes.${name}: precisa ser uma lista de passos`];
  }
  return steps.flatMap((step, index) => validateStep(step, `cutscenes.${name}[${index}]`, actorReferences, level));
}

export function validateCutscenes(level, actorReferences) {
  return Object.entries(level.cutscenes ?? {}).flatMap(([name, steps]) =>
    validateCutscene(name, steps, actorReferences, level),
  );
}

function validateTriggerCondition(when, where, actorReferences) {
  if (!isObject(when) || !isKnownTriggerType(when.type)) {
    return [`${where}: a condição "${when?.type}" não existe (veja os tipos em docs/COMO-CRIAR-FASE.md)`];
  }
  if (!isTriggerConditionWellFormed(when)) {
    return [`${where}: a condição "${when.type}" está com dados faltando ou inválidos`];
  }
  if (typeof when.actorId === 'string' && !actorReferences.includes(when.actorId)) {
    return [`${where}: o ator "${when.actorId}" não existe nesta fase`];
  }
  return [];
}

function validateEnemiesDefeatedCount(when, where, level) {
  const enemyCount = (level.enemies ?? []).length;
  if (when?.type === 'enemiesDefeated' && when.count > enemyCount) {
    return [`${where}: a condição pede ${when.count} inimigos derrotados, mas a fase só tem ${enemyCount}`];
  }
  return [];
}

function validateTrigger(trigger, index, level, actorReferences) {
  const where = `triggers[${index}]`;
  if (!isObject(trigger)) {
    return [`${where}: o gatilho precisa ser um objeto`];
  }
  const problems = validateTriggerCondition(trigger.when, where, actorReferences);
  if (typeof trigger.id !== 'string') {
    problems.push(`${where}: o gatilho precisa de um id`);
  }
  if (!Object.hasOwn(level.cutscenes ?? {}, trigger.cutscene)) {
    problems.push(`${where}: a cutscene "${trigger.cutscene}" não existe em cutscenes`);
  }
  return [...problems, ...validateEnemiesDefeatedCount(trigger.when, where, level)];
}

function collectSteps(steps) {
  if (!Array.isArray(steps)) {
    return [];
  }
  return steps.flatMap((step) => (isObject(step) ? [step, ...collectSteps(step.steps)] : []));
}

export function collectCutsceneSteps(level) {
  return Object.values(level.cutscenes ?? {}).flatMap(collectSteps);
}

export function validateTriggers(level, actorReferences) {
  if (level.triggers === undefined) {
    return [];
  }
  if (!Array.isArray(level.triggers)) {
    return ['triggers: precisa ser uma lista'];
  }
  return level.triggers.flatMap((trigger, index) => validateTrigger(trigger, index, level, actorReferences));
}
