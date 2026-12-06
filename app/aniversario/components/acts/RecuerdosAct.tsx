"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import type { AniversarioAudio } from "../../lib/audio";
import { FUTURE_POLAROIDS, MEMORIES, type MemoryPhoto } from "../../data/trip";
import styles from "../../aniversario.module.css";

function DraggableTopPolaroid({
  photo,
  index,
  total,
  reduced,
  onDismiss,
}: {
  photo: MemoryPhoto;
  index: number;
  total: number;
  reduced: boolean;
  onDismiss: (dir: number) => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-18, photo.tilt, 18]);

  return (
    <motion.div
      className={`${styles.polaroid} absolute inset-0 flex cursor-grab flex-col rounded-sm p-3 pb-4 select-none active:cursor-grabbing`}
      style={{
        x,
        rotate: reduced ? photo.tilt : rotate,
        zIndex: 20,
      }}
      drag={!reduced}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.85}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 88 || Math.abs(info.velocity.x) > 420) {
          onDismiss(info.offset.x >= 0 ? 1 : -1);
        } else if (info.offset.y < -85 || info.velocity.y < -420) {
          onDismiss(1);
        }
      }}
      onClick={() => onDismiss(1)}
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{
        opacity: 0,
        x: reduced ? 0 : 280,
        rotate: reduced ? 0 : 18,
        transition: { duration: 0.34, ease: [0.4, 0, 0.2, 1] },
      }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      role="button"
      tabIndex={0}
      aria-label={`${photo.caption} — foto ${index + 1} de ${total}. Toca o desliza para la siguiente`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onDismiss(1);
        }
      }}
    >
      <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-warm-black/15">
        <Image
          src={photo.src}
          alt={photo.caption}
          fill
          priority={index < 2}
          sizes="(min-width: 640px) 300px, 272px"
          className="pointer-events-none object-cover"
        />
      </div>
      <p className="mt-3 px-1 text-center font-serif italic text-[15px] leading-snug text-paper-ink">
        {photo.caption}
      </p>
    </motion.div>
  );
}

export default function RecuerdosAct({
  audio,
  reduced,
  onContinue,
}: {
  audio: AniversarioAudio;
  reduced: boolean;
  onContinue: () => void;
}) {
  const [index, setIndex] = useState(0);
  const done = index >= MEMORIES.length;

  const dismiss = () => {
    audio.playPolaroidFlick();
    setIndex((i) => Math.min(MEMORIES.length, i + 1));
  };

  const visibleStack = MEMORIES.slice(index, index + 3);

  return (
    <motion.section
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 pt-16 pb-[max(2rem,env(safe-area-inset-bottom))] text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="w-full max-w-lg">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-roma-gold/80">
          8 DIC 2025 — 8 DIC 2026
        </p>
        <h2 className="mt-2 font-serif text-4xl leading-tight text-paper-linen sm:text-5xl">
          Un año de nosotros
        </h2>

        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key="deck"
              className="mt-7 flex flex-col items-center"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45 }}
            >
              {/* Physical 3-deep Polaroid Deck */}
              <div className="relative h-[348px] w-[274px] sm:h-[380px] sm:w-[300px]">
                {/* Background stacked Polaroids for physical depth */}
                {visibleStack
                  .slice(1)
                  .reverse()
                  .map((card, revIdx) => {
                    const depth = visibleStack.length - 1 - revIdx;
                    return (
                      <div
                        key={card.src}
                        aria-hidden
                        className={`${styles.polaroid} pointer-events-none absolute inset-0 rounded-sm p-3 pb-4 transition-transform duration-300`}
                        style={{
                          transform: `translateY(${depth * 7}px) scale(${
                            1 - depth * 0.045
                          }) rotate(${card.tilt}deg)`,
                          zIndex: 10 - depth,
                          opacity: 1 - depth * 0.16,
                        }}
                      >
                        <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-warm-black/15">
                          <Image
                            src={card.src}
                            alt=""
                            fill
                            sizes="(min-width: 640px) 300px, 272px"
                            className="object-cover"
                          />
                        </div>
                      </div>
                    );
                  })}

                {/* Interactive Top Polaroid */}
                <AnimatePresence mode="popLayout">
                  {visibleStack[0] && (
                    <DraggableTopPolaroid
                      key={visibleStack[0].src}
                      photo={visibleStack[0]}
                      index={index}
                      total={MEMORIES.length}
                      reduced={reduced}
                      onDismiss={dismiss}
                    />
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-7 flex items-center gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-roma-cream/70">
                  Desliza o toca · {index + 1}/{MEMORIES.length}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="future-polaroids"
              className="mt-9 flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Three unexposed Polaroid frames waiting to be filled in Europe */}
              <div className="grid w-full grid-cols-3 gap-3 sm:gap-5">
                {FUTURE_POLAROIDS.map((item, idx) => (
                  <motion.figure
                    key={item.city}
                    className={`${styles.polaroid} flex flex-col rounded-sm p-2 pb-3 sm:p-2.5 sm:pb-4`}
                    initial={{ opacity: 0, y: 24, rotate: (idx - 1) * 6 }}
                    animate={{ opacity: 1, y: 0, rotate: (idx - 1) * 3.5 }}
                    transition={{
                      delay: idx * 0.12,
                      type: "spring",
                      stiffness: 180,
                      damping: 20,
                    }}
                  >
                    <div className="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden border border-dashed border-paper-ink/35 bg-warm-black/10 p-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper-ink/55">
                        {item.dates}
                      </span>
                      <span className="mt-1 font-serif text-xs italic text-paper-ink/50">
                        ✦
                      </span>
                    </div>
                    <figcaption className="mt-2 font-serif text-sm font-semibold text-paper-ink sm:text-base">
                      {item.city}
                    </figcaption>
                    <span className="font-serif italic text-[10px] text-paper-ink/60 sm:text-xs">
                      {item.note}
                    </span>
                  </motion.figure>
                ))}
              </div>

              <p className="mt-8 font-serif italic text-lg text-roma-cream sm:text-xl">
                Las que nos faltan por tomar.
              </p>

              <button
                type="button"
                onClick={onContinue}
                className="mt-6 min-h-12 cursor-pointer rounded-full border border-soft-gold/55 bg-warm-black/75 px-7 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-roma-gold backdrop-blur-md transition-transform active:scale-95"
              >
                Abrir el final →
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
