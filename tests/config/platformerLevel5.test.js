import { describe, it, expect } from 'vitest';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { TEXTS } from '../../src/config/texts.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { PLATFORMER_ANIMATIONS, DEFEAT_FALL_SECONDS } from '../../src/config/platformer/animation.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import {
  PLATFORMER_ACTORS,
  DRAWN_ACTORS,
  ACTOR_MESH_KINDS,
  ACTOR_NAME_KEYS,
} from '../../src/config/platformer/actors.js';
import { DUSK_TILE_TINT } from '../../src/config/platformer/view.js';
import { LEVEL5_MAP_ROWS } from '../../src/config/platformer/levels/level5Map.js';
import { FRIEND_IDS, FRIEND_ACTOR_IDS } from '../../src/config/platformer/levels/level5Cast.js';

const SCREEN_WIDTH_TILES = 24;
const MIN_SCREENS_WIDE = 4;
const MAX_SCREENS_WIDE = 5;
const MAP_ROW_COUNT = 16;
const MAX_STEP_UP_TILES = 2;
const COBBLED_TILE_ROWS = 2;
const SCRIPT_LINES = 7;
const INTRO_NARRATIONS = 2;
const INTRO_LINES = 2;
const ARENA_FIRST_COLUMN = 74;
const FRIEND_COUNT = 4;
const ETZINHO_COUNT = 5;
const ETZINHO_SHOTS_TO_DEFEAT = 2;
const ET_SHOTS_TO_DEFEAT = 20;
const ET_CONTACT_DAMAGE = 5;
const BANDIT_DAMAGE = PLATFORMER_ENEMY_TYPES.bandit.damage;
const MIN_FIGHT_SECONDS = 8;
const MAX_FIGHT_SECONDS = 20;
const ASSUMED_HIT_RATE = 0.5;
const ELA_AND_FRIENDS_FRAME_OWNERS = ['ela', 'eu', 'agune'];

const level5 = PLATFORMER_LEVELS.find((level) => level.id === 'level5');

function collectSteps(steps) {
  return steps.flatMap((step) => [step, ...collectSteps(step.steps ?? [])]);
}

function framesOf(actorId) {
  return Object.values(PLATFORMER_ACTORS[actorId].frames).flat();
}

function getGroundTop(column) {
  const topRowIndex = LEVEL5_MAP_ROWS.findIndex((row) => row[column] !== '.');
  return topRowIndex === -1 ? 0 : MAP_ROW_COUNT - topRowIndex;
}

function hasHoleInGround(column) {
  const topRowIndex = LEVEL5_MAP_ROWS.findIndex((row) => row[column] !== '.');
  return LEVEL5_MAP_ROWS.slice(topRowIndex).some((row) => row[column] === '.');
}

