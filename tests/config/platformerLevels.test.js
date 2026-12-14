import { describe, it, expect } from 'vitest';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { validatePlatformerLevel } from '../../src/controllers/platformerValidationController.js';
import { toTileMap } from '../../src/mappers/tileMapMapper.js';
import { TEXTS } from '../../src/config/texts.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import { toPixelDrawing } from '../../src/mappers/pixelArtMapper.js';
import { getSpriteDrawing } from '../../src/controllers/platformerArtController.js';
import { LEVEL1_MAP_ROWS } from '../../src/config/platformer/levels/level1Map.js';
import { LEVEL2_MAP_ROWS } from '../../src/config/platformer/levels/level2Map.js';
import { TILE_PIXELS } from '../../src/config/platformer/view.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_ANIMATIONS } from '../../src/config/platformer/animation.js';

function findLevel(levelId) {
  return PLATFORMER_LEVELS.find((candidate) => candidate.id === levelId);
}

describe('every platformer level of the game', () => {
  it('has at least one level', () => {
    expect(PLATFORMER_LEVELS.length).toBeGreaterThan(0);
  });

  it('plays level 1 and then level 2', () => {
    expect(PLATFORMER_LEVELS.map((level) => level.id)).toEqual(['level1', 'level2']);
  });

  PLATFORMER_LEVELS.forEach((level) => {
    it(`level "${level.id}" has no problems`, () => {
      expect(validatePlatformerLevel(level)).toEqual([]);
    });

    it(`level "${level.id}" uses only glyphs that exist in its legend`, () => {
      expect(toTileMap(level.map.rows, level.map.legend).unknownGlyphs).toEqual([]);
    });

    it(`level "${level.id}" has all rows with the same length`, () => {
      const lengths = new Set(level.map.rows.map((row) => row.length));
      expect(lengths.size).toBe(1);
    });

    it(`level "${level.id}" has a legend entry for every glyph of its map`, () => {
      const glyphs = new Set(level.map.rows.join(''));
      glyphs.forEach((glyph) => expect(Object.hasOwn(level.map.legend, glyph)).toBe(true));
    });

    it(`level "${level.id}" puts every spawn inside the map and not inside a block`, () => {
      const tileMap = toTileMap(level.map.rows, level.map.legend);
      const solid = new Set(tileMap.tiles.filter((tile) => tile.solid).map((tile) => `${tile.column},${tile.row}`));
      const spawns = [level.player, ...(level.companions ?? []), ...(level.enemies ?? [])];
      spawns.forEach((spawn) => {
        expect(spawn.x).toBeGreaterThanOrEqual(0);
        expect(spawn.x).toBeLessThanOrEqual(tileMap.columns);
        expect(spawn.y).toBeLessThanOrEqual(tileMap.rows);
        expect(solid.has(`${Math.floor(spawn.x)},${Math.floor(spawn.y + 0.5)}`)).toBe(false);
      });
    });
  });
});

const DEFEAT_ANIMATION_NAMES = [PLATFORMER_ANIMATIONS.fall, PLATFORMER_ANIMATIONS.collapse];

function getLongestDefeatSeconds(level) {
  return Math.max(...level.enemies.map((enemy) => PLATFORMER_ENEMY_TYPES[enemy.type].defeatSeconds));
}

function collectSteps(steps) {
  return steps.flatMap((step) => [step, ...collectSteps(step.steps ?? [])]);
}

describe('the victory cutscene of every platformer level', () => {
  PLATFORMER_LEVELS.forEach((level) => {
    const victorySteps = level.cutscenes.victory;

    it(`level "${level.id}" does not restart the defeat animation of its enemies`, () => {
      const animations = collectSteps(victorySteps).filter((step) => step.type === 'animate');
      animations.forEach((step) => expect(DEFEAT_ANIMATION_NAMES).not.toContain(step.animation));
    });

    it(`level "${level.id}" starts by waiting for the defeat animation to end`, () => {
      expect(victorySteps[0].type).toBe('wait');
      expect(victorySteps[0].seconds).toBeGreaterThanOrEqual(getLongestDefeatSeconds(level));
    });
  });
});

