You are working in the repo `efrenrobotics/albe` (Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4, `motion`, `three` + `@react-three/fiber` + `@react-three/drei`, npm, deployed on Vercel at albeimar.xyz). It's a private gift site I (Efren, she calls me "Freni") built for my girlfriend Albeimar. Each "journey" is a hand-built route with a local `phase` state machine inside `<AnimatePresence mode="wait">`, opened from the island hub on the homepage.

Build a new journey: our **1-year anniversary surprise**. I just bought flights, and she doesn't know yet. When she clicks the new island, the journey should reveal, cinematically, that we're going to **Rome, Florence and Vienna, Dec 9–19, 2026**. This has to be the most ambitious journey on the site. Lean hard into audio and visuals: continuous motion, sound design, music, and the feeling of actually traveling from one city to the next. It should feel like a short film she plays with her hands, not a slideshow.

## Read first
- `app/page.tsx`, `app/components/hub/IslandHub.tsx` (hub; islands are hardcoded, two are `"???"` locks)
- `app/valentines/page.tsx` and `app/birthday/page.tsx` (the phase-machine pattern to follow)
- `app/components/MusicPlayer.tsx`, `app/components/three/*`, `app/valentines/components/CountdownLock.tsx`, `app/birthday/components/BirthdayCountdown.tsx`, `app/birthday/components/TypewriterText.tsx`, `app/valentines/components/PhotoGallery.tsx`
- `app/globals.css` (all tokens and utilities live in `@theme inline`), `app/layout.tsx` (fonts: Geist Sans, Geist Mono, Playfair Display)
- `CLAUDE.md` is stale: it describes the Valentine's flow as living in `app/page.tsx`. It actually lives in `app/valentines/page.tsx`. Trust the code, and update `CLAUDE.md` at the end so it documents the hub plus the three journeys.

## Facts (use exactly; never invent others)
- Anniversary: **December 8**. We've been together one year.
- Trip: **Dec 9–19, 2026**. Austin (AUS) → flight → **Rome** → train → **Florence** → flight → **Vienna** → home.
- Her name: Albeimar ("Albe"). She calls me **Freni**. Sign everything from me as "Freni".
- Our song for this: **"Aeropuerto" by Camilo**. The hook line is *"Me dicen aeropuerto porque te pongo a viajar."* Quote only that line. I will add the file at `public/audio/aeropuerto.mp3`. Code against that path, and fail gracefully (silent, no errors) if it's missing.
- Flight numbers and times don't matter: leave them out entirely. Show routes only (e.g. `AUS → FCO`, `FLR → VIE`) with dates. Put trip data (cities, dates, coordinates, optional per-city nights) in one typed config file, `app/aniversario/data/trip.ts`.

## Route and hub
- New route `app/aniversario/page.tsx` with colocated components in `app/aniversario/components/`.
- Replace one of the `"???"` `LockedIsland`s in `IslandHub.tsx` with an `Island` labeled **"Aniversario"**, in a new glow/blob color that fits the hub. Keep the other locks.
- Lock: a countdown to **Dec 8, 2026, 00:00 CST** (`new Date("2026-12-08T00:00:00-06:00")`), reusing the existing countdown pattern, with `?bypass=true` support (`useSearchParams` wrapped in `<Suspense>`). Put the unlock date in `trip.ts`, and get the comment right. The birthday one has a comment/code mismatch, so don't copy it.

## The journey (phases)
Build these as a phase machine. Phases should flow into each other (shared elements, a persistent background layer, and audio that carries across phase changes), not hard-cut between black screens. Tap or click advances, with a subtle on-screen hint. Swipe works on mobile.

