import { UNLOCK_DATE } from "../aniversario/data/trip";

export type ChapterId = "valentin" | "cumple" | "aniversario";

export interface Chapter {
  id: ChapterId;
  numeral: "I" | "II" | "III";
  ordinalEs: "uno" | "dos" | "tres";
  title: string;
  href: string;
  opensAt: Date;
  tint: `var(--color-chapter-${string})`;
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: "valentin",
    numeral: "I",
    ordinalEs: "uno",
    title: "San Valentín",
    href: "/valentines",
    opensAt: new Date("2026-02-13T13:15:00-06:00"),
    tint: "var(--color-chapter-valentin)",
  },
  {
    id: "cumple",
    numeral: "II",
    ordinalEs: "dos",
    title: "Cumpleaños",
    href: "/birthday",
    opensAt: new Date("2026-02-28T14:00:00-06:00"),
    tint: "var(--color-chapter-cumple)",
  },
  {
    id: "aniversario",
    numeral: "III",
    ordinalEs: "tres",
    title: "Aniversario",
    href: "/aniversario",
    opensAt: UNLOCK_DATE,
    tint: "var(--color-chapter-aniversario)",
  },
] as const;

export function getChapter(id: ChapterId): Chapter {
  const chapter = CHAPTERS.find((item) => item.id === id);
  if (!chapter) {
    throw new Error(`Unknown chapter: ${id}`);
  }
  return chapter;
}

export const formatShortDate = (d: Date) =>
  new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "America/Chicago",
  })
    .format(d)
    .replace(/\./g, "");

export const formatLongDate = (d: Date) =>
  new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    timeZone: "America/Chicago",
  }).format(d);

export const formatLongDateWithYear = (d: Date) =>
  new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Chicago",
  }).format(d);

export const formatTimeCT = (d: Date) =>
  new Intl.DateTimeFormat("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Chicago",
  }).format(d);

const CT_DAY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Chicago",
});

function toCtDayUtcMs(d: Date): number {
  const parts = CT_DAY_FORMATTER.formatToParts(d);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? 0);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? 1);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? 1);
  return Date.UTC(year, month - 1, day);
}

/**
 * Returns the live status microcopy for a not-yet-open chapter, or null if open.
 */
export function getChapterOpeningStatus(opensAt: Date, nowMs: number): string | null {
  if (nowMs >= opensAt.getTime()) return null;
  const nowDay = toCtDayUtcMs(new Date(nowMs));
  const openDay = toCtDayUtcMs(opensAt);
  const diffDays = Math.round((openDay - nowDay) / 86_400_000);
  if (diffDays <= 0) return "Se abre hoy";
  if (diffDays === 1) return "Se abre mañana";
  return `Se abre en ${diffDays} días`;
}
