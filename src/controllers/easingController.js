export function getProgress(elapsed, seconds) {
  if (seconds <= 0) {
    return 1;
  }
  return Math.min(1, elapsed / seconds);
}

export function getFrameRatio(rate, delta) {
  return 1 - Math.exp(-rate * delta);
}

export function smoothStep(ratio) {
  return ratio * ratio * (3 - 2 * ratio);
}

export function lerp(from, to, ratio) {
  return from * (1 - ratio) + to * ratio;
}

export function moveToward(current, target, maxStep) {
  if (Math.abs(target - current) <= maxStep) {
    return target;
  }
  return current + Math.sign(target - current) * maxStep;
}
