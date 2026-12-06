"use client";

import dynamic from "next/dynamic";
import type { GlobeMode } from "./three/GlobeScene";

const GlobeCanvas = dynamic(() => import("./three/GlobeCanvas"), {
  ssr: false,
});

export default function GlobeBackdrop({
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
  const visible = mode === "despegue" || mode === "final";

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-[3] transition-all duration-1000 ease-out ${
        mode === "final" ? "h-[56dvh]" : "h-[74dvh]"
      } ${visible ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
    >
      {visible && (
        <GlobeCanvas
          mode={mode}
          reduced={reduced}
          onFlightProgress={onFlightProgress}
          onFlightComplete={onFlightComplete}
        />
      )}
    </div>
  );
}
