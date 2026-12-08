"use client";

import { useSyncExternalStore } from "react";
import { getChapterOpeningStatus } from "../../lib/chapters";

let currentMinute = Math.floor(Date.now() / 60_000);
const listeners = new Set<() => void>();
let intervalId: number | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (intervalId === null && typeof window !== "undefined") {
    currentMinute = Math.floor(Date.now() / 60_000);
    intervalId = window.setInterval(() => {
      const next = Math.floor(Date.now() / 60_000);
      if (next !== currentMinute) {
        currentMinute = next;
        listeners.forEach((cb) => cb());
      }
    }, 15_000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getClientSnapshot(): number {
  return currentMinute * 60_000;
}

function getServerSnapshot(): number | null {
  return null;
}

interface ChapterStatusProps {
  opensAtIso: string;
}

export default function ChapterStatus({ opensAtIso }: ChapterStatusProps) {
  const nowMs = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (nowMs === null) return null;

  const status = getChapterOpeningStatus(new Date(opensAtIso), nowMs);
  if (!status) return null;

  return (
    <p className="mapa-label inline-flex items-center gap-2 mt-2 !text-accent">
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full bg-current shrink-0"
      />
      <span>{status}</span>
    </p>
  );
}
