import { PIXEL_ATLASES } from '../config/platformer/atlas.js';
import { loadPixelTexture } from '../repositories/assetRepository.js';

export async function loadPixelAtlasTextures() {
  const atlasIds = Object.keys(PIXEL_ATLASES);
  const textures = await Promise.all(atlasIds.map((atlasId) => loadPixelTexture(PIXEL_ATLASES[atlasId].url)));
  return Object.fromEntries(atlasIds.map((atlasId, index) => [atlasId, textures[index]]));
}
