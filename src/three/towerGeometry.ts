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

export type NormalizeOptions = {
  /** bounding-box centre of this outline becomes the origin; defaults to the outline's own centre */
  centre?: Vec2;
  /** uniform scale applied after centring (units per input unit) */
  scale: number;
};

/**
 * Converts a traced plan outline (image pixels, x right / y down) into a counter-clockwise footprint
 * in shape space (x right / y up), centred and uniformly scaled.
 */
export function normalizeFootprint(imagePts: [number, number][], opts: NormalizeOptions): Vec2[] {
  if (imagePts.length < 3) throw new Error("footprint needs at least 3 points");
  const centre = opts.centre ?? boundsCentre(imagePts);
  const out = imagePts.map(([x, y]) => ({ x: (x - centre.x) * opts.scale, y: -(y - centre.y) * opts.scale }));
  return polygonArea(out) < 0 ? out.reverse() : out;
}

export function boundsCentre(pts: [number, number][]): Vec2 {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
}

/**
 * Mitred offset of a counter-clockwise polygon: d > 0 grows it outward, d < 0 shrinks it.
 * Only valid for small d relative to the shortest edge (no self-intersection handling).
 */
export function offsetPolygon(p: Vec2[], d: number): Vec2[] {
  const n = p.length;
  const normal = (a: Vec2, b: Vec2): Vec2 => {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    return { x: dy / len, y: -dx / len };
  };
  return p.map((cur, i) => {
    const n1 = normal(p[(i - 1 + n) % n], cur);
    const n2 = normal(cur, p[(i + 1) % n]);
    const mx = n1.x + n2.x, my = n1.y + n2.y, ml = Math.hypot(mx, my);
    const k = d / ((mx / ml) * n1.x + (my / ml) * n1.y);
    return { x: cur.x + (mx / ml) * k, y: cur.y + (my / ml) * k };
  });
}

export type Edge = { mid: Vec2; length: number; angle: number };

/** Edges of a polygon with midpoint, length and direction angle (atan2(dy, dx)). */
export function polygonEdges(p: Vec2[]): Edge[] {
  return p.map((a, i) => {
    const b = p[(i + 1) % p.length];
    return {
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      length: Math.hypot(b.x - a.x, b.y - a.y),
      angle: Math.atan2(b.y - a.y, b.x - a.x),
    };
  });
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

export type FloorBand = { index: number; y0: number; y1: number };

/** One band per selectable floor (terrace excluded), used for slabs and highlight meshes. */
export function floorBands(boundaries: number[], totalFloors: number): FloorBand[] {
  if (boundaries.length < totalFloors + 1) throw new Error("boundaries shorter than totalFloors + 1");
  return Array.from({ length: totalFloors }, (_, i) => ({ index: i, y0: boundaries[i], y1: boundaries[i + 1] }));
}
