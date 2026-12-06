"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import type { AniversarioAudio } from "../../lib/audio";
import { CITIES, LEGS } from "../../data/trip";

export default function DespegueAct({
  audio,
  progress,
  landed,
  onContinue,
}: {
  audio: AniversarioAudio;
  progress: number;
  landed: boolean;
  onContinue: () => void;
}) {
  useEffect(() => {
    audio.playTakeoffWhoosh();
  }, [audio]);

  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <motion.section
      className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-between px-6 pt-14 pb-[max(2rem,env(safe-area-inset-bottom))] text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Top editorial telemetry header */}
      <div className="mx-auto max-w-md">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-roma-gold/80">
          {LEGS[0].label} · {LEGS[0].date}
        </p>
        <h2 className="mt-2 font-serif text-3xl text-paper-linen sm:text-5xl">
          Cruzando el Atlántico
        </h2>
      </div>

      {/* Bottom landing HUD + CTA */}
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-paper-linen/70">
          <span>
            {CITIES.austin.code} · {CITIES.austin.name}
          </span>
          <span className="text-roma-gold">{pct}%</span>
          <span>
            {CITIES.roma.code} · {CITIES.roma.name}
          </span>
        </div>

        {/* Fine brass progress hairline */}
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-paper-linen/15">
          <motion.div
            className="h-full bg-gradient-to-r from-roma-terracotta via-roma-gold to-paper-linen"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>

        <div className="mt-6 flex min-h-12 items-center justify-center">
          {landed ? (
            <motion.button
              type="button"
              onClick={onContinue}
              className="min-h-12 cursor-pointer rounded-full border border-soft-gold/55 bg-warm-black/75 px-7 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-roma-gold backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.55)]"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              Aterrizar en Roma →
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={onContinue}
              className="min-h-11 cursor-pointer px-4 font-mono text-[11px] uppercase tracking-[0.22em] text-paper-linen/50 transition-colors hover:text-roma-gold"
            >
              En vuelo hacia Roma…
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}
