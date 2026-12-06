"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import type { AniversarioAudio } from "../../lib/audio";
import { CITIES, TRIP } from "../../data/trip";
import styles from "../../aniversario.module.css";

type RitualStage = "sealed" | "opening" | "scratch" | "revealed" | "tearing";

interface RitualActProps {
  audio: AniversarioAudio;
  availableAudio: string[];
  reduced: boolean;
  onUnlockAudio: () => void;
  onBoardFlight: () => void;
}

/**
 * Interactive metallic gold-foil scratch canvas sitting over the embossed ROMA destination stamp.
 */
function GoldFoilScratch({
  revealed,
  reduced,
  onScratchMove,
  onComplete,
}: {
  revealed: boolean;
  reduced: boolean;
  onScratchMove: (speed: number) => void;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scratchingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const checkCounterRef = useRef(0);
  const completedRef = useRef(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    completedRef.current = revealed;
  }, [revealed]);

  // Paint lush brushed metallic gold foil on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const w = 320;
    const h = 104;
    canvas.width = w;
    canvas.height = h;

    // Base rich burnished gold gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#b8892c");
    grad.addColorStop(0.24, "#e6c36e");
    grad.addColorStop(0.48, "#fff0bd");
    grad.addColorStop(0.68, "#d4a644");
    grad.addColorStop(1, "#9f7220");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed metal micro-striations
    ctx.save();
    for (let i = -h; i < w + h; i += 3) {
      ctx.strokeStyle =
        i % 6 === 0
          ? "rgba(255, 250, 224, 0.16)"
          : "rgba(92, 58, 12, 0.11)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.45, h);
      ctx.stroke();
    }

    // Subtle embossed border inside the foil patch
    ctx.strokeStyle = "rgba(86, 52, 12, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    // Subtle etched call-to-action on the foil
    ctx.fillStyle = "rgba(62, 36, 10, 0.68)";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦  RASPA EL SELLO DORADO  ✦", w / 2, h / 2);
    ctx.restore();
  }, [revealed]);

  const measureCleared = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || completedRef.current) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    // Sample every 16th pixel for fast 60fps mobile measurement
    for (let i = 3; i < data.length; i += 64) {
      total += 1;
      if (data[i] < 40) cleared += 1;
    }
    const ratio = cleared / (total || 1);
    setProgress(ratio);
    if (ratio >= 0.44) {
      completedRef.current = true;
      onComplete();
    }
  }, [onComplete]);

  const scratchAt = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || completedRef.current) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;

      const prev = lastPtRef.current;
      const dist = prev ? Math.hypot(x - prev.x, y - prev.y) : 8;
      onScratchMove(dist / 16);

      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 34;

      ctx.beginPath();
      if (prev) {
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(x, y);
      } else {
        ctx.moveTo(x - 0.1, y);
        ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Organic feathered edge flecks
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(
          x + (Math.random() - 0.5) * 26,
          y + (Math.random() - 0.5) * 22,
          5 + Math.random() * 7,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.restore();

      lastPtRef.current = { x, y };
      checkCounterRef.current += 1;
      if (checkCounterRef.current % 5 === 0) {
        measureCleared();
      }
    },
    [measureCleared, onScratchMove],
  );

  return (
    <div className="relative mt-3 overflow-hidden rounded-lg border border-paper-ink/20 bg-[#efe0c0] px-4 py-3 text-center shadow-[inset_0_2px_8px_rgba(62,38,16,0.16)]">
      {/* Underlying embossed ROMA stamp */}
      <div className="select-none py-1">
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-paper-ink/60">
          Destino confirmado · Italia &amp; Austria
        </p>
        <motion.p
          className="mt-0.5 font-serif text-4xl font-semibold tracking-[0.14em] text-wax-crimson sm:text-5xl"
          animate={
            revealed
              ? { scale: [0.95, 1.04, 1], opacity: 1 }
              : { scale: 1, opacity: 0.92 }
          }
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {CITIES.roma.name.toUpperCase()}
        </motion.p>
        <p className="mt-0.5 font-mono text-[10px] tracking-[0.24em] text-paper-ink/65">
          ROMA · FIRENZE · WIEN
        </p>
      </div>

      {/* Metallic gold-foil overlay */}
      <AnimatePresence>
        {!revealed && (
          <motion.div
            className="absolute inset-0 touch-none"
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <canvas
              ref={canvasRef}
              className="h-full w-full cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                scratchingRef.current = true;
                lastPtRef.current = null;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!scratchingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                scratchingRef.current = false;
                lastPtRef.current = null;
                measureCleared();
              }}
              onPointerCancel={() => {
                scratchingRef.current = false;
                lastPtRef.current = null;
              }}
            />
            {/* Accessible keyboard / reduced-motion reveal control */}
            <button
              type="button"
              onClick={onComplete}
              className={`absolute right-2 bottom-1.5 rounded-full bg-paper-ink/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-paper-linen transition-opacity ${
                reduced || progress > 0.12
                  ? "opacity-90"
                  : "sr-only focus:not-sr-only"
              }`}
              aria-label="Revelar destino sin raspar"
            >
              Revelar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function RitualAct({
  audio,
  availableAudio,
  reduced,
  onUnlockAudio,
  onBoardFlight,
}: RitualActProps) {
  const [stage, setStage] = useState<RitualStage>("sealed");
  const [typedLen, setTypedLen] = useState(0);
  const [showFollowUp, setShowFollowUp] = useState(false);

  const stubX = useMotionValue(0);
  const stubRotate = useTransform(stubX, [0, 160], [0, 7.5]);
  const stubOpacity = useTransform(stubX, [0, 190], [1, 0.45]);
  const tearHintOpacity = useTransform(stubX, [0, 60], [1, 0.2]);

  // Step 1: Crack the wax seal -> unlock audio -> pull out boarding pass
  const handleCrackSeal = () => {
    if (stage !== "sealed") return;
    audio.unlock(availableAudio);
    audio.playWaxCrack();
    audio.startMusic();
    onUnlockAudio();
    setStage("opening");

    window.setTimeout(
      () => {
        audio.playPaperSlide();
        setStage("scratch");
      },
      reduced ? 180 : 620,
    );
  };

  // Step 2: Gold foil cleared -> play warm bloom -> type Camilo lyric
  const handleFoilRevealed = useCallback(() => {
    setStage((prev) => {
      if (prev === "revealed" || prev === "tearing") return prev;
      audio.playRevealChime();
      return "revealed";
    });
  }, [audio]);

  useEffect(() => {
    if (stage !== "revealed" || reduced) return;

    let i = 0;
    let followTimer: number | undefined;
    const id = window.setInterval(() => {
      i += 1;
      setTypedLen(i);
      if (i >= TRIP.songHook.length) {
        window.clearInterval(id);
        followTimer = window.setTimeout(() => setShowFollowUp(true), 420);
      }
    }, 36);

    return () => {
      window.clearInterval(id);
      if (followTimer !== undefined) window.clearTimeout(followTimer);
    };
  }, [stage, reduced]);

  const effectiveTypedLen = reduced ? TRIP.songHook.length : typedLen;
  const effectiveShowFollowUp = reduced || showFollowUp;

  // Step 3: Tear perforated stub -> paper rip SFX -> launch into 3D Atlantic flight
  const triggerTear = useCallback(() => {
    if (stage !== "revealed") return;
    setStage("tearing");
    audio.playPaperTear();
    window.setTimeout(() => {
      onBoardFlight();
    }, reduced ? 220 : 680);
  }, [audio, onBoardFlight, reduced, stage]);

  const showTicket =
    stage === "scratch" || stage === "revealed" || stage === "tearing";

  return (
    <motion.section
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 pt-16 pb-10 sm:px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -26, scale: 0.96 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <AnimatePresence mode="wait">
        {/* PHASE 1A: Wax-sealed heirloom envelope */}
        {!showTicket && (
          <motion.div
            key="envelope"
            className="flex w-full max-w-[360px] flex-col items-center"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40, scale: 0.94 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.28em] text-roma-gold/75">
              {TRIP.anniversaryLabel}
            </p>
            <h1 className="mb-8 text-center font-serif text-4xl leading-tight text-paper-linen sm:text-5xl">
              Un año, {TRIP.nickname}.
            </h1>

            {/* Dark Linen Envelope with 3D Flap & Wax Seal */}
            <div
              className={`${styles.envelopeBody} relative flex h-[232px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-soft-gold/25`}
              style={{ perspective: "900px" }}
            >
              {/* Gold filigree inner frame */}
              <div className="pointer-events-none absolute inset-3 rounded-xl border border-soft-gold/18" />

              {/* Top triangular envelope flap */}
              <motion.div
                className="pointer-events-none absolute inset-x-0 top-0 h-[126px] origin-top"
                animate={
                  stage === "opening"
                    ? { rotateX: -160, opacity: 0.35 }
                    : { rotateX: 0, opacity: 1 }
                }
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  background:
                    "linear-gradient(180deg, #351824 0%, #241018 100%)",
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  borderBottom: "1px solid rgba(212, 175, 55, 0.25)",
                }}
              />

              {/* Subtle gold V-seam */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                viewBox="0 0 360 232"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M 2 2 L 180 126 L 358 2"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="1"
                />
                <path
                  d="M 2 230 L 145 112 M 358 230 L 215 112"
                  fill="none"
                  stroke="#D4AF37"
                  strokeOpacity="0.4"
                  strokeWidth="0.8"
                />
              </svg>

              {/* Embossed recipient script on bottom right */}
              <span className="pointer-events-none absolute bottom-4 right-5 font-serif italic text-xs text-paper-linen/45">
                Para {TRIP.passenger}
              </span>
              <span className="pointer-events-none absolute bottom-4 left-5 font-mono text-[10px] uppercase tracking-[0.2em] text-roma-gold/50">
                De {TRIP.sender}
              </span>

              {/* 3D Wax Seal Button — user gesture unlocks audio */}
              <motion.button
                type="button"
                onClick={handleCrackSeal}
                disabled={stage !== "sealed"}
                className={`${styles.waxSeal} z-10 flex h-24 w-24 cursor-pointer flex-col items-center justify-center text-roma-cream`}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                animate={
                  stage === "opening"
                    ? { scale: 1.32, opacity: 0, rotate: 18 }
                    : {
                        scale: [1, 1.035, 1],
                      }
                }
                transition={
                  stage === "opening"
                    ? { duration: 0.34, ease: "easeOut" }
                    : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
                }
                aria-label="Romper el sello y abrir el sobre"
              >
                <span className="font-serif text-2xl font-semibold tracking-wider text-[#f7dca2] drop-shadow-[0_1px_2px_rgba(40,5,10,0.9)]">
                  I
                </span>
                <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.22em] text-[#f7dca2]/90">
                  Abrir
                </span>
              </motion.button>
            </div>

            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.22em] text-roma-gold/65">
              Toca el sello para abrir
            </p>
          </motion.div>
        )}

        {/* PHASE 1B: Heirloom Linen Boarding Pass + Scratch Foil + Tear-Off Stub */}
        {showTicket && (
          <motion.div
            key="boarding-pass"
            className="flex w-full max-w-[392px] flex-col items-center"
            initial={{ opacity: 0, y: 70, rotateX: 16, scale: 0.93 }}
            animate={
              stage === "tearing"
                ? { opacity: 0.25, y: -48, scale: 0.92, rotateX: 14 }
                : { opacity: 1, y: 0, rotateX: 0, scale: 1 }
            }
            transition={{
              type: "spring",
              stiffness: 155,
              damping: 22,
              mass: 0.9,
            }}
          >
            {/* Upper Boarding Pass Body */}
            <div
              className={`${styles.linenCard} w-full rounded-t-2xl px-5 pt-5 pb-4 sm:px-6`}
            >
              {/* Top luxury airline header */}
              <div className="flex items-center justify-between border-b border-paper-ink/20 pb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-paper-ink/75">
                <span>Boleto de Aniversario</span>
                <span className="text-wax-crimson">{TRIP.shortRange}</span>
              </div>

              {/* Big Editorial Route: AUS -> FCO */}
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="font-serif text-[2.65rem] leading-none font-semibold tracking-tight text-paper-ink sm:text-5xl">
                    {CITIES.austin.code}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-paper-ink/60">
                    {CITIES.austin.name}
                  </p>
                </div>

                <div className="flex flex-1 flex-col items-center px-3">
                  <div className="flex w-full items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-wax-crimson" />
                    <span className="h-px flex-1 border-t border-dashed border-paper-ink/40" />
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="text-wax-crimson"
                      aria-hidden
                    >
                      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" />
                    </svg>
                    <span className="h-px flex-1 border-t border-dashed border-paper-ink/40" />
                    <span className="h-1.5 w-1.5 rounded-full bg-wax-crimson" />
                  </div>
                  <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-paper-ink/55">
                    9 DIC 2026
                  </span>
                </div>

                <div className="text-right">
                  <p className="font-serif text-[2.65rem] leading-none font-semibold tracking-tight text-paper-ink sm:text-5xl">
                    {CITIES.roma.code}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-paper-ink/60">
                    {stage === "scratch" ? "••••" : CITIES.roma.name}
                  </p>
                </div>
              </div>

              {/* Passenger metadata (no flight number / gate / seat) */}
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-paper-ink/15 pt-3">
                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper-ink/55">
                    Pasajera
                  </dt>
                  <dd className="font-serif text-base font-semibold text-paper-ink">
                    {TRIP.passenger}
                  </dd>
                </div>
                <div className="text-right">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper-ink/55">
                    Motivo
                  </dt>
                  <dd className="font-serif text-base font-semibold text-paper-ink">
                    {TRIP.ticketMotive}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper-ink/55">
                    Clase
                  </dt>
                  <dd className="font-serif text-sm font-medium italic text-wax-crimson">
                    {TRIP.ticketClass}
                  </dd>
                </div>
              </dl>

              {/* Gold-Foil Scratch-Off Destination Reveal */}
              <GoldFoilScratch
                revealed={stage === "revealed" || stage === "tearing"}
                reduced={reduced}
                onScratchMove={(speed) => audio.playFoilScratch(speed)}
                onComplete={handleFoilRevealed}
              />
            </div>

            {/* Perforated Tear-Off Stub */}
            <motion.div
              className={`${styles.linenCard} w-full rounded-b-2xl px-5 pt-0 pb-4 sm:px-6`}
              style={{
                x: stubX,
                rotate: stubRotate,
                opacity: stubOpacity,
                transformOrigin: "left top",
              }}
              drag={stage === "revealed" && !reduced ? "x" : false}
              dragConstraints={{ left: 0, right: 200 }}
              dragElastic={{ left: 0.04, right: 0.25 }}
              dragSnapToOrigin={stage === "revealed"}
              onDragEnd={(_, info) => {
                if (info.offset.x > 85 || info.velocity.x > 420) {
                  triggerTear();
                }
              }}
              animate={
                stage === "tearing"
                  ? { x: 240, y: 120, rotate: 22, opacity: 0 }
                  : undefined
              }
              transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className={`${styles.perforation} -mx-5 mb-3.5 sm:-mx-6`} />

              {stage === "scratch" ? (
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-paper-ink/55">
                  <span>Talón de embarque</span>
                  <span>Raspa arriba ↑</span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <motion.div
                    style={{ opacity: tearHintOpacity }}
                    className="flex items-center gap-2 text-left"
                  >
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-wax-crimson">
                      Desliza para cortar →
                    </span>
                  </motion.div>

                  <button
                    type="button"
                    onClick={triggerTear}
                    className="min-h-11 shrink-0 cursor-pointer rounded-full border border-wax-crimson/40 bg-wax-crimson px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-paper-linen shadow-sm transition-transform active:scale-95"
                  >
                    Abordar ✈
                  </button>
                </div>
              )}
            </motion.div>

            {/* Camilo Lyric + Celebratory Follow-up */}
            <div className="mt-6 min-h-[5.4rem] max-w-sm px-2 text-center">
              {stage === "scratch" ? (
                <p className="font-serif italic text-sm text-roma-cream/70">
                  Pasa el dedo por el sello dorado para descubrir el pase oficial.
                </p>
              ) : (
                <>
                  <p className="font-serif italic text-lg leading-snug text-paper-linen sm:text-xl">
                    &ldquo;{TRIP.songHook.slice(0, effectiveTypedLen)}
                    {effectiveTypedLen >= TRIP.songHook.length ? "\u201D" : ""}
                  </p>
                  <AnimatePresence>
                    {effectiveShowFollowUp && (
                      <motion.p
                        className="mt-2 font-serif text-sm text-roma-gold sm:text-base"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, ease: "easeOut" }}
                      >
                        {TRIP.revealFollowUp}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
