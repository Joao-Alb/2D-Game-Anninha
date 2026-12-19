const ROW_HEIGHT = 1;
const HALF = 2;
const PIXEL_CENTER = 0.5;
const FIRST_BAND_INDEX = 0;

function ellipseRowSpans(centerX, centerY, radiusX, radiusY) {
  return Array.from({ length: radiusY * HALF }, (_, row) => {
    const offset = (row + PIXEL_CENTER - radiusY) / radiusY;
    const halfWidth = Math.round(radiusX * Math.sqrt(1 - offset * offset));
    return { x: centerX - halfWidth, y: centerY - radiusY + row, width: halfWidth * HALF };
  });
}

export function ellipseRects(centerX, centerY, radiusX, radiusY, color) {
  return ellipseRowSpans(centerX, centerY, radiusX, radiusY).map(({ x, y, width }) => [x, y, width, ROW_HEIGHT, color]);
}

function clampBandIndex(bandIndex, bandCount) {
  return Math.min(Math.max(bandIndex, FIRST_BAND_INDEX), bandCount - 1);
}

export function bandedEllipseRects(centerX, centerY, radiusX, radiusY, bands) {
  return ellipseRowSpans(centerX, centerY, radiusX, radiusY).map(({ x, y, width }) => {
    const bandIndex = Math.floor(((y - bands.top) * bands.colors.length) / bands.height);
    const color = bands.colors[clampBandIndex(bandIndex, bands.colors.length)];
    return [x, y, width, ROW_HEIGHT, color];
  });
}

const OUTLINE_THICKNESS = 1;
const OUTLINE_GROWTH = OUTLINE_THICKNESS * HALF;

export function outlinedRect(x, y, width, height, fill, outline) {
  return [
    [x - OUTLINE_THICKNESS, y - OUTLINE_THICKNESS, width + OUTLINE_GROWTH, height + OUTLINE_GROWTH, outline],
    [x, y, width, height, fill],
  ];
}
