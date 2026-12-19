import { describe, it, expect, beforeEach } from 'vitest';
import {
  getPixelZoom,
  setPlatformerViewport,
  getPlatformerViewHalfExtent,
  resetPlatformerCamera,
  updatePlatformerCamera,
  getPlatformerCameraX,
  getPlatformerCameraPose,
  setPlatformerCameraOverride,
  getFollowCameraX,
  getFollowCameraBottomY,
  getPlatformerCameraBottomY,
} from '../../src/controllers/platformerCameraController.js';
import { startPlatformerLevel, getPlatformerPlayer } from '../../src/controllers/platformerLevelController.js';
import { damagePlatformerEnemy } from '../../src/controllers/platformerEnemyController.js';
import { getPlatformerActorById } from '../../src/controllers/platformerLevelController.js';
import { resetDamageFeedback } from '../../src/controllers/damageFeedbackController.js';
import { TILE_PIXELS, TARGET_VIEW_HEIGHT_PIXELS, CAMERA_BOTTOM_OFFSET, CAMERA_TOP_MARGIN } from '../../src/config/platformer/view.js';
import { JUMP_HEIGHT, AIR_JUMP_HEIGHT_TILES } from '../../src/config/platformer/physics.js';
import { buildPlatformerLevel, MAP_COLUMNS } from '../helpers/platformerFixtures.js';

const FRAME_SECONDS = 1 / 60;
const VIEWPORT = { width: 1280, height: 720 };
const COMMON_VIEWPORT_HEIGHTS = [480, 600, 720, 768, 900, 1080, 1200, 1440, 2160];
const HIGHEST_FLOOR_Y = 8;
const GROUND_Y = 3;
const SETTLE_FRAMES = 600;
const PRECISION_DIGITS = 5;
const FLOAT_TOLERANCE = 0.0001;

function startLevelWith(playerX, enemyX = MAP_COLUMNS * 2) {
  const enemy = { id: 'taturana1', type: 'caterpillar', x: enemyX, y: 3, facing: 1, visible: true };
  startPlatformerLevel(buildPlatformerLevel({ player: { actorId: 'ela', x: playerX, y: 3, facing: 1 }, enemies: [enemy] }));
  setPlatformerViewport(VIEWPORT.width, VIEWPORT.height);
  resetDamageFeedback();
  resetPlatformerCamera();
}

describe('pixel zoom', () => {
  it('always uses a whole number of screen pixels per art pixel', () => {
    [200, 480, 720, 1080, 1440, 2160].forEach((height) => {
      expect(Number.isInteger(getPixelZoom(height))).toBe(true);
    });
  });

  it('never goes below 1 even for tiny windows', () => {
    expect(getPixelZoom(50)).toBe(1);
    expect(getPixelZoom(0)).toBe(1);
  });

  it('grows with the window height', () => {
    expect(getPixelZoom(1080)).toBeGreaterThan(getPixelZoom(480));
    expect(getPixelZoom(TARGET_VIEW_HEIGHT_PIXELS)).toBe(1);
  });

  it('sets the view size in tiles from the viewport size', () => {
    setPlatformerViewport(VIEWPORT.width, VIEWPORT.height);
    const zoom = getPixelZoom(VIEWPORT.height);
    const { halfWidth, halfHeight } = getPlatformerViewHalfExtent();
    expect(halfWidth * 2 * zoom * TILE_PIXELS).toBeCloseTo(VIEWPORT.width, 5);
    expect(halfHeight * 2 * zoom * TILE_PIXELS).toBeCloseTo(VIEWPORT.height, 5);
  });
});

describe('platformer camera', () => {
  beforeEach(() => startLevelWith(20));

  it('starts centered on the player', () => {
    expect(getPlatformerCameraX()).toBeCloseTo(getFollowCameraX(), 5);
  });

  it('stops at the left edge of the map', () => {
    startLevelWith(0);
    expect(getPlatformerCameraX()).toBeCloseTo(getPlatformerViewHalfExtent().halfWidth, 5);
  });

  it('stops at the right edge of the map', () => {
    startLevelWith(MAP_COLUMNS);
    expect(getPlatformerCameraX()).toBeCloseTo(MAP_COLUMNS - getPlatformerViewHalfExtent().halfWidth, 5);
  });

  it('centers the map when the view is wider than the map', () => {
    setPlatformerViewport(100000, 720);
    resetPlatformerCamera();
    expect(getPlatformerCameraX()).toBe(MAP_COLUMNS / 2);
  });

  it('follows the player smoothly instead of jumping', () => {
    getPlatformerPlayer().x = 30;
    const before = getPlatformerCameraX();
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraX()).toBeGreaterThan(before);
    expect(getPlatformerCameraX()).toBeLessThan(getFollowCameraX());
  });

  it('reaches the follow point after enough time', () => {
    getPlatformerPlayer().x = 28;
    for (let frame = 0; frame < 600; frame += 1) {
      updatePlatformerCamera(FRAME_SECONDS);
    }
    expect(getPlatformerCameraX()).toBeCloseTo(getFollowCameraX(), 2);
  });

  it('looks ahead toward the direction the player faces', () => {
    getPlatformerPlayer().facing = 1;
    const lookingRight = getFollowCameraX();
    getPlatformerPlayer().facing = -1;
    expect(getFollowCameraX()).toBeLessThan(lookingRight);
  });

  it('looks toward an engaged enemy instead of the facing direction', () => {
    startLevelWith(30, 10);
    getPlatformerPlayer().facing = 1;
    const noFightX = getFollowCameraX();
    damagePlatformerEnemy(getPlatformerActorById('taturana1'), 1);
    expect(getFollowCameraX()).toBeLessThan(noFightX);
  });

  it('uses the override instead of following the player', () => {
    setPlatformerCameraOverride(18);
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraX()).toBe(18);
    setPlatformerCameraOverride(null);
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraX()).not.toBe(18);
  });

  it('clamps an override that points outside the map', () => {
    setPlatformerCameraOverride(-50);
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraX()).toBeCloseTo(getPlatformerViewHalfExtent().halfWidth, 5);
  });

  it('snaps the pose to whole art pixels', () => {
    getPlatformerPlayer().x = 23.123456;
    resetPlatformerCamera();
    const pose = getPlatformerCameraPose();
    expect(pose.x * TILE_PIXELS).toBeCloseTo(Math.round(pose.x * TILE_PIXELS), 8);
    expect(pose.y * TILE_PIXELS).toBeCloseTo(Math.round(pose.y * TILE_PIXELS), 8);
  });

  it('keeps the bottom of the view just above the bottom of the map', () => {
    const pose = getPlatformerCameraPose();
    expect(pose.y - getPlatformerViewHalfExtent().halfHeight).toBeCloseTo(CAMERA_BOTTOM_OFFSET, 1);
  });
});

