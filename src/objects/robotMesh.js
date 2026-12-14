import * as THREE from 'three';
import { ROBOT_STEP_SECONDS, ROBOT_BOB_HEIGHT } from '../config/platformer/animation.js';
import { createDrawnPiece, applyDrawnEnemyPose } from './drawnEnemyBody.js';

const NO_OFFSET = 0;

export function createRobotMesh(actor, spriteIds, drawings, resourceCache) {
  const group = new THREE.Group();
  const frames = spriteIds.map((spriteId) => createDrawnPiece(actor, spriteId, drawings, NO_OFFSET, resourceCache));
  frames.forEach((frame) => group.add(frame));
  return { group, frames, meshes: frames, shownFrame: null };
}

function getStepFrameIndex(crawlTime, frameCount) {
  return Math.floor(crawlTime / ROBOT_STEP_SECONDS) % frameCount;
}

function getStepBob(actor) {
  if (!actor.moving) {
    return NO_OFFSET;
  }
  return Math.abs(Math.sin((actor.crawlTime * Math.PI) / ROBOT_STEP_SECONDS)) * ROBOT_BOB_HEIGHT;
}

function showFrame(robot, frameIndex) {
  if (robot.shownFrame === frameIndex) {
    return;
  }
  robot.frames.forEach((frame, index) => {
    frame.visible = index === frameIndex;
  });
  robot.shownFrame = frameIndex;
}

export function updateRobotMesh(robot, actor, hitTint) {
  showFrame(robot, getStepFrameIndex(actor.crawlTime, robot.frames.length));
  applyDrawnEnemyPose(robot, actor, hitTint, getStepBob(actor));
}
