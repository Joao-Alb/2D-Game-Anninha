import { outlinedRect } from './shapeRects.js';

const TRIM = '#fbf3e4';
const TRIM_SHADE = '#d8cfe0';
const GLASS = '#ffd98a';
const FRAME_DARK = '#3a2a3e';

const HOUSE_WIDTH = 72;
const ROOF_ROW_HEIGHT = 4;
const ROOF_ROW_INSETS = [15, 8, 0];
const ROOF_HEIGHT = ROOF_ROW_HEIGHT * ROOF_ROW_INSETS.length;
const EAVE_HEIGHT = 2;
const FLOOR_HEIGHT = 34;
const FOUNDATION_HEIGHT = 6;
const CORNER_TRIM_WIDTH = 2;
const WINDOW = { width: 14, height: 16, marginTop: 8, mullionWidth: 2, sillHeight: 2, sillOverhang: 2 };
const SHUTTER = { width: 4, gap: 1 };
const WINDOW_XS = [8, 50];
const DOOR = { x: 29, width: 14, height: 26, topInset: 2 };
const AWNING = { y: 14, height: 8, stripeWidth: 6 };
const SHOP_WINDOW = { x: 8, y: 26, width: 34, height: 20 };
const SHOP_DOOR_X = 50;
const SHOP_MULLION = { x: 24, width: 2 };

function roofRects({ roof, roofLight }) {
  const rows = ROOF_ROW_INSETS.map((inset, index) => {
    const color = index === 0 ? roofLight : roof;
    return [inset, index * ROOF_ROW_HEIGHT, HOUSE_WIDTH - inset * 2, ROOF_ROW_HEIGHT, color];
  });
  return [...rows, [0, ROOF_HEIGHT, HOUSE_WIDTH, EAVE_HEIGHT, FRAME_DARK]];
}

function wallRects({ wall, shade }, height) {
  const top = ROOF_HEIGHT + EAVE_HEIGHT;
  return [
    [0, top, HOUSE_WIDTH, height - top, wall],
    [0, height - FOUNDATION_HEIGHT, HOUSE_WIDTH, FOUNDATION_HEIGHT, shade],
    [0, top, CORNER_TRIM_WIDTH, height - top, TRIM],
    [HOUSE_WIDTH - CORNER_TRIM_WIDTH, top, CORNER_TRIM_WIDTH, height - top, TRIM],
  ];
}

function shutteredWindowRects(x, y, shutter) {
  return [
    [x - SHUTTER.width - SHUTTER.gap, y, SHUTTER.width, WINDOW.height, shutter],
    [x + WINDOW.width + SHUTTER.gap, y, SHUTTER.width, WINDOW.height, shutter],
    ...outlinedRect(x, y, WINDOW.width, WINDOW.height, GLASS, TRIM),
    [x + (WINDOW.width - WINDOW.mullionWidth) / 2, y, WINDOW.mullionWidth, WINDOW.height, TRIM],
    [x - WINDOW.sillOverhang, y + WINDOW.height, WINDOW.width + WINDOW.sillOverhang * 2, WINDOW.sillHeight, TRIM_SHADE],
  ];
}

function houseRects(spec, floors) {
  const height = ROOF_HEIGHT + EAVE_HEIGHT + floors * FLOOR_HEIGHT + FOUNDATION_HEIGHT;
  const firstWindowY = ROOF_HEIGHT + EAVE_HEIGHT + WINDOW.marginTop;
  const windows = Array.from({ length: floors }, (_, floor) => floor).flatMap((floor) =>
    WINDOW_XS.flatMap((x) => shutteredWindowRects(x, firstWindowY + floor * FLOOR_HEIGHT, spec.shutter)),
  );
  const doorTop = height - FOUNDATION_HEIGHT - DOOR.height;
  const door = [
    ...outlinedRect(DOOR.x, doorTop, DOOR.width, DOOR.height, spec.door, TRIM),
    [DOOR.x + DOOR.width - 4, doorTop + DOOR.height / 2, 2, 2, GLASS],
  ];
  return { width: HOUSE_WIDTH, height, rects: [...wallRects(spec, height), ...roofRects(spec), ...windows, ...door] };
}

function awningRects({ awning }) {
  const stripeCount = HOUSE_WIDTH / AWNING.stripeWidth;
  return Array.from({ length: stripeCount }, (_, index) => {
    const color = awning[index % awning.length];
    return [index * AWNING.stripeWidth, AWNING.y, AWNING.stripeWidth, AWNING.height, color];
  });
}

function shopRects(spec) {
  const height = ROOF_HEIGHT + EAVE_HEIGHT + FLOOR_HEIGHT + FOUNDATION_HEIGHT + FLOOR_HEIGHT / 2;
  const doorTop = height - FOUNDATION_HEIGHT - DOOR.height;
  return {
    width: HOUSE_WIDTH,
    height,
    rects: [
      ...wallRects(spec, height),
      ...roofRects(spec),
      ...awningRects(spec),
      ...outlinedRect(SHOP_WINDOW.x, SHOP_WINDOW.y, SHOP_WINDOW.width, SHOP_WINDOW.height, GLASS, TRIM),
      [SHOP_MULLION.x, SHOP_WINDOW.y, SHOP_MULLION.width, SHOP_WINDOW.height, TRIM],
      ...outlinedRect(SHOP_DOOR_X, doorTop, DOOR.width, DOOR.height, spec.door, TRIM),
    ],
  };
}

const SALMON = { wall: '#e58a7a', shade: '#c46a5e', roof: '#8a3f4a', roofLight: '#a85a62', shutter: '#4fb3a8', door: '#5a3a5e' };
const TEAL = { wall: '#4fb3a8', shade: '#3a9288', roof: '#a85a3a', roofLight: '#c97a52', shutter: '#f3e2c4', door: '#8a3f4a' };
const LILAC = { wall: '#a98ad0', shade: '#876ab0', roof: '#6a3f6a', roofLight: '#8a5a8a', shutter: '#e9b84a', door: '#4a3a6a' };
const MUSTARD_SHOP = { wall: '#e9b84a', shade: '#c7973a', roof: '#a85a3a', roofLight: '#c97a52', awning: ['#d9483b', TRIM], door: '#6a3f2e' };
const GREEN_SHOP = { wall: '#6fbf7f', shade: '#4f9b62', roof: '#8a3f4a', roofLight: '#a85a62', awning: ['#3a6fb0', TRIM], door: '#4a3a6a' };

const ONE_FLOOR = 1;
const TWO_FLOORS = 2;

export const HOUSE_SPRITES = {
  houseSalmon: houseRects(SALMON, ONE_FLOOR),
  houseTeal: houseRects(TEAL, TWO_FLOORS),
  houseLilac: houseRects(LILAC, ONE_FLOOR),
  shopMustard: shopRects(MUSTARD_SHOP),
  shopGreen: shopRects(GREEN_SHOP),
};
