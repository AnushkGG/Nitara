import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { PerspectiveCamera, Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { FloorHighlight, PickVolume, Tower } from './Tower';
import { towerHeight, type TowerSpec } from './spec';
import { floorFromY } from './towerGeometry';

export type CameraView = 'hero' | 'elevation' | 'plan';

export type TagPosition = { left: number; top: number };

export type TowerInteraction = {
  /** 0-based floor indices (floor number − 1) */
  hovered: number | null;
  selected: number | null;
  allowOrbit: boolean;
  onHover: (index: number | null) => void;
  onPick: (index: number) => void;
  onTagPosition: (pos: TagPosition | null) => void;
};

type Props = {
  spec: TowerSpec;
  view: CameraView;
  lowEnd: boolean;
  reducedMotion: boolean;
  interaction: TowerInteraction;
  onReady?: () => void;
};

const FOV = 32;
const PLAN_DISTANCE = 1200;
const FLY_MS = 1000;
const INTRO_MS = 2600;
const CLICK_SLOP_PX = 6;

type Shot = { pos: Vector3; target: Vector3; zoom: number };

function useShot(spec: TowerSpec, view: CameraView, selected: number | null): Shot {
  const aspect = useThree((s) => s.size.width / Math.max(s.size.height, 1));

  return useMemo(() => {
    const h = towerHeight(spec) + spec.crownHeight;
    const xs = spec.podium.map((p) => p.x), ys = spec.podium.map((p) => p.y);
    const spanX = Math.max(...xs) - Math.min(...xs);
    const spanZ = Math.max(...ys) - Math.min(...ys);
    const halfTan = Math.tan((FOV * Math.PI) / 360);
    const fitHeight = h / (2 * halfTan);
    const fitSpan = spanX / (2 * halfTan * Math.min(aspect, 1.6));
    const d = Math.max(fitHeight, fitSpan) * 1.15;
    // −Z is plan-north: the stepped east wing, the podium gardens and the copper core all face it.
    const heroDir = new Vector3(0.62, 0, -0.82).normalize();

    if (selected != null) {
      const band = spec.bands[selected];
      const y = spec.podiumHeight + (band.y0 + band.y1) / 2;
      const dist = fitSpan * 1.1;
      return {
        pos: heroDir.clone().multiplyScalar(dist).setY(y + dist * 0.18),
        target: new Vector3(0, y, 0),
        zoom: 1,
      };
    }
    if (view === 'plan') {
      // Far away and zoomed in, so the roof does not dwarf the podium; +Z offset keeps plan-north at the top.
      const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
      const cz = -(Math.max(...ys) + Math.min(...ys)) / 2;
      return {
        pos: new Vector3(cx, PLAN_DISTANCE, cz + 0.01),
        target: new Vector3(cx, 0, cz),
        zoom: (2 * PLAN_DISTANCE * halfTan) / (Math.max(spanZ, spanX / aspect) * 1.2),
      };
    }
    if (view === 'elevation') {
      return { pos: new Vector3(0, h * 0.47, -d), target: new Vector3(0, h * 0.47, 0), zoom: 1 };
    }
    // Hero leaves headroom for the site header and the bottom action pills.
    return {
      pos: heroDir.clone().multiplyScalar(d * 1.3).setY(h * 0.62),
      target: new Vector3(0, h * 0.5, 0),
      zoom: 1,
    };
  }, [spec, view, selected, aspect]);
}

function CameraRig({ shot, reducedMotion }: { shot: Shot; reducedMotion: boolean }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const invalidate = useThree((s) => s.invalidate);
  const target = useRef(new Vector3());
  const anim = useRef<{ from: Shot; to: Shot; start: number; duration: number } | null>(null);
  const first = useRef(true);

  const apply = (pos: Vector3, tgt: Vector3, zoom: number) => {
    camera.position.copy(pos);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    target.current.copy(tgt);
    if (controls) {
      controls.target.copy(tgt);
      controls.update();
    } else {
      camera.lookAt(tgt);
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      anim.current = null;
      apply(shot.pos, shot.target, shot.zoom);
      invalidate();
      return;
    }
    let from: Shot;
    let duration = FLY_MS;
    if (first.current) {
      // Landing intro: start wide and low, swing in to the hero shot.
      const swing = shot.pos.clone().applyAxisAngle(new Vector3(0, 1, 0), -0.6).multiplyScalar(1.35);
      from = { pos: swing.setY(shot.pos.y * 0.35), target: shot.target.clone().setY(shot.target.y * 0.6), zoom: 1 };
      duration = INTRO_MS;
    } else {
      from = { pos: camera.position.clone(), target: target.current.clone(), zoom: camera.zoom };
    }
    first.current = false;
    anim.current = { from, to: shot, start: performance.now(), duration };
    invalidate();
  }, [shot, reducedMotion, controls]);

  useFrame(() => {
    const a = anim.current;
    if (!a) return;
    const t = Math.min(1, (performance.now() - a.start) / a.duration);
    const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    apply(
      a.from.pos.clone().lerp(a.to.pos, k),
      a.from.target.clone().lerp(a.to.target, k),
      a.from.zoom + (a.to.zoom - a.from.zoom) * k,
    );
    if (t < 1) invalidate();
    else anim.current = null;
  });

  return null;
}

