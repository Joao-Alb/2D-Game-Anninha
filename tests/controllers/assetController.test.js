import { describe, it, expect, vi, beforeEach } from 'vitest';
import { loadActorModels, getActorModel, clearActorModels } from '../../src/controllers/assetController.js';
import { loadModel } from '../../src/repositories/assetRepository.js';
import { ACTORS } from '../../src/config/actors.js';

vi.mock('../../src/repositories/assetRepository.js', () => ({ loadModel: vi.fn() }));

const FAKE_MODEL = { scene: { name: 'fake scene' }, animations: [{ name: 'Idle' }] };
const ACTOR_WITH_MODEL = 'robo';
const ACTOR_WITHOUT_MODEL = 'ela';
const UNKNOWN_ACTOR = 'ghost';

describe('assetController', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    clearActorModels();
  });

  it('loads the model of an actor that has a model path', async () => {
    loadModel.mockResolvedValue(FAKE_MODEL);
    await loadActorModels([ACTOR_WITH_MODEL]);
    expect(loadModel).toHaveBeenCalledWith(ACTORS[ACTOR_WITH_MODEL].modelPath);
    expect(getActorModel(ACTOR_WITH_MODEL)).toBe(FAKE_MODEL);
  });

  it('does not load actors without a model path', async () => {
    await loadActorModels([ACTOR_WITHOUT_MODEL, UNKNOWN_ACTOR]);
    expect(loadModel).not.toHaveBeenCalled();
  });

  it('returns null for an actor without model', async () => {
    await loadActorModels([ACTOR_WITHOUT_MODEL]);
    expect(getActorModel(ACTOR_WITHOUT_MODEL)).toBeNull();
  });

  it('returns null for an actor that was never loaded', () => {
    expect(getActorModel(ACTOR_WITH_MODEL)).toBeNull();
  });

  it('returns null without throwing when the loading fails', async () => {
    loadModel.mockRejectedValue(new Error('network down'));
    await expect(loadActorModels([ACTOR_WITH_MODEL])).resolves.toBeUndefined();
    expect(getActorModel(ACTOR_WITH_MODEL)).toBeNull();
  });

  it('tries again after a failed loading', async () => {
    loadModel.mockRejectedValueOnce(new Error('network down'));
    await loadActorModels([ACTOR_WITH_MODEL]);
    loadModel.mockResolvedValue(FAKE_MODEL);
    await loadActorModels([ACTOR_WITH_MODEL]);
    expect(getActorModel(ACTOR_WITH_MODEL)).toBe(FAKE_MODEL);
  });

  it('does not load the same model twice', async () => {
    loadModel.mockResolvedValue(FAKE_MODEL);
    await loadActorModels([ACTOR_WITH_MODEL]);
    await loadActorModels([ACTOR_WITH_MODEL]);
    expect(loadModel).toHaveBeenCalledOnce();
  });

  it('shares one request when the same model is requested at the same time', async () => {
    loadModel.mockResolvedValue(FAKE_MODEL);
    await Promise.all([loadActorModels([ACTOR_WITH_MODEL]), loadActorModels([ACTOR_WITH_MODEL])]);
    expect(loadModel).toHaveBeenCalledOnce();
  });
});
