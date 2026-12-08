"use client";

import { useCallback, useState } from "react";
import { AnimatePresence } from "motion/react";
import { getChapter } from "../lib/chapters";
import MusicPlayer from "../components/MusicPlayer";
import FloatingHearts from "../components/FloatingHearts";
import ChapterGate from "../components/chapter/ChapterGate";
import LandingHero from "../components/LandingHero";
import AskPrompt from "../components/AskPrompt";
import Celebration from "../components/Celebration";
import AdventureReveal from "../components/AdventureReveal";
import PhotoGallery from "../components/PhotoGallery";

type Phase =
  | "countdown"
  | "landing"
  | "ask"
  | "celebration"
  | "adventure"
  | "gallery";

const VALENTIN_CHAPTER = getChapter("valentin");

const VALENTIN_PHOTO = {
  src: "/photos/rooftop.JPG",
  alt: "Albe y Efren en una azotea de noche, con la ciudad detrás",
  caption: "Mi vista favorita (eres tú)",
} as const;

export default function ValentinesPage() {
  const [phase, setPhase] = useState<Phase>("countdown");
  const handleEnter = useCallback(() => setPhase("landing"), []);

  return (
    <main className="min-h-[100dvh] bg-warm-black relative">
      {phase !== "countdown" && <MusicPlayer />}
      {phase !== "countdown" && <FloatingHearts />}

      <AnimatePresence mode="wait">
        {phase === "countdown" && (
          <ChapterGate
            key="countdown"
            chapter={VALENTIN_CHAPTER}
            title="Se vienen cositas"
            photo={VALENTIN_PHOTO}
            onEnter={handleEnter}
          />
        )}

        {phase === "landing" && (
          <LandingHero key="landing" onContinue={() => setPhase("ask")} />
        )}

        {phase === "ask" && (
          <AskPrompt key="ask" onYes={() => setPhase("celebration")} />
        )}

        {phase === "celebration" && (
          <Celebration
            key="celebration"
            onContinue={() => setPhase("adventure")}
          />
        )}

        {phase === "adventure" && (
          <AdventureReveal
            key="adventure"
            onContinue={() => setPhase("gallery")}
          />
        )}

        {phase === "gallery" && <PhotoGallery key="gallery" />}
      </AnimatePresence>
    </main>
  );
}
