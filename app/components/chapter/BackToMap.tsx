import Link from "next/link";

export default function BackToMap() {
  return (
    <nav aria-label="Volver al mapa">
      <Link
        href="/"
        className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 no-underline font-label font-normal text-[length:var(--text-label)] min-[900px]:text-[0.8125rem] leading-none tracking-[0.16em] uppercase text-fg-muted hover:text-fg transition-colors duration-[180ms] ease-[var(--ease-out)]"
      >
        ← Mapa
      </Link>
    </nav>
  );
}
