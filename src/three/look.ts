export type Look = "day";

/** Golden-hour palette shared with the site tokens: warm haze, teal sky, charcoal ground. */
export const sceneTone = {
  zenith: "#24507a",
  horizon: "#ffb067",
  haze: "#f0b48a",
  fog: "#f0b48a",
  ground: "#5a6844",
  lawn: "#3e6a38",
  road: "#4c4b49",
  walk: "#cfc6b6",
  curb: "#e4dccb",
  shrub: "#4d6844",
  canopyA: "#3e6846",
  canopyB: "#6d7c48",
  canopyC: "#2f5a40",
  trunk: "#6b4e3a",
  stone: "#d4cdc0",
  lobby: "#7f97a6",
  copper: "#c56a38",
  car: "#2c2b29",
};

export const hdri: Record<Look, string> = {
  day: "/assets/hdri/day.hdr",
};

export const lookLight: Record<
  Look,
  {
    exposure: number;
    env: number;
    hemi: [string, string, number];
    sun: { pos: [number, number, number]; color: string; intensity: number };
    fill: { pos: [number, number, number]; color: string; intensity: number };
    ground: string;
    fog: string;
  }
> = {
  day: {
    exposure: 1.02,
    env: 0.35,
    hemi: ["#8eb4d4", "#c4845a", 0.45],
    sun: { pos: [-1.35, 0.22, 0.2], color: "#ffb067", intensity: 2.5 },
    fill: { pos: [0.55, 0.85, -0.35], color: "#7ea0c4", intensity: 0.42 },
    ground: sceneTone.ground,
    fog: sceneTone.fog,
  },
};
