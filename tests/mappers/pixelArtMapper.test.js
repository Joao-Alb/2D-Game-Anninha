import { describe, it, expect } from 'vitest';
import { toPixelDrawing } from '../../src/mappers/pixelArtMapper.js';
import { PixelDrawing } from '../../src/models/pixelDrawing.js';

const PALETTE = { a: '#111111', b: '#222222' };

describe('toPixelDrawing from a grid', () => {
  it('merges neighbouring pixels of the same color into one rectangle', () => {
    const drawing = toPixelDrawing({ palette: PALETTE, grid: ['aab'] });
    expect(drawing).toBeInstanceOf(PixelDrawing);
    expect(drawing.rects).toHaveLength(2);
    expect(drawing.rects[0]).toMatchObject({ x: 0, y: 0, width: 2, height: 1, color: '#111111' });
    expect(drawing.rects[1]).toMatchObject({ x: 2, y: 0, width: 1, height: 1, color: '#222222' });
  });

  it('uses the longest row as width and the number of rows as height', () => {
    const drawing = toPixelDrawing({ palette: PALETTE, grid: ['a', 'aaa', 'aa'] });
    expect(drawing.width).toBe(3);
    expect(drawing.height).toBe(3);
  });

  it('leaves transparent and unknown characters empty', () => {
    const drawing = toPixelDrawing({ palette: PALETTE, grid: ['.a?b'] });
    expect(drawing.rects.map((rect) => rect.x)).toEqual([1, 3]);
  });

  it('returns an empty drawing for an empty grid', () => {
    const drawing = toPixelDrawing({ palette: PALETTE, grid: [] });
    expect(drawing.width).toBe(0);
    expect(drawing.height).toBe(0);
    expect(drawing.rects).toEqual([]);
  });

  it('lets a palette override replace the colors', () => {
    const drawing = toPixelDrawing({ palette: PALETTE, grid: ['a'] }, {}, { a: '#ffffff' });
    expect(drawing.rects[0].color).toBe('#ffffff');
  });
});

describe('toPixelDrawing from rectangles', () => {
  it('turns each rectangle list item into a pixel rectangle', () => {
    const drawing = toPixelDrawing({ width: 10, height: 4, rects: [[1, 2, 3, 1, '#abcdef']] });
    expect(drawing.width).toBe(10);
    expect(drawing.height).toBe(4);
    expect(drawing.rects[0]).toMatchObject({ x: 1, y: 2, width: 3, height: 1, color: '#abcdef' });
  });
});

describe('toPixelDrawing from parts', () => {
  const library = {
    dot: { palette: PALETTE, grid: ['a'] },
    bar: { width: 4, height: 1, rects: [[0, 0, 4, 1, '#333333']] },
  };

  it('places each part at its offset', () => {
    const drawing = toPixelDrawing(
      { width: 20, height: 20, parts: [{ sprite: 'dot', x: 5, y: 6 }, { sprite: 'bar', x: 1, y: 2 }] },
      library,
    );
    expect(drawing.width).toBe(20);
    expect(drawing.rects[0]).toMatchObject({ x: 5, y: 6, color: '#111111' });
    expect(drawing.rects[1]).toMatchObject({ x: 1, y: 2, width: 4 });
  });

  it('applies the composite palette to every grid part', () => {
    const drawing = toPixelDrawing(
      { width: 4, height: 4, palette: { a: '#999999' }, parts: [{ sprite: 'dot', x: 0, y: 0 }] },
      library,
    );
    expect(drawing.rects[0].color).toBe('#999999');
  });

  it('returns no rectangles when there are no parts', () => {
    const drawing = toPixelDrawing({ width: 4, height: 4, parts: [] }, library);
    expect(drawing.rects).toEqual([]);
  });
});
