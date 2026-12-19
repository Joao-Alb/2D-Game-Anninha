const ROOF_HEIGHT = 3;
const ROOF_OVERHANG = 1;
const WINDOW_SIZE = 2;
const WINDOW_COLOR = '#ffd98a';
const WINDOW_MARGIN = 2;
const WINDOW_TOP_GAP = 2;
const WALL_SINK = 3;

export function distantHouseRects({ x, baseY, width, height, wall, roof }) {
  const top = baseY - height;
  return [
    [x, top, width, height + WALL_SINK, wall],
    [x - ROOF_OVERHANG, top - ROOF_HEIGHT, width + ROOF_OVERHANG * 2, ROOF_HEIGHT, roof],
    [x + WINDOW_MARGIN, top + WINDOW_TOP_GAP, WINDOW_SIZE, WINDOW_SIZE, WINDOW_COLOR],
    [x + width - WINDOW_MARGIN - WINDOW_SIZE, top + WINDOW_TOP_GAP, WINDOW_SIZE, WINDOW_SIZE, WINDOW_COLOR],
  ];
}
