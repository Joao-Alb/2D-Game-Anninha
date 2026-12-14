import * as THREE from 'three';
import { ROBOT_STEP_SECONDS, ROBOT_BOB_HEIGHT } from '../config/platformer/animation.js';
import { createDrawnPiece, applyDrawnEnemyPose } from './drawnEnemyBody.js';

const NO_OFFSET = 0;

export function createRobotMesh(actor, spriteIds, drawings, resourceCache) {
  const group = new THREE.Group();
  const meshes = spriteIds.map((spriteId) => createDrawnPiece(actor, spriteId, drawings, NO_OFFSET, resourceCache));
  meshes.forEach((mesh) => group.add(mesh));
  return { group, meshes, shownFrame: null };
}

function getStepBob(actor) {
  if (!actor.moving) {
    return NO_OFFSET;
  }
  return Math.abs(Math.sin((actor.walkCycleTime * Math.PI) / ROBOT_STEP_SECONDS)) * ROBOT_BOB_HEIGHT;
}

function showFrame(robot, frameIndex) {
  if (robot.shownFrame === frameIndex) {
    return;
  }
  robot.meshes.forEach((mesh, index) => {
    mesh.visible = index === frameIndex;
  });
  robot.shownFrame = frameIndex;
}

export function updateRobotMesh(robot, actor, hitTint) {
  showFrame(robot, actor.frameIndex);
  applyDrawnEnemyPose(robot, actor, hitTint, getStepBob(actor));
}
