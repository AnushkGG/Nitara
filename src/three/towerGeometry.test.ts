import { describe, expect, it } from 'vitest';
import {
  crossFootprint,
  floorBands,
  floorBoundaries,
  floorFromY,
  normalizeFootprint,
  offsetPolygon,
  polygonArea,
  polygonEdges,
} from './towerGeometry';

describe('crossFootprint', () => {
  const p = crossFootprint({ spanX: 40, spanZ: 40, armWidthX: 12, armWidthZ: 12 });

  it('has 12 vertices and the plus-sign area, counter-clockwise', () => {
    expect(p).toHaveLength(12);
    expect(Math.abs(polygonArea(p))).toBe(2 * 40 * 12 - 12 * 12);
    expect(polygonArea(p)).toBeGreaterThan(0);
  });

  it('rejects arms wider than the opposite span', () => {
    expect(() => crossFootprint({ spanX: 10, spanZ: 10, armWidthX: 10, armWidthZ: 4 })).toThrow();
  });
});

describe('floorBoundaries / floorFromY', () => {
  const spec = { totalFloors: 20, typicalHeight: 3, groundHeight: 5, terraceHeight: 4 };
  const b = floorBoundaries(spec);

  it('has one boundary per floor plus terrace and top', () => {
    expect(b).toHaveLength(22);
    expect(b[1]).toBe(5);
  });

  it('maps known heights to floors', () => {
    expect(floorFromY(0, b, 20)).toBe(0);
    expect(floorFromY(4.99, b, 20)).toBe(0);
    expect(floorFromY(5, b, 20)).toBe(1);
    expect(floorFromY(5 + 19 * 3 - 0.01, b, 20)).toBe(19);
  });

  it('returns null for terrace and out-of-range heights', () => {
    expect(floorFromY(5 + 19 * 3 + 0.5, b, 20)).toBeNull();
    expect(floorFromY(-1, b, 20)).toBeNull();
    expect(floorFromY(b[b.length - 1], b, 20)).toBeNull();
  });

  it('maps sampled heights monotonically and covers every floor exactly once', () => {
    let last = -1;
    const seen = new Set<number>();
    for (let y = 0; y < b[b.length - 2]; y += 0.1) {
      const f = floorFromY(y, b, 20);
      expect(f).not.toBeNull();
      expect(f!).toBeGreaterThanOrEqual(last);
      last = f!;
      seen.add(f!);
    }
    expect(seen.size).toBe(20);
  });

  it('rejects non-positive or fractional floor counts', () => {
    expect(() => floorBoundaries({ ...spec, totalFloors: 0 })).toThrow();
    expect(() => floorBoundaries({ ...spec, totalFloors: 2.5 })).toThrow();
  });

  it('keeps boundaries strictly increasing', () => {
    for (let i = 1; i < b.length; i++) expect(b[i]).toBeGreaterThan(b[i - 1]);
  });
});

describe('floorBands', () => {
  it.each([1, 12, 25, 40])('%i floors produce exactly that many contiguous bands', (n) => {
    const b = floorBoundaries({ totalFloors: n, typicalHeight: 3.1, groundHeight: 3.1, terraceHeight: 3.5 });
    const bands = floorBands(b, n);
    expect(bands).toHaveLength(n);
    bands.forEach((band, i) => {
      expect(band.index).toBe(i);
      expect(floorFromY((band.y0 + band.y1) / 2, b, n)).toBe(i);
      if (i > 0) expect(band.y0).toBe(bands[i - 1].y1);
    });
  });
});

describe('normalizeFootprint', () => {
  const imageSquare: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];

  it('centres, scales and returns counter-clockwise points', () => {
    const p = normalizeFootprint(imageSquare, { scale: 2 });
    expect(polygonArea(p)).toBe(400);
    const xs = p.map((v) => v.x), ys = p.map((v) => v.y);
    expect(Math.min(...xs)).toBe(-10);
    expect(Math.max(...ys)).toBe(10);
  });

  it('honours an external centre', () => {
    const p = normalizeFootprint(imageSquare, { centre: { x: 0, y: 0 }, scale: 1 });
    expect(Math.max(...p.map((v) => v.x))).toBe(10);
    expect(Math.min(...p.map((v) => v.y))).toBe(-10);
  });
});

describe('offsetPolygon / polygonEdges', () => {
  const square = normalizeFootprint([[0, 0], [10, 0], [10, 10], [0, 10]], { scale: 1 });

  it('grows and shrinks a square by the offset on every side', () => {
    expect(polygonArea(offsetPolygon(square, 1))).toBeCloseTo(144);
    expect(polygonArea(offsetPolygon(square, -1))).toBeCloseTo(64);
  });

  it('keeps concave corners mitred (plus sign grows by perimeter × d)', () => {
    const plus = crossFootprint({ spanX: 40, spanZ: 40, armWidthX: 12, armWidthZ: 12 });
    const perimeter = polygonEdges(plus).reduce((s, e) => s + e.length, 0);
    const grown = polygonArea(offsetPolygon(plus, 0.5));
    // rectilinear: area + perimeter·d + (convex − concave corners)·d², with 8 convex and 4 concave corners
    expect(grown).toBeCloseTo(polygonArea(plus) + perimeter * 0.5 + 4 * 0.25);
  });

  it('reports edge lengths that sum to the perimeter', () => {
    expect(polygonEdges(square).reduce((s, e) => s + e.length, 0)).toBeCloseTo(40);
  });
});
