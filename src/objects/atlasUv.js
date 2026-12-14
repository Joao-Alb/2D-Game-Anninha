import { ATLAS_UV_INSET_TEXELS } from '../config/platformer/view.js';

export function getAtlasFrameUv(atlas, texture, frameIndex) {
  const imageWidth = texture.image.width;
  const imageHeight = texture.image.height;
  const column = frameIndex % atlas.columns;
  const row = Math.floor(frameIndex / atlas.columns);
  const insetU = ATLAS_UV_INSET_TEXELS / imageWidth;
  const insetV = ATLAS_UV_INSET_TEXELS / imageHeight;
  return {
    left: (column * atlas.tileWidth) / imageWidth + insetU,
    right: ((column + 1) * atlas.tileWidth) / imageWidth - insetU,
    top: 1 - (row * atlas.tileHeight) / imageHeight - insetV,
    bottom: 1 - ((row + 1) * atlas.tileHeight) / imageHeight + insetV,
  };
}
