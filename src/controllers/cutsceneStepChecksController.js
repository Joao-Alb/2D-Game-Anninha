export function hasActorId(step) {
  return typeof step.actorId === 'string';
}

export function hasPosition(step) {
  return Number.isFinite(step.x) && Number.isFinite(step.z);
}

export function hasPoint(point) {
  return Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.z);
}
