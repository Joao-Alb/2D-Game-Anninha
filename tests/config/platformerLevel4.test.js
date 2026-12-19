import { describe, it, expect } from 'vitest';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { TEXTS } from '../../src/config/texts.js';
import { PLATFORMER_ENEMY_TYPES, ENEMY_LOCOMOTION } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_ANIMATIONS, DEFEAT_FALL_SECONDS } from '../../src/config/platformer/animation.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { ACTOR_MESH_KINDS, ACTOR_NAME_KEYS } from '../../src/config/platformer/actors.js';
import { RAINBOW_BANDS, MOUNTAIN_BANDS } from '../../src/config/platformer/sprites/andeanPalette.js';
import { DAY_TILE_TINT } from '../../src/config/platformer/view.js';
import { PLAYER_MAX_LIFE } from '../../src/config/combat.js';
import { LEVEL4_MAP_ROWS } from '../../src/config/platformer/levels/level4Map.js';

const SCREEN_WIDTH_TILES = 24;
const MIN_SCREENS_WIDE = 3;
const MAX_SCREENS_WIDE = 4;
const MAX_WIDTH_MARGIN_TILES = 4;
const SCRIPT_LINES = 12;
const INTRO_NARRATIONS = 3;
const MIN_SECONDS_TO_REACH_THE_LIFE_FLOOR = 60;
const MAX_NOTICEABLE_LIFE_LOSS_PER_SECOND = 1;
const SUMMIT_FIRST_COLUMN = 72;
const MIN_ALPACAS = 2;
const MIN_CAIRNS = 3;
const ASSUMED_HIT_RATE = 0.5;
const MIN_FIGHT_SECONDS = 8;
const MAX_FIGHT_SECONDS = 20;
const AMARU_SHOTS_TO_DEFEAT = 20;
const AMARU_CONTACT_DAMAGE = 5;

const level4 = PLATFORMER_LEVELS.find((level) => level.id === 'level4');

function collectSteps(steps) {
  return steps.flatMap((step) => [step, ...collectSteps(step.steps ?? [])]);
}

function indexOfStep(steps, matches) {
  return steps.findIndex(matches);
}

