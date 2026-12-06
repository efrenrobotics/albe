# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build
npm run lint     # Run ESLint
```

No test suite is configured.

## Architecture

Multi-journey Next.js 16 App Router gift site for Albeimar (`albeimar.xyz`). The homepage (`app/page.tsx`) renders `IslandHub` (`app/components/hub/IslandHub.tsx`), which links to three hand-built journeys — each using a local phase/act state machine inside `<AnimatePresence mode="wait">`:

1. **San Valentín (`/valentines`, `app/valentines/page.tsx`)**
   - Phases: `countdown → landing → ask → celebration → adventure → gallery`
   - `CountdownLock` unlocks Feb 13, 2026 1:15 PM CST (`?bypass=true`).
   - Uses `MusicPlayer` (`/audio/se-vienen-cositas.mp3`) and `FloatingHearts`.

2. **Cumpleaños (`/birthday`, `app/birthday/page.tsx`)**
   - Phases: `countdown → message → cake → flowers → concert → video`
   - Uses `MusicPlayer` (`/audio/las-mananitas.mp3`) and `BirthdayParticles`.

3. **Aniversario (`/aniversario`, `app/aniversario/page.tsx`)**
   - Hybrid tactile-artifact + continuous atmospheric short film celebrating 1 year (Dec 8, 2026) and the Europe trip (Rome, Florence, Vienna, Dec 9–19, 2026).
   - Server Component `app/aniversario/page.tsx` checks for `/audio/aeropuerto.mp3` (and optional city ambient files) on disk and passes `availableAudio` to `AniversarioJourney.tsx`, so audio fails gracefully with zero console errors when tracks are absent.
   - Typed trip data & unlock date live in `app/aniversario/data/trip.ts` (`UNLOCK_DATE` = Dec 8, 2026 00:00 CST; supports `?bypass=true` plus optional `&act=` and `&city=` preview params).
   - Acts: `countdown → ritual (wax seal → linen boarding pass → gold-foil scratch → perforated tear-off stub) → despegue (3D globe Atlantic flight) → europa (custom Mid-Century gouache plates for Roma, Firenze, Wien with tactile coin toss, real-time sunset lighting/audio filter, and lantern ignition) → recuerdos (draggable Polaroid deck + 3 unexposed Europe frames) → final (3D closed gold loop morphing into ∞ + confetti)`.
   - Audio engine (`app/aniversario/lib/audio.ts`) uses one shared Web Audio `AudioContext` created on the wax-seal gesture, with a lowpass filter, ducking/swell gain bus, and procedural Web Audio foley SFX.

## 3D Components

All Three.js components (`app/components/three/` and `app/aniversario/components/three/`) **must** be imported via `next/dynamic` with `ssr: false` — they rely on browser WebGL APIs unavailable during SSR.

## Styling

- **Tailwind CSS 4** — custom colors are defined in `app/globals.css` inside `:root` and `@theme inline { }`, not in a `tailwind.config` file.
- Key color tokens: `warm-black` (`#1A0A10`), `mexican-pink` (`#E4007C`), `soft-gold` (`#D4AF37`), `orchid-pink`/`orchid-purple`, plus Aniversario tokens (`--paper-*`, `--wax-*`, `--roma-*`, `--firenze-*`, `--wien-*`).
- Fonts: Geist Sans (`--font-sans`), Geist Mono (`--font-mono`), Playfair Display (`--font-serif`).

## Key Constraints

- `useSearchParams()` requires a `<Suspense>` boundary.
- All UI copy is in warm, informal Spanish (subtle Venezuelan touches welcome).
- Mobile-first (`390×844`), `100dvh`, ≥44px tap targets, and `prefers-reduced-motion` support.
