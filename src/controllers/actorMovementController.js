import { MAX_FRAME_DELTA_SECONDS } from '../config/movement.js';
import { resolveMovement } from './collisionController.js';
import { getLevelObstacles, getLevelBounds } from './levelController.js';

export function clampFrameDelta(delta) {
  return Math.min(delta, MAX_FRAME_DELTA_SECONDS);
}

export function normalizeDirection(x, z) {
  const length = Math.hypot(x, z);
  if (length === 0) {
    return null;
  }
  return { x: x / length, z: z / length };
}

export function getFacingToward(directionX, directionZ) {
  return Math.atan2(directionX, directionZ);
}

export function moveActorBy(actor, offsetX, offsetZ, radius) {
  const from = { x: actor.x, z: actor.z };
  const to = { x: actor.x + offsetX, z: actor.z + offsetZ };
  const resolved = resolveMovement(from, to, radius, getLevelObstacles(), getLevelBounds());
  actor.x = resolved.x;
  actor.z = resolved.z;
}