/** Projects the hovered floor's right-most façade point to screen space for the DOM floor tag. */
function TagProjector({ spec, index, onTagPosition }: { spec: TowerSpec; index: number | null; onTagPosition: Props['interaction']['onTagPosition'] }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const last = useRef<string>('');

  useFrame(() => {
    let next: TagPosition | null = null;
    if (index != null) {
      const band = spec.bands[index];
      const y = spec.podiumHeight + (band.y0 + band.y1) / 2;
      const v = new Vector3();
      let best: TagPosition | null = null;
      for (const p of spec.footprint) {
        v.set(p.x, y, -p.y).project(camera);
        const left = ((v.x + 1) / 2) * size.width;
        const top = ((1 - v.y) / 2) * size.height;
        if (!best || left > best.left) best = { left, top };
      }
      next = best && { left: Math.round(best.left + 14), top: Math.round(best.top) };
    }
    const key = next ? `${next.left},${next.top}` : '';
    if (key !== last.current) {
      last.current = key;
      onTagPosition(next);
    }
  });

  return null;
}

function DevHooks({ spec }: { spec: TowerSpec }) {
  const state = useThree();
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const w = window as unknown as Record<string, unknown>;
    w.__tower3d = {
      state,
      /** Screen point (canvas-relative CSS px) on the centre of floor index i's façade. */
      floorPoint(i: number) {
        const band = spec.bands[i];
        const y = spec.podiumHeight + (band.y0 + band.y1) / 2;
        const v = new Vector3(0, y, 0).project(state.camera);
        const rect = state.gl.domElement.getBoundingClientRect();
        return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height };
      },
    };
  }, [state, spec]);
  return null;
}

export default function TowerScene({ onReady, ...props }: Props) {
  const { lowEnd, interaction } = props;

  return (
    <Canvas
      frameloop="demand"
      dpr={lowEnd ? [1, 1.25] : [1, 1.75]}
      gl={{ antialias: !lowEnd, alpha: true, powerPreference: 'high-performance' }}
      shadows={!lowEnd}
      camera={{ fov: FOV, near: 1, far: 3000, position: [120, 80, -160] }}
      onCreated={() => onReady?.()}
      onPointerMissed={() => interaction.onHover(null)}
    >
      <SceneContents {...props} />
    </Canvas>
  );
}

function SceneContents({ spec, view, lowEnd, reducedMotion, interaction }: Omit<Props, 'onReady'>) {
  const h = towerHeight(spec);
  const shot = useShot(spec, view, interaction.selected);
  const { onHover, onPick } = interaction;
  const active = interaction.selected ?? interaction.hovered;

  const indexFromEvent = (e: ThreeEvent<PointerEvent | MouseEvent>) =>
    floorFromY(e.point.y - spec.podiumHeight, spec.boundaries, spec.totalFloors);

  return (
    <>
      <hemisphereLight args={['#e4ecf4', '#3b342a', 1.1]} />
      <directionalLight
        position={[70, h * 1.4, -50]}
        intensity={2.4}
        castShadow={!lowEnd}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
        shadow-camera-far={h * 4}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-60, h * 0.5, 40]} intensity={0.5} color="#f3c79a" />

      <Tower spec={spec} />
      <FloorHighlight spec={spec} index={active} />
      <PickVolume
        spec={spec}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return;
          e.stopPropagation();
          onHover(indexFromEvent(e));
        }}
        onPointerOut={(e) => {
          if (e.pointerType !== 'touch') onHover(null);
        }}
        onClick={(e) => {
          if (e.delta > CLICK_SLOP_PX) return;
          e.stopPropagation();
          const i = indexFromEvent(e);
          if (i != null) onPick(i);
        }}
      />

      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <circleGeometry args={[600, 64]} />
        <meshStandardMaterial color="#2b2a27" roughness={1} />
      </mesh>

      {interaction.allowOrbit && (
        <OrbitControls
          makeDefault
          enabled={interaction.selected == null}
          enableZoom={false}
          enablePan={false}
          enableDamping={false}
          minPolarAngle={0}
          maxPolarAngle={Math.PI * 0.49}
        />
      )}
      <CameraRig shot={shot} reducedMotion={reducedMotion} />
      <TagProjector spec={spec} index={interaction.hovered} onTagPosition={interaction.onTagPosition} />
      <DevHooks spec={spec} />
    </>
  );
}
