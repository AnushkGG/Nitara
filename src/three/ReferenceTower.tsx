import { Canvas, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { BoxGeometry, SRGBColorSpace, TextureLoader } from "three";
import type { TowerInteraction } from "./TowerScene";

const artwork = "/assets/nitaara/banner/elevation.webp";
type Props = { floors: number; interaction: TowerInteraction; onReady: () => void };

function Facade({ floors, interaction, onReady }: Props) {
  const texture = useLoader(TextureLoader, artwork);
  texture.colorSpace = SRGBColorSpace;
  const { width, height } = useThree(s => s.size);
  const zoom = Math.max(width / 1024, height / 576);
  const meshes = useMemo(() => {
    const slab = 414 / floors;
    return Array.from({ length: floors }, (_, i) => {
      const top = 471 - (i + 1) * slab;
      const mid = top + slab / 2;
      const geometry = new BoxGeometry(231, slab, 28);
      const uv = geometry.attributes.uv;
      const pos = geometry.attributes.position;
      for (let j = 0; j < uv.count; j++) {
        uv.setXY(j, (520.5 + pos.getX(j)) / 1024, 1 - (mid - pos.getY(j)) / 576);
      }
      return { geometry, y: 288 - mid, mid };
    });
  }, [floors]);
  useEffect(() => () => meshes.forEach(m => m.geometry.dispose()), [meshes]);
  useEffect(onReady, [onReady]);
  const index = interaction.hovered;
  const project = interaction.onTagPosition;
  useEffect(() => {
    project(index == null ? null : { left: Math.min(width - 270, width / 2 + 124 * zoom + 12), top: height / 2 - meshes[index].y * zoom });
  }, [index, project, width, height, zoom, meshes]);
  return <group scale={[zoom, zoom, 1]}>
    {meshes.map(({geometry,y},i) => <mesh key={i} geometry={geometry} position={[8.5,y,0]}
      onPointerMove={e => { e.stopPropagation(); if(e.pointerType !== "touch") interaction.onHover(i); }}
      onPointerOut={() => interaction.onHover(null)}
      onClick={e => { e.stopPropagation(); interaction.onPick(i); }}>
      <meshBasicMaterial map={texture} toneMapped={false} color={i === (interaction.selected ?? index) ? "#ffda89" : "#ffffff"} />
    </mesh>)}
  </group>;
}

export default function ReferenceTower(props: Props) {
  return <Canvas orthographic camera={{position:[0,0,100],near:1,far:200,zoom:1}} frameloop="demand" dpr={[1,1.75]} gl={{alpha:true,antialias:true}}>
    <Facade {...props}/>
  </Canvas>;
}
