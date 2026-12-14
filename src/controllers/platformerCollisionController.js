export function getBoxLeft(box) {
  return box.x - box.width / 2;
}

export function getBoxRight(box) {
  return box.x + box.width / 2;
}

export function getBoxTop(box) {
  return box.y + box.height;
}

export function doBoxesOverlap(first, second) {
  return (
    getBoxLeft(first) < getBoxRight(second) &&
    getBoxRight(first) > getBoxLeft(second) &&
    first.y < getBoxTop(second) &&
    getBoxTop(first) > second.y
  );
}