describe('every platformer sprite', () => {
  Object.entries(PIXEL_SPRITES).forEach(([spriteId, definition]) => {
    it(`"${spriteId}" can be turned into a drawing with rectangles inside its size`, () => {
      const drawing = toPixelDrawing(definition, PIXEL_SPRITES);
      expect(drawing.width).toBeGreaterThan(0);
      expect(drawing.height).toBeGreaterThan(0);
      expect(drawing.rects.length).toBeGreaterThan(0);
      drawing.rects.forEach((rect) => {
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.y).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.width).toBeLessThanOrEqual(drawing.width);
        expect(rect.y + rect.height).toBeLessThanOrEqual(drawing.height);
      });
    });
  });

  it('keeps every grid row of the same sprite with the same length', () => {
    Object.entries(PIXEL_SPRITES)
      .filter(([, definition]) => definition.grid !== undefined)
      .forEach(([spriteId, definition]) => {
        const lengths = new Set(definition.grid.map((row) => row.length));
        expect(lengths.size, spriteId).toBe(1);
      });
  });
});

const SOLID_HEIGHT_BY_SPRITE = { van: 3, popcornKiosk: 2 };
const CAR_SOLID_HEIGHT = 2;
const FIRST_ROW_ABOVE_GROUND = 3;

function getSolidHeight(spriteId) {
  return SOLID_HEIGHT_BY_SPRITE[spriteId] ?? CAR_SOLID_HEIGHT;
}

function isSolidGlyphAt(column, rowAboveGround) {
  const rowFromTop = LEVEL1_MAP_ROWS.length - 1 - rowAboveGround;
  const glyph = LEVEL1_MAP_ROWS[rowFromTop][column];
  return findLevel('level1').map.legend[glyph].solid === true;
}

describe('platformer level 1', () => {
  it('uses the level1 texts from texts.js for every spoken line', () => {
    const spoken = JSON.stringify(findLevel('level1').cutscenes).match(/level1[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThanOrEqual(7);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('says every level 1 line of the script at least once', () => {
    const spoken = new Set(JSON.stringify(findLevel('level1').cutscenes).match(/level1[A-Za-z]+/g));
    const scriptLines = Object.keys(TEXTS).filter((textKey) => /^level1(Intro|RobotHalfLife|Victory)/.test(textKey));
    scriptLines.forEach((textKey) => expect(spoken.has(textKey)).toBe(true));
  });

  it('is between three and four screens wide', () => {
    const screenWidthInTiles = 24;
    const columns = LEVEL1_MAP_ROWS[0].length;
    expect(columns).toBeGreaterThanOrEqual(screenWidthInTiles * 3);
    expect(columns).toBeLessThanOrEqual(screenWidthInTiles * 4 + 4);
  });

  it('has an invisible solid block under every car, the van and the kiosk', () => {
    const vehicles = findLevel('level1').props.filter((prop) => /^(car|van|kiosk)/.test(prop.id));
    expect(vehicles.length).toBeGreaterThanOrEqual(6);
    vehicles.forEach((prop) => {
      const spriteId = prop.sprites[0];
      const widthInTiles = getSpriteDrawing(spriteId).width / TILE_PIXELS;
      const firstColumn = prop.x - widthInTiles / 2;
      const solidHeight = getSolidHeight(spriteId);
      for (let column = firstColumn; column < firstColumn + widthInTiles; column += 1) {
        expect(isSolidGlyphAt(column, FIRST_ROW_ABOVE_GROUND)).toBe(true);
        expect(isSolidGlyphAt(column, FIRST_ROW_ABOVE_GROUND + solidHeight - 1)).toBe(true);
        expect(isSolidGlyphAt(column, FIRST_ROW_ABOVE_GROUND + solidHeight)).toBe(false);
      }
    });
  });

  it('puts the robot hidden on the right of the screen and the player and friend on the left', () => {
    const level = findLevel('level1');
    expect(level.enemies[0].visible).toBe(false);
    expect(level.player.x).toBeLessThan(level.enemies[0].x);
    expect(level.companions[0].x).toBeLessThan(level.player.x);
  });
});

describe('platformer level 2 texts', () => {
  it('uses the level2 texts from texts.js for every spoken line', () => {
    const level = findLevel('level2');
    const spoken = JSON.stringify(level.cutscenes).match(/level2[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThan(10);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('has the pool as water between two ground edges', () => {
    expect(LEVEL2_MAP_ROWS.at(-3)).toContain('RWWWL');
    expect(LEVEL2_MAP_ROWS.at(-2)).toContain('www');
    expect(LEVEL2_MAP_ROWS.at(-1)).toContain('www');
  });
});
