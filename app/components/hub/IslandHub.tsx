import { CHAPTERS } from "../../lib/chapters";
import Island from "./Island";
import LockedIsland from "./LockedIsland";

export default function IslandHub() {
  const now = Date.now();

  return (
    <main className="paper-grain bg-canvas text-fg font-display min-h-[100dvh] [font-optical-sizing:auto]">
      <div className="relative z-10 max-w-[1180px] mx-auto px-6 py-16 min-[900px]:min-h-[100dvh] min-[900px]:flex min-[900px]:flex-col min-[900px]:justify-center">
        <header className="text-center">
          <p className="folio rise">Para Albe</p>
          <h1
            className="rise font-display text-[length:var(--text-display)] font-[350] leading-[1.04] tracking-[-0.015em] mt-4"
            style={{
              animationDelay: "60ms",
              fontVariationSettings: '"SOFT" 50',
            }}
          >
            Bienvenida,{" "}
            <em className="italic font-light text-fg">Albeimar</em>
          </h1>
          <p
            className="rise font-display italic font-light text-[length:var(--text-title)] text-fg-muted mt-3"
            style={{ animationDelay: "120ms" }}
          >
            Escoge tu aventura.
          </p>
        </header>

        <section
          className="relative mt-12 min-[900px]:mt-16 min-[900px]:h-[440px]"
          aria-label="Capítulos"
        >
          {/* Decorative compass — desktop only */}
          <svg
            viewBox="0 0 56 56"
            aria-hidden="true"
            className="hidden min-[900px]:block absolute right-2 -top-14 w-14 h-14 opacity-70 pointer-events-none"
          >
            <circle
              cx={28}
              cy={28}
              r={20}
              fill="none"
              stroke="var(--color-line-strong)"
            />
            <path
              d="M28 6 L31 28 L28 50 L25 28Z"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth={1}
            />
            <text
              x={28}
              y={5}
              textAnchor="middle"
              className="font-label text-[7px] fill-fg-muted"
            >
              N
            </text>
          </svg>

          {/* Desktop dotted gold route connecting I → II → III → IV */}
          <svg
            viewBox="0 0 1132 420"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="hidden min-[900px]:block absolute left-0 top-0 w-full h-[420px] overflow-visible pointer-events-none"
          >
            <defs>
              <mask id="hub-route-mask">
                <path
                  d="M141,80 C260,80 300,176 424,176 C548,176 590,80 707,80 C826,80 866,176 990,176"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={10}
                  pathLength={1}
                  strokeDasharray="1"
                  className="route-draw"
                />
              </mask>
            </defs>
            <g mask="url(#hub-route-mask)">
              <path
                d="M141,80 C260,80 300,176 424,176 C548,176 590,80 707,80"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth={1.5}
                strokeDasharray="2 7"
                strokeLinecap="round"
                opacity={0.7}
              />
              <path
                d="M707,80 C826,80 866,176 990,176"
                fill="none"
                stroke="var(--color-line-strong)"
                strokeWidth={1.5}
                strokeDasharray="1 6"
                strokeLinecap="round"
              />
            </g>
          </svg>

          <ol className="hub-list list-none relative space-y-6 min-[900px]:space-y-0 min-[900px]:grid min-[900px]:grid-cols-4 min-[900px]:h-full">
            {CHAPTERS.map((chapter, index) => (
              <li
                key={chapter.id}
                className="relative rise"
                style={{ animationDelay: `${200 + index * 60}ms` }}
              >
                <Island
                  chapter={chapter}
                  shape={index as 0 | 1 | 2}
                  now={now}
                />
              </li>
            ))}
            <li
              className="relative rise"
              style={{ animationDelay: `${200 + CHAPTERS.length * 60}ms` }}
            >
              <LockedIsland />
            </li>
          </ol>
        </section>
      </div>
    </main>
  );
}