describe('platformer level 4 script', () => {
  it('uses the level4 texts from texts.js for every spoken line', () => {
    const spoken = JSON.stringify(level4.cutscenes).match(/level4[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThanOrEqual(SCRIPT_LINES);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('says every level 4 line of the script at least once', () => {
    const spoken = new Set(JSON.stringify(level4.cutscenes).match(/level4[A-Za-z]+/g));
    const scriptLines = Object.keys(TEXTS).filter((textKey) => /^level4(IntroNarration|Amaru|Muna|Victory(Ela|Eu))/.test(textKey));
    expect(scriptLines).toHaveLength(SCRIPT_LINES);
    scriptLines.forEach((textKey) => expect(spoken.has(textKey)).toBe(true));
  });

  it('writes the texts of the story in Portuguese', () => {
    expect(TEXTS.level4Title).toBe('2023');
    expect(TEXTS.level4Subtitle).toBe('A Montanha Colorida');
    expect(TEXTS.level4IntroNarrationPeru).toBe('2023. Peru.');
    expect(TEXTS.level4MunaWomanOffer).toBe('Toma, cheira isso. É muña.');
    expect(TEXTS.level4VictoryTitle).toBe('Topo da Montanha Colorida!');
    expect(TEXTS.level4DefeatTitle).toBe('Faltou ar...');
  });

  it('opens with three narrations and no spoken line of a character', () => {
    const intro = level4.cutscenes.intro;
    expect(intro.filter((step) => step.type === 'narrate')).toHaveLength(INTRO_NARRATIONS);
    expect(intro.some((step) => step.type === 'say')).toBe(false);
    expect(indexOfStep(intro, (step) => step.type === 'narrate')).toBeGreaterThan(indexOfStep(intro, (step) => step.type === 'fade'));
    expect(intro.at(-1).type).toBe('cameraFollow');
  });

  it('has the Amaru entrance and the muña scene as the only triggers', () => {
    expect(level4.triggers.map((trigger) => trigger.id)).toEqual(['amaruEntrance', 'munaRescue']);
    expect(Object.keys(level4.cutscenes).sort()).toEqual(['amaruEntrance', 'intro', 'munaRescue', 'victory']);
  });

  it('lets the Amaru say its line after the narration', () => {
    const steps = collectSteps(level4.cutscenes.amaruEntrance);
    const narration = indexOfStep(steps, (step) => step.type === 'narrate');
    const line = indexOfStep(steps, (step) => step.type === 'say' && step.actorId === 'amaru1');
    expect(narration).toBeGreaterThanOrEqual(0);
    expect(line).toBeGreaterThan(narration);
  });

  it('tells the muña scene in order: she sits, the old woman offers it, she smells it, her life comes back, she stands', () => {
    const steps = collectSteps(level4.cutscenes.munaRescue);
    const order = [
      (step) => step.type === 'setPose' && step.actorId === 'ela' && step.pose === 'sitting',
      (step) => step.type === 'say' && step.actorId === 'eu',
      (step) => step.type === 'say' && step.actorId === 'senhora1',
      (step) => step.type === 'narrate',
      (step) => step.type === 'restoreLife' && step.target === 'player',
      (step) => step.type === 'setPose' && step.actorId === 'ela' && step.pose === 'standing',
      (step) => step.type === 'say' && step.actorId === 'ela' && step.textKey === 'level4MunaElaBack',
      (step) => step.type === 'setVisible' && step.actorId === 'senhora1' && step.visible === false,
    ];
    const positions = order.map((matches) => indexOfStep(steps, matches));
    positions.forEach((position) => expect(position).toBeGreaterThanOrEqual(0));
    expect([...positions].sort((first, second) => first - second)).toEqual(positions);
  });

  it('does not play a defeat animation in the victory and ends with the screen going black', () => {
    const steps = collectSteps(level4.cutscenes.victory);
    expect(steps[0]).toEqual({ type: 'wait', seconds: DEFEAT_FALL_SECONDS });
    expect(steps.filter((step) => step.type === 'say').map((step) => step.actorId)).toEqual(['ela', 'eu']);
    expect(level4.cutscenes.victory.at(-1)).toMatchObject({ type: 'fade', to: 'black' });
  });
});

describe('platformer level 4 rules', () => {
  it('drains the life of the player slowly and never to zero', () => {
    const { lifeLossPerSecond, minLife } = level4.thinAir;
    expect(lifeLossPerSecond).toBeLessThanOrEqual(MAX_NOTICEABLE_LIFE_LOSS_PER_SECOND);
    expect(minLife).toBeGreaterThan(0);
    expect((PLAYER_MAX_LIFE - minLife) / lifeLossPerSecond).toBeGreaterThan(MIN_SECONDS_TO_REACH_THE_LIFE_FLOOR);
  });

  it('is a day level with its own tile color and no lights', () => {
    expect(level4.tileTint).toBe(DAY_TILE_TINT);
    expect(level4.lights).toEqual([]);
  });

  it('gives the player the sling and one hidden Amaru as the only enemy', () => {
    expect(level4.playerWeapon).toBe('sling');
    expect(level4.enemies).toHaveLength(1);
    expect(level4.enemies[0]).toMatchObject({ id: 'amaru1', type: 'amaru', visible: false });
    expect(level4.objective).toEqual({ type: 'defeatAllEnemies' });
  });

  it('hides the old woman as a drawn npc that is not an enemy', () => {
    expect(level4.npcs).toHaveLength(1);
    expect(level4.npcs[0]).toMatchObject({ id: 'senhora1', actorId: 'senhora', visible: false });
    expect(ACTOR_MESH_KINDS.senhora).toBe('stepped');
    expect(TEXTS[ACTOR_NAME_KEYS.senhora]).toBe('Senhora');
  });

  it('makes the Amaru a slithering serpent that falls when defeated, with a short and gentle fight', () => {
    const amaru = PLATFORMER_ENEMY_TYPES.amaru;
    expect(ACTOR_MESH_KINDS[amaru.actorId]).toBe('serpent');
    expect(TEXTS[amaru.nameKey]).toBe('Amaru');
    expect(amaru.defeatAnimation).toBe(PLATFORMER_ANIMATIONS.fall);
    expect(amaru.defeatSeconds).toBe(DEFEAT_FALL_SECONDS);
    expect(amaru.locomotion).toBe(ENEMY_LOCOMOTION.slither);
    expect(amaru.maxLife).toBe(PLATFORMER_WEAPONS.sling.damage * AMARU_SHOTS_TO_DEFEAT);
    expect(amaru.damage).toBe(AMARU_CONTACT_DAMAGE);
    const weapon = PLATFORMER_WEAPONS.sling;
    const fightSeconds = ((amaru.maxLife / weapon.damage) * weapon.cooldown) / ASSUMED_HIT_RATE;
    expect(fightSeconds).toBeGreaterThan(MIN_FIGHT_SECONDS);
    expect(fightSeconds).toBeLessThan(MAX_FIGHT_SECONDS);
  });

  it('colors the body of the Amaru with the same bands as the colored mountain', () => {
    RAINBOW_BANDS.forEach((color) => expect(MOUNTAIN_BANDS).toContain(color));
  });
});

describe('platformer level 4 scenery', () => {
  it('is between three and four screens wide', () => {
    const columns = LEVEL4_MAP_ROWS[0].length;
    expect(columns).toBeGreaterThanOrEqual(SCREEN_WIDTH_TILES * MIN_SCREENS_WIDE);
    expect(columns).toBeLessThanOrEqual(SCREEN_WIDTH_TILES * MAX_SCREENS_WIDE + MAX_WIDTH_MARGIN_TILES);
  });

  it('draws the sky, the clouds, the snow peaks, the colored mountain and the hills in this order', () => {
    expect(level4.layers.map((layer) => layer.sprite)).toEqual(['daySkyBands', 'dayClouds', 'snowPeaks', 'rainbowMountain', 'punaHills']);
  });

  it('has alpacas, stone piles and the summit sign on the ground', () => {
    const spriteIds = level4.props.flatMap((prop) => prop.sprites);
    expect(spriteIds.filter((spriteId) => spriteId.startsWith('alpaca')).length).toBeGreaterThanOrEqual(MIN_ALPACAS);
    expect(spriteIds.filter((spriteId) => spriteId === 'apacheta').length).toBeGreaterThanOrEqual(MIN_CAIRNS);
    const sign = level4.props.find((prop) => prop.sprites[0] === 'summitSign');
    expect(sign.x).toBeGreaterThan(SUMMIT_FIRST_COLUMN);
  });
});
