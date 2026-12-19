import { describe, it, expect } from 'vitest';
import { PLATFORMER_LEVELS } from '../../src/config/platformer/levels/index.js';
import { TEXTS } from '../../src/config/texts.js';
import { PLATFORMER_ENEMY_TYPES } from '../../src/config/platformer/enemyTypes.js';
import { DEFEAT_FALL_SECONDS } from '../../src/config/platformer/animation.js';
import { PLATFORMER_WEAPONS } from '../../src/config/platformer/weapons.js';
import { PIXEL_SPRITES } from '../../src/config/platformer/sprites/index.js';
import { PARTICLE_EFFECTS } from '../../src/config/platformer/particles.js';
import {
  PLATFORMER_ACTORS,
  DRAWN_ACTORS,
  ACTOR_MESH_KINDS,
  ACTOR_NAME_KEYS,
} from '../../src/config/platformer/actors.js';
import { BEACH_TILE_TINT, TILE_PIXELS, TARGET_VIEW_HEIGHT_PIXELS } from '../../src/config/platformer/view.js';
import { getSpriteDrawing } from '../../src/controllers/platformerArtController.js';
import { LEVEL5_MAP_ROWS } from '../../src/config/platformer/levels/level5Map.js';
import {
  FRIEND_IDS,
  FRIEND_ACTOR_IDS,
  ISA_ID,
  KAYNA_ID,
  RODRIGO_ID,
  DUDA_ID,
  REINALDO_ID,
  DUDA_ROBOT_ID,
  REINALDO_ROBOT_ID,
  ROBOT_IDS,
  CRAB_IDS,
  ARENA_FRIEND_XS,
} from '../../src/config/platformer/levels/level5Cast.js';
import { RODRIGO_OUTFIT } from '../../src/config/platformer/sprites/beachFriendSprites.js';
import { DUDA_HAIR, REINALDO_HAIR, RODRIGO_HAIR, hairBackRects, hairFrontRects } from '../../src/config/platformer/sprites/beachHairRects.js';

const SCREEN_WIDTH_TILES = 24;
const MIN_SCREENS_WIDE = 4;
const MAX_SCREENS_WIDE = 5;
const MAP_ROW_COUNT = 14;
const MAX_STEP_UP_TILES = 2;
const HIGHEST_VISIBLE_Y = 13.7;
const ARENA_FIRST_COLUMN = 74;
const SCREEN_ASPECT_RATIO = 16 / 9;
const MIN_SCREEN_MARGIN_TILES = 2.5;
const SAND_STRIP_ROWS = 3;
const ROBOT_SHOTS_TO_DEFEAT = 6;
const CRAB_SHOTS_TO_DEFEAT = 2;
const CRAB_COUNT = 3;
const ROBOT_CONTACT_DAMAGE = 5;
const CRAB_CONTACT_DAMAGE = 6;
const TOTAL_ROBOT_SHOTS = ROBOT_SHOTS_TO_DEFEAT * 2;
const MIN_FIGHT_SECONDS = 4;
const MAX_FIGHT_SECONDS = 20;
const ASSUMED_HIT_RATE = 0.5;
const SCRIPT_LINES = 6;
const INTRO_NARRATIONS = 2;
const ROCK_SOLID_GLYPH = 'r';
const GROUND_GLYPHS = ['S', 'D'];
const ATLAS_FRIEND_TWINS = { isa: 'amigoAmarelo', kayna: 'amigoMarrom' };

const level5 = PLATFORMER_LEVELS.find((level) => level.id === 'level5');

function collectSteps(steps) {
  return steps.flatMap((step) => [step, ...collectSteps(step.steps ?? [])]);
}

function framesOf(actorId) {
  return Object.values(PLATFORMER_ACTORS[actorId].frames).flat();
}

function getGroundTop(column) {
  const topRowIndex = LEVEL5_MAP_ROWS.findIndex((row) => GROUND_GLYPHS.includes(row[column]));
  return MAP_ROW_COUNT - topRowIndex;
}

function hasHoleInGround(column) {
  const topRowIndex = LEVEL5_MAP_ROWS.findIndex((row) => GROUND_GLYPHS.includes(row[column]));
  return LEVEL5_MAP_ROWS.slice(topRowIndex).some((row) => !GROUND_GLYPHS.includes(row[column]));
}

