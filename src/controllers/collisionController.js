const OBSTACLE_BUILDERS = {
  box: (item) => ({
    type: 'rectangle',
    x: item.position.x,
    z: item.position.z,
    halfWidth: item.size.width / 2,
    halfDepth: item.size.depth / 2,
    rotationY: item.rotationY ?? 0,
  }),
  cylinder: (item) => ({
    type: 'circle',
    x: item.position.x,
    z: item.position.z,
    radius: item.size.radius,
  }),
};

function isKnownShape(item) {
  if (OBSTACLE_BUILDERS[item.shape]) {
    return true;
  }
  console.warn(`Solid scenery ignored: unknown shape "${item.shape}"`);
  return false;
}

export function buildObstacles(solidItems) {
  return solidItems.filter(isKnownShape).map((item) => OBSTACLE_BUILDERS[item.shape](item));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function toRectangleSpace(point, rectangle) {
  const offsetX = point.x - rectangle.x;
  const offsetZ = point.z - rectangle.z;
  const cosine = Math.cos(rectangle.rotationY);
  const sine = Math.sin(rectangle.rotationY);
  return {
    x: offsetX * cosine - offsetZ * sine,
    z: offsetX * sine + offsetZ * cosine,
  };
}

function overlapsRectangle(point, radius, rectangle) {
  const local = toRectangleSpace(point, rectangle);
  const closestX = clamp(local.x, -rectangle.halfWidth, rectangle.halfWidth);
  const closestZ = clamp(local.z, -rectangle.halfDepth, rectangle.halfDepth);
  return Math.hypot(local.x - closestX, local.z - closestZ) < radius;
}

function overlapsCircle(point, radius, circle) {
  return Math.hypot(point.x - circle.x, point.z - circle.z) < radius + circle.radius;
}

const OVERLAP_CHECKS = {
  rectangle: overlapsRectangle,
  circle: overlapsCircle,
};

export function isPositionBlocked(point, radius, obstacles) {
  return obstacles.some((obstacle) => OVERLAP_CHECKS[obstacle.type](point, radius, obstacle));
}

export function isOutsideBounds(point, bounds) {
  return point.x < bounds.minX || point.x > bounds.maxX || point.z < bounds.minZ || point.z > bounds.maxZ;
}

function clampToBounds(point, radius, bounds) {
  return {
    x: clamp(point.x, bounds.minX + radius, bounds.maxX - radius),
    z: clamp(point.z, bounds.minZ + radius, bounds.maxZ - radius),
  };
}

export function resolveMovement(from, to, radius, obstacles, bounds) {
  const target = clampToBounds(to, radius, bounds);
  if (!isPositionBlocked(target, radius, obstacles)) {
    return target;
  }
  const slideAlongX = { x: target.x, z: from.z };
  if (!isPositionBlocked(slideAlongX, radius, obstacles)) {
    return slideAlongX;
  }
  const slideAlongZ = { x: from.x, z: target.z };
  if (!isPositionBlocked(slideAlongZ, radius, obstacles)) {
    return slideAlongZ;
  }
  return { x: from.x, z: from.z };
}
