import { describe, it, expect } from 'vitest';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { TEXTS } from '../../src/config/texts.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_ANIMATIONS, DEFEAT_FALL_SECONDS } from '../../src/config/platformer/animation.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import { PIXEL_ATLASES } from '../../src/config/platformer/atlas.js';
import { PLAYER_BODY_SIZE } from '../../src/config/platformer/physics.js';
import { TILE_PIXELS, TARGET_VIEW_HEIGHT_PIXELS } from '../../src/config/platformer/view.js';
import { DRAWN_ACTORS, ACTOR_MESH_KINDS, ACTOR_NAME_KEYS } from '../../src/config/platformer/actors.js';
import { LEVEL7_MAP_ROWS } from '../../src/config/platformer/levels/level7Map.js';
import {
  GROUND_Y,
  STAGE_X,
  STAGE_DECK_Y,
  SINGER_ID,
  SABRINA_ID,
  SABRINA_LANDING_X,
  DANCER_IDS,
  DANCER_TYPE_IDS,
  DANCER_ARENA_XS,
  DANCER_SPAWN_XS,
} from '../../src/config/platformer/levels/level7Cast.js';
import { getSpriteDrawing } from '../../src/controllers/platformerArtController.js';

const SCREEN_WIDTH_TILES = 24;
const MIN_SCREENS_WIDE = 4;
const MAX_SCREENS_WIDE = 5;
const MAP_ROW_COUNT = 16;
const GROUND_ROWS = 3;
const ARENA_FIRST_COLUMN = 64;
const SCRIPT_LINES = 5;
const INTRO_NARRATIONS = 2;
const SABRINA_SHOTS_TO_DEFEAT = 6;
const DANCER_SHOTS_TO_DEFEAT = 2;
const DANCER_COUNT = 4;
const SCREEN_ASPECT_RATIO = 16 / 9;
const MIN_SCREEN_MARGIN_TILES = 1;
const ALWAYS_VISIBLE_TOP_Y = 13.7;
const MAX_STAGE_HEIGHT_TILES = ALWAYS_VISIBLE_TOP_Y - GROUND_Y;
const CAR_SOLID_HEIGHT = 2;
const TRUCK_SOLID_HEIGHT = 3;
const MAX_SABRINA_SIZE_RATIO = 1.7;

const level7 = PLATFORMER_LEVELS.find((level) => level.id === 'level7');

function collectSteps(steps) {
  return steps.flatMap((step) => [step, ...collectSteps(step.steps ?? [])]);
}

function isSolidGlyphAt(column, rowAboveGround) {
  const rowFromTop = LEVEL7_MAP_ROWS.length - 1 - rowAboveGround;
  return level7.map.legend[LEVEL7_MAP_ROWS[rowFromTop][column]].solid === true;
}

function getPropColumns(prop) {
  const widthInTiles = getSpriteDrawing(prop.sprites[0]).width / TILE_PIXELS;
  const firstColumn = prop.x - widthInTiles / 2;
  return Array.from({ length: widthInTiles }, (_, offset) => firstColumn + offset);
}

function getViewRange(cameraX) {
  const halfViewWidth = (TARGET_VIEW_HEIGHT_PIXELS / TILE_PIXELS / 2) * SCREEN_ASPECT_RATIO;
  const clampedX = Math.min(cameraX, LEVEL7_MAP_ROWS[0].length - halfViewWidth);
  return { left: clampedX - halfViewWidth, right: clampedX + halfViewWidth };
}

function getEnemy(enemyId) {
  return level7.enemies.find((enemy) => enemy.id === enemyId);
}