function getRockColumns() {
  const allColumns = Array.from({ length: LEVEL5_MAP_ROWS[0].length }, (_, column) => column);
  return allColumns.filter((column) => LEVEL5_MAP_ROWS.some((row) => row[column] === ROCK_SOLID_GLYPH));
}

function getPropTop(prop) {
  return prop.y + getSpriteDrawing(prop.sprites[0]).height / TILE_PIXELS;
}

function getRects(spriteId) {
  return getSpriteDrawing(spriteId).rects;
}

function colorsOf(spriteId) {
  return new Set(getRects(spriteId).map((rect) => rect.color));
}

describe('platformer level 5 script', () => {
  it('uses the level5 texts from texts.js for every spoken line', () => {
    const spoken = JSON.stringify(level5.cutscenes).match(/level5[A-Za-z]+/g);
    expect(spoken.length).toBeGreaterThanOrEqual(SCRIPT_LINES);
    spoken.forEach((textKey) => expect(Object.hasOwn(TEXTS, textKey)).toBe(true));
  });

  it('says every level 5 line of the script at least once', () => {
    const spoken = new Set(JSON.stringify(level5.cutscenes).match(/level5[A-Za-z]+/g));
    const scriptLines = Object.keys(TEXTS).filter((textKey) => /^level5(Intro|Reveal|Victory(Isa|Ela))/.test(textKey));
    expect(scriptLines).toHaveLength(SCRIPT_LINES);
    scriptLines.forEach((textKey) => expect(spoken.has(textKey)).toBe(true));
  });

  it('writes the texts of the story in Portuguese', () => {
    expect(TEXTS.level5Title).toBe('2024');
    expect(TEXTS.level5Subtitle).toBe('Praia da Baleia');
    expect(TEXTS.level5IntroNarrationYear).toBe('2024. Praia da Baleia.');
    expect(TEXTS.level5IntroNarrationFriends).toBe('Sol, mar e os amigos dela: Reinaldo, Isa, Kaynã, Rodrigo e Duda.');
    expect(TEXTS.level5RevealNarration).toBe('Tinha alguma coisa estranha com a Duda e o Reinaldo...');
    expect(TEXTS.level5RevealEuRobots).toBe('Eles são robôs!');
    expect(TEXTS.level5RevealFriendsProtect).toBe('Protege a gente!');
    expect(TEXTS.isaKaynaAndRodrigoName).toBe('Isa, Kaynã e Rodrigo');
    expect(Object.hasOwn(TEXTS, 'isaAndKaynaName')).toBe(false);
    expect(TEXTS.level5VictoryElaFriends).toBe('Ninguém mexe com os meus amigos.');
    expect(TEXTS.level5VictoryTitle).toBe('Praia da Baleia salva!');
    expect(TEXTS.level5VictoryBody).toBe('Isa, Kaynã e Rodrigo a salvo, e o mar continua lindo.');
    expect(TEXTS.level5DefeatTitle).toBe('Curto-circuito...');
    expect(TEXTS.level5DefeatBody).toBe('Tenta de novo, a maré tá subindo!');
  });

  it('points the messages of the level to its own texts', () => {
    expect(level5.messages).toEqual({
      victoryTitleKey: 'level5VictoryTitle',
      victoryBodyKey: 'level5VictoryBody',
      defeatTitleKey: 'level5DefeatTitle',
      defeatBodyKey: 'level5DefeatBody',
    });
  });

  it('opens with two narrations and no spoken line', () => {
    const intro = level5.cutscenes.intro;
    const speech = intro.filter((step) => step.type === 'narrate' || step.type === 'say');
    expect(intro.filter((step) => step.type === 'narrate')).toHaveLength(INTRO_NARRATIONS);
    expect(speech).toHaveLength(INTRO_NARRATIONS);
    expect(intro.at(-1).type).toBe('cameraFollow');
  });

  it('has the robot reveal as the only trigger and three cutscenes', () => {
    expect(level5.triggers.map((trigger) => trigger.id)).toEqual(['robotReveal']);
    expect(level5.triggers[0].when.area.minX).toBe(ARENA_FIRST_COLUMN);
    expect(Object.keys(level5.cutscenes).sort()).toEqual(['intro', 'robotReveal', 'victory']);
  });

  it('brings the five friends to the arena, with Isa, Kayna and Rodrigo on the left and the others on the right', () => {
    const steps = collectSteps(level5.cutscenes.robotReveal);
    const arrivals = steps.filter((step) => step.type === 'teleport' && FRIEND_IDS.includes(step.actorId));
    expect(arrivals.map((step) => step.actorId).sort()).toEqual([...FRIEND_IDS].sort());
    arrivals.forEach((step) => expect(step.x).toBe(ARENA_FRIEND_XS[step.actorId]));
    expect(ARENA_FRIEND_XS[ISA_ID]).toBeLessThan(ARENA_FRIEND_XS[DUDA_ID]);
    expect(ARENA_FRIEND_XS[KAYNA_ID]).toBeLessThan(ARENA_FRIEND_XS[REINALDO_ID]);
    expect(ARENA_FRIEND_XS[RODRIGO_ID]).toBeLessThan(ARENA_FRIEND_XS[ISA_ID]);
    expect(ARENA_FRIEND_XS[RODRIGO_ID]).toBeLessThan(ARENA_FIRST_COLUMN);
    expect(Math.min(ARENA_FRIEND_XS[DUDA_ID], ARENA_FRIEND_XS[REINALDO_ID])).toBeGreaterThan(ARENA_FIRST_COLUMN);
  });

  it('frames the five friends with room to spare on both sides of the screen during the reveal', () => {
    const cameraPan = collectSteps(level5.cutscenes.robotReveal).find((step) => step.type === 'cameraPan');
    const halfViewWidth = (TARGET_VIEW_HEIGHT_PIXELS / TILE_PIXELS / 2) * SCREEN_ASPECT_RATIO;
    FRIEND_IDS.forEach((friendId) => {
      expect(ARENA_FRIEND_XS[friendId] - (cameraPan.x - halfViewWidth)).toBeGreaterThanOrEqual(MIN_SCREEN_MARGIN_TILES);
      expect(cameraPan.x + halfViewWidth - ARENA_FRIEND_XS[friendId]).toBeGreaterThanOrEqual(MIN_SCREEN_MARGIN_TILES);
    });
  });

  it('makes Duda and Reinaldo shake and throw sparks before anyone speaks', () => {
    const steps = collectSteps(level5.cutscenes.robotReveal);
    const firstSpeech = steps.findIndex((step) => step.type === 'narrate' || step.type === 'say');
    const shakes = steps.filter((step) => step.type === 'animate' && step.animation === 'shake');
    const bursts = steps.filter((step) => step.type === 'burst' && step.effect === 'sparks');
    expect(shakes.map((step) => step.actorId).sort()).toEqual([DUDA_ID, REINALDO_ID].sort());
    shakes.forEach((step) => expect(steps.indexOf(step)).toBeLessThan(firstSpeech));
    expect(steps.indexOf(bursts[0])).toBeLessThan(firstSpeech);
    bursts.forEach((step) => expect(Object.hasOwn(PARTICLE_EFFECTS, step.effect)).toBe(true));
  });

  it('says the lines of the reveal in order: narrator, eu, then Isa, Kayna and Rodrigo together after the robots appear', () => {
    const steps = collectSteps(level5.cutscenes.robotReveal);
    const speech = steps.filter((step) => step.type === 'narrate' || step.type === 'say');
    expect(speech.map((step) => step.actorId ?? 'narrator')).toEqual(['narrator', 'eu', ISA_ID]);
    expect(speech[2]).toMatchObject({ speakerNameKey: 'isaKaynaAndRodrigoName', textKey: 'level5RevealFriendsProtect' });
    const robotsShown = steps.filter((step) => step.type === 'setVisible' && step.visible && ROBOT_IDS.includes(step.actorId));
    const protectLine = steps.indexOf(speech[2]);
    const euLine = steps.indexOf(speech[1]);
    expect(robotsShown).toHaveLength(ROBOT_IDS.length);
    robotsShown.forEach((step) => {
      expect(steps.indexOf(step)).toBeGreaterThan(euLine);
      expect(steps.indexOf(step)).toBeLessThan(protectLine);
    });
  });

  it('hides the two people at the same moment the two robots appear', () => {
    const steps = level5.cutscenes.robotReveal;
    const swap = steps.find(
      (step) => step.type === 'parallel' && step.steps.some((child) => child.type === 'setVisible' && ROBOT_IDS.includes(child.actorId)),
    );
    const hidden = swap.steps.filter((step) => step.type === 'setVisible' && !step.visible).map((step) => step.actorId);
    const shown = swap.steps.filter((step) => step.type === 'setVisible' && step.visible).map((step) => step.actorId);
    expect(hidden.sort()).toEqual([DUDA_ID, REINALDO_ID].sort());
    expect(shown.sort()).toEqual([...ROBOT_IDS].sort());
  });

  it('huddles Isa, Kayna and Rodrigo after the call for help and hands the camera back at the end', () => {
    const steps = collectSteps(level5.cutscenes.robotReveal);
    const protectLine = steps.findIndex((step) => step.type === 'say' && step.speakerNameKey === 'isaKaynaAndRodrigoName');
    const poses = steps.filter((step) => step.type === 'setPose');
    expect(poses.map((step) => step.actorId).sort()).toEqual([ISA_ID, KAYNA_ID, RODRIGO_ID].sort());
    poses.forEach((step) => {
      expect(step.pose).toBe('sitting');
      expect(steps.indexOf(step)).toBeGreaterThan(protectLine);
    });
    expect(level5.cutscenes.robotReveal.at(-1).type).toBe('cameraFollow');
  });

  it('starts the victory waiting for the defeat of the enemies, never falling or collapsing, and ends black', () => {
    const steps = collectSteps(level5.cutscenes.victory);
    expect(steps[0].type).toBe('wait');
    expect(steps[0].seconds).toBeGreaterThanOrEqual(DEFEAT_FALL_SECONDS);
    expect(steps.some((step) => step.type === 'animate' && ['fall', 'collapse'].includes(step.animation))).toBe(false);
    expect(steps.filter((step) => step.type === 'say').map((step) => step.actorId)).toEqual(['ela']);
    expect(level5.cutscenes.victory.at(-1)).toMatchObject({ type: 'fade', to: 'black' });
  });

  it('stands Isa, Kayna and Rodrigo up before they cheer', () => {
    const steps = collectSteps(level5.cutscenes.victory);
    const firstHop = steps.findIndex((step) => step.type === 'animate' && step.animation === 'hop');
    const standUps = steps.filter((step) => step.type === 'setPose' && step.pose === 'standing');
    expect(standUps.map((step) => step.actorId).sort()).toEqual([ISA_ID, KAYNA_ID, RODRIGO_ID].sort());
    standUps.forEach((step) => expect(steps.indexOf(step)).toBeLessThan(firstHop));
    const hoppers = steps.filter((step) => step.type === 'animate' && step.animation === 'hop').map((step) => step.actorId);
    expect(hoppers.sort()).toEqual([ISA_ID, KAYNA_ID, RODRIGO_ID].sort());
  });

  it('lets the friends say only one line, shouted together by Isa, Kayna and Rodrigo', () => {
    const allSteps = Object.values(level5.cutscenes).flatMap(collectSteps);
    const friendLines = allSteps.filter((step) => step.type === 'say' && FRIEND_IDS.includes(step.actorId));
    expect(friendLines).toHaveLength(1);
    expect(friendLines[0].speakerNameKey).toBe('isaKaynaAndRodrigoName');
  });
});

