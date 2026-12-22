const BEAMS_WIDTH = 288;
const BEAMS_HEIGHT = 252;
const ROW_HEIGHT = 3;
const BASE_HALF_WIDTH = 2;
const GROWTH_PER_ROW = 0.28;

const BEAMS = [
  { x: 36, slant: 0.25, color: 'rgba(255, 79, 216, 0.14)' },
  { x: 132, slant: -0.28, color: 'rgba(150, 255, 60, 0.11)' },
  { x: 222, slant: 0.15, color: 'rgba(168, 91, 255, 0.14)' },
];

function beamRects({ x, slant, color }) {
  const rowCount = BEAMS_HEIGHT / ROW_HEIGHT;
  return Array.from({ length: rowCount }, (_, row) => {
    const rowsFromBottom = rowCount - 1 - row;
    const halfWidth = Math.round(BASE_HALF_WIDTH + rowsFromBottom * GROWTH_PER_ROW);
    const centerX = Math.round(x + rowsFromBottom * ROW_HEIGHT * slant);
    return [centerX - halfWidth, row * ROW_HEIGHT, halfWidth * 2, ROW_HEIGHT, color];
  });
}

export const SEARCH_BEAM_SPRITES = {
  searchBeams: { width: BEAMS_WIDTH, height: BEAMS_HEIGHT, rects: BEAMS.flatMap(beamRects) },
};
