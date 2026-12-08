import { tower } from '../data/nitaara.data';
import {
  boundsCentre,
  floorBands,
  floorBoundaries,
  normalizeFootprint,
  polygonArea,
  type FloorBand,
  type FloorSpec,
  type Vec2,
} from './towerGeometry';
import {
  CORE_OUTLINE_PX,
  ESTIMATED_PLATE_AREA,
  PODIUM_OUTLINE_PX,
  TERRACE_PAVILION_PX,
  TOWER_OUTLINE_PX,
} from './footprint';

export type TowerSpec = {
  /** selectable residential floors; floor index i is floor number i + 1 */
  totalFloors: number;
  footprint: Vec2[];
  podium: Vec2[];
  core: Vec2[];
  pavilion: Vec2[];
  /** how far the copper core rises above the terrace level */
  crownHeight: number;
  podiumHeight: number;
  floor: FloorSpec;
  /** relative to the top of the podium */
  boundaries: number[];
  bands: FloorBand[];
  slabThickness: number;
};

type TowerInput = { totalFloors: number | null };

const TYPICAL_HEIGHT = 3.1;
const PODIUM_HEIGHT = 4.5;
const TERRACE_HEIGHT = 3.5;

export function buildTowerSpec(input: TowerInput = tower): TowerSpec {
  const { totalFloors } = input;
  if (totalFloors == null) {
    throw new Error('tower.totalFloors is not confirmed - the 3D tower must not render a floor count');
  }

  const centre = boundsCentre(TOWER_OUTLINE_PX);
  const pxArea = Math.abs(polygonArea(normalizeFootprint(TOWER_OUTLINE_PX, { centre, scale: 1 })));
  const scale = Math.sqrt(ESTIMATED_PLATE_AREA / pxArea);

  const floor: FloorSpec = {
    totalFloors,
    typicalHeight: TYPICAL_HEIGHT,
    groundHeight: TYPICAL_HEIGHT,
    terraceHeight: TERRACE_HEIGHT,
  };
  const boundaries = floorBoundaries(floor);

  return {
    totalFloors,
    footprint: normalizeFootprint(TOWER_OUTLINE_PX, { centre, scale }),
    podium: normalizeFootprint(PODIUM_OUTLINE_PX, { centre, scale }),
    core: normalizeFootprint(CORE_OUTLINE_PX, { centre, scale }),
    pavilion: normalizeFootprint(TERRACE_PAVILION_PX, { centre, scale }),
    crownHeight: 3,
    podiumHeight: PODIUM_HEIGHT,
    floor,
    boundaries,
    bands: floorBands(boundaries, totalFloors),
    slabThickness: 0.35,
  };
}

export function towerHeight(spec: TowerSpec): number {
  return spec.podiumHeight + spec.boundaries[spec.boundaries.length - 1];
}
