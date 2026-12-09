import React, { Suspense, lazy, useEffect, useState } from "react";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import type { CameraView, TowerInteraction } from "./TowerScene";
import type { TowerSpec } from "./spec";
import type { Look } from "./look";
import "../styles/hero3d.css";

const TowerScene = lazy(() => import("./TowerScene"));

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
  view,
  lowEnd,
  reducedMotion,
  look,
  interaction,
  onFail,
}) => {
  const [ready, setReady] = useState(false);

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
          <TowerScene
            spec={spec}
            view={view}
            lowEnd={lowEnd}
            reducedMotion={reducedMotion}
            look={look}
            interaction={interaction}
            onReady={() => setReady(true)}
          />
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
