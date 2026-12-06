export type Act =
  | "countdown"
  | "ritual"
  | "despegue"
  | "europa"
  | "recuerdos"
  | "final";

export type CityId = "roma" | "firenze" | "wien";

export type StopId = "austin" | CityId;

export interface CityStop {
  id: StopId;
  name: string;
  spanishName: string;
  code: string;
  country: string;
  lat: number;
  lng: number;
  dates?: string;
  nights?: number;
  poster?: string;
  ambientAudio?: string;
}

export interface RouteLeg {
  id: string;
  from: StopId;
  to: StopId;
  mode: "flight" | "train";
  label: string;
  date: string;
}

export interface MemoryPhoto {
  src: string;
  caption: string;
  tilt: number;
}

/**
 * Unlock date: December 8, 2026 at 00:00 CST (UTC-06:00).
 * Our 1-year anniversary.
 */
export const UNLOCK_DATE = new Date("2026-12-08T00:00:00-06:00");

export const ACT_ORDER: readonly Act[] = [
  "countdown",
  "ritual",
  "despegue",
  "europa",
  "recuerdos",
  "final",
] as const;

export const CITY_ORDER: readonly CityId[] = [
  "roma",
  "firenze",
  "wien",
] as const;

export const TRIP = {
  passenger: "Albeimar",
  nickname: "Albe",
  sender: "Freni",
  anniversaryLabel: "8 de diciembre · 1 año",
  rangeLabel: "9–19 de diciembre, 2026",
  shortRange: "9–19 DIC 2026",
  citiesLabel: "Roma, Florencia y Viena",
  songAudioPath: "/audio/aeropuerto.mp3",
  songTitle: "Aeropuerto — Camilo",
  songHook: "Me dicen aeropuerto porque te pongo a viajar.",
  revealFollowUp: "...y nuestro primer año merece celebrarse en Europa.",
  ticketClass: "Primera (en mi corazón)",
  ticketMotive: "Primer Aniversario",
} as const;

export const CITIES: Record<StopId, CityStop> = {
  austin: {
    id: "austin",
    name: "Austin",
    spanishName: "Austin",
    code: "AUS",
    country: "EE. UU.",
    lat: 30.2672,
    lng: -97.7431,
  },
  roma: {
    id: "roma",
    name: "Roma",
    spanishName: "Roma",
    code: "FCO",
    country: "Italia",
    lat: 41.9028,
    lng: 12.4964,
    dates: "9–12 DIC",
    nights: 3,
    poster: "/aniversario/roma.jpg",
    ambientAudio: "/audio/roma-ambient.mp3",
  },
  firenze: {
    id: "firenze",
    name: "Firenze",
    spanishName: "Florencia",
    code: "FLR",
    country: "Italia",
    lat: 43.7696,
    lng: 11.2558,
    dates: "12–15 DIC",
    nights: 3,
    poster: "/aniversario/firenze.jpg",
    ambientAudio: "/audio/firenze-ambient.mp3",
  },
  wien: {
    id: "wien",
    name: "Wien",
    spanishName: "Viena",
    code: "VIE",
    country: "Austria",
    lat: 48.2082,
    lng: 16.3738,
    dates: "15–19 DIC",
    nights: 4,
    poster: "/aniversario/wien.jpg",
    ambientAudio: "/audio/wien-ambient.mp3",
  },
};

export const LEGS: readonly RouteLeg[] = [
  {
    id: "aus-fco",
    from: "austin",
    to: "roma",
    mode: "flight",
    label: "AUS → FCO",
    date: "9 DIC",
  },
  {
    id: "fco-flr",
    from: "roma",
    to: "firenze",
    mode: "train",
    label: "ROMA → FIRENZE",
    date: "12 DIC",
  },
  {
    id: "flr-vie",
    from: "firenze",
    to: "wien",
    mode: "flight",
    label: "FLR → VIE",
    date: "15 DIC",
  },
  {
    id: "vie-aus",
    from: "wien",
    to: "austin",
    mode: "flight",
    label: "VIE → AUS",
    date: "19 DIC",
  },
] as const;

export const MEMORIES: readonly MemoryPhoto[] = [
  {
    src: "/photos/cita.JPG",
    caption: "Desde las primeras salidas supe que eras tu",
    tilt: -3.2,
  },
  {
    src: "/photos/drinks.jpg",
    caption: "Brindando por todo lo bonito que venia",
    tilt: 2.4,
  },
  {
    src: "/photos/navidad.jpg",
    caption: "Contigo cualquier momento se vuelve hogar",
    tilt: -1.8,
  },
  {
    src: "/photos/rooftop.JPG",
    caption: "Naguara, que suerte coincidir contigo",
    tilt: 3.1,
  },
  {
    src: "/photos/vaqueros.JPG",
    caption: "Mi companera favorita para cada locura",
    tilt: -2.6,
  },
  {
    src: "/photos/botas.JPG",
    caption: "De la mano contigo a donde sea",
    tilt: 1.9,
  },
  {
    src: "/photos/brazo.jpg",
    caption: "Un ano entero sintiendome el mas afortunado",
    tilt: -2.1,
  },
  {
    src: "/photos/cangrejo.jpg",
    caption: "Y lo mejor de todo... apenas estamos empezando",
    tilt: 2.8,
  },
] as const;

export const FUTURE_POLAROIDS = [
  { city: "Roma", dates: "9–12 Dic", note: "Trevi de noche" },
  { city: "Firenze", dates: "12–15 Dic", note: "Atardecer en el Duomo" },
  { city: "Wien", dates: "15–19 Dic", note: "Luces en la nieve" },
] as const;
