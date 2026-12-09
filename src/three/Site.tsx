import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace, BackSide } from "three";
import type { TowerSpec } from "./spec";
import type { CameraView } from "./TowerScene";
import { sceneTone } from "./look";

/** Illustrative surroundings. These meshes must not steal floor picks. */
const miss = () => null;

function Sky() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 8;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    // The hero camera only sees a thin band around the horizon (texture v ≈ 0.50–0.60).
    g.addColorStop(0, "#1d446e");
    g.addColorStop(0.34, "#3d6d96");
    g.addColorStop(0.41, "#e7a06a");
    g.addColorStop(0.46, "#ffc27a");
    g.addColorStop(0.5, sceneTone.horizon);
    g.addColorStop(0.54, sceneTone.haze);
    g.addColorStop(1, sceneTone.haze);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 512);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;

  return (
    <mesh frustumCulled={false} renderOrder={-2} raycast={miss}>
      <sphereGeometry args={[520, 32, 20]} />
      <meshBasicMaterial map={texture} side={BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
}

function Box({
  position,
  args,
  color,
  roughness = 0.92,
}: {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  roughness?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow raycast={miss}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={0} />
    </mesh>
  );
}

function Tree({
  x,
  z,
  h,
  r,
  tint,
  kind,
}: {
  x: number;
  z: number;
  h: number;
  r: number;
  tint: string;
  kind: "round" | "tall" | "palm";
}) {
  return (
    <group position={[x, 0, z]} raycast={miss}>
      <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2} raycast={miss}>
        <circleGeometry args={[r * 0.9, 14]} />
        <meshBasicMaterial color="#1a1814" transparent opacity={0.32} />
      </mesh>
      <mesh position={[0, h * 0.45, 0]} castShadow raycast={miss}>
        <cylinderGeometry args={[kind === "palm" ? 0.16 : 0.22, 0.36, h * 0.9, 6]} />
        <meshStandardMaterial color={sceneTone.trunk} roughness={0.9} />
      </mesh>
      {kind === "palm"
        ? [0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i / 5) * Math.PI * 2) * 0.7,
                h * 0.92,
                Math.sin((i / 5) * Math.PI * 2) * 0.7,
              ]}
              rotation={[0.9, (i / 5) * Math.PI * 2, 0]}
              castShadow
              raycast={miss}
            >
              <boxGeometry args={[0.28, 0.08, r * 1.35]} />
              <meshStandardMaterial color={sceneTone.canopyC} roughness={0.8} />
            </mesh>
          ))
        : (
            <mesh position={[0, h * (kind === "tall" ? 0.82 : 0.7), 0]} castShadow raycast={miss}>
              {kind === "tall" ? (
                <coneGeometry args={[r * 0.72, h * 0.72, 7]} />
              ) : (
                <icosahedronGeometry args={[r, 1]} />
              )}
              <meshStandardMaterial color={tint} roughness={0.86} />
            </mesh>
          )}
    </group>
  );
}

function Sun() {
  return (
    <group position={[-96, 36, 20]} raycast={miss}>
      <mesh raycast={miss}>
        <sphereGeometry args={[5.2, 18, 14]} />
        <meshBasicMaterial color="#ffe7b0" fog={false} />
      </mesh>
      <mesh raycast={miss}>
        <sphereGeometry args={[11, 14, 10]} />
        <meshBasicMaterial color="#ffb067" transparent opacity={0.32} fog={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Clouds() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    for (const [x, y, r] of [
      [78, 64, 48],
      [140, 52, 58],
      [196, 68, 40],
    ] as const) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255, 244, 230, 0.9)");
      g.addColorStop(1, "rgba(255, 244, 230, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  }, []);
  useEffect(() => () => map?.dispose(), [map]);
  if (!map) return null;
  const spots = [
    [-62, 86, -8, 36],
    [54, 92, 16, 42],
    [-96, 62, 36, 26],
    [88, 54, 52, 30],
  ] as const;
  return (
    <group raycast={miss}>
      {spots.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} raycast={miss}>
          <planeGeometry args={[s, s * 0.42]} />
          <meshBasicMaterial map={map} transparent depthWrite={false} side={2} fog={false} />
        </mesh>
      ))}
    </group>
  );
}

function Skyline({ back }: { back: number }) {
  const blocks = [
    [-96, 6, 20, 14],
    [-74, 0, 12, 24],
    [-58, 8, 10, 36],
    [-42, 2, 9, 18],
    [48, 4, 11, 28],
    [64, 0, 9, 40],
    [80, 10, 13, 22],
    [98, 2, 10, 16],
  ] as const;
  return (
    <group name="skyline" raycast={miss}>
      {blocks.map(([x, dz, w, h], i) => (
        <Box
          key={i}
          position={[x, h / 2, back + dz]}
          args={[w, h, w * 0.5]}
          color={i % 2 ? "#6a5864" : "#8d7368"}
        />
      ))}
      <mesh position={[0, 5, back + 42]} scale={[170, 9, 26]} raycast={miss}>
        <sphereGeometry args={[1, 14, 8]} />
        <meshStandardMaterial color="#b08a7c" roughness={1} />
      </mesh>
    </group>
  );
}

