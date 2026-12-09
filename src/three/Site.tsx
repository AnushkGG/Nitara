import { useEffect, useMemo, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { Group, Mesh, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, BackSide } from "three";
import type { TowerSpec } from "./spec";
import type { CameraView } from "./TowerScene";
import { sceneTone } from "./look";

/** Illustrative surroundings. These meshes must not steal floor picks. */
const miss = () => null;

function Sky() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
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
    ctx.fillRect(0, 0, canvas.width, 512);
    for (let i = 0; i < 460; i++) {
      const x = (i * 373.23) % 2048, y = 186 + 40 * Math.sin(i * 2.71) + 10 * Math.sin(x / 62);
      ctx.strokeStyle = i % 2 ? "rgba(255,195,163,.25)" : "rgba(225,178,178,.22)";
      ctx.lineWidth = 0.5 + i % 3 * 0.45;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+18,y-4,x+34+i%28,y-3-i%5); ctx.stroke();
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;

  return (
    <mesh name="sunset-sky" frustumCulled={false} renderOrder={-2} raycast={miss}>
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
  shadow = true,
}: {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  roughness?: number;
  shadow?: boolean;
}) {
  return (
    <mesh position={position} castShadow={shadow} receiveShadow={shadow} raycast={miss}>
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
    <group position={[96, 25, 120]} raycast={miss}>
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
          shadow={false}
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
export function Site({ spec, view, motion }: { spec: TowerSpec; view: CameraView; motion: boolean }) {
  const {gl, invalidate, scene} = useThree();
  const jets = useRef<Group>(null);
  const time = useRef(0);
  const visible = useRef(false);
  const scrolling = useRef(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; });
    observer.observe(gl.domElement);
    const scroller = gl.domElement.closest(".nitaara-page");
    let scrollTimer = 0;
    const onScroll = () => {
      scrolling.current = true;
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => { scrolling.current = false; }, 160);
    };
    scroller?.addEventListener("scroll", onScroll, { passive: true });
    scroller?.addEventListener("wheel", onScroll, { passive: true });
    // Redraw the fountain and clouds about 12 times a second, and never while the page is scrolling.
    const timer = window.setInterval(() => {
      if (!motion || !visible.current || scrolling.current || document.hidden) return;
      invalidate();
    }, 80);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      window.clearTimeout(scrollTimer);
      scroller?.removeEventListener("scroll", onScroll);
      scroller?.removeEventListener("wheel", onScroll);
    };
  }, [gl, invalidate, motion]);
  useFrame((_, delta) => {
    if (!motion || !visible.current || scrolling.current || document.hidden) return;
    time.current += Math.min(delta, 0.1);
    const sky = scene.getObjectByName("sunset-sky");
    if (sky) sky.rotation.y = time.current * .001;
    jets.current?.children.forEach((jet,i) => { jet.scale.y = .9 + .22*Math.sin(time.current*2+i); });
    const windows = scene.getObjectByName("window-lights") as Mesh | undefined;
    if (windows?.material instanceof MeshStandardMaterial) windows.material.emissiveIntensity = .48 + .16*Math.sin(time.current*.15);
  });
  function openSection(id: string) {
    document.getElementById(id)?.scrollIntoView({behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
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


      <mesh rotation-x={-Math.PI / 2} position-y={-0.03} receiveShadow raycast={miss}>
        <circleGeometry args={[1200, 96]} />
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
        <circleGeometry args={[7.6, 48]} />
        <meshStandardMaterial color="#7eb8c9" roughness={0.15} metalness={0.2} />
      </mesh>
      <mesh position={[cx, 0.55, front - 16]} raycast={miss}>
        <cylinderGeometry args={[0.15, 0.4, 0.7, 8]} />
        <meshStandardMaterial color={sceneTone.stone} />
      </mesh>

      <group ref={jets} position={[cx,.1,front-16]}>
        {[-3,0,3].map(x=><mesh key={x} position={[x,.6,0]} raycast={miss}>
          <coneGeometry args={[.14,1.2,8]}/><meshBasicMaterial color="#d6eff4" transparent opacity={.8}/>
        </mesh>)}
      </group>
      <mesh position={[cx,2,front-3]} onClick={e=>{e.stopPropagation();openSection("amenities")}}>
        <boxGeometry args={[13,3.6,.8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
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

      {[-1,1].map(side => <group key={side}>
        <Box position={[cx+side*17,.12,front-22]} args={[15,.18,30]} color="#66834a"/>
        <Box position={[cx+side*9,.19,front-23]} args={[1,.6,26]} color="#47613a"/>
        <Box position={[cx+side*27,.11,front-22]} args={[2,.14,34]} color={sceneTone.walk}/>
        <Box position={[side*68,9,maxZ+20]} args={[22,18,16]} color="#b6a390"/>
        {Array.from({length:6},(_,i)=><Box key={i} position={[side*68,2+i*2.7,maxZ+11.9]} args={[20,1.4,.3]} color="#69808a"/>)}
        {Array.from({length:9},(_,i)=><Tree key={i} x={side*(7+i*8)} z={maxZ+61+Math.sin(i)*6} h={7+i%4} r={4+i%3} tint={sceneTone.canopyA} kind="round"/>)}
      </group>)}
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

      {view !== "plan" && <Skyline back={maxZ + 130} />}
    </group>
  );
}
