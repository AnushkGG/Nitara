import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';
import { offsetPolygon, polygonEdges, type Vec2 } from './towerGeometry';
import type { TowerSpec } from './spec';

/** Shape space (x right, y up) → world: x stays, y becomes −Z, extrusion runs up +Y from 0. */
function extrude(pts: Vec2[], depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, p.y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
}

type Placement = { x: number; y: number; z: number; ry?: number; sx?: number; sy?: number; sz?: number };

function Instances({
  geometry,
  material,
  items,
  name,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: Placement[];
  name: string;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    items.forEach((it, i) => {
      q.setFromAxisAngle(up, it.ry ?? 0);
      m.compose(
        new THREE.Vector3(it.x, it.y, it.z),
        q,
        new THREE.Vector3(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1),
      );
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh
      key={items.length}
      ref={ref}
      name={name}
      args={[geometry, material, items.length]}
      castShadow
      receiveShadow
    />
  );
}

type PickHandlers = Pick<ThreeElements['mesh'], 'onPointerMove' | 'onPointerOut' | 'onClick'>;

/**
 * One invisible prism over all residential floors. Hits are converted to floors with floorFromY, so picking
 * stays exact for any floor count instead of relying on per-floor meshes.
 */
export function PickVolume({ spec, ...handlers }: { spec: TowerSpec } & PickHandlers) {
  const roof = spec.boundaries[spec.totalFloors];
  const geometry = useMemo(() => extrude(offsetPolygon(spec.footprint, 0.5), roof), [spec, roof]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh name="pick-volume" geometry={geometry} position-y={spec.podiumHeight} {...handlers}>
      <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
    </mesh>
  );
}

export function FloorHighlight({ spec, index }: { spec: TowerSpec; index: number | null }) {
  const geometry = useMemo(() => extrude(offsetPolygon(spec.footprint, 0.45), 1), [spec]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  if (index == null) return null;
  const band = spec.bands[index];

  return (
    <mesh
      name="floor-highlight"
      geometry={geometry}
      position-y={spec.podiumHeight + band.y0}
      scale-y={band.y1 - band.y0}
      renderOrder={2}
    >
      <meshStandardMaterial
        color="#c59b3c"
        emissive="#c59b3c"
        emissiveIntensity={0.9}
        transparent
        opacity={0.55}
        depthWrite={false}
      />
    </mesh>
  );
}

export function Tower({ spec }: { spec: TowerSpec }) {
  const { boundaries, totalFloors, podiumHeight: base, slabThickness: slab } = spec;
  const roof = boundaries[totalFloors];
  const terrace = boundaries[boundaries.length - 1] - roof;

  const geo = useMemo(
    () => ({
      podium: extrude(spec.podium, base),
      garden: extrude(offsetPolygon(spec.podium, -0.4), 0.15),
      glass: extrude(offsetPolygon(spec.footprint, -0.3), 1),
      slab: extrude(offsetPolygon(spec.footprint, 0.2), slab),
      core: extrude(offsetPolygon(spec.core, 0.15), roof + terrace + spec.crownHeight),
      pavilion: extrude(spec.pavilion, Math.max(terrace - 0.2, 0.5)),
      box: new THREE.BoxGeometry(1, 1, 1),
    }),
    [spec, base, slab, roof, terrace],
  );

  const mat = useMemo(
    () => ({
      glass: new THREE.MeshStandardMaterial({ color: '#33444f', roughness: 0.18, metalness: 0.45 }),
      frame: new THREE.MeshStandardMaterial({ color: '#f2eee7', roughness: 0.65 }),
      copper: new THREE.MeshStandardMaterial({ color: '#b5643a', roughness: 0.45, metalness: 0.35 }),
      podium: new THREE.MeshStandardMaterial({ color: '#d6cfc2', roughness: 0.85 }),
      garden: new THREE.MeshStandardMaterial({ color: '#61804a', roughness: 0.95 }),
      pavilion: new THREE.MeshStandardMaterial({ color: '#5b6f7c', roughness: 0.25, metalness: 0.3 }),
    }),
    [],
  );

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
    },
    [geo],
  );
  useEffect(
    () => () => {
      Object.values(mat).forEach((m) => m.dispose());
    },
    [mat],
  );

  const placements = useMemo(() => {
    const glass: Placement[] = spec.bands.map((b) => ({
      x: 0,
      y: base + b.y0 + slab,
      z: 0,
      sy: b.y1 - b.y0 - slab,
    }));
    const slabs: Placement[] = boundaries.slice(0, totalFloors + 1).map((y) => ({ x: 0, y: base + y, z: 0 }));

    const shaftHeight = roof + slab;
    const finLine = offsetPolygon(spec.footprint, -0.12);
    const fins: Placement[] = [];
    for (const e of polygonEdges(finLine)) {
      const count = Math.max(1, Math.round(e.length / 1.8));
      const dx = Math.cos(e.angle), dy = Math.sin(e.angle);
      for (let k = 0; k < count; k++) {
        const t = ((k + 0.5) / count - 0.5) * e.length;
        fins.push({
          x: e.mid.x + dx * t,
          y: base + shaftHeight / 2,
          z: -(e.mid.y + dy * t),
          ry: e.angle,
          sx: 0.1,
          sy: shaftHeight,
          sz: 0.35,
        });
      }
    }

    const columns: Placement[] = offsetPolygon(spec.footprint, 0.05).map((p, i) => ({
      x: p.x,
      y: base + shaftHeight / 2,
      z: -p.y,
      ry: polygonEdges(spec.footprint)[i].angle,
      sx: 0.5,
      sy: shaftHeight,
      sz: 0.5,
    }));

    const parapetHeight = 1.1;
    const parapet: Placement[] = polygonEdges(offsetPolygon(spec.footprint, 0.1)).map((e) => ({
      x: e.mid.x,
      y: base + roof + slab + parapetHeight / 2,
      z: -e.mid.y,
      ry: e.angle,
      sx: e.length,
      sy: parapetHeight,
      sz: 0.2,
    }));

    return { glass, slabs, fins, columns, parapet };
  }, [spec, base, slab, roof, boundaries, totalFloors]);

  return (
    <group name="tower">
      <mesh geometry={geo.podium} material={mat.podium} receiveShadow castShadow />
      <mesh geometry={geo.garden} material={mat.garden} position-y={base} receiveShadow />
      <Instances name="floor-glass" geometry={geo.glass} material={mat.glass} items={placements.glass} />
      <Instances name="floor-slabs" geometry={geo.slab} material={mat.frame} items={placements.slabs} />
      <Instances name="mullions" geometry={geo.box} material={mat.frame} items={placements.fins} />
      <Instances name="columns" geometry={geo.box} material={mat.frame} items={placements.columns} />
      <Instances name="parapet" geometry={geo.box} material={mat.frame} items={placements.parapet} />
      <mesh geometry={geo.core} material={mat.copper} position-y={base} castShadow />
      <mesh geometry={geo.pavilion} material={mat.pavilion} position-y={base + roof + slab} castShadow />
    </group>
  );
}
