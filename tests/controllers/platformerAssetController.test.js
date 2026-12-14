import { describe, it, expect, vi, beforeEach } from 'vitest';
import { loadPixelAtlasTextures } from '../../src/controllers/platformerAssetController.js';
import { loadPixelTexture } from '../../src/repositories/assetRepository.js';
import { PIXEL_ATLASES } from '../../src/config/platformer/atlas.js';

vi.mock('../../src/repositories/assetRepository.js');

function buildTextureFor(url) {
  return { loadedFrom: url };
}

describe('loadPixelAtlasTextures', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    loadPixelTexture.mockImplementation(async (url) => buildTextureFor(url));
  });

  it('returns the right texture for each atlas', async () => {
    const textures = await loadPixelAtlasTextures();
    expect(textures).toEqual({
      tiles: buildTextureFor(PIXEL_ATLASES.tiles.url),
      characters: buildTextureFor(PIXEL_ATLASES.characters.url),
    });
  });

  it('loads each atlas file once', async () => {
    await loadPixelAtlasTextures();
    expect(loadPixelTexture).toHaveBeenCalledTimes(Object.keys(PIXEL_ATLASES).length);
    expect(loadPixelTexture).toHaveBeenCalledWith(PIXEL_ATLASES.tiles.url);
    expect(loadPixelTexture).toHaveBeenCalledWith(PIXEL_ATLASES.characters.url);
  });

  it('fails when one atlas cannot be loaded', async () => {
    loadPixelTexture.mockRejectedValueOnce(new Error('missing atlas'));
    await expect(loadPixelAtlasTextures()).rejects.toThrow('missing atlas');
  });
});
