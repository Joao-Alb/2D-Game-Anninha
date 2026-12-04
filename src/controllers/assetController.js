import { ACTORS } from '../config/actors.js';
import { loadModel } from '../repositories/assetRepository.js';

const loadedModels = new Map();
const pendingLoads = new Map();

function hasModelPath(actorId) {
  return Boolean(ACTORS[actorId]?.modelPath);
}

async function fetchActorModel(actorId) {
  try {
    const model = await loadModel(ACTORS[actorId].modelPath);
    loadedModels.set(actorId, model);
  } catch (error) {
    console.warn(`Model of actor "${actorId}" not loaded, using placeholder`, error);
  }
}

function loadActorModel(actorId) {
  if (loadedModels.has(actorId)) {
    return Promise.resolve();
  }
  if (!pendingLoads.has(actorId)) {
    const load = fetchActorModel(actorId).finally(() => pendingLoads.delete(actorId));
    pendingLoads.set(actorId, load);
  }
  return pendingLoads.get(actorId);
}

export async function loadActorModels(actorIds) {
  const actorIdsWithModel = actorIds.filter(hasModelPath);
  await Promise.all(actorIdsWithModel.map(loadActorModel));
}

export function getActorModel(actorId) {
  return loadedModels.get(actorId) ?? null;
}

export function clearActorModels() {
  loadedModels.clear();
  pendingLoads.clear();
}