describe('platformer level 5 rules', () => {
  it('is a day level on the beach with its own tile color and the water gun', () => {
    expect(level5.tileTint).toBe(BEACH_TILE_TINT);
    expect(level5.playerWeapon).toBe('waterGun');
    expect(level5.objective).toEqual({ type: 'defeatAllEnemies' });
  });

  it('shoots water drops as strong and as fast as the sling stones and the quartz chips', () => {
    const gun = PLATFORMER_WEAPONS.waterGun;
    expect(gun.damage).toBe(1);
    expect(gun.speed).toBe(PLATFORMER_WEAPONS.sling.speed);
    expect(gun.cooldown).toBe(PLATFORMER_WEAPONS.sling.cooldown);
    expect(gun.speed).toBe(PLATFORMER_WEAPONS.quartzChip.speed);
    expect(gun.cooldown).toBe(PLATFORMER_WEAPONS.quartzChip.cooldown);
    expect(Object.hasOwn(PIXEL_SPRITES, gun.spriteId)).toBe(true);
  });

  it('puts three crabs on the way and two robots hidden in the arena', () => {
    const crabs = level5.enemies.filter((enemy) => enemy.type === 'crab');
    const robots = level5.enemies.filter((enemy) => enemy.type.startsWith('disguisedRobot'));
    expect(crabs.map((crab) => crab.id)).toEqual(CRAB_IDS);
    expect(crabs).toHaveLength(CRAB_COUNT);
    expect(level5.enemies).toHaveLength(CRAB_COUNT + ROBOT_IDS.length);
    crabs.forEach((crab) => {
      expect(crab.visible ?? true).toBe(true);
      expect(crab.x).toBeGreaterThan(level5.player.x);
      expect(crab.x).toBeLessThan(ARENA_FIRST_COLUMN);
    });
    expect(robots.map((robot) => robot.id)).toEqual(ROBOT_IDS);
    robots.forEach((robot) => {
      expect(robot.visible).toBe(false);
      expect(robot.x).toBeGreaterThan(ARENA_FIRST_COLUMN);
    });
  });

  it('starts each robot where the person it replaces stands in the arena', () => {
    const dudaRobot = level5.enemies.find((enemy) => enemy.id === DUDA_ROBOT_ID);
    const reinaldoRobot = level5.enemies.find((enemy) => enemy.id === REINALDO_ROBOT_ID);
    expect(dudaRobot.x).toBe(ARENA_FRIEND_XS[DUDA_ID]);
    expect(reinaldoRobot.x).toBe(ARENA_FRIEND_XS[REINALDO_ID]);
    expect(dudaRobot.type).toBe('disguisedRobotDuda');
    expect(reinaldoRobot.type).toBe('disguisedRobotReinaldo');
  });

  it('defeats each robot with six water drops and each crab with two', () => {
    const drop = PLATFORMER_WEAPONS.waterGun.damage;
    expect(PLATFORMER_ENEMY_TYPES.disguisedRobotDuda.maxLife).toBe(drop * ROBOT_SHOTS_TO_DEFEAT);
    expect(PLATFORMER_ENEMY_TYPES.disguisedRobotReinaldo.maxLife).toBe(drop * ROBOT_SHOTS_TO_DEFEAT);
    expect(PLATFORMER_ENEMY_TYPES.crab.maxLife).toBe(drop * CRAB_SHOTS_TO_DEFEAT);
  });

  it('gives both robots the same life and damage, and a gentle crab', () => {
    const duda = PLATFORMER_ENEMY_TYPES.disguisedRobotDuda;
    const reinaldo = PLATFORMER_ENEMY_TYPES.disguisedRobotReinaldo;
    const crab = PLATFORMER_ENEMY_TYPES.crab;
    expect(duda.maxLife).toBe(reinaldo.maxLife);
    expect(duda.damage).toBe(ROBOT_CONTACT_DAMAGE);
    expect(reinaldo.damage).toBe(ROBOT_CONTACT_DAMAGE);
    expect(duda.speed).toBe(reinaldo.speed);
    expect(crab.damage).toBe(CRAB_CONTACT_DAMAGE);
    expect(crab.speed).toBeLessThan(duda.speed);
  });

  it('makes both robots and the crab stepped walkers that follow the ground and fall when defeated', () => {
    ['disguisedRobotDuda', 'disguisedRobotReinaldo', 'crab'].forEach((typeId) => {
      const type = PLATFORMER_ENEMY_TYPES[typeId];
      expect(ACTOR_MESH_KINDS[type.actorId]).toBe('stepped');
      expect(type.followsGround).toBe(true);
      expect(type.defeatAnimation).toBe('fall');
      expect(type.defeatSeconds).toBe(DEFEAT_FALL_SECONDS);
      expect(TEXTS[type.nameKey]).toBeTruthy();
    });
    expect(TEXTS.crabName).toBe('Caranguejo');
  });

  it('makes the whole robot fight short and gentle', () => {
    const weapon = PLATFORMER_WEAPONS.waterGun;
    const fightSeconds = (TOTAL_ROBOT_SHOTS * weapon.cooldown) / ASSUMED_HIT_RATE;
    expect(fightSeconds).toBeGreaterThan(MIN_FIGHT_SECONDS);
    expect(fightSeconds).toBeLessThan(MAX_FIGHT_SECONDS);
  });

  it('draws each robot with the same hair as the person it replaces', () => {
    const pairs = [
      { person: 'dudaStepA', robot: 'roboDudaStepA', hair: DUDA_HAIR },
      { person: 'dudaStepB', robot: 'roboDudaStepB', hair: DUDA_HAIR },
      { person: 'reinaldoStepA', robot: 'roboReinaldoStepA', hair: REINALDO_HAIR },
      { person: 'reinaldoStepB', robot: 'roboReinaldoStepB', hair: REINALDO_HAIR },
    ];
    pairs.forEach(({ person, robot, hair }) => {
      const hairRects = [...hairBackRects(hair), ...hairFrontRects(hair)].map(([x, y, width, height, color]) => ({ x, y, width, height, color }));
      expect(hairRects.length).toBeGreaterThan(0);
      [person, robot].forEach((spriteId) => {
        const rects = getRects(spriteId).map(({ x, y, width, height, color }) => ({ x, y, width, height, color }));
        hairRects.forEach((hairRect) => expect(rects).toContainEqual(hairRect));
      });
    });
  });

  it('gives the robots a red visor and a gray body the people do not have', () => {
    expect(colorsOf('roboDudaStepA').has('#ff2a2a')).toBe(true);
    expect(colorsOf('dudaStepA').has('#ff2a2a')).toBe(false);
    expect(colorsOf('roboReinaldoStepA').has('#a3acb6')).toBe(true);
  });

  it('draws the people and the robots in two steps with the same size', () => {
    ['duda', 'reinaldo', 'rodrigo', 'roboDuda', 'roboReinaldo', 'crab'].forEach((name) => {
      const first = getSpriteDrawing(`${name}StepA`);
      const second = getSpriteDrawing(`${name}StepB`);
      expect(first.width).toBe(second.width);
      expect(first.height).toBe(second.height);
      expect(first.rects).not.toEqual(second.rects);
    });
  });

  it('keeps the crab small and red', () => {
    const crab = getSpriteDrawing('crabStepA');
    const person = getSpriteDrawing('dudaStepA');
    expect(crab.height).toBeLessThan(person.height / 1.5);
    expect(getRects('crabStepA').some((rect) => rect.color === '#e03a2f')).toBe(true);
  });
});

