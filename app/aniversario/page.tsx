import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import AniversarioJourney from "./AniversarioJourney";
import { CITIES, TRIP } from "./data/trip";

export const metadata: Metadata = {
  title: "Un año, Albe ✦",
  description: "Roma, Florencia y Viena — nuestro primer aniversario.",
};

function detectAvailableAudio(): string[] {
  const candidates = [
    TRIP.songAudioPath,
    CITIES.roma.ambientAudio,
    CITIES.firenze.ambientAudio,
    CITIES.wien.ambientAudio,
  ].filter((p): p is string => Boolean(p));

  const publicDir = path.join(process.cwd(), "public");
  return candidates.filter((relPath) => {
    const clean = relPath.replace(/^\/+/, "");
    return fs.existsSync(path.join(publicDir, clean));
  });
}

export default function AniversarioPage() {
  const availableAudio = detectAvailableAudio();
  return <AniversarioJourney availableAudio={availableAudio} />;
}