1. **`countdown`**: the lock, until Dec 8.
2. **`abrir`**: dark screen with one line, "Un año, Albe." and a single button, "Abrir". This tap is the user gesture that unlocks audio. Never autoplay before it.
3. **`aeropuerto`**: "Aeropuerto" starts. A boarding pass for Albeimar assembles itself piece by piece: AUS → FCO, Dec 9, with no flight number, time, gate, or seat. Fill that space with design instead, like "Pasajera: Albeimar" and "Clase: Primera (en mi corazón)". The destination is hidden behind a scratch-off (drag to reveal) or a flap-board that flips letter by letter until it lands on **ROMA**. The hook line "Me dicen aeropuerto porque te pongo a viajar" types in over it. Then a second line: "...y esta vez nos vamos a Europa."
4. **`despegue`** (takeoff): the centerpiece. A stylized 3D globe made with `three` and r3f, procedural only (no texture downloads): a dark sphere with dotted landmasses or a glowing grid, gold great-circle arcs computed from real lat/lng (Austin 30.27,-97.74; Rome 41.90,12.50; Florence 43.77,11.26; Vienna 48.21,16.37). The camera follows a small plane along the Austin→Rome arc. Add synthesized engine/whoosh sound (Web Audio: filtered noise plus a low oscillator, ducking the music while it plays). Load it with `next/dynamic` and `ssr: false`.
5. **`roma`**: chapter card in Playfair, "Roma", with the dates from `trip.ts`. Palette: terracotta, ochre, warm gold. Ambient: soft synthesized evening bells and a light parallax of layered SVG silhouettes (Colosseum arches, domes, pines), drawn as React SVG components like `AvilaSilhouette.tsx`. Interaction: **toss a coin into the Trevi fountain**. She flicks or drags a coin, it arcs into the water with a ripple and a splash sound, and a wish appears: "Pide un deseo... (el mío ya se cumplió: tú)".
6. **`tren`**: transition to Florence. A train window: a parallax countryside of Tuscan hills and cypress silhouettes scrolls past, with a rhythmic synthesized track clack and a time-of-day shift. The map arc from Rome to Florence draws in a corner.
7. **`florencia`**: chapter card "Firenze". Palette: sunset rose, cream, Duomo terracotta. Interaction: **drag to set the sunset** over the Duomo skyline from Piazzale Michelangelo. As she drags, the sky gradient, light, and music filter warm up together. End line: "El atardecer más bonito... contigo al lado."
8. **`vuelo-viena`**: short flight transition. Clouds pass, the arc Florence→Vienna draws, and the color temperature cools.
9. **`viena`**: chapter card "Wien". Palette: midnight blue, snow white, gold lights. Ambient: falling snow (a cheap canvas or instanced particles), Christmas-market lights, a soft waltz-ish synthesized music box. Interaction: **tap to light the market**. Each tap lights a string of lights or a stall, with a chime, until the whole square glows.
10. **`recuerdos`** (memories): "Un año de nosotros". A polaroid stack using the existing photos in `public/photos/`, including the unused `cita.JPG` and `drinks.jpg`. Write new short Spanish captions in the site's voice, but don't invent specific events. Keep captions about feelings, not facts I didn't give you. Then a row of **empty polaroids** labeled Roma, Florencia, Viena: "Las que nos faltan por tomar."
11. **`final`**: the whole route lights up on the globe (AUS → Roma → Florencia → Viena → AUS) as a closed gold loop that morphs into an ∞. Copy: "Feliz aniversario, mi amor. 9–19 de diciembre. Roma, Florencia y Viena. Haz la maleta." Signed "— Freni". Confetti burst (`react-confetti-explosion` is already installed). "Aeropuerto" swells back up. A "Ver otra vez" button replays from `abrir`.

## Audio system (new, important)
- Build `app/aniversario/lib/audio.ts`: one shared `AudioContext` created on the "Abrir" tap. Use a `GainNode` for music plus a separate SFX bus, with **crossfade and ducking**. The existing `MusicPlayer` can't swap tracks or duck, so don't force it. Keep its mute-toggle UX (same position and style) so the site feels consistent.
- Synthesize every sound effect in code (engine, whoosh, bells, train clack, splash, chimes, music box). Ship no SFX files.
- Music: "Aeropuerto" at around 0.4 volume. Duck it to about 0.15 under big SFX moments and bring it back up for the finale. Allow optional per-city ambient tracks via `trip.ts` paths, used only if the file exists.
- Respect the mute toggle everywhere. Pause audio when the tab is hidden.

## Craft rules
- Spanish copy, informal and warm, in the existing site voice (the site writes casually, often without accents. Match that, but proper accents in big titles are fine). Light Venezuelan flavor is welcome (a "naguara" somewhere), but don't overdo it.
- Use the existing tokens, fonts, and utilities in `globals.css`: `--warm-black`, `--soft-gold`, Playfair for titles, Geist Mono for countdowns and boarding-pass data, `.glass-card`, and the gradients. Add per-city palette tokens to `@theme inline` (`--roma-*`, `--firenze-*`, `--wien-*`) rather than hard-coding hex values in components.
- Motion: ease-out curves, purposeful. One focal point per screen, with large type and plenty of breathing room. No generic stock-looking imagery. Everything visual is code (SVG, CSS, canvas, three).
- **Mobile first**: she'll open this on her phone. Design and test at 390×844 first, then desktop. Use tap targets of at least 44px and `100dvh` layouts, keep the iPhone safe areas clear, and make no hover-only interactions.
- `prefers-reduced-motion`: swap camera flights and parallax for crossfades. Keep the story and the sound.
- Performance: lazy-load each phase's heavy pieces. The globe is the only big 3D scene, so reuse one canvas where you can. Cap the device pixel ratio at 2 and target 60fps on a recent iPhone. Add no new dependencies unless truly necessary, and if you add one, say why.
- Accessibility: every interactive element is a real button or has a role and label, with visible focus. Text contrast is at least WCAG AA on its background.

## Done means
- `npm run lint` and `npm run build` pass.
- `/aniversario?bypass=true` plays start to finish on mobile and desktop widths, with audio working after the tap and no console errors, even with `aeropuerto.mp3` missing.
- The hub shows the new "Aniversario" island, and the other journeys are untouched.
- `CLAUDE.md` is updated, and any trip data I might want to tweak lives in `trip.ts`.
- Open a PR. In it, give the phase list and screenshots of each phase at 390px and 1440px, and list exactly what I still need to add (the `aeropuerto.mp3` file, any photos).