describe('platformer level 5 friends', () => {
  it('has the five friends visible near the start, looking at the player', () => {
    const friends = level5.npcs;
    expect(friends.map((friend) => friend.id)).toEqual(FRIEND_IDS);
    expect(friends.map((friend) => friend.actorId)).toEqual(FRIEND_ACTOR_IDS);
    friends.forEach((friend) => {
      expect(friend.visible ?? true).toBe(true);
      expect(friend.x).toBeGreaterThan(level5.player.x);
      expect(friend.x).toBeLessThan(level5.player.x + SCREEN_WIDTH_TILES / 2);
      expect(friend.facing).toBe(-1);
    });
  });

  it('draws Isa and Kayna from the atlas with the same frames as two friends of level 6', () => {
    Object.entries(ATLAS_FRIEND_TWINS).forEach(([actorId, twinId]) => {
      expect(ACTOR_MESH_KINDS[actorId]).toBe('atlas');
      expect(PLATFORMER_ACTORS[actorId].frames).toEqual(PLATFORMER_ACTORS[twinId].frames);
    });
    expect(framesOf('isa')).not.toEqual(framesOf('kayna'));
    expect(TEXTS[ACTOR_NAME_KEYS.isa]).toBe('Isa');
    expect(TEXTS[ACTOR_NAME_KEYS.kayna]).toBe('Kaynã');
  });

  it('draws Duda, Reinaldo and Rodrigo as people in steps and names them', () => {
    ['duda', 'reinaldo', 'rodrigo'].forEach((actorId) => {
      expect(DRAWN_ACTORS[actorId].spriteIds.slice(0, 2)).toEqual([`${actorId}StepA`, `${actorId}StepB`]);
      expect(ACTOR_MESH_KINDS[actorId]).toBe('stepped');
    });
    expect(TEXTS[ACTOR_NAME_KEYS.duda]).toBe('Duda');
    expect(TEXTS[ACTOR_NAME_KEYS.reinaldo]).toBe('Reinaldo');
    expect(TEXTS[ACTOR_NAME_KEYS.rodrigo]).toBe('Rodrigo');
    expect(TEXTS.dudaRobotName).toBe('Duda robô');
    expect(TEXTS.reinaldoRobotName).toBe('Reinaldo robô');
  });

  it('keeps Rodrigo as a normal friend, who never becomes a robot or an enemy', () => {
    const enemyIds = level5.enemies.map((enemy) => enemy.id);
    const enemyActorIds = Object.values(PLATFORMER_ENEMY_TYPES).map((type) => type.actorId);
    expect(enemyIds).not.toContain(RODRIGO_ID);
    expect(ROBOT_IDS).not.toContain(RODRIGO_ID);
    expect(enemyActorIds.some((actorId) => actorId.toLowerCase().includes('rodrigo'))).toBe(false);
    const rodrigo = level5.npcs.find((friend) => friend.id === RODRIGO_ID);
    expect(rodrigo.actorId).toBe('rodrigo');
    expect(rodrigo.visible ?? true).toBe(true);
    expect(collectSteps(level5.cutscenes.robotReveal).some((step) => step.type === 'setVisible' && step.actorId === RODRIGO_ID)).toBe(false);
    expect(collectSteps(level5.cutscenes.robotReveal).some((step) => step.type === 'animate' && step.actorId === RODRIGO_ID)).toBe(false);
  });

  it('draws Rodrigo with short dark hair and clothes that no other friend wears', () => {
    const rodrigoColors = colorsOf('rodrigoStepA');
    expect(RODRIGO_HAIR.longBack).toBe(false);
    expect(RODRIGO_HAIR.color).not.toBe(REINALDO_HAIR.color);
    expect(rodrigoColors.has(RODRIGO_HAIR.color)).toBe(true);
    ['dudaStepA', 'reinaldoStepA'].forEach((otherId) => {
      const otherColors = colorsOf(otherId);
      expect([RODRIGO_OUTFIT.top, RODRIGO_OUTFIT.bottom].some((color) => otherColors.has(color))).toBe(false);
    });
    expect(rodrigoColors.has(RODRIGO_OUTFIT.top)).toBe(true);
    expect(rodrigoColors.has(RODRIGO_OUTFIT.bottom)).toBe(true);
  });

  it('draws a crouched Rodrigo with his own clothes, as tall as the steps and lower in the picture', () => {
    const crouched = getSpriteDrawing('rodrigoCrouched');
    const standing = getSpriteDrawing('rodrigoStepA');
    expect(crouched.width).toBe(standing.width);
    expect(crouched.height).toBe(standing.height);
    expect(colorsOf('rodrigoCrouched').has(RODRIGO_OUTFIT.top)).toBe(true);
    expect(colorsOf('rodrigoCrouched').has(RODRIGO_OUTFIT.bottom)).toBe(true);
    const highestRow = (spriteId) => Math.min(...getRects(spriteId).map((rect) => rect.y));
    expect(highestRow('rodrigoCrouched')).toBeGreaterThan(highestRow('rodrigoStepA'));
  });

  it('gives Rodrigo a crouched frame outside his two walking steps', () => {
    expect(DRAWN_ACTORS.rodrigo.spriteIds[DRAWN_ACTORS.rodrigo.sittingFrame]).toBe('rodrigoCrouched');
    expect(DRAWN_ACTORS.rodrigo.stepFrameCount).toBe(2);
  });
});

