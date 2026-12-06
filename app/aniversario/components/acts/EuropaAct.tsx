"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { AniversarioAudio } from "../../lib/audio";
import { CITIES, CITY_ORDER, type CityId } from "../../data/trip";

type BridgeType = "train" | "flight" | null;

interface EuropaActProps {
  audio: AniversarioAudio;
  city: CityId;
  reduced: boolean;
  onChangeCity: (next: CityId) => void;
  onFinishEurope: () => void;
}

/**
 * Roma Scene: Full-bleed twilight gouache plate + physics-driven gold coin toss
 * into the shimmering Trevi fountain pool with concentric golden water ripples.
 */
function RomaInteraction({
  audio,
  reduced,
  onNext,
}: {
  audio: AniversarioAudio;
  reduced: boolean;
  onNext: () => void;
}) {
  const [coinState, setCoinState] = useState<"ready" | "flying" | "wished">("ready");
  const dragStartY = useRef<number | null>(null);

  const tossCoin = useCallback(() => {
    if (coinState !== "ready") return;
    setCoinState("flying");
    audio.playCoinFlick();
    window.setTimeout(
      () => {
        audio.playCoinSplash();
        setCoinState("wished");
      },
      reduced ? 180 : 880,
    );
  }, [audio, coinState, reduced]);

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between px-5 pt-20 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Top editorial city title floating cleanly in the painted twilight sky */}
      <motion.header
        className="mx-auto max-w-md text-center"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-roma-gold drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
          Capítulo I · {CITIES.roma.dates} · {CITIES.roma.country}
        </p>
        <h2 className="mt-1.5 font-serif text-5xl tracking-tight text-paper-linen drop-shadow-[0_6px_24px_rgba(12,4,8,0.85)] sm:text-6xl">
          {CITIES.roma.name}
        </h2>
      </motion.header>

      {/* Fountain water splash & wish zone (aligned over lower painted basin) */}
      <div className="relative mx-auto flex w-full max-w-sm flex-col items-center">
        {/* Concentric golden water ripples on splash */}
        <AnimatePresence>
          {coinState === "wished" && (
            <div
              className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2"
              aria-hidden
            >
              {[0, 1, 2].map((ring) => (
                <motion.span
                  key={ring}
                  className="absolute top-1/2 left-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full border border-roma-gold/75"
                  initial={{ width: 16, height: 8, opacity: 0.95 }}
                  animate={{
                    width: 190 + ring * 38,
                    height: 62 + ring * 16,
                    opacity: 0,
                  }}
                  transition={{
                    duration: 1.65,
                    delay: ring * 0.24,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Gold Coin — flick up or tap */}
        <div className="relative flex min-h-[124px] w-full flex-col items-center justify-end">
          {coinState !== "wished" && (
            <motion.button
              type="button"
              onClick={tossCoin}
              onPointerDown={(e) => {
                dragStartY.current = e.clientY;
              }}
              onPointerUp={(e) => {
                if (
                  dragStartY.current !== null &&
                  dragStartY.current - e.clientY > 28
                ) {
                  tossCoin();
                }
                dragStartY.current = null;
              }}
              className="group relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-[#fff2c2]/70 shadow-[0_14px_30px_rgba(0,0,0,0.55),inset_0_2px_6px_rgba(255,250,220,0.75)]"
              style={{
                background:
                  "radial-gradient(circle at 32% 28%, #fff1be 0%, #e1b552 46%, #9d6f1f 100%)",
              }}
              animate={
                coinState === "flying"
                  ? {
                      y: [-4, -155, -72],
                      scale: [1, 0.82, 0.32],
                      rotateX: [0, 720, 1260],
                      opacity: [1, 1, 0],
                    }
                  : { y: [0, -6, 0] }
              }
              transition={
                coinState === "flying"
                  ? { duration: 0.86, ease: [0.22, 0.72, 0.35, 1] }
                  : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
              }
              aria-label="Lanzar moneda a la Fontana di Trevi"
            >
              <span className="font-serif text-lg font-semibold text-[#54340a]">
                I
              </span>
            </motion.button>
          )}

          {coinState === "ready" && (
            <p className="mt-3 rounded-full bg-roma-night/65 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-roma-cream/90 backdrop-blur-md">
              Desliza hacia arriba o toca la moneda
            </p>
          )}

          {coinState === "wished" && (
            <motion.div
              className="w-full rounded-2xl border border-soft-gold/30 bg-roma-night/75 px-5 py-4 text-center backdrop-blur-md shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="font-serif italic text-lg leading-snug text-paper-linen sm:text-xl">
                Pide un deseo...
              </p>
              <p className="mt-1 font-serif text-sm text-roma-gold sm:text-base">
                (el mío ya se cumplió: tú)
              </p>
              <button
                type="button"
                onClick={onNext}
                className="mt-4 min-h-11 cursor-pointer rounded-full border border-soft-gold/55 bg-roma-terracotta/85 px-6 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-linen transition-transform active:scale-95"
              >
                Tren a Firenze →
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Firenze Scene: Full-bleed golden-hour Duomo gouache plate + draggable sun
 * across the painted sky that shifts color grading, sunbeams, and audio warmth in real time.
 */
function FirenzeInteraction({
  audio,
  sunT,
  onSunChange,
  onNext,
}: {
  audio: AniversarioAudio;
  sunT: number;
  onSunChange: (t: number) => void;
  onNext: () => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [completed, setCompleted] = useState(false);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      onSunChange(ratio);
      audio.setSunsetWarmth(ratio);
      if (ratio >= 0.62) setCompleted(true);
    },
    [audio, onSunChange],
  );

  // Arc coordinates across the open top sky
  const sunXPercent = 12 + sunT * 76;
  const sunYOffset = Math.sin(sunT * Math.PI) * -32 + sunT * 38;

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between px-5 pt-20 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Top header */}
      <motion.header
        className="mx-auto max-w-md text-center"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-firenze-cream drop-shadow-[0_2px_10px_rgba(25,8,12,0.85)]">
          Capítulo II · {CITIES.firenze.dates} · Toscana
        </p>
        <h2 className="mt-1.5 font-serif text-5xl tracking-tight text-paper-linen drop-shadow-[0_6px_26px_rgba(22,8,12,0.85)] sm:text-6xl">
          {CITIES.firenze.name}
        </h2>
      </motion.header>

      {/* Interactive Celestial Sun Arc in the open upper sky */}
      <div className="mx-auto my-auto w-full max-w-sm">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Desliza el sol para bajar el atardecer sobre el Duomo"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(sunT * 100)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") {
              const next = Math.min(1, sunT + 0.12);
              onSunChange(next);
              audio.setSunsetWarmth(next);
              if (next >= 0.62) setCompleted(true);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
              const next = Math.max(0, sunT - 0.12);
              onSunChange(next);
              audio.setSunsetWarmth(next);
            }
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            draggingRef.current = true;
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          className="relative h-28 w-full touch-none cursor-ew-resize select-none"
        >
          {/* Subtle dotted solar arc */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 320 112"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              d="M 28 72 Q 160 8 292 86"
              fill="none"
              stroke="#fff0cf"
              strokeOpacity="0.45"
              strokeWidth="1.25"
              strokeDasharray="3 6"
            />
          </svg>

          {/* Draggable radiant sun orb */}
          <div
            className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${sunXPercent}%`,
              transform: `translate(-50%, calc(-50% + ${sunYOffset}px))`,
            }}
          >
            <div
              className="h-14 w-14 rounded-full border border-white/75"
              style={{
                background:
                  "radial-gradient(circle, #fffdf0 0%, #ffd982 48%, rgba(236,132,74,0.65) 100%)",
                boxShadow: `0 0 ${32 + sunT * 46}px rgba(255, 206, 118, ${0.7 + sunT * 0.3})`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom caption / CTA */}
      <div className="mx-auto w-full max-w-sm">
        {!completed ? (
          <div className="rounded-full bg-firenze-night/70 px-5 py-2.5 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-firenze-cream backdrop-blur-md">
            Desliza el sol sobre el cielo de Florencia →
          </div>
        ) : (
          <motion.div
            className="rounded-2xl border border-firenze-cream/30 bg-firenze-night/78 px-5 py-4 text-center backdrop-blur-md shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-serif italic text-lg leading-snug text-paper-linen sm:text-xl">
              El atardecer más bonito... contigo al lado.
            </p>
            <button
              type="button"
              onClick={onNext}
              className="mt-4 min-h-11 cursor-pointer rounded-full border border-firenze-cream/45 bg-firenze-terracotta/90 px-6 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-linen transition-transform active:scale-95"
            >
              Volar a Viena →
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

const LANTERN_STRINGS = [
  {
    id: 0,
    label: "Encender guirnalda izquierda",
    path: "M 10 38 Q 95 72 185 44",
    bulbs: [
      [34, 48], [66, 56], [98, 59], [132, 56], [164, 49],
    ],
  },
  {
    id: 1,
    label: "Encender guirnalda central",
    path: "M 135 50 Q 225 84 315 48",
    bulbs: [
      [160, 61], [192, 69], [225, 72], [258, 68], [290, 58],
    ],
  },
  {
    id: 2,
    label: "Encender puestos navideños",
    path: "M 32 102 Q 160 128 296 96",
    bulbs: [
      [62, 109], [104, 116], [148, 119], [192, 117], [236, 111], [274, 102],
    ],
  },
  {
    id: 3,
    label: "Iluminar toda la plaza",
    path: "M 18 148 Q 165 170 308 142",
    bulbs: [
      [54, 155], [106, 161], [162, 163], [218, 159], [272, 150],
    ],
  },
] as const;

/**
 * Wien Scene: Full-bleed nocturnal Vienna Christmas market gouache plate +
 * interactive glowing amber lantern garlands with Viennese celesta music-box chimes.
 */
function WienInteraction({
  audio,
  litCount,
  onLightNext,
  onNext,
}: {
  audio: AniversarioAudio;
  litCount: number;
  onLightNext: () => void;
  onNext: () => void;
}) {
  const allLit = litCount >= LANTERN_STRINGS.length;

  const handleIgnite = () => {
    if (allLit) return;
    audio.playLanternChime(litCount);
    onLightNext();
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-between px-5 pt-20 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Top header in deep Prussian midnight sky */}
      <motion.header
        className="mx-auto max-w-md text-center"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-wien-amber drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          Capítulo III · {CITIES.wien.dates} · {CITIES.wien.country}
        </p>
        <h2 className="mt-1.5 font-serif text-5xl tracking-tight text-wien-snow drop-shadow-[0_6px_26px_rgba(4,10,24,0.85)] sm:text-6xl">
          {CITIES.wien.name}
        </h2>
      </motion.header>

      {/* Interactive Lantern Strings draped across the snowy square */}
      <button
        type="button"
        onClick={handleIgnite}
        disabled={allLit}
        aria-label={
          allLit
            ? "Todas las luces del mercado están encendidas"
            : `Encender las luces del mercado (${litCount} de ${LANTERN_STRINGS.length})`
        }
        className={`relative mx-auto my-auto h-52 w-full max-w-md ${
          allLit ? "cursor-default" : "cursor-pointer"
        }`}
      >
        <svg
          className="h-full w-full overflow-visible"
          viewBox="0 0 320 190"
          aria-hidden
        >
          {LANTERN_STRINGS.map((strand, idx) => {
            const lit = idx < litCount;
            return (
              <g key={strand.id}>
                <path
                  d={strand.path}
                  fill="none"
                  stroke={lit ? "#f5c26b" : "rgba(243,240,232,0.22)"}
                  strokeWidth={lit ? 1.4 : 1}
                />
                {strand.bulbs.map(([cx, cy], bIdx) => (
                  <g key={`${strand.id}-${bIdx}`}>
                    {lit && (
                      <motion.circle
                        cx={cx}
                        cy={cy}
                        r={16}
                        fill="rgba(255, 198, 102, 0.34)"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{
                          scale: [0.85, 1.15, 0.95],
                          opacity: [0.45, 0.72, 0.55],
                        }}
                        transition={{
                          duration: 2.4,
                          delay: bIdx * 0.08,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                    )}
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={lit ? 3.8 : 2.3}
                      fill={lit ? "#fff3cf" : "rgba(243,240,232,0.35)"}
                      initial={false}
                      animate={{ scale: lit ? 1 : 0.85 }}
                      transition={{ duration: 0.35, delay: bIdx * 0.04 }}
                    />
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </button>

      {/* Bottom prompt / finale transition */}
      <div className="mx-auto w-full max-w-sm">
        {!allLit ? (
          <button
            type="button"
            onClick={handleIgnite}
            className="min-h-12 w-full cursor-pointer rounded-full border border-wien-amber/40 bg-wien-midnight/75 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-wien-amber backdrop-blur-md transition-transform active:scale-95"
          >
            Toca para encender el mercado · {litCount}/{LANTERN_STRINGS.length}
          </button>
        ) : (
          <motion.div
            className="rounded-2xl border border-wien-amber/35 bg-wien-midnight/80 px-5 py-4 text-center backdrop-blur-md shadow-[0_18px_45px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-serif italic text-lg leading-snug text-wien-snow sm:text-xl">
              Nuestro primer invierno europeo, bajo las luces de Viena.
            </p>
            <button
              type="button"
              onClick={onNext}
              className="mt-4 min-h-11 cursor-pointer rounded-full border border-wien-amber/60 bg-wien-amber px-6 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-wien-midnight transition-transform active:scale-95"
            >
              Un año de nosotros →
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function EuropaAct({
  audio,
  city,
  reduced,
  onChangeCity,
  onFinishEurope,
}: EuropaActProps) {
  const [bridge, setBridge] = useState<BridgeType>(null);
  const [sunT, setSunT] = useState(0.18);
  const [wienLights, setWienLights] = useState(0);

  // Restore crisp audio filter whenever leaving Florence
  useEffect(() => {
    if (city === "firenze") {
      audio.setSunsetWarmth(sunT);
    } else {
      audio.resetFilter();
    }
  }, [audio, city, sunT]);

  const transitionToCity = (next: CityId) => {
    if (reduced) {
      onChangeCity(next);
      return;
    }

    if (city === "roma" && next === "firenze") {
      setBridge("train");
      audio.playTrainRhythm(3);
      window.setTimeout(() => {
        onChangeCity("firenze");
        setBridge(null);
      }, 1650);
    } else if (city === "firenze" && next === "wien") {
      setBridge("flight");
      audio.playPaperSlide();
      window.setTimeout(() => {
        onChangeCity("wien");
        setBridge(null);
      }, 1500);
    } else {
      onChangeCity(next);
    }
  };

  const activePoster = CITIES[city].poster ?? "/aniversario/roma.jpg";

  // Dynamic real-time lighting filter on the Firenze illustration
  const imageFilter =
    city === "firenze"
      ? `brightness(${(0.76 + sunT * 0.34).toFixed(2)}) saturate(${(
          0.88 +
          sunT * 0.38
        ).toFixed(2)}) sepia(${(sunT * 0.16).toFixed(2)})`
      : city === "wien"
        ? `brightness(${(0.82 + (wienLights / 4) * 0.28).toFixed(2)})`
        : "brightness(0.95)";

  return (
    <motion.section
      className="relative z-10 min-h-[100dvh] w-full overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75 }}
    >
      {/* Full-bleed Custom Mid-Century Gouache Poster Plate */}
      <AnimatePresence mode="wait">
        <motion.div
          key={city}
          className="fixed inset-0 z-0"
          initial={{ opacity: 0, scale: reduced ? 1 : 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: reduced ? 1 : 1.03 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={activePoster}
            alt={`Ilustración gouache de ${CITIES[city].name}`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center transition-[filter] duration-300"
            style={{ filter: imageFilter }}
          />

          {/* Top & bottom legibility scrims that preserve the artwork */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(14,7,11,0.58) 0%, rgba(14,7,11,0.06) 34%, rgba(14,7,11,0.08) 66%, rgba(14,7,11,0.68) 100%)",
            }}
          />

          {/* Firenze live golden-hour sunbeam screen wash */}
          {city === "firenze" && (
            <div
              className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-200"
              style={{
                opacity: 0.18 + sunT * 0.45,
                background: `radial-gradient(circle at ${12 + sunT * 76}% ${
                  26 + sunT * 18
                }%, rgba(255, 210, 128, 0.78) 0%, rgba(223, 122, 72, 0.25) 45%, transparent 74%)`,
              }}
            />
          )}

          {/* Wien warm market lantern glow wash over the painted snow */}
          {city === "wien" && wienLights > 0 && (
            <div
              className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-700"
              style={{
                opacity: (wienLights / 4) * 0.52,
                background:
                  "radial-gradient(ellipse 80% 50% at 54% 72%, rgba(255, 192, 92, 0.72) 0%, rgba(212, 140, 52, 0.22) 55%, transparent 82%)",
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Minimalist floating European route breadcrumb */}
      <nav
        aria-label="Ciudades del viaje"
        className="fixed top-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-paper-linen/20 bg-warm-black/55 px-4 py-2 backdrop-blur-md"
      >
        {CITY_ORDER.map((id, idx) => {
          const active = id === city;
          return (
            <div key={id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeCity(id)}
                className={`cursor-pointer font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  active
                    ? "font-semibold text-roma-gold"
                    : "text-paper-linen/55 hover:text-paper-linen/85"
                }`}
              >
                {CITIES[id].name}
              </button>
              {idx < CITY_ORDER.length - 1 && (
                <span className="text-[9px] text-paper-linen/30">·</span>
              )}
            </div>
          );
        })}
      </nav>

      {/* Active city interactive layer */}
      <div className="relative z-20">
        <AnimatePresence mode="wait">
          {city === "roma" && (
            <motion.div
              key="roma"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <RomaInteraction
                audio={audio}
                reduced={reduced}
                onNext={() => transitionToCity("firenze")}
              />
            </motion.div>
          )}

          {city === "firenze" && (
            <motion.div
              key="firenze"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <FirenzeInteraction
                audio={audio}
                sunT={sunT}
                onSunChange={setSunT}
                onNext={() => transitionToCity("wien")}
              />
            </motion.div>
          )}

          {city === "wien" && (
            <motion.div
              key="wien"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <WienInteraction
                audio={audio}
                litCount={wienLights}
                onLightNext={() => setWienLights((n) => Math.min(4, n + 1))}
                onNext={onFinishEurope}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Brief Poetic Kinetic Travel Bridge (Train / Alpine Flight) */}
      <AnimatePresence>
        {bridge && (
          <motion.div
            key={bridge}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center backdrop-blur-md"
            style={{
              background:
                bridge === "train"
                  ? "linear-gradient(120deg, rgba(35,17,23,0.92), rgba(112,56,34,0.88))"
                  : "linear-gradient(160deg, rgba(12,22,43,0.94), rgba(30,50,89,0.88))",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-roma-gold">
              {bridge === "train"
                ? "ROMA → FIRENZE · EN TREN · 12 DIC"
                : "FLR → VIE · RUMBO AL INVIERNO · 15 DIC"}
            </p>
            <p className="mt-3 font-serif italic text-2xl text-paper-linen sm:text-3xl">
              {bridge === "train"
                ? "Colinas toscanas por la ventana…"
                : "Subiendo hacia la nieve de Viena…"}
            </p>
            <motion.div
              className="mt-6 h-px w-48 bg-gradient-to-r from-transparent via-roma-gold to-transparent"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
