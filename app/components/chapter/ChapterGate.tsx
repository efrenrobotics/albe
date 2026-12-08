"use client";

import Image from "next/image";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import {
  type Chapter,
  formatLongDate,
  formatLongDateWithYear,
  formatTimeCT,
} from "../../lib/chapters";
import BackToMap from "./BackToMap";

export interface ChapterGatePhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface ChapterGateProps {
  chapter: Chapter;
  title: string;
  note?: string;
  photo?: ChapterGatePhoto;
  onEnter: () => void;
}

const TIMER_UNITS = ["días", "horas", "min", "seg"] as const;

let currentSecondMs = Math.floor(Date.now() / 1000) * 1000;
const secondListeners = new Set<() => void>();
let secondIntervalId: number | null = null;

function subscribeSeconds(listener: () => void) {
  secondListeners.add(listener);
  if (secondIntervalId === null && typeof window !== "undefined") {
    currentSecondMs = Math.floor(Date.now() / 1000) * 1000;
    secondIntervalId = window.setInterval(() => {
      const next = Math.floor(Date.now() / 1000) * 1000;
      if (next !== currentSecondMs) {
        currentSecondMs = next;
        secondListeners.forEach((cb) => cb());
      }
    }, 500);
  }
  return () => {
    secondListeners.delete(listener);
    if (secondListeners.size === 0 && secondIntervalId !== null) {
      window.clearInterval(secondIntervalId);
      secondIntervalId = null;
    }
  };
}

function getClientSecondSnapshot(): number {
  return currentSecondMs;
}

function getServerSecondSnapshot(): number | null {
  return null;
}

function formatSrRemaining(opensAt: Date, totalMinutes: number): string {
  const prefix = `Se abre el ${formatLongDate(opensAt)} a las ${formatTimeCT(opensAt)}.`;
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;

  if (days > 0) {
    const dayText = days === 1 ? "Falta 1 día" : `Faltan ${days} días`;
    if (hours > 0) {
      const hourText = hours === 1 ? "1 hora" : `${hours} horas`;
      return `${prefix} ${dayText} y ${hourText}.`;
    }
    return `${prefix} ${dayText}.`;
  }

  if (hours > 0) {
    const hourText = hours === 1 ? "Falta 1 hora" : `Faltan ${hours} horas`;
    if (mins > 0) {
      const minText = mins === 1 ? "1 minuto" : `${mins} minutos`;
      return `${prefix} ${hourText} y ${minText}.`;
    }
    return `${prefix} ${hourText}.`;
  }

  if (mins <= 1) {
    return `${prefix} Falta menos de 1 minuto.`;
  }
  return `${prefix} Faltan ${mins} minutos.`;
}

function WaxSeal() {
  return (
    <svg
      viewBox="0 0 56 56"
      aria-hidden="true"
      className="rise block mx-auto mt-8 w-14 h-14 min-[900px]:w-16 min-[900px]:h-16"
      style={{ animationDelay: "300ms" }}
    >
      <path
        d="M28 3c4 0 5 3 8 4s6-1 8 2 0 6 2 8 5 3 5 7-3 5-3 8 2 6-1 8-6 1-8 3-3 5-7 5-5-3-8-4-6 1-8-2 0-6-2-8-5-3-5-7 3-5 3-8-2-6 1-8 6-1 8-3 3-5 7-5z"
        fill="var(--color-seal)"
      />
      <circle
        cx={28}
        cy={28}
        r={15}
        fill="none"
        stroke="var(--color-fg)"
        strokeOpacity={0.35}
      />
      <text
        x={28}
        y={31.5}
        textAnchor="middle"
        className="font-display italic font-light fill-fg"
        fontSize={10.5}
        letterSpacing="0.02em"
      >
        A &amp; E
      </text>
    </svg>
  );
}

