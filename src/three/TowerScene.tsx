import { useEffect, useMemo, useRef } from "react";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { ACESFilmicToneMapping, Color, PerspectiveCamera, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { FloorHighlight, PickVolume, Tower } from "./Tower";
import { Site } from "./Site";
import { hdri, lookLight, sceneTone, type Look } from "./look";
import { towerHeight, type TowerSpec } from "./spec";
import { floorFromY } from "./towerGeometry";

export type CameraView = "hero" | "elevation" | "plan";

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
  look: Look;
  interaction: TowerInteraction;
  onReady?: () => void;
};

const FOV = 32;
const FLY_MS = 1000;
const CLICK_SLOP_PX = 6;

type Shot = { pos: Vector3; target: Vector3; zoom: number };

function useShot(
  spec: TowerSpec,
  view: CameraView,
  selected: number | null,
): Shot {
  const aspect = useThree((s) => s.size.width / Math.max(s.size.height, 1));

  return useMemo(() => {
    const h = towerHeight(spec) + spec.crownHeight;
    const xs = spec.podium.map((p) => p.x);
    const spanX = Math.max(...xs) - Math.min(...xs);
    const halfTan = Math.tan((FOV * Math.PI) / 360);
    const fitHeight = h / (2 * halfTan);
    const fitSpan = spanX / (2 * halfTan * Math.min(aspect, 1.6));
    const d = Math.max(fitHeight, fitSpan) * 1.15;
    const wide = aspect >= 0.9;
    // Straight elevation, pulled back so the garden and sunset sky stay in frame.
    // Selecting a floor keeps this view; the gold band marks the floor.
    const dist = d * (view === "elevation" ? (wide ? 1.42 : 1.18) : wide ? 1.42 : 1.18);
    const focus = selected == null ? (wide ? h * 0.5 : h * 0.56) : (wide ? h * 0.5 : h * 0.56);
    return {
      pos: view === "hero" ? new Vector3(dist * .38, h * .56, -dist * .92) : new Vector3(0, wide ? h * 0.18 : h * 0.32, -dist),
      target: new Vector3(0, focus, 0),
      zoom: 1,
    };
  }, [spec, view, selected, aspect]);
}

function CameraRig({
  shot,
  reducedMotion,
}: {
  shot: Shot;
  reducedMotion: boolean;
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const invalidate = useThree((s) => s.invalidate);
  const target = useRef(new Vector3());
  const anim = useRef<{
    from: Shot;
    to: Shot;
    start: number;
    duration: number;
  } | null>(null);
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
    if (first.current) {
      first.current = false;
      apply(shot.pos, shot.target, shot.zoom);
      invalidate();
      return;
    }
    anim.current = {
      from: {
        pos: camera.position.clone(),
        target: target.current.clone(),
        zoom: camera.zoom,
      },
      to: shot,
      start: performance.now(),
      duration: FLY_MS,
    };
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
function TagProjector({
  spec,
  index,
  onTagPosition,
}: {
  spec: TowerSpec;
  index: number | null;
  onTagPosition: Props["interaction"]["onTagPosition"];
}) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const last = useRef<string>("");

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
      next = best && {
        left: Math.round(best.left + 14),
        top: Math.round(best.top),
      };
    }
    const key = next ? `${next.left},${next.top}` : "";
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
        return {
          x: rect.left + ((v.x + 1) / 2) * rect.width,
          y: rect.top + ((1 - v.y) / 2) * rect.height,
        };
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
      gl={{
        antialias: !lowEnd,
        alpha: false,
        powerPreference: "high-performance",
      }}
      shadows={!lowEnd}
      camera={{ fov: FOV, near: 0.5, far: 2200, position: [120, 80, -160] }}
      onCreated={({ gl }) => {
        gl.setClearColor(new Color(sceneTone.haze), 1);
        onReady?.();
      }}
      onPointerMissed={() => interaction.onHover(null)}
    >
      <SceneContents {...props} />
    </Canvas>
  );
}

function SceneContents({
  spec,
  view,
  lowEnd,
  reducedMotion,
  look,
  interaction,
}: Omit<Props, "onReady">) {
  const h = towerHeight(spec);
  const shot = useShot(spec, view, interaction.selected);
  const light = lookLight[look];
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    gl.toneMapping = ACESFilmicToneMapping;
    gl.toneMappingExposure = light.exposure;
    gl.setClearColor(new Color(sceneTone.haze), 1);
    invalidate();
    const late = window.setTimeout(invalidate, 400);
    return () => window.clearTimeout(late);
  }, [look, gl, invalidate, light.exposure]);
  const { onHover, onPick } = interaction;
  const active = interaction.selected ?? interaction.hovered;

  const indexFromEvent = (e: ThreeEvent<PointerEvent | MouseEvent>) =>
    floorFromY(
      e.point.y - spec.podiumHeight,
      spec.boundaries,
      spec.totalFloors,
    );

  return (
    <>
      <Environment files={hdri[look]} environmentIntensity={light.env} />
      <hemisphereLight args={light.hemi} />
      <directionalLight
        position={[light.sun.pos[0] * h, light.sun.pos[1] * h, light.sun.pos[2] * h]}
        color={light.sun.color}
        intensity={light.sun.intensity}
        castShadow={!lowEnd}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-175}
        shadow-camera-right={175}
        shadow-camera-top={175}
        shadow-camera-bottom={-175}
        shadow-camera-far={h * 6}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[light.fill.pos[0] * h, light.fill.pos[1] * h, light.fill.pos[2] * h]}
        color={light.fill.color}
        intensity={light.fill.intensity}
      />

      <fog attach="fog" args={[light.fog, 160, 515]} />
      <Site spec={spec} view={view} motion={!lowEnd && !reducedMotion} />
      <Tower spec={spec} look={look} />
      <FloorHighlight spec={spec} index={active} />
      <PickVolume
        spec={spec}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          e.stopPropagation();
          onHover(indexFromEvent(e));
        }}
        onPointerOut={(e) => {
          if (e.pointerType !== "touch") onHover(null);
        }}
        onClick={(e) => {
          if (e.delta > CLICK_SLOP_PX) return;
          e.stopPropagation();
          const i = indexFromEvent(e);
          if (i != null) onPick(i);
        }}
      />

      {interaction.allowOrbit && (
        <OrbitControls
          makeDefault
          enabled={interaction.selected == null}
          enableRotate={interaction.allowOrbit}
          enableZoom={false}
          enablePan={false}
          enableDamping={false}
          minPolarAngle={0}
          maxPolarAngle={Math.PI * 0.72}
        />
      )}
      <CameraRig shot={shot} reducedMotion={reducedMotion} />
      <TagProjector
        spec={spec}
        index={interaction.hovered}
        onTagPosition={interaction.onTagPosition}
      />
      <DevHooks spec={spec} />
    </>
  );
}