describe('platformer level 5 scenery', () => {
  it('is between four and five screens wide and fourteen rows tall', () => {
    const columns = LEVEL5_MAP_ROWS[0].length;
    expect(LEVEL5_MAP_ROWS).toHaveLength(MAP_ROW_COUNT);
    expect(columns).toBeGreaterThanOrEqual(SCREEN_WIDTH_TILES * MIN_SCREENS_WIDE);
    expect(columns).toBeLessThanOrEqual(SCREEN_WIDTH_TILES * MAX_SCREENS_WIDE);
  });

  it('never has a step taller than two tiles and no hole inside the ground', () => {
    const columns = LEVEL5_MAP_ROWS[0].length;
    let tallestStep = 0;
    for (let column = 1; column < columns; column += 1) {
      tallestStep = Math.max(tallestStep, Math.abs(getGroundTop(column) - getGroundTop(column - 1)));
      expect(hasHoleInGround(column)).toBe(false);
    }
    expect(tallestStep).toBeGreaterThan(0);
    expect(tallestStep).toBeLessThanOrEqual(MAX_STEP_UP_TILES);
  });

  it('keeps the arena flat, free of rocks and open up to the right end', () => {
    const arenaTop = getGroundTop(ARENA_FIRST_COLUMN);
    for (let column = ARENA_FIRST_COLUMN; column < LEVEL5_MAP_ROWS[0].length; column += 1) {
      expect(getGroundTop(column)).toBe(arenaTop);
      LEVEL5_MAP_ROWS.forEach((row) => expect(row[column]).not.toBe(ROCK_SOLID_GLYPH));
    }
    expect(arenaTop).toBe(level5.enemies.at(-1).y);
  });

  it('draws the day sky, the clouds, the green hills and the sea in this order', () => {
    expect(level5.layers.map((layer) => layer.sprite)).toEqual(['daySkyBands', 'dayClouds', 'coastHills', 'beachSea']);
  });

  it('keeps every prop inside the map, standing on the ground and under the top of the screen', () => {
    const columns = LEVEL5_MAP_ROWS[0].length;
    const scenery = level5.props.filter((prop) => prop.order === 'props');
    expect(scenery.length).toBeGreaterThan(0);
    scenery.forEach((prop) => {
      expect(prop.x).toBeGreaterThanOrEqual(0);
      expect(prop.x).toBeLessThanOrEqual(columns);
      expect(prop.y).toBe(getGroundTop(Math.floor(prop.x)));
      expect(getPropTop(prop)).toBeLessThanOrEqual(HIGHEST_VISIBLE_Y);
      prop.sprites.forEach((spriteId) => expect(Object.hasOwn(PIXEL_SPRITES, spriteId)).toBe(true));
    });
  });

  it('has umbrellas, palms, the kiosk, a towel, a chair and the rock', () => {
    const spriteIds = level5.props.flatMap((prop) => prop.sprites);
    ['beachUmbrellaRed', 'beachUmbrellaBlue', 'beachUmbrellaYellow', 'coconutPalmTall', 'coconutPalmShort'].forEach((spriteId) =>
      expect(spriteIds).toContain(spriteId),
    );
    ['beachKiosk', 'beachTowel', 'beachChair', 'beachRock'].forEach((spriteId) => expect(spriteIds).toContain(spriteId));
  });

  it('puts the kiosk right before the arena, over the place where Isa, Kayna and Rodrigo hide', () => {
    const kiosk = level5.props.find((prop) => prop.sprites[0] === 'beachKiosk');
    const halfWidth = getSpriteDrawing('beachKiosk').width / TILE_PIXELS / 2;
    expect(kiosk.x + halfWidth).toBeLessThanOrEqual(ARENA_FIRST_COLUMN);
    [ISA_ID, KAYNA_ID, RODRIGO_ID].forEach((friendId) => {
      expect(Math.abs(ARENA_FRIEND_XS[friendId] - kiosk.x)).toBeLessThan(halfWidth);
    });
  });

  it('draws the rock over solid invisible blocks that make a two tile platform', () => {
    const rock = level5.props.find((prop) => prop.sprites[0] === 'beachRock');
    const rockColumns = getRockColumns();
    const firstColumn = Math.min(...rockColumns);
    const lastColumn = Math.max(...rockColumns);
    expect(rock.x).toBe((firstColumn + lastColumn + 1) / 2);
    expect(level5.map.legend[ROCK_SOLID_GLYPH]).toEqual({ tileIndex: null, solid: true });
    const rockRows = LEVEL5_MAP_ROWS.filter((row) => row[firstColumn] === ROCK_SOLID_GLYPH);
    expect(rockRows).toHaveLength(MAX_STEP_UP_TILES);
  });

  it('lays each sand strip over the top rows of the ground', () => {
    const strips = level5.props.filter((prop) => prop.sprites[0].startsWith('sandStrip'));
    expect(strips.length).toBeGreaterThan(0);
    strips.forEach((strip) => {
      const firstColumn = Math.floor(strip.x - 1);
      expect(getGroundTop(firstColumn)).toBe(strip.y + SAND_STRIP_ROWS);
      expect(getGroundTop(firstColumn + 1)).toBe(strip.y + SAND_STRIP_ROWS);
    });
    const covered = new Set(strips.flatMap((strip) => [Math.floor(strip.x - 1), Math.floor(strip.x)]));
    expect(covered.size).toBe(LEVEL5_MAP_ROWS[0].length);
  });

  it('draws the sea wide enough to repeat and a foam stripe along its lower edge', () => {
    const sea = getSpriteDrawing('beachSea');
    expect(sea.width % TILE_PIXELS).toBe(0);
    const bottomRow = sea.rects.filter((rect) => rect.y + rect.height === sea.height);
    expect(bottomRow.some((rect) => rect.color === '#ffffff')).toBe(true);
  });
});