function getViewTop() {
  return getPlatformerCameraBottomY() + getPlatformerViewHalfExtent().halfHeight * 2;
}

function getPlayerHead() {
  const player = getPlatformerPlayer();
  return player.y + player.height;
}

function settleCamera() {
  for (let frame = 0; frame < SETTLE_FRAMES; frame += 1) {
    updatePlatformerCamera(FRAME_SECONDS);
  }
}

describe('platformer camera vertical follow', () => {
  beforeEach(() => startLevelWith(20));

  it('stays still while the player is low enough on the screen', () => {
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraBottomY()).toBe(CAMERA_BOTTOM_OFFSET);
    expect(getFollowCameraBottomY()).toBe(CAMERA_BOTTOM_OFFSET);
  });

  it('rises at once to keep the head of the player below the top margin', () => {
    getPlatformerPlayer().y = HIGHEST_FLOOR_Y + JUMP_HEIGHT;
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraBottomY()).toBeGreaterThan(CAMERA_BOTTOM_OFFSET);
    expect(getViewTop() - getPlayerHead()).toBeCloseTo(CAMERA_TOP_MARGIN, PRECISION_DIGITS);
  });

  it('goes back down smoothly after the player lands, never below the bottom of the map', () => {
    getPlatformerPlayer().y = HIGHEST_FLOOR_Y + JUMP_HEIGHT;
    updatePlatformerCamera(FRAME_SECONDS);
    const risenBottom = getPlatformerCameraBottomY();
    getPlatformerPlayer().y = GROUND_Y;
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraBottomY()).toBeLessThan(risenBottom);
    expect(getPlatformerCameraBottomY()).toBeGreaterThan(CAMERA_BOTTOM_OFFSET);
    settleCamera();
    expect(getPlatformerCameraBottomY()).toBeCloseTo(CAMERA_BOTTOM_OFFSET, PRECISION_DIGITS);
  });

  it('keeps following the player in the vertical while a cutscene holds the camera sideways', () => {
    setPlatformerCameraOverride(18);
    getPlatformerPlayer().y = HIGHEST_FLOOR_Y + JUMP_HEIGHT;
    updatePlatformerCamera(FRAME_SECONDS);
    expect(getPlatformerCameraX()).toBe(18);
    expect(getViewTop()).toBeGreaterThan(getPlayerHead());
  });

  it('starts already high when the level starts with the player high up', () => {
    getPlatformerPlayer().y = HIGHEST_FLOOR_Y + JUMP_HEIGHT;
    resetPlatformerCamera();
    expect(getPlatformerCameraBottomY()).toBe(getFollowCameraBottomY());
  });

  it('moves the pose with the rise and snaps it to whole art pixels', () => {
    getPlatformerPlayer().y = HIGHEST_FLOOR_Y + JUMP_HEIGHT;
    updatePlatformerCamera(FRAME_SECONDS);
    const pose = getPlatformerCameraPose();
    expect(pose.y - getPlatformerViewHalfExtent().halfHeight).toBeGreaterThan(CAMERA_BOTTOM_OFFSET);
    expect(pose.y * TILE_PIXELS).toBeCloseTo(Math.round(pose.y * TILE_PIXELS), PRECISION_DIGITS);
  });

  it('never lets the player leave the top of the screen at the top of a double jump from the highest floor', () => {
    COMMON_VIEWPORT_HEIGHTS.forEach((viewportHeight) => {
      setPlatformerViewport(viewportHeight * 2, viewportHeight);
      getPlatformerPlayer().y = HIGHEST_FLOOR_Y + JUMP_HEIGHT + AIR_JUMP_HEIGHT_TILES;
      updatePlatformerCamera(FRAME_SECONDS);
      expect(getViewTop() - getPlayerHead()).toBeGreaterThanOrEqual(CAMERA_TOP_MARGIN - FLOAT_TOLERANCE);
    });
  });
});
