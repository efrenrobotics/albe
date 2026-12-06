"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { TRIP, UNLOCK_DATE } from "../../data/trip";
import styles from "../../aniversario.module.css";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getRemaining(): TimeLeft {
  const diff = Math.max(0, UNLOCK_DATE.getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function CountdownAct() {
  const [time, setTime] = useState<TimeLeft>(() => getRemaining());

  useEffect(() => {
    const id = window.setInterval(() => setTime(getRemaining()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { label: "Días", value: pad(time.days) },
    { label: "Horas", value: pad(time.hours) },
    { label: "Min", value: pad(time.minutes) },
    { label: "Seg", value: pad(time.seconds) },
  ];

  return (
    <motion.section
      className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-6 py-12 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-roma-gold/80">
          <span className="h-px w-8 bg-soft-gold/45" />
          <span>AUS · EUR</span>
          <span className="h-px w-8 bg-soft-gold/45" />
        </div>

        <h1 className="font-serif text-4xl leading-tight text-paper-linen sm:text-5xl">
          Nuestro primer año
        </h1>
        <p className="mt-3 font-serif italic text-base text-roma-cream/75 sm:text-lg">
          Se abre el 8 de diciembre a medianoche, {TRIP.nickname}.
        </p>

        {/* Grand terminal mechanical split-flap departure board */}
        <div
          className="mt-9 grid grid-cols-4 gap-2.5 sm:gap-3.5"
          aria-live="off"
        >
          {units.map((u) => (
            <div key={u.label} className="flex flex-col items-center">
              <div
                className={`${styles.flapCell} flex h-20 w-full items-center justify-center rounded-xl sm:h-24`}
              >
                <span className="font-mono text-3xl font-semibold tracking-tight text-paper-linen sm:text-4xl">
                  {u.value}
                </span>
              </div>
              <span className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-roma-gold/75">
                {u.label}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-linen/45">
          {TRIP.shortRange} · Con amor, {TRIP.sender}
        </p>
      </div>
    </motion.section>
  );
}
