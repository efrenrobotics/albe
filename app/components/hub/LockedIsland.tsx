import { LOCKED_ISLAND_SHAPE } from "./island-shapes";

interface LockedIslandProps {
  numeral?: string;
  title?: string;
  subtitle?: string;
}

export default function LockedIsland({
  numeral = "IV",
  title = "Próximamente",
  subtitle = "Por descubrir",
}: LockedIslandProps) {
  return (
    <div
      aria-label="Capítulo cuatro, próximamente"
      className="hub-isla hub-isla-locked grid grid-cols-[112px_1fr] min-[900px]:grid-cols-1 min-[900px]:justify-items-center min-[900px]:text-center items-center gap-4 min-[900px]:gap-3 min-h-[44px] py-2"
    >
      <svg
        viewBox="0 0 200 160"
        aria-hidden="true"
        className="hub-isla-glyph block w-[112px] h-[90px] min-[900px]:w-[200px] min-[900px]:h-[160px] overflow-visible"
      >
        <path
          d={LOCKED_ISLAND_SHAPE.path}
          fill="none"
          stroke="var(--color-line-strong)"
          strokeWidth={1.5}
          strokeDasharray="3 6"
          strokeLinecap="round"
        />
        <text
          x={LOCKED_ISLAND_SHAPE.numeral.x}
          y={LOCKED_ISLAND_SHAPE.numeral.y}
          textAnchor="middle"
          className="font-display italic font-light text-[30px] min-[900px]:text-[36px] fill-fg-muted"
        >
          {numeral}
        </text>
      </svg>

      <span className="block">
        <h2 className="font-display italic font-light text-[length:var(--text-title)] leading-[1.15] tracking-[-0.005em] text-fg-muted">
          {title}
        </h2>
        <p className="mapa-label mt-1">{subtitle}</p>
      </span>
    </div>
  );
}
