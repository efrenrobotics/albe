"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { AniversarioAudio } from "../lib/audio";

export default function MuteToggle({ audio }: { audio: AniversarioAudio }) {
  const [muted, setMuted] = useState(audio.muted);

  useEffect(() => audio.subscribe(setMuted), [audio]);

  return (
    <motion.button
      type="button"
      onClick={() => audio.toggleMute()}
      className="fixed top-5 right-5 z-[60] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-soft-gold/35 bg-warm-black/65 text-roma-gold backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, type: "spring", stiffness: 260, damping: 22 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      aria-label={muted ? "Activar sonido" : "Silenciar"}
      aria-pressed={muted}
    >
      {muted ? (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
    </motion.button>
  );
}
