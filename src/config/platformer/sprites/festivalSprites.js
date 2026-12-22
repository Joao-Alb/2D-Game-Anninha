import { ellipseRects } from './shapeRects.js';

const OUTLINE = '#0b0b12';
const CASE_BODY = '#2e2e3c';
const CASE_LIGHT = '#454558';
const CASE_DARK = '#1e1e29';
const SILVER = '#b5bccb';
const SILVER_DARK = '#7b8296';
const PINK = '#ff4fd8';
const GREEN = '#6cff5a';
const SPEAKER_BODY = '#232033';
const SPEAKER_CONE = '#3a3d57';
const SPEAKER_DUST_CAP = '#8f98ab';

const STACK_WIDTH = 72;
const STACK_HEIGHT = 36;
const CASE_ROW_HEIGHT = 18;
const CORNER_SIZE = 3;
const SPEAKER_WIDTH = 34;
const SPEAKER_WOOFER_RADIUS = 6;

function caseRects(x, y, width, accent) {
  const height = CASE_ROW_HEIGHT;
  const right = x + width - CORNER_SIZE;
  const bottom = y + height - CORNER_SIZE;
  return [
    [x, y, width, height, OUTLINE],
    [x + 1, y + 1, width - 2, height - 2, CASE_BODY],
    [x + 1, y + 1, width - 2, 2, CASE_LIGHT],
    [x + 1, y + height - 3, width - 2, 2, CASE_DARK],
    [x + 3, y + 6, width - 6, 2, accent],
    [x + Math.floor(width / 2) - 3, y + 10, 6, 3, SILVER],
    [x + Math.floor(width / 2) - 1, y + 11, 2, 1, SILVER_DARK],
    [x, y, CORNER_SIZE, CORNER_SIZE, SILVER],
    [right, y, CORNER_SIZE, CORNER_SIZE, SILVER],
    [x, bottom, CORNER_SIZE, CORNER_SIZE, SILVER],
    [right, bottom, CORNER_SIZE, CORNER_SIZE, SILVER],
  ];
}

function flightCasesSprite(accent) {
  const rects = [
    ...caseRects(0, CASE_ROW_HEIGHT, STACK_WIDTH / 2, accent),
    ...caseRects(STACK_WIDTH / 2, CASE_ROW_HEIGHT, STACK_WIDTH / 2, accent),
    ...caseRects(6, 0, 34, accent),
    ...caseRects(42, 0, 26, accent),
  ];
  return { width: STACK_WIDTH, height: STACK_HEIGHT, rects };
}

function speakerRects(x, y, accent) {
  const centerX = x + SPEAKER_WIDTH / 2;
  const centerY = y + CASE_ROW_HEIGHT / 2;
  return [
    [x, y, SPEAKER_WIDTH, CASE_ROW_HEIGHT, OUTLINE],
    [x + 1, y + 1, SPEAKER_WIDTH - 2, CASE_ROW_HEIGHT - 2, SPEAKER_BODY],
    [x + 1, y + 1, SPEAKER_WIDTH - 2, 1, CASE_LIGHT],
    [x, y, CORNER_SIZE, CORNER_SIZE, SILVER],
    [x + SPEAKER_WIDTH - CORNER_SIZE, y, CORNER_SIZE, CORNER_SIZE, SILVER],
    ...ellipseRects(centerX, centerY, SPEAKER_WOOFER_RADIUS + 1, SPEAKER_WOOFER_RADIUS + 1, OUTLINE),
    ...ellipseRects(centerX, centerY, SPEAKER_WOOFER_RADIUS, SPEAKER_WOOFER_RADIUS, SPEAKER_CONE),
    [centerX - 2, centerY - 2, 4, 4, SPEAKER_DUST_CAP],
    [x + 2, y + CASE_ROW_HEIGHT - 3, 6, 1, accent],
  ];
}

function speakerTowerSprite(accent) {
  const columnXs = [1, 37];
  const rects = columnXs.flatMap((x) => [speakerRects(x, 0, accent), speakerRects(x, CASE_ROW_HEIGHT, accent)].flat());
  return { width: STACK_WIDTH, height: STACK_HEIGHT, rects };
}

export const FESTIVAL_SPRITES = {
  flightCasesPink: flightCasesSprite(PINK),
  flightCasesGreen: flightCasesSprite(GREEN),
  speakerTowerPink: speakerTowerSprite(PINK),
  speakerTowerGreen: speakerTowerSprite(GREEN),
};
