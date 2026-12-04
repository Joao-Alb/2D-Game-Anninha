import { SCENERY_PREFABS, BODY_COLOR_KEY } from '../config/sceneryPrefabs.js';
import { DEFAULT_PREFAB_BODY_COLOR } from '../config/constants.js';

function isPrefabLine(item) {
  return item.prefab !== undefined;
}

function rotateOffsetAroundY(offset, rotationY) {
  const cosine = Math.cos(rotationY);
  const sine = Math.sin(rotationY);
  return {
    x: offset.x * cosine + offset.z * sine,
    y: offset.y,
    z: -offset.x * sine + offset.z * cosine,
  };
}

function resolveColor(partColor, line) {
  if (partColor === BODY_COLOR_KEY) {
    return line.bodyColor ?? DEFAULT_PREFAB_BODY_COLOR;
  }
  return partColor;
}

function buildPrefabItem(part, line) {
  const lineRotationY = line.rotationY ?? 0;
  const { offset: unrotatedOffset, ...partFields } = part;
  const offset = rotateOffsetAroundY(unrotatedOffset, lineRotationY);
  return {
    ...partFields,
    color: resolveColor(part.color, line),
    position: { x: line.x + offset.x, y: offset.y, z: line.z + offset.z },
    rotationY: (part.rotationY ?? 0) + lineRotationY,
  };
}

function expandPrefabLine(line) {
  const parts = SCENERY_PREFABS[line.prefab];
  if (!parts) {
    console.warn(`Scenery prefab ignored: unknown prefab "${line.prefab}"`);
    return [];
  }
  return parts.map((part) => buildPrefabItem(part, line));
}

export function getSceneryItems(level) {
  return (level.scenery ?? []).flatMap((item) => (isPrefabLine(item) ? expandPrefabLine(item) : [item]));
}

export function getSolidSceneryItems(level) {
  return getSceneryItems(level).filter((item) => item.solid);
}
