import { describe, it, expect } from 'vitest';
import { getSpriteDrawing, getSpriteIdsOfLevel, getPlatformerTileTint } from '../../src/controllers/platformerArtController.js';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import { NIGHT_TILE_TINT, DAY_TILE_TINT } from '../../src/config/platformer/view.js';
import { PARTICLE_SPRITE_IDS } from '../../src/config/platformer/particles.js';
import { buildPlatformerLevel } from '../helpers/platformerFixtures.js';

function findLevel(levelId) {
  return PLATFORMER_LEVELS.find((level) => level.id === levelId);
}

describe('getSpriteDrawing', () => {
  it('builds the caterpillar head from its grid', () => {
    const drawing = getSpriteDrawing('caterpillarHead');
    expect(drawing.width).toBeGreaterThan(0);
    expect(drawing.rects.length).toBeGreaterThan(0);
  });

  it('builds the robot with its two walking frames in the same size', () => {
    const first = getSpriteDrawing('robotStepA');
    const second = getSpriteDrawing('robotStepB');
    expect(first.width).toBe(second.width);
    expect(first.height).toBe(second.height);
    expect(first.rects).not.toEqual(second.rects);
  });

  it('builds the bandit with its two walking frames in the same size', () => {
    const first = getSpriteDrawing('banditStepA');
    const second = getSpriteDrawing('banditStepB');
    expect(first.width).toBe(second.width);
    expect(first.height).toBe(second.height);
    expect(first.rects).not.toEqual(second.rects);
  });

  it('builds the drive-in screen from the frame and the film scene parts', () => {
    const drawing = getSpriteDrawing('driveInScreen');
    expect(drawing.rects.length).toBeGreaterThan(getSpriteDrawing('screenFrame').rects.length);
  });

  it('builds the forest layer from its parts', () => {
    const drawing = getSpriteDrawing('farForest');
    expect(drawing.rects.length).toBeGreaterThan(50);
  });
});

describe('getSpriteIdsOfLevel', () => {
  it('lists layers, props, enemy parts and the weapon of level 2 without repeating', () => {
    const ids = getSpriteIdsOfLevel(findLevel('level2'));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(['skyBands', 'house', 'flameA', 'caterpillarHead', 'caterpillarBody', 'skewer']));
    ids.forEach((id) => expect(Object.hasOwn(PIXEL_SPRITES, id)).toBe(true));
  });

  it('lists the screen, the cars, the robot frames and the popcorn of level 1', () => {
    const ids = getSpriteIdsOfLevel(findLevel('level1'));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(
      expect.arrayContaining(['farHills', 'driveInScreen', 'carRed', 'van', 'popcornKiosk', 'streetLamp', 'robotStepA', 'robotStepB', 'popcorn']),
    );
    ids.forEach((id) => expect(Object.hasOwn(PIXEL_SPRITES, id)).toBe(true));
  });

  it('lists the city, the show, Doja Cat, the parked cars, the bandit frames and the pistol shot of level 3', () => {
    const ids = getSpriteIdsOfLevel(findLevel('level3'));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(
      expect.arrayContaining([
        'cityFar',
        'cityNear',
        'showVenue',
        'showStage',
        'dojaCatOnStage',
        'neonCatSign',
        'busStop',
        'carRed',
        'streetLamp',
        'banditStepA',
        'banditStepB',
        'pistolShot',
        'aguneCarStepA',
        'aguneCarStepB',
      ]),
    );
    ids.forEach((id) => expect(Object.hasOwn(PIXEL_SPRITES, id)).toBe(true));
  });

  it('lists the day sky, the mountains, the alpacas, the old woman frames, the Amaru and the sling pebble of level 4', () => {
    const ids = getSpriteIdsOfLevel(findLevel('level4'));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(
      expect.arrayContaining([
        'daySkyBands',
        'dayClouds',
        'snowPeaks',
        'rainbowMountain',
        'punaHills',
        'alpacaCream',
        'alpacaBrown',
        'apacheta',
        'summitSign',
        'andeanWomanStepA',
        'andeanWomanStepB',
        'amaruHead',
        'amaruBody',
        'slingPebble',
      ]),
    );
    ids.forEach((id) => expect(Object.hasOwn(PIXEL_SPRITES, id)).toBe(true));
  });

  it('works for a level with no backdrop and no weapon, listing only the particle sprites', () => {
    const ids = getSpriteIdsOfLevel(buildPlatformerLevel({ playerWeapon: undefined, enemies: [] }));
    expect(ids).toEqual(PARTICLE_SPRITE_IDS);
  });

  it('always lists the sprites of the particle effects, so a burst can show in any level', () => {
    PLATFORMER_LEVELS.forEach((level) => expect(getSpriteIdsOfLevel(level)).toEqual(expect.arrayContaining(PARTICLE_SPRITE_IDS)));
  });
});

describe('getPlatformerTileTint', () => {
  it('uses the night color when the level does not say otherwise', () => {
    expect(getPlatformerTileTint(buildPlatformerLevel())).toBe(NIGHT_TILE_TINT);
  });

  it('uses the color of the level when it has one', () => {
    expect(getPlatformerTileTint(buildPlatformerLevel({ tileTint: DAY_TILE_TINT }))).toBe(DAY_TILE_TINT);
  });
});
