import { PLATFORMER_ENEMY_TYPES } from '../config/platformer/enemyTypes.js';
import { PLATFORMER_WEAPONS } from '../config/platformer/weapons.js';
import { DRAWN_ACTORS } from '../config/platformer/actors.js';
import { PARTICLE_SPRITE_IDS } from '../config/platformer/particles.js';
import { NIGHT_TILE_TINT } from '../config/platformer/view.js';
import { PIXEL_SPRITES } from '../config/platformer/sprites/index.js';
import { toPixelDrawing } from '../mappers/pixelArtMapper.js';

export function getSpriteDrawing(spriteId) {
  return toPixelDrawing(PIXEL_SPRITES[spriteId], PIXEL_SPRITES);
}

export function getPlatformerTileTint(level) {
  return level.tileTint ?? NIGHT_TILE_TINT;
}

function getDrawnActorSprites(level) {
  const spawns = [level.player, ...(level.companions ?? []), ...(level.npcs ?? [])];
  return spawns.flatMap((spawn) => DRAWN_ACTORS[spawn.actorId]?.spriteIds ?? []);
}

export function getSpriteIdsOfLevel(level) {
  const layerSprites = (level.layers ?? []).map((layer) => layer.sprite);
  const propSprites = (level.props ?? []).flatMap((prop) => prop.sprites);
  const enemySprites = (level.enemies ?? []).flatMap((enemy) => PLATFORMER_ENEMY_TYPES[enemy.type].spriteIds);
  const weaponSprites = [PLATFORMER_WEAPONS[level.playerWeapon]?.spriteId].filter(Boolean);
  return [...new Set([...layerSprites, ...propSprites, ...enemySprites, ...getDrawnActorSprites(level), ...weaponSprites, ...PARTICLE_SPRITE_IDS])];
}
