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
import { LEVEL3_MAP_ROWS } from '../../src/config/platformer/levels/level3Map.js';
import { BANDIT_IDS as LEVEL3_BANDIT_IDS } from '../../src/config/platformer/levels/level3Cast.js';
import { TILE_PIXELS } from '../../src/config/platformer/view.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_ANIMATIONS } from '../../src/config/platformer/animation.js';
import { PIXEL_ATLASES } from '../../src/config/platformer/atlas.js';
import { PLAYER_BODY_SIZE } from '../../src/config/platformer/physics.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';

const SCREEN_WIDTH_TILES = 24;
const LEVEL1_SCRIPT_LINES = 5;
const MIN_SCREENS_WIDE = 3;
const MAX_SCREENS_WIDE = 4;
const MAX_WIDTH_MARGIN_TILES = 4;

function findLevel(levelId) {
  return PLATFORMER_LEVELS.find((candidate) => candidate.id === levelId);
}

describe('every platformer level of the game', () => {
  it('has at least one level', () => {
    expect(PLATFORMER_LEVELS.length).toBeGreaterThan(0);
  });

  it('plays level 1, then 2, 3, 4, 5, 6 and then level 7', () => {
    expect(PLATFORMER_LEVELS.map((level) => level.id)).toEqual([
      'level1',
      'level2',
      'level3',
      'level4',
      'level5',
      'level6',
      'level7',
    ]);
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
      const spawns = [level.player, ...(level.companions ?? []), ...(level.npcs ?? []), ...(level.enemies ?? [])];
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
const GROUND_ROWS = 3;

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
    expect(spoken.length).toBeGreaterThanOrEqual(LEVEL1_SCRIPT_LINES);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('says every level 1 line of the script at least once', () => {
    const spoken = new Set(JSON.stringify(findLevel('level1').cutscenes).match(/level1[A-Za-z]+/g));
    const scriptLines = Object.keys(TEXTS).filter((textKey) => /^level1(Intro|Victory)/.test(textKey));
    scriptLines.forEach((textKey) => expect(spoken.has(textKey)).toBe(true));
  });

  it('makes the robot rise from the ground throwing rocks, without saying anything', () => {
    const steps = collectSteps(findLevel('level1').cutscenes.robotEntrance);
    const robotAnimations = steps.filter((step) => step.type === 'animate' && step.actorId === 'robo1');
    expect(robotAnimations.map((step) => step.animation)).toEqual([PLATFORMER_ANIMATIONS.emerge]);
    expect(steps.filter((step) => step.type === 'burst').length).toBeGreaterThan(0);
    expect(steps.filter((step) => step.type === 'say').map((step) => step.actorId)).toEqual(['ela']);
    expect(steps.some((step) => step.type === 'moveActor')).toBe(false);
  });

  it('shows the robot only right before it rises, at the place where the rocks fly', () => {
    const level = findLevel('level1');
    const steps = collectSteps(level.cutscenes.robotEntrance);
    const firstRobotStep = steps.findIndex((step) => step.actorId === 'robo1');
    expect(steps[firstRobotStep]).toMatchObject({ type: 'setVisible', visible: true });
    steps.filter((step) => step.type === 'burst').forEach((step) => expect(step.x).toBe(level.enemies[0].x));
  });

  it('has no half life scene and no trigger for it', () => {
    const level = findLevel('level1');
    expect(Object.keys(level.cutscenes).sort()).toEqual(['intro', 'robotEntrance', 'victory']);
    expect(level.triggers.map((trigger) => trigger.id)).toEqual(['robotEntrance']);
    expect(Object.hasOwn(TEXTS, 'level1RobotHalfLifeEu')).toBe(false);
    expect(Object.hasOwn(TEXTS, 'level1IntroRoboTicket')).toBe(false);
  });

  it('tells the first meeting as a car cinema', () => {
    expect(TEXTS.level1IntroEuFirstMeeting).toBe(
      'Foi num cinema de carros que nós fizemos nosso primeiro encontro. Eu lembro como se fosse hoje.',
    );
  });

  it('is between three and four screens wide', () => {
    const columns = LEVEL1_MAP_ROWS[0].length;
    expect(columns).toBeGreaterThanOrEqual(SCREEN_WIDTH_TILES * MIN_SCREENS_WIDE);
    expect(columns).toBeLessThanOrEqual(SCREEN_WIDTH_TILES * MAX_SCREENS_WIDE + MAX_WIDTH_MARGIN_TILES);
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
  it('has Ela correct the date with the midnight line', () => {
    expect(TEXTS.level2IntroElaCorrection).toBe('O pedido foi depois da meia-noite, João, foi dia 2!');
  });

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

const LEVEL3_CAR_PROP_PATTERN = /^car/;
const LEVEL3_BUS_STOP_ROOF_ROW_ABOVE_GROUND = 5;
const LEVEL3_ARENA_FIRST_COLUMN = 64;
const LEVEL3_SCRIPT_LINES = 9;
const LEVEL3_MIN_CAR_COUNT = 4;
const LEVEL3_MAX_BANDIT_SIZE_RATIO = 1.5;
const LEVEL3_INTRO_NARRATIONS = 3;
const LEVEL3_SHOW_HALF_WIDTH_TILES = 7;

function isLevel3SolidAt(column, rowAboveGround) {
  const rowFromTop = LEVEL3_MAP_ROWS.length - 1 - rowAboveGround;
  const glyph = LEVEL3_MAP_ROWS[rowFromTop][column];
  return findLevel('level3').map.legend[glyph].solid === true;
}

function getPropColumns(prop) {
  const widthInTiles = getSpriteDrawing(prop.sprites[0]).width / TILE_PIXELS;
  const firstColumn = prop.x - widthInTiles / 2;
  return Array.from({ length: widthInTiles }, (_, offset) => firstColumn + offset);
}

describe('platformer level 3', () => {
  it('uses the level3 texts from texts.js for every spoken line', () => {
    const spoken = JSON.stringify(findLevel('level3').cutscenes).match(/level3[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThanOrEqual(LEVEL3_SCRIPT_LINES);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('says every level 3 line of the script at least once', () => {
    const spoken = new Set(JSON.stringify(findLevel('level3').cutscenes).match(/level3[A-Za-z]+/g));
    const scriptLines = Object.keys(TEXTS).filter((textKey) =>
      /^level3(IntroNarration|Bandit|Victory(Ela|Eu|Agune))/.test(textKey),
    );
    expect(scriptLines.length).toBe(LEVEL3_SCRIPT_LINES);
    scriptLines.forEach((textKey) => expect(spoken.has(textKey)).toBe(true));
  });

  it('opens with three narrations and no spoken line of a character', () => {
    const intro = findLevel('level3').cutscenes.intro;
    expect(intro.filter((step) => step.type === 'narrate')).toHaveLength(LEVEL3_INTRO_NARRATIONS);
    expect(intro.some((step) => step.type === 'say')).toBe(false);
    expect(intro.findIndex((step) => step.type === 'narrate')).toBeGreaterThan(intro.findIndex((step) => step.type === 'fade'));
  });

  it('has only the bandit entrance trigger and cutscene besides the intro and the victory', () => {
    const level = findLevel('level3');
    expect(level.triggers.map((trigger) => trigger.id)).toEqual(['banditEntrance']);
    expect(Object.keys(level.cutscenes).sort()).toEqual(['banditEntrance', 'intro', 'victory']);
  });

  it('makes the five bandits walk in together, each to a different place, with two lines only', () => {
    const steps = collectSteps(findLevel('level3').cutscenes.banditEntrance);
    const walks = steps.filter((step) => step.type === 'moveActor');
    expect(walks.map((step) => step.actorId)).toEqual(LEVEL3_BANDIT_IDS);
    expect(new Set(walks.map((step) => step.x)).size).toBe(LEVEL3_BANDIT_IDS.length);
    const appearances = steps.filter((step) => step.type === 'setVisible');
    expect(appearances.map((step) => step.actorId)).toEqual(LEVEL3_BANDIT_IDS);
    expect(steps.filter((step) => step.type === 'say').map((step) => step.actorId)).toEqual(['bandido1', 'eu']);
  });

  it('brings the ride in a car that drives in from the right and stops near the friends before agune shows up', () => {
    const level = findLevel('level3');
    const steps = collectSteps(level.cutscenes.victory);
    const car = level.npcs.find((npc) => npc.actorId === 'carroAgune');
    const carDrives = steps.filter((step) => step.type === 'moveActor' && step.actorId === car.id);
    const carShown = steps.findIndex((step) => step.type === 'setVisible' && step.actorId === car.id);
    const aguneShown = steps.findIndex((step) => step.type === 'setVisible' && step.actorId === 'agune1');
    expect(car.visible).toBe(false);
    expect(car.x).toBeGreaterThan(level.npcs.find((npc) => npc.id === 'agune1').x);
    expect(carDrives.length).toBeGreaterThan(0);
    carDrives.forEach((step) => expect(step.x).toBeLessThan(car.x));
    expect(carShown).toBeGreaterThanOrEqual(0);
    expect(aguneShown).toBeGreaterThan(carShown);
    expect(steps.some((step) => step.type === 'teleport' && step.actorId === 'agune1')).toBe(false);
  });

  it('draws the car of agune over the ground, after the car and before agune, so he steps out in front of it', () => {
    const npcIds = findLevel('level3').npcs.map((npc) => npc.id);
    expect(npcIds.indexOf('carro1')).toBeLessThan(npcIds.indexOf('agune1'));
  });

  it('celebrates with two cheers after the ride arrives', () => {
    const steps = collectSteps(findLevel('level3').cutscenes.victory);
    const lines = steps.filter((step) => step.type === 'say').map((step) => step.actorId);
    expect(lines).toEqual(['ela', 'agune1', 'eu', 'ela']);
    expect(steps.filter((step) => step.type === 'animate').map((step) => step.actorId)).toEqual(['ela', 'eu']);
  });

  it('is between three and four screens wide', () => {
    const columns = LEVEL3_MAP_ROWS[0].length;
    expect(columns).toBeGreaterThanOrEqual(SCREEN_WIDTH_TILES * MIN_SCREENS_WIDE);
    expect(columns).toBeLessThanOrEqual(SCREEN_WIDTH_TILES * MAX_SCREENS_WIDE + MAX_WIDTH_MARGIN_TILES);
  });

  it('has an invisible solid block of two tiles under every parked car', () => {
    const cars = findLevel('level3').props.filter((prop) => LEVEL3_CAR_PROP_PATTERN.test(prop.id));
    expect(cars.length).toBeGreaterThanOrEqual(LEVEL3_MIN_CAR_COUNT);
    cars.forEach((car) => {
      getPropColumns(car).forEach((column) => {
        expect(isLevel3SolidAt(column, FIRST_ROW_ABOVE_GROUND)).toBe(true);
        expect(isLevel3SolidAt(column, FIRST_ROW_ABOVE_GROUND + CAR_SOLID_HEIGHT - 1)).toBe(true);
        expect(isLevel3SolidAt(column, FIRST_ROW_ABOVE_GROUND + CAR_SOLID_HEIGHT)).toBe(false);
      });
    });
  });

  it('has the bus stop roof as the only solid block above the ground under its sprite', () => {
    const busStop = findLevel('level3').props.find((prop) => prop.id === 'busStop');
    getPropColumns(busStop).forEach((column) => {
      expect(isLevel3SolidAt(column, FIRST_ROW_ABOVE_GROUND)).toBe(false);
      expect(isLevel3SolidAt(column, FIRST_ROW_ABOVE_GROUND + 1)).toBe(false);
      expect(isLevel3SolidAt(column, LEVEL3_BUS_STOP_ROOF_ROW_ABOVE_GROUND)).toBe(true);
      expect(isLevel3SolidAt(column, LEVEL3_BUS_STOP_ROOF_ROW_ABOVE_GROUND + 1)).toBe(false);
    });
  });

  it('keeps the boss arena free of cars, roofs and water', () => {
    const airRows = LEVEL3_MAP_ROWS.slice(0, -GROUND_ROWS).map((row) => row.slice(LEVEL3_ARENA_FIRST_COLUMN));
    airRows.forEach((row) => expect(row).toMatch(/^\.+$/));
    LEVEL3_MAP_ROWS.slice(-GROUND_ROWS).forEach((row) => {
      expect(row.slice(LEVEL3_ARENA_FIRST_COLUMN)).toMatch(/^[gGDd]+$/);
    });
  });

  it('puts the show on the left, and the five bandits and agune hidden on the right', () => {
    const level = findLevel('level3');
    const arenaTrigger = level.triggers.find((trigger) => trigger.id === 'banditEntrance');
    expect(level.enemies.map((enemy) => enemy.id)).toEqual(LEVEL3_BANDIT_IDS);
    level.enemies.forEach((enemy) => {
      expect(enemy.type).toBe('bandit');
      expect(enemy.visible).toBe(false);
      expect(enemy.x).toBeGreaterThan(arenaTrigger.when.area.minX);
    });
    level.npcs.forEach((npc) => expect(npc.visible).toBe(false));
    level.npcs.forEach((npc) => expect(level.player.x).toBeLessThan(npc.x));
    expect(level.companions[0].x).toBeLessThan(level.player.x);
  });

  it('draws the show with Doja Cat standing on the stage, behind the player', () => {
    const level = findLevel('level3');
    const propIds = level.props.map((prop) => prop.id);
    expect(propIds.indexOf('venue')).toBeLessThan(propIds.indexOf('stage'));
    expect(propIds.indexOf('stage')).toBeLessThan(propIds.indexOf('dojaCat'));
    const dojaCat = level.props.find((prop) => prop.id === 'dojaCat');
    const venue = level.props.find((prop) => prop.id === 'venue');
    expect(dojaCat.sprites).toEqual(['dojaCatOnStage']);
    expect(dojaCat.y).toBeGreaterThan(venue.y);
    expect(Math.abs(dojaCat.x - level.player.x)).toBeLessThan(LEVEL3_SHOW_HALF_WIDTH_TILES);
    expect(getSpriteDrawing('dojaCatOnStage').height).toBeGreaterThan(PIXEL_ATLASES.characters.tileHeight);
  });

  it('names the bandits "Bandido" and gives the player the pistol', () => {
    const level = findLevel('level3');
    expect(PLATFORMER_ENEMY_TYPES[level.enemies[0].type].nameKey).toBe('banditName');
    expect(TEXTS.banditName).toBe('Bandido');
    expect(level.playerWeapon).toBe('pistol');
  });

  it('makes the bandit about the size of the player, a little taller', () => {
    const bandit = PLATFORMER_ENEMY_TYPES.bandit;
    expect(bandit.height).toBeGreaterThan(PLAYER_BODY_SIZE.height);
    expect(bandit.height).toBeLessThan(PLAYER_BODY_SIZE.height * LEVEL3_MAX_BANDIT_SIZE_RATIO);
    expect(bandit.width).toBeLessThan(PLAYER_BODY_SIZE.width * LEVEL3_MAX_BANDIT_SIZE_RATIO);
    const frame = getSpriteDrawing('banditStepA');
    expect(frame.height).toBeGreaterThan(PIXEL_ATLASES.characters.tileHeight);
    expect(frame.height).toBeLessThan(PIXEL_ATLASES.characters.tileHeight * LEVEL3_MAX_BANDIT_SIZE_RATIO);
  });

  it('keeps the bandits weak: they die with two pistol shots and fall like the caterpillar', () => {
    const bandit = PLATFORMER_ENEMY_TYPES.bandit;
    expect(bandit.maxLife).toBe(PLATFORMER_WEAPONS.pistol.damage * 2);
    expect(bandit.defeatAnimation).toBe(PLATFORMER_ANIMATIONS.fall);
    expect(bandit.defeatSeconds).toBe(PLATFORMER_ENEMY_TYPES.caterpillar.defeatSeconds);
  });
});
