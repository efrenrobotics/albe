"use client";

import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import type { GlobeMode } from "./GlobeScene";

const GlobeScene = dynamic(() => import("./GlobeScene"), { ssr: false });

export default function GlobeCanvas({
  mode,
  reduced,
  onFlightProgress,
  onFlightComplete,
}: {
  mode: GlobeMode;
  reduced: boolean;
  onFlightProgress?: (t: number) => void;
  onFlightComplete?: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.8, 4.6], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <GlobeScene
        mode={mode}
        reduced={reduced}
        onFlightProgress={onFlightProgress}
        onFlightComplete={onFlightComplete}
      />
    </Canvas>
  );
}
