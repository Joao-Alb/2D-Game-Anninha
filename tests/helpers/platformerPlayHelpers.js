import { GRAVITY, JUMP_SPEED } from '../../src/config/platformer/physics.js';
import { stepBody } from '../../src/controllers/platformerBodyController.js';
import { isSolidAt, isBodyInHazard } from '../../src/controllers/platformerMapController.js';
import { getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import {
  tryFirePlatformerProjectile,
  updatePlatformerProjectiles,
  getPlatformerProjectiles,
  getPlatformerWeapon,
} from '../../src/controllers/platformerProjectileController.js';
import {
  playPlatformerCutscene,
  updatePlatformerCutscene,
  isPlatformerCutscenePlaying,
  handlePlatformerCutsceneKey,
} from '../../src/controllers/platformerCutsceneController.js';
import { updatePlatformerAnimations } from '../../src/controllers/platformerAnimationController.js';
import { updatePlatformerParticles } from '../../src/controllers/platformerParticleController.js';
import { getCurrentDialogue } from '../../src/controllers/dialogueController.js';

export const FRAME_SECONDS = 1 / 60;
export const STAND = { moveX: 0, jumpPressed: false };
export const WALK_RIGHT = { moveX: 1, jumpPressed: false };
export const WALK_RIGHT_AND_JUMP = { moveX: 1, jumpPressed: true };

const SETTLE_FRAMES = 2;
const BOT_KNEE_HEIGHT = 0.5;
const BOT_LOOKAHEAD = 0.7;
const BOT_WATER_LOOKAHEAD = 0.5;
const BOT_MAX_SECONDS = 90;
const FRAMES_PER_SECOND = 60;
const JUMP_APEX_FRAMES = Math.round((JUMP_SPEED / GRAVITY) * FRAMES_PER_SECOND);
const MAX_AIR_FRAMES = 180;
const PROBE_SIZE = { width: 0.1, height: 0.2 };
const SHOT_FRAME_SECONDS = 0.02;
const MAX_SHOT_FRAMES = 200;
const MAX_CUTSCENE_FRAMES = 3000;
const CUTSCENE_FRAME_SECONDS = 0.05;

export function frames(body, intent, count) {
  for (let frame = 0; frame < count; frame += 1) {
    stepBody(body, intent, FRAME_SECONDS, isSolidAt);
  }
}

export function placePlayerAt(x, y) {
  const player = getPlatformerPlayer();
  player.x = x;
  player.y = y;
  frames(player, STAND, SETTLE_FRAMES);
  return player;
}

function isWallAhead(player) {
  return isSolidAt(Math.floor(player.x + BOT_LOOKAHEAD), Math.floor(player.y + BOT_KNEE_HEIGHT));
}

function isWaterAhead(player) {
  const probe = { x: player.x + BOT_WATER_LOOKAHEAD, y: player.y - BOT_KNEE_HEIGHT, ...PROBE_SIZE };
  return isBodyInHazard(probe);
}

function doNothing() {}

export function walkRightLikeABot(player, targetX, afterEachFrame = doNothing) {
  const maxFrames = BOT_MAX_SECONDS * FRAMES_PER_SECOND;
  let hazardTouches = 0;
  for (let frame = 0; frame < maxFrames && player.x < targetX; frame += 1) {
    const jumpPressed = player.onGround && (isWallAhead(player) || isWaterAhead(player));
    stepBody(player, { moveX: 1, jumpPressed }, FRAME_SECONDS, isSolidAt);
    hazardTouches += isBodyInHazard(player) ? 1 : 0;
    afterEachFrame();
  }
  return hazardTouches;
}

export function jumpRightFromEdge(startX, startY, withAirJump) {
  const player = placePlayerAt(startX, startY);
  frames(player, WALK_RIGHT_AND_JUMP, 1);
  frames(player, WALK_RIGHT, JUMP_APEX_FRAMES);
  if (withAirJump) {
    frames(player, WALK_RIGHT_AND_JUMP, 1);
  }
  for (let frame = 0; frame < MAX_AIR_FRAMES && !player.onGround; frame += 1) {
    frames(player, WALK_RIGHT, 1);
  }
  return player;
}

export function jumpRightUntilLanded(player) {
  frames(player, WALK_RIGHT_AND_JUMP, 1);
  for (let frame = 0; frame < MAX_AIR_FRAMES && !player.onGround; frame += 1) {
    frames(player, WALK_RIGHT, 1);
  }
  return player;
}

export function flyProjectilesUntilGone() {
  for (let frame = 0; frame < MAX_SHOT_FRAMES && getPlatformerProjectiles().length > 0; frame += 1) {
    updatePlatformerProjectiles(SHOT_FRAME_SECONDS);
  }
}

export function fireOneShot() {
  updatePlatformerProjectiles(getPlatformerWeapon().cooldown);
  tryFirePlatformerProjectile();
  flyProjectilesUntilGone();
}

export function playWholeCutscene(steps, afterEachFrame = doNothing) {
  playPlatformerCutscene(steps);
  for (let frame = 0; frame < MAX_CUTSCENE_FRAMES && isPlatformerCutscenePlaying(); frame += 1) {
    updatePlatformerCutscene(CUTSCENE_FRAME_SECONDS);
    updatePlatformerAnimations(CUTSCENE_FRAME_SECONDS);
    updatePlatformerParticles(CUTSCENE_FRAME_SECONDS);
    afterEachFrame();
    if (getCurrentDialogue() !== null) {
      handlePlatformerCutsceneKey('Enter', false);
    }
  }
}