describe('platformer level 7 script', () => {
  it('uses the level7 texts from texts.js for every spoken line', () => {
    const spoken = JSON.stringify(level7.cutscenes).match(/level7[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThanOrEqual(SCRIPT_LINES);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('says every level 7 line of the script at least once', () => {
    const spoken = new Set(JSON.stringify(level7.cutscenes).match(/level7[A-Za-z]+/g));
    const scriptLines = Object.keys(TEXTS).filter((textKey) => /^level7(IntroNarration|Entrance|Sabrina|VictoryEla)/.test(textKey));
    expect(scriptLines).toHaveLength(SCRIPT_LINES);
    scriptLines.forEach((textKey) => expect(spoken.has(textKey)).toBe(true));
  });

  it('writes the texts of the story in Portuguese', () => {
    expect(TEXTS.level7Title).toBe('2026');
    expect(TEXTS.level7Subtitle).toBe('Show da Sabrina Carpenter');
    expect(TEXTS.level7IntroNarrationShow).toBe('2026. Show da Sabrina Carpenter.');
    expect(TEXTS.level7IntroNarrationReturn).toBe('Dessa vez, até a volta tava planejada.');
    expect(TEXTS.level7EntranceNarration).toBe('...mas ninguém planejou isso.');
    expect(TEXTS.level7SabrinaPlease).toBe('Please, please, please!');
    expect(TEXTS.level7VictoryElaBestShow).toBe('Melhor show da vida!');
    expect(TEXTS.level7VictoryTitle).toBe('Show salvo!');
    expect(TEXTS.level7VictoryBody).toBe('E dessa vez a volta pra casa foi tranquila.');
    expect(TEXTS.level7DefeatTitle).toBe('Sem bis...');
    expect(TEXTS.level7DefeatBody).toBe('Tenta de novo, a Sabrina tá esperando!');
    expect(TEXTS.sabrinaName).toBe('Sabrina');
    expect(TEXTS.dancerName).toBe('Dançarino');
  });

  it('points the messages of the level to its own texts', () => {
    expect(level7.messages).toEqual({
      victoryTitleKey: 'level7VictoryTitle',
      victoryBodyKey: 'level7VictoryBody',
      defeatTitleKey: 'level7DefeatTitle',
      defeatBodyKey: 'level7DefeatBody',
    });
  });

  it('opens with two narrations, no spoken line of a character, and a camera tour to the stage', () => {
    const intro = level7.cutscenes.intro;
    expect(intro.filter((step) => step.type === 'narrate')).toHaveLength(INTRO_NARRATIONS);
    expect(intro.some((step) => step.type === 'say')).toBe(false);
    const pan = intro.find((step) => step.type === 'cameraPan');
    const lastNarration = intro.findLastIndex((step) => step.type === 'narrate');
    expect(intro.indexOf(pan)).toBeGreaterThan(lastNarration);
    expect(intro.at(-1).type).toBe('cameraFollow');
    const view = getViewRange(pan.x);
    expect(STAGE_X - view.left).toBeGreaterThanOrEqual(MIN_SCREEN_MARGIN_TILES);
    expect(view.right - STAGE_X).toBeGreaterThanOrEqual(MIN_SCREEN_MARGIN_TILES);
  });

  it('has the Sabrina entrance as the only trigger, fired once from the arena on, and three cutscenes', () => {
    expect(level7.triggers).toEqual([
      {
        id: 'sabrinaEntrance',
        when: { type: 'playerInArea', area: { minX: 72, maxX: 100 } },
        cutscene: 'sabrinaEntrance',
        once: true,
      },
    ]);
    expect(Object.keys(level7.cutscenes).sort()).toEqual(['intro', 'sabrinaEntrance', 'victory']);
  });

  it('narrates first, lets Sabrina sing her line alone and ends handing the camera back', () => {
    const entrance = level7.cutscenes.sabrinaEntrance;
    const steps = collectSteps(entrance);
    const firstSpeech = steps.find((step) => step.type === 'narrate' || step.type === 'say');
    expect(firstSpeech).toMatchObject({ type: 'narrate', textKey: 'level7EntranceNarration' });
    expect(steps.filter((step) => step.type === 'say')).toEqual([
      { type: 'say', actorId: SINGER_ID, textKey: 'level7SabrinaPlease' },
    ]);
    expect(entrance.at(-1).type).toBe('cameraFollow');
  });

  it('frames the whole stage while Sabrina sings', () => {
    const pan = level7.cutscenes.sabrinaEntrance.find((step) => step.type === 'cameraPan');
    const view = getViewRange(pan.x);
    const stageHalfWidth = getSpriteDrawing('sabrinaStage').width / TILE_PIXELS / 2;
    expect(STAGE_X - stageHalfWidth - view.left).toBeGreaterThanOrEqual(MIN_SCREEN_MARGIN_TILES);
    expect(view.right - (STAGE_X + stageHalfWidth)).toBeGreaterThanOrEqual(MIN_SCREEN_MARGIN_TILES);
  });

  it('makes Sabrina drop to the arena floor, swaps her for the enemy in the same place and then brings the dancers', () => {
    const steps = collectSteps(level7.cutscenes.sabrinaEntrance);
    const drop = steps.findIndex((step) => step.type === 'moveActor' && step.actorId === SINGER_ID);
    const hideSinger = steps.findIndex((step) => step.type === 'setVisible' && step.actorId === SINGER_ID && !step.visible);
    const showSabrina = steps.findIndex((step) => step.type === 'setVisible' && step.actorId === SABRINA_ID && step.visible);
    const firstDancer = steps.findIndex((step) => step.type === 'setVisible' && DANCER_IDS.includes(step.actorId));
    expect(steps[drop]).toMatchObject({ x: SABRINA_LANDING_X, y: GROUND_Y });
    expect(hideSinger).toBeGreaterThan(drop);
    expect(showSabrina).toBeGreaterThan(drop);
    expect(firstDancer).toBeGreaterThan(showSabrina);
    expect(getEnemy(SABRINA_ID)).toMatchObject({ x: SABRINA_LANDING_X, y: GROUND_Y });
  });

  it('shows the four dancers and walks each one to a different place of the arena', () => {
    const steps = collectSteps(level7.cutscenes.sabrinaEntrance);
    const appearances = steps.filter((step) => step.type === 'setVisible' && step.visible && DANCER_IDS.includes(step.actorId));
    const walks = steps.filter((step) => step.type === 'moveActor' && DANCER_IDS.includes(step.actorId));
    expect(appearances.map((step) => step.actorId)).toEqual(DANCER_IDS);
    expect(walks.map((step) => step.actorId)).toEqual(DANCER_IDS);
    expect(walks.map((step) => step.x)).toEqual(DANCER_ARENA_XS);
    expect(new Set(DANCER_ARENA_XS).size).toBe(DANCER_COUNT);
  });

  it('starts the victory waiting for the defeat of the enemies, never falling or collapsing, and ends black', () => {
    const steps = collectSteps(level7.cutscenes.victory);
    expect(steps[0]).toEqual({ type: 'wait', seconds: DEFEAT_FALL_SECONDS });
    expect(steps.some((step) => step.type === 'animate' && ['fall', 'collapse'].includes(step.animation))).toBe(false);
    expect(steps.filter((step) => step.type === 'say').map((step) => step.actorId)).toEqual(['ela']);
    expect(steps.filter((step) => step.type === 'animate').map((step) => step.actorId)).toEqual(['ela', 'eu']);
    expect(level7.cutscenes.victory.at(-1)).toMatchObject({ type: 'fade', to: 'black' });
  });
});

describe('platformer level 7 rules', () => {
  it('is a night level with the pistol and the usual objective', () => {
    expect(level7.playerWeapon).toBe('pistol');
    expect(level7.tileTint).toBeUndefined();
    expect(level7.objective).toEqual({ type: 'defeatAllEnemies' });
  });

  it('has Sabrina and four dancers, all hidden on the right of the arena trigger', () => {
    const arenaTrigger = level7.triggers[0];
    expect(level7.enemies.map((enemy) => enemy.id)).toEqual([SABRINA_ID, ...DANCER_IDS]);
    level7.enemies.forEach((enemy) => {
      expect(enemy.visible).toBe(false);
      expect(enemy.x).toBeGreaterThan(arenaTrigger.when.area.minX);
      expect(enemy.y).toBe(GROUND_Y);
    });
    expect(getEnemy(SABRINA_ID).type).toBe('sabrina');
    expect(level7.enemies.slice(1).map((enemy) => enemy.type)).toEqual(DANCER_TYPE_IDS);
    expect(level7.enemies.slice(1).map((enemy) => enemy.x)).toEqual(DANCER_SPAWN_XS);
  });

  it('defeats Sabrina with six pistol shots and each dancer with two', () => {
    const pistol = PLATFORMER_WEAPONS.pistol.damage;
    expect(PLATFORMER_ENEMY_TYPES.sabrina.maxLife).toBe(pistol * SABRINA_SHOTS_TO_DEFEAT);
    ['dancer', 'dancerAlt'].forEach((typeId) => {
      expect(PLATFORMER_ENEMY_TYPES[typeId].maxLife).toBe(pistol * DANCER_SHOTS_TO_DEFEAT);
    });
  });

  it('gives Sabrina a leap attack and the dancers none', () => {
    const leap = PLATFORMER_ENEMY_TYPES.sabrina.leap;
    expect(leap).toBeDefined();
    expect(leap.triggerDistance).toBeGreaterThan(PLATFORMER_ENEMY_TYPES.sabrina.stopDistance);
    ['dancer', 'dancerAlt'].forEach((typeId) => expect(PLATFORMER_ENEMY_TYPES[typeId].leap).toBeUndefined());
  });

  it('makes all of them chase from far away, follow the ground and fall when defeated', () => {
    ['sabrina', 'dancer', 'dancerAlt'].forEach((typeId) => {
      const type = PLATFORMER_ENEMY_TYPES[typeId];
      expect(ACTOR_MESH_KINDS[type.actorId]).toBe('stepped');
      expect(type.followsGround).toBe(true);
      expect(type.aggroRange).toBeGreaterThanOrEqual(SCREEN_WIDTH_TILES);
      expect(type.defeatAnimation).toBe(PLATFORMER_ANIMATIONS.fall);
      expect(type.defeatSeconds).toBe(DEFEAT_FALL_SECONDS);
      type.spriteIds.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
    });
  });

  it('hurts like the numbers of the brief: Sabrina 6 at 2.6 tiles/s, dancers 8 at 3.2 tiles/s', () => {
    expect(PLATFORMER_ENEMY_TYPES.sabrina).toMatchObject({ damage: 6, speed: 2.6 });
    ['dancer', 'dancerAlt'].forEach((typeId) => {
      expect(PLATFORMER_ENEMY_TYPES[typeId]).toMatchObject({ damage: 8, speed: 3.2 });
    });
  });

  it('names Sabrina "Sabrina" in both roles and the dancers "Dançarino"', () => {
    expect(TEXTS[PLATFORMER_ENEMY_TYPES.sabrina.nameKey]).toBe('Sabrina');
    expect(TEXTS[ACTOR_NAME_KEYS.sabrinaCantando]).toBe('Sabrina');
    ['dancer', 'dancerAlt'].forEach((typeId) => expect(TEXTS[PLATFORMER_ENEMY_TYPES[typeId].nameKey]).toBe('Dançarino'));
  });

  it('makes Sabrina taller than the player and than a dancer, but not a giant', () => {
    const sabrina = PLATFORMER_ENEMY_TYPES.sabrina;
    expect(sabrina.height).toBeGreaterThan(PLAYER_BODY_SIZE.height);
    expect(sabrina.height).toBeGreaterThan(PLATFORMER_ENEMY_TYPES.dancer.height);
    expect(sabrina.height).toBeLessThan(PLAYER_BODY_SIZE.height * MAX_SABRINA_SIZE_RATIO);
    const frame = getSpriteDrawing('sabrinaStepA');
    expect(frame.height).toBeGreaterThan(getSpriteDrawing('dancerStepA').height);
    expect(frame.height).toBeGreaterThan(PIXEL_ATLASES.characters.tileHeight);
  });

  it('keeps the singing Sabrina as a floating npc on the deck of the stage', () => {
    const singer = level7.npcs.find((npc) => npc.id === SINGER_ID);
    expect(level7.npcs).toHaveLength(1);
    expect(singer).toMatchObject({ actorId: 'sabrinaCantando', x: STAGE_X, y: STAGE_DECK_Y });
    expect(singer.visible ?? true).toBe(true);
    expect(DRAWN_ACTORS.sabrinaCantando.floating).toBe(true);
    expect(ACTOR_MESH_KINDS.sabrinaCantando).toBe('stepped');
    expect(DRAWN_ACTORS.sabrinaCantando.spriteIds.every((spriteId) => Object.hasOwn(PIXEL_SPRITES, spriteId))).toBe(true);
  });

  it('gives the two dancer looks different colors', () => {
    const colorsOf = (spriteId) => new Set(getSpriteDrawing(spriteId).rects.map((rect) => rect.color));
    const firstLook = colorsOf('dancerStepA');
    const secondLook = colorsOf('dancerAltStepA');
    expect([...secondLook].filter((color) => !firstLook.has(color)).length).toBeGreaterThan(0);
  });
});

describe('platformer level 7 scenery', () => {
  it('is between four and five screens wide and sixteen rows tall', () => {
    const columns = LEVEL7_MAP_ROWS[0].length;
    expect(LEVEL7_MAP_ROWS).toHaveLength(MAP_ROW_COUNT);
    expect(columns).toBeGreaterThanOrEqual(SCREEN_WIDTH_TILES * MIN_SCREENS_WIDE);
    expect(columns).toBeLessThanOrEqual(SCREEN_WIDTH_TILES * MAX_SCREENS_WIDE);
  });

  it('draws the night sky, the stars, the search beams and two city layers in this order', () => {
    expect(level7.layers.map((layer) => layer.sprite)).toEqual(['skyBands', 'stars', 'searchBeams', 'cityFar', 'cityNear']);
  });

  it('puts every prop sprite on the scenery with sprites that exist', () => {
    const spriteIds = level7.props.flatMap((prop) => prop.sprites);
    ['sabrinaStage', 'sabrinaSign', 'foodTruck', 'streetLamp'].forEach((spriteId) => expect(spriteIds).toContain(spriteId));
    spriteIds.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
  });

  it('puts the stage at the end of the map, behind the arena, with the sign right over the deck', () => {
    const propIds = level7.props.map((prop) => prop.id);
    const stage = level7.props.find((prop) => prop.id === 'stage');
    const sign = level7.props.find((prop) => prop.id === 'sign');
    const stageDrawing = getSpriteDrawing('sabrinaStage');
    const stageHalfWidth = stageDrawing.width / TILE_PIXELS / 2;
    expect(propIds.indexOf('stage')).toBeLessThan(propIds.indexOf('sign'));
    expect(stage.x - stageHalfWidth).toBeGreaterThan(level7.triggers[0].when.area.minX);
    expect(stage.x + stageHalfWidth).toBeLessThanOrEqual(LEVEL7_MAP_ROWS[0].length);
    expect(sign.x).toBe(stage.x);
    expect(sign.y).toBeGreaterThan(STAGE_DECK_Y);
    expect(stageDrawing.height / TILE_PIXELS).toBeLessThanOrEqual(MAX_STAGE_HEIGHT_TILES);
  });

  it('draws the stage with pink, purple and green lights around it', () => {
    const colors = level7.lights.map((light) => light.color);
    expect(colors).toContain(0xff4fd8);
    expect(colors).toContain(0xa85bff);
    expect(colors).toContain(0x6cff5a);
  });

  it('has an invisible solid block of two tiles under every stack of cases and speakers', () => {
    const stacks = level7.props.filter((prop) => /^(cases|speakers)/.test(prop.id));
    expect(stacks).toHaveLength(4);
    stacks.forEach((stack) => {
      getPropColumns(stack).forEach((column) => {
        expect(isSolidGlyphAt(column, GROUND_ROWS)).toBe(true);
        expect(isSolidGlyphAt(column, GROUND_ROWS + CAR_SOLID_HEIGHT - 1)).toBe(true);
        expect(isSolidGlyphAt(column, GROUND_ROWS + CAR_SOLID_HEIGHT)).toBe(false);
      });
    });
  });

  it('has an invisible solid block of three tiles under the whole food truck', () => {
    const truck = level7.props.find((prop) => prop.id === 'foodTruck');
    getPropColumns(truck).forEach((column) => {
      expect(isSolidGlyphAt(column, GROUND_ROWS)).toBe(true);
      expect(isSolidGlyphAt(column, GROUND_ROWS + TRUCK_SOLID_HEIGHT - 1)).toBe(true);
      expect(isSolidGlyphAt(column, GROUND_ROWS + TRUCK_SOLID_HEIGHT)).toBe(false);
    });
  });

  it('keeps the arena free of obstacles and water', () => {
    const airRows = LEVEL7_MAP_ROWS.slice(0, -GROUND_ROWS).map((row) => row.slice(ARENA_FIRST_COLUMN));
    airRows.forEach((row) => expect(row).toMatch(/^\.+$/));
    LEVEL7_MAP_ROWS.slice(-GROUND_ROWS).forEach((row) => {
      expect(row.slice(ARENA_FIRST_COLUMN)).toMatch(/^[gGDd]+$/);
    });
  });

  it('puts the player and the friend on the left, far from the stage', () => {
    expect(level7.companions[0].x).toBeLessThan(level7.player.x);
    expect(level7.player.x).toBeLessThan(level7.triggers[0].when.area.minX);
  });
});