/**
 * Illustrative sunset elevation. The garden, fountain and skyline are not a surveyed site plan.
 */
export function Site({ spec, view }: { spec: TowerSpec; view: CameraView }) {
  const layout = useMemo(() => {
    const xs = spec.podium.map((p) => p.x);
    const zs = spec.podium.map((p) => -p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minZ = Math.min(...zs);
    const maxZ = Math.max(...zs);
    return {
      minX,
      maxX,
      minZ,
      maxZ,
      cx: (minX + maxX) / 2,
      front: minZ,
      span: Math.max(maxX - minX, 24),
    };
  }, [spec]);

  const { cx, front, span, minX, maxX, maxZ } = layout;

  return (
    <group name="site" raycast={miss}>
      <Sky />

      <Sun />
      <Clouds />

      <mesh rotation-x={-Math.PI / 2} position-y={-0.03} receiveShadow raycast={miss}>
        <circleGeometry args={[190, 48]} />
        <meshStandardMaterial color={sceneTone.ground} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0.01, front - 16]} receiveShadow raycast={miss}>
        <circleGeometry args={[span * 1.35, 40]} />
        <meshStandardMaterial color={sceneTone.lawn} roughness={1} />
      </mesh>

      <Box position={[cx, 0.06, front - 28]} args={[3.2, 0.08, 22]} color={sceneTone.walk} />
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0.08, front - 16]} raycast={miss}>
        <ringGeometry args={[9.2, 12.4, 40]} />
        <meshStandardMaterial color={sceneTone.walk} roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0.09, front - 16]} raycast={miss}>
        <circleGeometry args={[3.2, 20]} />
        <meshStandardMaterial color="#7eb8c9" roughness={0.15} metalness={0.2} />
      </mesh>
      <mesh position={[cx, 0.55, front - 16]} raycast={miss}>
        <cylinderGeometry args={[0.15, 0.4, 0.7, 8]} />
        <meshStandardMaterial color={sceneTone.stone} />
      </mesh>

      {[-6, -3, 3, 6].map((x) => (
        <mesh key={x} position={[cx + x * 2.1, 0.28, front - 27]} raycast={miss}>
          <sphereGeometry args={[0.16, 8, 8]} />
          <meshBasicMaterial color="#ffe0a8" />
        </mesh>
      ))}

      <mesh position={[cx, 2.2, front - 0.25]} raycast={miss}>
        <boxGeometry args={[10, 3.2, 0.16]} />
        <meshStandardMaterial color="#ffe1b0" emissive="#ffb067" emissiveIntensity={0.45} roughness={0.2} />
      </mesh>
      <Box position={[cx, 3.7, front - 2.6]} args={[14, 0.22, 5.2]} color={sceneTone.stone} roughness={0.75} />
      <Box position={[cx, 3.55, front - 2.6]} args={[13, 0.08, 4.6]} color="#ffb067" roughness={0.4} />
      {[-6, 6].map((dx) => (
        <Box key={dx} position={[cx + dx, 1.8, front - 4.8]} args={[0.28, 3.6, 0.28]} color={sceneTone.stone} />
      ))}
      <pointLight position={[cx, 3.1, front - 4]} color="#ffb067" intensity={12} distance={22} />

      <group position={[cx + 5.5, 0.7, front - 8]} raycast={miss}>
        <mesh castShadow raycast={miss}>
          <boxGeometry args={[4.4, 1.15, 1.8]} />
          <meshStandardMaterial color="#1e1c1a" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0.2, 0.7, 0]} raycast={miss}>
          <boxGeometry args={[2.1, 0.65, 1.55]} />
          <meshStandardMaterial color="#9bb0bc" roughness={0.1} metalness={0.4} />
        </mesh>
      </group>

      <Tree x={cx - 22} z={front - 18} h={16} r={6.5} tint="#2f6a3c" kind="round" />
      <Tree x={cx + 22} z={front - 16} h={14} r={5.8} tint="#3d7a48" kind="round" />
      <Tree x={cx - 34} z={front - 28} h={11} r={4.2} tint={sceneTone.canopyC} kind="palm" />
      <Tree x={cx + 34} z={front - 26} h={18} r={4.6} tint="#4e7a3a" kind="tall" />
      <pointLight position={[cx - 18, 1.2, front - 14]} color="#ffc98a" intensity={4} distance={10} />
      <pointLight position={[cx + 17, 1.2, front - 12]} color="#ffc98a" intensity={4} distance={10} />

      {[
        [minX + 2, front - 6, 0.7],
        [maxX - 2, front - 5, 0.8],
        [cx - 8, front - 20, 0.45],
        [cx + 8, front - 21, 0.5],
      ].map(([x, z, s], i) => (
        <mesh key={i} position={[x, s * 0.4, z]} castShadow raycast={miss}>
          <sphereGeometry args={[s, 8, 6]} />
          <meshStandardMaterial color={i % 2 ? "#6d4a78" : sceneTone.shrub} roughness={1} />
        </mesh>
      ))}

      {view !== "plan" && <Skyline back={maxZ + 36} />}
    </group>
  );
}
