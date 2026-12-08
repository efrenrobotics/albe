export interface IsletCircle {
  cx: number;
  cy: number;
  r: number;
  filled: boolean;
}

export interface IslandShape {
  path: string;
  center: { x: number; y: number };
  numeral: { x: number; y: number };
  islets: readonly IsletCircle[];
}

export const ISLAND_SHAPES: readonly [IslandShape, IslandShape, IslandShape] = [
  {
    path: "M38,92 C30,60 58,34 92,30 C128,26 168,42 172,78 C176,112 150,136 112,138 C80,140 46,124 38,92Z",
    center: { x: 104, y: 84 },
    numeral: { x: 104, y: 96 },
    islets: [
      { cx: 182, cy: 112, r: 5, filled: true },
      { cx: 24, cy: 66, r: 3, filled: false },
    ],
  },
  {
    path: "M30,80 C34,48 70,28 104,34 C140,40 176,58 170,96 C164,128 128,142 94,136 C60,130 26,112 30,80Z",
    center: { x: 100, y: 86 },
    numeral: { x: 100, y: 97 },
    islets: [{ cx: 18, cy: 112, r: 4, filled: true }],
  },
  {
    path: "M44,70 C56,40 96,26 130,38 C164,50 178,86 160,112 C142,138 98,146 68,132 C38,118 32,98 44,70Z",
    center: { x: 104, y: 86 },
    numeral: { x: 104, y: 97 },
    islets: [
      { cx: 176, cy: 54, r: 4, filled: true },
      { cx: 186, cy: 70, r: 2.5, filled: false },
    ],
  },
] as const;

export const LOCKED_ISLAND_SHAPE = {
  path: "M48,84 C46,56 80,40 108,44 C138,48 160,66 156,94 C152,120 120,132 92,128 C64,124 50,110 48,84Z",
  numeral: { x: 102, y: 96 },
} as const;