describe('platformer level 5 script', () => {
  it('uses the level5 texts from texts.js for every spoken line', () => {
    const spoken = JSON.stringify(level5.cutscenes).match(/level5[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThanOrEqual(SCRIPT_LINES);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('says every level 5 line of the script at least once', () => {
    const spoken = new Set(JSON.stringify(level5.cutscenes).match(/level5[A-Za-z]+/g));
    const scriptLines = Object.keys(TEXTS).filter((textKey) => /^level5(Intro|Saucer|Victory(Ela|Eu))/.test(textKey));
    expect(scriptLines).toHaveLength(SCRIPT_LINES);
    scriptLines.forEach((textKey) => expect(spoken.has(textKey)).toBe(true));
  });

  it('writes the texts of the story in Portuguese', () => {
    expect(TEXTS.level5Title).toBe('2025');
    expect(TEXTS.level5Subtitle).toBe('São Thomé das Letras');
    expect(TEXTS.level5IntroNarrationYear).toBe('2025. São Thomé das Letras.');
    expect(TEXTS.level5IntroNarrationFriends).toBe('Cachoeira, ladeira de pedra e os amigos de sempre.');
    expect(TEXTS.level5IntroEuLegend).toBe('Dizem que aqui já apareceu disco voador.');
    expect(TEXTS.level5IntroElaLegend).toBe('É só lenda, amor.');
    expect(TEXTS.level5SaucerNarration).toBe('A lenda era verdade.');
    expect(TEXTS.level5VictoryElaGone).toBe('Ele foi embora!');
    expect(TEXTS.level5VictoryEuSunset).toBe('Agora sim: o pôr do sol de São Thomé.');
    expect(TEXTS.level5VictoryTitle).toBe('Pôr do sol em São Thomé!');
    expect(TEXTS.level5VictoryBody).toBe('Cachoeira, amigos e um disco voador a menos.');
    expect(TEXTS.level5DefeatTitle).toBe('Abduzida...');
    expect(TEXTS.level5DefeatBody).toBe('Tenta de novo, a nave já tá voltando!');
  });

  it('points the messages of the level to its own texts', () => {
    expect(level5.messages).toEqual({
      victoryTitleKey: 'level5VictoryTitle',
      victoryBodyKey: 'level5VictoryBody',
      defeatTitleKey: 'level5DefeatTitle',
      defeatBodyKey: 'level5DefeatBody',
    });
  });

  it('opens with two narrations and then one line of eu and one of ela', () => {
    const intro = level5.cutscenes.intro;
    const speech = intro.filter((step) => step.type === 'narrate' || step.type === 'say');
    expect(intro.filter((step) => step.type === 'narrate')).toHaveLength(INTRO_NARRATIONS);
    expect(intro.filter((step) => step.type === 'say')).toHaveLength(INTRO_LINES);
    expect(speech.map((step) => step.actorId ?? 'narrator')).toEqual(['narrator', 'narrator', 'eu', 'ela']);
    expect(intro.at(-1).type).toBe('cameraFollow');
  });

  it('has the saucer entrance as the only trigger and three cutscenes', () => {
    expect(level5.triggers.map((trigger) => trigger.id)).toEqual(['saucerEntrance']);
    expect(Object.keys(level5.cutscenes).sort()).toEqual(['intro', 'saucerEntrance', 'victory']);
  });

  it('makes the saucer come down and the ET appear without speaking', () => {
    const steps = collectSteps(level5.cutscenes.saucerEntrance);
    const descent = steps.findIndex((step) => step.type === 'moveActor' && step.actorId === 'disco1');
    const appearance = steps.findIndex((step) => step.type === 'setVisible' && step.actorId === 'et1' && step.visible);
    const narration = steps.findIndex((step) => step.type === 'narrate');
    expect(descent).toBeGreaterThanOrEqual(0);
    expect(appearance).toBeGreaterThan(descent);
    expect(narration).toBeGreaterThan(appearance);
    expect(steps.some((step) => step.type === 'say')).toBe(false);
  });

  it('starts the victory waiting for the defeat of the enemy, never falling or collapsing, and ends black', () => {
    const steps = collectSteps(level5.cutscenes.victory);
    expect(steps[0]).toEqual({ type: 'wait', seconds: DEFEAT_FALL_SECONDS });
    expect(steps.some((step) => step.type === 'animate' && ['fall', 'collapse'].includes(step.animation))).toBe(false);
    expect(steps.filter((step) => step.type === 'say').map((step) => step.actorId)).toEqual(['ela', 'eu']);
    expect(level5.cutscenes.victory.at(-1)).toMatchObject({ type: 'fade', to: 'black' });
  });

  it('sends the saucer away and brings the four friends near before the last line', () => {
    const steps = collectSteps(level5.cutscenes.victory);
    const departure = steps.findIndex((step) => step.type === 'moveActor' && step.actorId === 'disco1');
    const lastLine = steps.findIndex((step) => step.type === 'say' && step.actorId === 'eu');
    const arrivals = steps.filter((step) => step.type === 'teleport' && FRIEND_IDS.includes(step.actorId));
    expect(departure).toBeGreaterThanOrEqual(0);
    expect(arrivals.map((step) => step.actorId)).toEqual(FRIEND_IDS);
    arrivals.forEach((step) => expect(steps.indexOf(step)).toBeLessThan(lastLine));
  });
});

describe('platformer level 5 rules', () => {
  it('is a dusk level with its own tile color and the quartz chip weapon', () => {
    expect(level5.tileTint).toBe(DUSK_TILE_TINT);
    expect(level5.playerWeapon).toBe('quartzChip');
    expect(level5.objective).toEqual({ type: 'defeatAllEnemies' });
  });

  it('shoots quartz chips as strong and as fast as the sling stones', () => {
    const chip = PLATFORMER_WEAPONS.quartzChip;
    const sling = PLATFORMER_WEAPONS.sling;
    expect(chip.damage).toBe(1);
    expect(chip.speed).toBe(sling.speed);
    expect(chip.cooldown).toBe(sling.cooldown);
    expect(Object.hasOwn(PIXEL_SPRITES, chip.spriteId)).toBe(true);
  });

  it('puts five etzinhos on the way and one hidden ET in the arena', () => {
    const etzinhos = level5.enemies.filter((enemy) => enemy.type === 'etzinho');
    const boss = level5.enemies.find((enemy) => enemy.type === 'et');
    expect(etzinhos).toHaveLength(ETZINHO_COUNT);
    expect(level5.enemies).toHaveLength(ETZINHO_COUNT + 1);
    etzinhos.forEach((etzinho) => {
      expect(etzinho.visible ?? true).toBe(true);
      expect(etzinho.x).toBeLessThan(ARENA_FIRST_COLUMN);
    });
    expect(boss).toMatchObject({ id: 'et1', visible: false });
    expect(boss.x).toBeGreaterThan(ARENA_FIRST_COLUMN);
  });

  it('defeats an etzinho with two shots and the ET with twenty', () => {
    const quartz = PLATFORMER_WEAPONS.quartzChip.damage;
    expect(PLATFORMER_ENEMY_TYPES.etzinho.maxLife).toBe(quartz * ETZINHO_SHOTS_TO_DEFEAT);
    expect(PLATFORMER_ENEMY_TYPES.et.maxLife).toBe(quartz * ET_SHOTS_TO_DEFEAT);
  });

  it('hurts as much as a bandit with the etzinho and as much as the Amaru with the ET', () => {
    expect(PLATFORMER_ENEMY_TYPES.etzinho.damage).toBe(BANDIT_DAMAGE);
    expect(PLATFORMER_ENEMY_TYPES.et.damage).toBe(ET_CONTACT_DAMAGE);
    expect(PLATFORMER_ENEMY_TYPES.et.damage).toBe(PLATFORMER_ENEMY_TYPES.amaru.damage);
  });

  it('makes both aliens stepped walkers that follow the ground and fall when defeated', () => {
    ['etzinho', 'et'].forEach((typeId) => {
      const type = PLATFORMER_ENEMY_TYPES[typeId];
      expect(ACTOR_MESH_KINDS[type.actorId]).toBe('stepped');
      expect(type.followsGround).toBe(true);
      expect(type.defeatAnimation).toBe(PLATFORMER_ANIMATIONS.fall);
      expect(type.defeatSeconds).toBe(DEFEAT_FALL_SECONDS);
      expect(TEXTS[type.nameKey]).toBeTruthy();
    });
    expect(TEXTS.etName).toBe('ET');
  });

  it('makes the ET fight short and gentle', () => {
    const weapon = PLATFORMER_WEAPONS.quartzChip;
    const fightSeconds = ((PLATFORMER_ENEMY_TYPES.et.maxLife / weapon.damage) * weapon.cooldown) / ASSUMED_HIT_RATE;
    expect(fightSeconds).toBeGreaterThan(MIN_FIGHT_SECONDS);
    expect(fightSeconds).toBeLessThan(MAX_FIGHT_SECONDS);
  });

  it('keeps the saucer as a hidden floating npc that is not an enemy', () => {
    const saucer = level5.npcs.find((npc) => npc.id === 'disco1');
    expect(saucer).toMatchObject({ actorId: 'discoVoador', visible: false });
    expect(DRAWN_ACTORS.discoVoador.floating).toBe(true);
    expect(ACTOR_MESH_KINDS.discoVoador).toBe('stepped');
    expect(TEXTS[ACTOR_NAME_KEYS.discoVoador]).toBe('Disco voador');
  });
});

describe('platformer level 5 friends', () => {
  it('has four visible friends as npcs at the start', () => {
    const friends = level5.npcs.filter((npc) => FRIEND_IDS.includes(npc.id));
    expect(friends).toHaveLength(FRIEND_COUNT);
    friends.forEach((friend) => expect(friend.visible ?? true).toBe(true));
    expect(friends.map((friend) => friend.actorId)).toEqual(FRIEND_ACTOR_IDS);
  });

  it('gives each friend the generic name Amigo and its own atlas frames', () => {
    FRIEND_ACTOR_IDS.forEach((actorId) => {
      expect(ACTOR_MESH_KINDS[actorId]).toBe('atlas');
      expect(TEXTS[ACTOR_NAME_KEYS[actorId]]).toBe('Amigo');
    });
  });

  it('uses frames that are different from ela, eu, agune and from each other', () => {
    const takenFrames = ELA_AND_FRIENDS_FRAME_OWNERS.flatMap(framesOf);
    const friendFrames = FRIEND_ACTOR_IDS.flatMap(framesOf);
    friendFrames.forEach((frame) => expect(takenFrames).not.toContain(frame));
    FRIEND_ACTOR_IDS.forEach((actorId, index) => {
      const others = FRIEND_ACTOR_IDS.filter((_, otherIndex) => otherIndex !== index).flatMap(framesOf);
      framesOf(actorId).forEach((frame) => expect(others).not.toContain(frame));
    });
  });
});

describe('platformer level 5 scenery', () => {
  it('is between four and five screens wide and sixteen rows tall', () => {
    const columns = LEVEL5_MAP_ROWS[0].length;
    expect(LEVEL5_MAP_ROWS).toHaveLength(MAP_ROW_COUNT);
    expect(columns).toBeGreaterThanOrEqual(SCREEN_WIDTH_TILES * MIN_SCREENS_WIDE);
    expect(columns).toBeLessThanOrEqual(SCREEN_WIDTH_TILES * MAX_SCREENS_WIDE);
  });

  it('never has a step taller than two tiles and no hole inside the ground', () => {
    const columns = LEVEL5_MAP_ROWS[0].length;
    const dropColumns = [];
    for (let column = 1; column < columns; column += 1) {
      const rise = getGroundTop(column) - getGroundTop(column - 1);
      expect(rise).toBeLessThanOrEqual(MAX_STEP_UP_TILES);
      expect(hasHoleInGround(column)).toBe(false);
      if (rise < 0) {
        dropColumns.push(column);
      }
    }
    expect(hasHoleInGround(0)).toBe(false);
    expect(dropColumns.length).toBeGreaterThan(0);
  });

  it('keeps the arena flat up to the right end', () => {
    const arenaTop = getGroundTop(ARENA_FIRST_COLUMN);
    for (let column = ARENA_FIRST_COLUMN; column < LEVEL5_MAP_ROWS[0].length; column += 1) {
      expect(getGroundTop(column)).toBe(arenaTop);
    }
  });

  it('draws the dusk sky, the clouds, the mountains, the hill with the cross and the town in this order', () => {
    expect(level5.layers.map((layer) => layer.sprite)).toEqual(['duskSkyBands', 'duskClouds', 'serraFar', 'crossHill', 'hillTown']);
  });

  it('puts the waterfall, the church, the lamps and the cross on the scenery with sprites that exist', () => {
    const spriteIds = level5.props.flatMap((prop) => prop.sprites);
    ['waterfallA', 'waterfallB', 'yellowChurch', 'streetLamp', 'hilltopCross'].forEach((spriteId) => {
      expect(spriteIds).toContain(spriteId);
    });
    spriteIds.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
  });

  it('lays each cobble strip over the two top rows of the ground', () => {
    const strips = level5.props.filter((prop) => prop.sprites[0].startsWith('cobbleStrip'));
    expect(strips.length).toBeGreaterThan(0);
    strips.forEach((strip) => {
      const firstColumn = Math.floor(strip.x - 1);
      expect(getGroundTop(firstColumn)).toBe(strip.y + COBBLED_TILE_ROWS);
    });
  });
});
