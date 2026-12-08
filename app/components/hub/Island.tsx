import Link from "next/link";
import {
  type Chapter,
  formatLongDate,
  formatLongDateWithYear,
  formatShortDate,
} from "../../lib/chapters";
import ChapterStatus from "./ChapterStatus";
import { ISLAND_SHAPES } from "./island-shapes";

interface IslandProps {
  chapter: Chapter;
  shape: 0 | 1 | 2;
  now: number;
}

export default function Island({ chapter, shape, now }: IslandProps) {
  const geom = ISLAND_SHAPES[shape];
  const isLockedAtRender = now < chapter.opensAt.getTime();
  const ariaDate = isLockedAtRender
    ? `se abre el ${formatLongDate(chapter.opensAt)}`
    : formatLongDateWithYear(chapter.opensAt);

  return (
    <Link
      href={chapter.href}
      aria-label={`Capítulo ${chapter.ordinalEs}, ${chapter.title}, ${ariaDate}`}
      className="hub-isla grid grid-cols-[112px_1fr] min-[900px]:grid-cols-1 min-[900px]:justify-items-center min-[900px]:text-center items-center gap-4 min-[900px]:gap-3 no-underline min-h-[44px] py-2"
    >
      <svg
        viewBox="0 0 200 160"
        aria-hidden="true"
        className="hub-isla-glyph block w-[112px] h-[90px] min-[900px]:w-[200px] min-[900px]:h-[160px] overflow-visible"
      >
        <path
          d={geom.path}
          fill="var(--color-surface)"
          stroke={chapter.tint}
          strokeWidth={1.5}
        />
        <path
          d={geom.path}
          transform={`translate(${geom.center.x} ${geom.center.y}) scale(0.74) translate(${-geom.center.x} ${-geom.center.y})`}
          fill="none"
          stroke={chapter.tint}
          strokeOpacity={0.45}
        />
        <path
          d={geom.path}
          transform={`translate(${geom.center.x} ${geom.center.y}) scale(0.5) translate(${-geom.center.x} ${-geom.center.y})`}
          fill="none"
          stroke={chapter.tint}
          strokeOpacity={0.25}
        />
        {geom.islets.map((islet, index) => (
          <circle
            key={index}
            cx={islet.cx}
            cy={islet.cy}
            r={islet.r}
            fill={islet.filled ? "var(--color-surface)" : "none"}
            stroke={chapter.tint}
            strokeOpacity={islet.filled ? undefined : 0.6}
          />
        ))}
        <text
          x={geom.numeral.x}
          y={geom.numeral.y}
          textAnchor="middle"
          className="font-display italic font-light text-[30px] min-[900px]:text-[36px] fill-fg"
        >
          {chapter.numeral}
        </text>
      </svg>

      <span className="block">
        <h2 className="hub-isla-title font-display text-[length:var(--text-title)] font-normal leading-[1.15] tracking-[-0.005em] text-fg">
          {chapter.title}
        </h2>
        <p className="mapa-label mt-1">{formatShortDate(chapter.opensAt)}</p>
        <ChapterStatus opensAtIso={chapter.opensAt.toISOString()} />
      </span>
    </Link>
  );
}
