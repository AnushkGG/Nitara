// Traced from public/assets/nitaara/floorplan/master-plan.jpg — see docs/footprint.md.
// Image pixels, x right / y down.

export const TOWER_OUTLINE_PX: [number, number][] = [
  [143, 143], [403, 143], [403, 189], [464, 189], [464, 246], [521, 246], [521, 227], [589, 227],
  [589, 285], [859, 285], [859, 451], [570, 451], [570, 428], [467, 428], [467, 451], [373, 451],
  [373, 474], [143, 474], [143, 331], [266, 331], [266, 270], [143, 270],
];

export const PODIUM_OUTLINE_PX: [number, number][] = [
  [143, 30], [530, 128], [830, 178], [860, 225], [860, 478], [143, 478],
];

/** Fire-stair column behind the north façade — the copper vertical feature in the builder's render. */
export const CORE_OUTLINE_PX: [number, number][] = [
  [521, 227], [589, 227], [589, 428], [521, 428],
];

/** Sky-terrace pavilion (gym / co-working) over the core; position illustrative. */
export const TERRACE_PAVILION_PX: [number, number][] = [
  [403, 246], [521, 246], [521, 428], [403, 428],
];

/** Estimated gross plate area (m²) used only to give the model believable proportions. Not displayed. */
export const ESTIMATED_PLATE_AREA = 480;

/** North arrow on the plan, clockwise from page-up. */
export const PLAN_NORTH_DEG = 40;
