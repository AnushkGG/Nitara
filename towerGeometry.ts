// src/three/towerGeometry.ts
// Pure, framework-free geometry helpers. No three.js import, so it can be unit-tested in Node.
// Units are abstract "tower units" (1 unit ~ nothing in particular). Do NOT present them as metres
// unless tower.heightMeters has been confirmed by the builder / RERA.

export type Vec2 = { x: number; y: number };

export type CrossSpec = {
  /** total span of the plan along X (tip of one arm to tip of the opposite arm) */
  spanX: number;
  /** total span along Z */
  spanZ: number;
  /** arm thickness of the arm that runs along X (measured across Z) */
  armWidthX: number;
  /** arm thickness of the arm that runs along Z (measured across X) */
  armWidthZ: number;
};

/** 12-vertex plus-shaped footprint, counter-clockwise, centred on the origin. */
export function crossFootprint(s: CrossSpec): Vec2[] {
  const { spanX, spanZ, armWidthX, armWidthZ } = s;
  if (armWidthX >= spanZ || armWidthZ >= spanX) throw new Error("arm width must be smaller than the opposite span");
  const hx = spanX / 2, hz = spanZ / 2, ax = armWidthZ / 2, az = armWidthX / 2;
  return [
    { x: ax, y: -hz }, { x: ax, y: -az }, { x: hx, y: -az }, { x: hx, y: az },
    { x: ax, y: az }, { x: ax, y: hz }, { x: -ax, y: hz }, { x: -ax, y: az },
    { x: -hx, y: az }, { x: -hx, y: -az }, { x: -ax, y: -az }, { x: -ax, y: -hz },
  ];
}

export function polygonArea(p: Vec2[]): number {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    a += p[i].x * p[j].y - p[j].x * p[i].y;
  }
  return a / 2;
}

export type FloorSpec = {
  totalFloors: number;          // from tower.totalFloors (must be confirmed first)
  typicalHeight: number;        // height of a typical floor, abstract units
  groundHeight: number;         // ground floor / lobby is usually taller
  groundFloors?: number;        // how many "ground-type" levels (default 1)
  terraceHeight?: number;       // top terrace / amenity level, 0 if none
};

/** Cumulative boundaries: boundaries[i] is the bottom of floor i (0-based), last entry = top of building. */
export function floorBoundaries(f: FloorSpec): number[] {
  const g = f.groundFloors ?? 1;
  if (!Number.isInteger(f.totalFloors) || f.totalFloors < 1) throw new Error("totalFloors must be a positive integer");
  const out = [0];
  for (let i = 0; i < f.totalFloors; i++) out.push(out[i] + (i < g ? f.groundHeight : f.typicalHeight));
  if (f.terraceHeight) out.push(out[out.length - 1] + f.terraceHeight);
  return out;
}

/** Maps a hit height (y, in tower units) to a 0-based floor index; null if outside the building. */
export function floorFromY(y: number, boundaries: number[], totalFloors: number): number | null {
  if (y < 0 || y >= boundaries[boundaries.length - 1]) return null;
  let lo = 0, hi = boundaries.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (boundaries[mid] <= y) lo = mid; else hi = mid - 1;
  }
  return lo < totalFloors ? lo : null; // null when the hit is on the terrace level above the last floor
}
