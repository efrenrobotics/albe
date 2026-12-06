"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, useReducedMotion } from "motion/react";
import {
  ACT_ORDER,
  CITY_ORDER,
  UNLOCK_DATE,
  type Act,
  type CityId,
} from "./data/trip";
import { AniversarioAudio } from "./lib/audio";
import AtmosphericCanvas, {
  type AtmosphereMood,
} from "./components/AtmosphericCanvas";
import GlobeBackdrop from "./components/GlobeBackdrop";
import MuteToggle from "./components/MuteToggle";
import CountdownAct from "./components/acts/CountdownAct";
import RitualAct from "./components/acts/RitualAct";
import DespegueAct from "./components/acts/DespegueAct";
import EuropaAct from "./components/acts/EuropaAct";
import RecuerdosAct from "./components/acts/RecuerdosAct";
import FinalAct from "./components/acts/FinalAct";
import styles from "./aniversario.module.css";

function parseAct(value: string | null): Act | null {
  if (!value) return null;
  if (ACT_ORDER.includes(value as Act)) return value as Act;
  // Convenient aliases for direct QA previews
  if (value === "abrir" || value === "aeropuerto") return "ritual";
  if (value === "roma" || value === "firenze" || value === "florencia" || value === "wien" || value === "viena") {
    return "europa";
  }
  return null;
}

function parseCity(value: string | null, phaseFallback: string | null): CityId {
  const raw = value ?? phaseFallback;
  if (raw === "firenze" || raw === "florencia") return "firenze";
  if (raw === "wien" || raw === "viena") return "wien";
  if (raw && CITY_ORDER.includes(raw as CityId)) return raw as CityId;
  return "roma";
}

function resolveMood(act: Act, city: CityId): AtmosphereMood {
  switch (act) {
    case "countdown":
      return "obsidian";
    case "ritual":
      return "envelope";
    case "despegue":
    case "final":
      return "altitude";
    case "europa":
      return city;
    case "recuerdos":
      return "memories";
  }
}

function AniversarioInner({ availableAudio }: { availableAudio: string[] }) {
  const searchParams = useSearchParams();
  const bypass = searchParams.get("bypass") === "true";
  const requestedAct = parseAct(
    searchParams.get("act") ?? searchParams.get("phase"),
  );
  const initialCity = parseCity(
    searchParams.get("city"),
    searchParams.get("phase"),
  );

  const [act, setAct] = useState<Act>(() => {
    if (bypass && requestedAct) return requestedAct;
    if (bypass || Date.now() >= UNLOCK_DATE.getTime()) return "ritual";
    return "countdown";
  });
  const [city, setCity] = useState<CityId>(initialCity);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [flightProgress, setFlightProgress] = useState(0);
  const [flightLanded, setFlightLanded] = useState(false);
  const [audio] = useState(() => new AniversarioAudio());
  const reduced = useReducedMotion() ?? false;

  // Auto-unlock when countdown hits Dec 8 00:00 CST
  useEffect(() => {
    if (act !== "countdown") return;
    const check = () => {
      if (bypass || Date.now() >= UNLOCK_DATE.getTime()) {
        setAct("ritual");
      }
    };
    check();
    const id = window.setInterval(check, 500);
    return () => window.clearInterval(id);
  }, [act, bypass]);

  // Preserve audio safely across React StrictMode effect replays
  const disposeTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    window.clearTimeout(disposeTimer.current);
    return () => {
      disposeTimer.current = window.setTimeout(() => audio.dispose(), 0);
    };
  }, [audio]);

  const handleBoardFlight = useCallback(() => {
    setFlightProgress(0);
    setFlightLanded(false);
    setAct("despegue");
  }, []);

  const handleFlightProgress = useCallback((t: number) => {
    setFlightProgress(t);
  }, []);

  const handleFlightComplete = useCallback(() => {
    setFlightLanded(true);
  }, []);

  const handleReplay = useCallback(() => {
    audio.reset();
    setCity("roma");
    setFlightProgress(0);
    setFlightLanded(false);
    setAct("ritual");
  }, [audio]);

  const mood = resolveMood(act, city);
  const globeMode = act === "despegue" || act === "final" ? act : null;

  return (
    <MotionConfig reducedMotion="user">
      <main className={styles.shell} data-mood={mood}>
        {/* Continuous atmospheric canvas + vignette + fine paper/film grain */}
        <AtmosphericCanvas mood={mood} reduced={reduced} />
        <div className={styles.vignette} aria-hidden />
        <div className={styles.grain} aria-hidden />

        {/* Single persistent 3D globe stage reused by Despegue & Final */}
        <GlobeBackdrop
          mode={globeMode}
          reduced={reduced}
          onFlightProgress={handleFlightProgress}
          onFlightComplete={handleFlightComplete}
        />

        {/* Subtle return-to-hub anchor */}
        <Link
          href="/"
          aria-label="Volver al mapa de islas"
          className="fixed top-5 left-5 z-[55] flex min-h-11 items-center gap-1.5 rounded-full border border-paper-linen/15 bg-warm-black/55 px-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-linen/70 backdrop-blur-md transition-colors hover:border-soft-gold/45 hover:text-roma-gold"
        >
          <span aria-hidden>←</span>
          <span>Islas</span>
        </Link>

        {/* Consistent top-right audio toggle once unlocked */}
        {audioUnlocked && <MuteToggle audio={audio} />}

        <AnimatePresence mode="wait">
          {act === "countdown" && <CountdownAct key="countdown" />}

          {act === "ritual" && (
            <RitualAct
              key="ritual"
              audio={audio}
              availableAudio={availableAudio}
              reduced={reduced}
              onUnlockAudio={() => setAudioUnlocked(true)}
              onBoardFlight={handleBoardFlight}
            />
          )}

          {act === "despegue" && (
            <DespegueAct
              key="despegue"
              audio={audio}
              progress={flightProgress}
              landed={flightLanded}
              onContinue={() => {
                setCity("roma");
                setAct("europa");
              }}
            />
          )}

          {act === "europa" && (
            <EuropaAct
              key="europa"
              audio={audio}
              city={city}
              reduced={reduced}
              onChangeCity={setCity}
              onFinishEurope={() => setAct("recuerdos")}
            />
          )}

          {act === "recuerdos" && (
            <RecuerdosAct
              key="recuerdos"
              audio={audio}
              reduced={reduced}
              onContinue={() => setAct("final")}
            />
          )}

          {act === "final" && (
            <FinalAct
              key="final"
              audio={audio}
              reduced={reduced}
              onReplay={handleReplay}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}

export default function AniversarioJourney({
  availableAudio,
}: {
  availableAudio: string[];
}) {
  return (
    <Suspense fallback={<main className="min-h-[100dvh] bg-warm-black" />}>
      <AniversarioInner availableAudio={availableAudio} />
    </Suspense>
  );
}
