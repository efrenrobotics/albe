"use client";

import { useCallback, useState } from "react";
import { AnimatePresence } from "motion/react";
import { getChapter } from "../lib/chapters";
import MusicPlayer from "../components/MusicPlayer";
import ChapterGate from "../components/chapter/ChapterGate";
import BirthdayParticles from "./components/BirthdayParticles";
import BirthdayMessage from "./components/BirthdayMessage";
import GiftRevealCake from "./components/GiftRevealCake";
import GiftRevealFlowers from "./components/GiftRevealFlowers";
import GiftRevealConcert from "./components/GiftRevealConcert";
import VideoFinale from "./components/VideoFinale";

type Phase =
  | "countdown"
  | "message"
  | "cake"
  | "flowers"
  | "concert"
  | "video";

const CUMPLE_CHAPTER = getChapter("cumple");

export default function BirthdayPage() {
  const [phase, setPhase] = useState<Phase>("countdown");
  const handleEnter = useCallback(() => setPhase("message"), []);

  return (
    <main className="min-h-[100dvh] bg-warm-black relative">
      {phase !== "countdown" && <MusicPlayer src="/audio/las-mananitas.mp3" />}
      {phase !== "countdown" && <BirthdayParticles />}

      <AnimatePresence mode="wait">
        {phase === "countdown" && (
          <ChapterGate
            key="countdown"
            chapter={CUMPLE_CHAPTER}
            title="Feliz Cumpleee"
            onEnter={handleEnter}
          />
        )}

        {phase === "message" && (
          <BirthdayMessage
            key="message"
            onContinue={() => setPhase("cake")}
          />
        )}

        {phase === "cake" && (
          <GiftRevealCake
            key="cake"
            onContinue={() => setPhase("flowers")}
          />
        )}

        {phase === "flowers" && (
          <GiftRevealFlowers
            key="flowers"
            onContinue={() => setPhase("concert")}
          />
        )}

        {phase === "concert" && (
          <GiftRevealConcert
            key="concert"
            onContinue={() => setPhase("video")}
          />
        )}

        {phase === "video" && <VideoFinale key="video" />}
      </AnimatePresence>
    </main>
  );
}
