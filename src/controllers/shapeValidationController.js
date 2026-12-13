import { SCENERY_SHAPES, LABEL_SHAPE } from '../config/sceneryPrefabs.js';

function isPositiveNumber(value) {
  return Number.isFinite(value) && value > 0;
}

function isFilledText(value) {
  return typeof value === 'string' && value !== '';
}

export function validateLabelFields(part, where) {
  const problems = [];
  if (!isFilledText(part.text)) {
    problems.push(`${where}: o label precisa de text (um texto não vazio)`);
  }
  if (!isPositiveNumber(part.size?.width) || !isPositiveNumber(part.size?.height)) {
    problems.push(`${where}: o label precisa de size.width e size.height maiores que 0`);
  }
  if (!Number.isFinite(part.color)) {
    problems.push(`${where}: o label precisa de color (cor do texto) numérica`);
  }
  if (!Number.isFinite(part.background)) {
    problems.push(`${where}: o label precisa de background (cor de fundo) numérica`);
  }
  return problems;
}

export function validateBodyPart(part, where) {
  if (!SCENERY_SHAPES.includes(part.shape)) {
    return [`${where}: a forma "${part.shape}" não existe (use ${SCENERY_SHAPES.join(', ')})`];
  }
  if (!part.size || !part.offset) {
    return [`${where}: a forma "${part.shape}" precisa de size e offset`];
  }
  if (part.shape === LABEL_SHAPE) {
    return validateLabelFields(part, where);
  }
  return [];
}

export function validateActorBodyParts(actorId, bodyParts) {
  const where = `actors.${actorId}.bodyParts`;
  if (bodyParts === undefined) {
    return [];
  }
  if (!Array.isArray(bodyParts) || bodyParts.length === 0) {
    return [`${where}: precisa ser uma lista com pelo menos uma peça`];
  }
  return bodyParts.flatMap((part, index) => validateBodyPart(part, `${where}[${index}]`));
}
