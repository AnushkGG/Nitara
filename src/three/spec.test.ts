import { describe, expect, it } from 'vitest';
import { tower } from '../data/nitaara.data';
import { buildTowerSpec, towerHeight } from './spec';
import { polygonArea } from './towerGeometry';
import { ESTIMATED_PLATE_AREA } from './footprint';

describe('buildTowerSpec', () => {
  it('uses tower.totalFloors from the data file', () => {
    const spec = buildTowerSpec();
    expect(spec.totalFloors).toBe(tower.totalFloors);
    expect(spec.bands).toHaveLength(tower.totalFloors);
  });

  it('throws when the floor count is not confirmed', () => {
    expect(() => buildTowerSpec({ totalFloors: null })).toThrow(/not confirmed/);
  });

  it('changing the floor count changes bands and height', () => {
    const a = buildTowerSpec({ totalFloors: 12 });
    const b = buildTowerSpec({ totalFloors: 30 });
    expect(a.bands).toHaveLength(12);
    expect(b.bands).toHaveLength(30);
    expect(towerHeight(b)).toBeGreaterThan(towerHeight(a));
  });

  it('scales the traced plate to the estimated area and keeps it counter-clockwise', () => {
    const { footprint } = buildTowerSpec();
    expect(polygonArea(footprint)).toBeCloseTo(ESTIMATED_PLATE_AREA, 6);
  });

  it('keeps the plan proportion measured in docs/footprint.md (~2.16 : 1)', () => {
    const { footprint } = buildTowerSpec();
    const xs = footprint.map((p) => p.x), ys = footprint.map((p) => p.y);
    const ratio = (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys));
    expect(ratio).toBeCloseTo(716 / 331, 2);
  });
});
