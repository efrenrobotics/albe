"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import ConfettiExplosion from "react-confetti-explosion";
import type { AniversarioAudio } from "../../lib/audio";
import { CITIES, TRIP } from "../../data/trip";

const CONFETTI_COLORS = ["#D4AF37", "#F6D27A", "#C45C26", "#DF8D7E", "#FFF1D0"];

export default function FinalAct({
  audio,
  reduced,
  onReplay,
}: {
  audio: AniversarioAudio;
  reduced: boolean;
  onReplay: () => void;
}) {
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    audio.swell();
    if (reduced) return;
    const timer = window.setTimeout(() => setBurst(true), 3200);
    return () => window.clearTimeout(timer);
  }, [audio, reduced]);

  return (
    <motion.section
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-end px-6 pt-16 pb-[max(2.25rem,env(safe-area-inset-bottom))] text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative mx-auto w-full max-w-xl">
        {burst && (
          <div
            className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2"
            aria-hidden
          >
            <ConfettiExplosion
              force={0.62}
              duration={2800}
              particleCount={85}
              width={460}
              colors={CONFETTI_COLORS}
              onComplete={() => setBurst(false)}
            />
          </div>
        )}

        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-roma-gold/85 sm:text-[11px]">
          {CITIES.austin.code} → {CITIES.roma.name} → {CITIES.firenze.name} →{" "}
          {CITIES.wien.name} → {CITIES.austin.code}
        </p>

        <h2 className="mt-3 font-serif text-4xl leading-[1.08] text-paper-linen sm:text-6xl">
          Feliz aniversario, mi amor.
        </h2>

        <p className="mt-3 font-serif text-base text-roma-cream/85 sm:text-lg">
          {TRIP.rangeLabel} · {TRIP.citiesLabel}.
        </p>

        <p className="mt-3 font-serif text-xl text-roma-gold sm:text-2xl">
          Haz la maleta.
        </p>

        <p className="mt-2 font-serif italic text-base text-paper-linen/80">
          — {TRIP.sender}
        </p>

        <div className="mt-6 flex justify-center">
          <motion.button
            type="button"
            onClick={onReplay}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="min-h-12 cursor-pointer rounded-full border border-soft-gold/55 bg-warm-black/75 px-7 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-roma-gold backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
          >
            Ver otra vez
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
