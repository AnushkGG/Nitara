import React, { Suspense, lazy, useEffect, useState, useCallback } from "react";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import type { CameraView, TowerInteraction } from "./TowerScene";
import type { TowerSpec } from "./spec";
import type { Look } from "./look";
import "../styles/hero3d.css";

const TowerScene = lazy(() => import("./TowerScene"));
const ReferenceTower = lazy(() => import("./ReferenceTower"));

const FailSignal: React.FC<{ onFail: () => void }> = ({ onFail }) => {
  useEffect(onFail, [onFail]);
  return null;
};

type Props = {
  spec: TowerSpec;
  view: CameraView;
  lowEnd: boolean;
  reducedMotion: boolean;
  look: Look;
  interaction: TowerInteraction;
  /** called if the 3D chunk or WebGL context fails, so the hero can fall back to the photo explorer */
  onFail: () => void;
};

export const HeroTower3D: React.FC<Props> = ({
  spec,
  interaction,
  view, lowEnd, reducedMotion, look,
  onFail,
}) => {
  const [ready, setReady] = useState(false);

  const markReady = useCallback(() => setReady(true), []);
  return (
    <div
      className="hero3d"
      data-testid="hero3d"
      data-ready={ready ? "true" : "false"}
      role="img"
      aria-label={`Illustrative 3D model of Nitaara Tower with ${spec.totalFloors} residential floors. Use the arrow keys or hover to choose a floor.`}
    >
      <SceneErrorBoundary fallback={<FailSignal onFail={onFail} />}>
        <Suspense fallback={null}>
          {view === "elevation"
            ? <ReferenceTower floors={spec.totalFloors} interaction={interaction} onReady={markReady} />
            : <TowerScene {...{spec, view, lowEnd, reducedMotion, look, interaction}} onReady={markReady} />}
        </Suspense>
      </SceneErrorBoundary>
      {!ready && (
        <div className="hero3d__loading" aria-hidden="true">
          Loading 3D model&hellip;
        </div>
      )}
    </div>
  );
};