function ChapterGateInner({
  chapter,
  title,
  note,
  photo,
  onEnter,
}: ChapterGateProps) {
  const searchParams = useSearchParams();
  const nowMs = useSyncExternalStore(
    subscribeSeconds,
    getClientSecondSnapshot,
    getServerSecondSnapshot,
  );

  useEffect(() => {
    if (searchParams.get("bypass") === "true") {
      onEnter();
    }
  }, [searchParams, onEnter]);

  const targetMs = chapter.opensAt.getTime();
  const remainingSec =
    nowMs === null ? null : Math.max(0, Math.ceil((targetMs - nowMs) / 1000));
  const isOpened = remainingSec !== null && remainingSec <= 0;

  const timerValues: readonly [string, string, string, string] =
    remainingSec === null
      ? ["–", "–", "–", "–"]
      : [
          String(Math.floor(remainingSec / 86_400)).padStart(2, "0"),
          String(Math.floor(remainingSec / 3_600) % 24).padStart(2, "0"),
          String(Math.floor(remainingSec / 60) % 60).padStart(2, "0"),
          String(remainingSec % 60).padStart(2, "0"),
        ];

  const srMinutes =
    remainingSec !== null && remainingSec > 0
      ? Math.ceil(remainingSec / 60)
      : null;

  return (
    <motion.div
      className="paper-grain bg-canvas text-fg font-display [font-optical-sizing:auto] min-h-[100dvh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative z-10 min-h-[100dvh] grid grid-rows-[auto_1fr_auto] pt-4 px-6 pb-8 min-[900px]:pt-8 min-[900px]:px-12 min-[900px]:pb-12">
        <BackToMap />

        <div className="self-center justify-self-center text-center w-full max-w-[720px]">
          <p
            className="folio rise"
            style={isOpened ? { color: chapter.tint } : undefined}
          >
            {isOpened
              ? formatLongDateWithYear(chapter.opensAt)
              : formatLongDate(chapter.opensAt)}
          </p>

          <h1
            className="rise font-display text-[length:var(--text-display)] font-[350] leading-[1.04] tracking-[-0.015em] mt-4 [text-wrap:balance]"
            style={{
              animationDelay: "60ms",
              fontVariationSettings: '"SOFT" 50',
            }}
          >
            {title}
          </h1>

          {isOpened ? (
            <div key="opened" className="gate-fade">
              {photo && (
                <figure
                  className="rise mt-12 mx-auto w-[min(260px,70vw)] bg-fg pt-[10px] px-[10px] pb-0 -rotate-2 shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                  style={{ animationDelay: "140ms" }}
                >
                  <div className="relative w-full aspect-[4/5] overflow-hidden">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 390px) 70vw, 260px"
                      className="object-cover"
                      priority
                    />
                  </div>
                  <figcaption className="font-display italic font-light text-[1.0625rem] leading-[1.2] text-canvas pt-[14px] px-[4px] pb-[16px]">
                    {photo.caption}
                  </figcaption>
                </figure>
              )}

              <button
                type="button"
                onClick={onEnter}
                className="rise mt-12 inline-flex items-center justify-center min-h-[48px] px-8 border border-accent rounded-full bg-transparent text-fg font-label font-medium text-[length:var(--text-label)] leading-none tracking-[0.2em] uppercase cursor-pointer transition-[background-color,color] duration-[180ms] ease-[var(--ease-out)] hover:bg-accent hover:text-canvas"
                style={{ animationDelay: photo ? "220ms" : "140ms" }}
              >
                Entrar
              </button>
            </div>
          ) : (
            <div key="locked">
              <div
                className="rise grid grid-cols-4 mt-12 mx-auto max-w-[560px] min-[900px]:max-w-[680px] divide-x divide-line"
                style={{ animationDelay: "140ms" }}
                role="timer"
                aria-hidden="true"
              >
                {TIMER_UNITS.map((unit, index) => (
                  <div key={unit} className="min-w-0 px-1.5 sm:px-2">
                    <span className="block font-display text-[clamp(2.25rem,1.8rem+3.4vw,4.5rem)] min-[900px]:text-[5.5rem] font-light leading-none tracking-[-0.02em] [font-variant-numeric:tabular-nums_lining-nums]">
                      {timerValues[index]}
                    </span>
                    <span className="mapa-label block mt-3">{unit}</span>
                  </div>
                ))}
              </div>

              {srMinutes !== null && (
                <p className="sr-only" aria-live="polite">
                  {formatSrRemaining(chapter.opensAt, srMinutes)}
                </p>
              )}

              {note && (
                <p
                  className="rise font-display italic font-light text-[length:var(--text-title)] text-fg-muted mt-12"
                  style={{ animationDelay: "220ms" }}
                >
                  {note}
                </p>
              )}

              <WaxSeal />
            </div>
          )}
        </div>

        <footer className="text-center">
          <p className="mapa-label">
            Capítulo {chapter.numeral}
            {isOpened ? " · abierto" : ""}
          </p>
        </footer>
      </div>
    </motion.div>
  );
}

export default function ChapterGate(props: ChapterGateProps) {
  return (
    <Suspense
      fallback={
        <div className="paper-grain bg-canvas text-fg font-display min-h-[100dvh]">
          <div className="relative z-10 min-h-[100dvh] grid grid-rows-[auto_1fr_auto] pt-4 px-6 pb-8 min-[900px]:pt-8 min-[900px]:px-12 min-[900px]:pb-12">
            <BackToMap />
            <div className="self-center justify-self-center text-center w-full max-w-[720px]">
              <p className="folio">{formatLongDate(props.chapter.opensAt)}</p>
              <h1
                className="font-display text-[length:var(--text-display)] font-[350] leading-[1.04] tracking-[-0.015em] mt-4 [text-wrap:balance]"
                style={{ fontVariationSettings: '"SOFT" 50' }}
              >
                {props.title}
              </h1>
            </div>
            <footer className="text-center">
              <p className="mapa-label">Capítulo {props.chapter.numeral}</p>
            </footer>
          </div>
        </div>
      }
    >
      <ChapterGateInner {...props} />
    </Suspense>
  );
}
