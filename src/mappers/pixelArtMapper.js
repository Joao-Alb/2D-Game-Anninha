import { PixelRect } from '../models/pixelRect.js';
import { PixelDrawing } from '../models/pixelDrawing.js';

const TRANSPARENT_GLYPH = '.';

function toPixelRect(x, y, width, height, color) {
  const rect = new PixelRect();
  rect.x = x;
  rect.y = y;
  rect.width = width;
  rect.height = height;
  rect.color = color;
  return rect;
}

function findRunEnd(rowText, start) {
  let end = start;
  while (end < rowText.length && rowText[end] === rowText[start]) {
    end += 1;
  }
  return end;
}

function isPainted(glyph, palette) {
  return glyph !== TRANSPARENT_GLYPH && palette[glyph] !== undefined;
}

function gridRowToRects(rowText, rowIndex, palette) {
  const rects = [];
  let start = 0;
  while (start < rowText.length) {
    const end = findRunEnd(rowText, start);
    if (isPainted(rowText[start], palette)) {
      rects.push(toPixelRect(start, rowIndex, end - start, 1, palette[rowText[start]]));
    }
    start = end;
  }
  return rects;
}

function gridToDrawing(definition, paletteOverride) {
  const palette = { ...definition.palette, ...paletteOverride };
  const drawing = new PixelDrawing();
  drawing.width = Math.max(0, ...definition.grid.map((rowText) => rowText.length));
  drawing.height = definition.grid.length;
  drawing.rects = definition.grid.flatMap((rowText, rowIndex) => gridRowToRects(rowText, rowIndex, palette));
  return drawing;
}

function rectsToDrawing(definition) {
  const drawing = new PixelDrawing();
  drawing.width = definition.width;
  drawing.height = definition.height;
  drawing.rects = definition.rects.map(([x, y, width, height, color]) => toPixelRect(x, y, width, height, color));
  return drawing;
}

function moveRect(rect, offsetX, offsetY) {
  return toPixelRect(rect.x + offsetX, rect.y + offsetY, rect.width, rect.height, rect.color);
}

function partsToDrawing(definition, library) {
  const drawing = new PixelDrawing();
  drawing.width = definition.width;
  drawing.height = definition.height;
  definition.parts.forEach((part) => {
    const partDrawing = toPixelDrawing(library[part.sprite], library, definition.palette);
    drawing.rects.push(...partDrawing.rects.map((rect) => moveRect(rect, part.x, part.y)));
  });
  return drawing;
}

export function toPixelDrawing(definition, library = {}, paletteOverride = {}) {
  if (definition.grid !== undefined) {
    return gridToDrawing(definition, paletteOverride);
  }
  if (definition.parts !== undefined) {
    return partsToDrawing(definition, library);
  }
  return rectsToDrawing(definition);
}
