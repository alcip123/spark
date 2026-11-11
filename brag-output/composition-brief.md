# Hyperframes Composition Brief: Spark

## Objective
Create a short launch-style brag video for Spark.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: vertical, 1080x1920
- Duration: 20.6 seconds

## Source Material
- Project root: `spark/` (Expo / React Native app)
- Primary files read: `PRODUCT.md`, `DESIGN.md`, `App.tsx`, `src/components/FactCard.tsx`, `src/components/BottomDock.tsx`, `src/screens/DiveDeeperScreen.tsx`, `src/theme.ts`, `src/data/facts.json`, `assets/spark-mark.svg`. `.env` was not read.
- Product name: Spark
- Tagline / strongest claim: a calm, one-fact-at-a-time feed
- Key UI moments recreated: centered fact card with glass action row and dock; swipe through cards; double-tap heart flight; Dive Deeper sheet with suggestion chips
- Copy that must appear verbatim:
  - "Mario was named after Nintendo's Seattle office landlord, Mario Segale."
  - "The Hollywood sign originally read "Hollywoodland.""
  - "Toy Story's Buzz Lightyear was almost named Lunar Larry."
  - "DIVING INTO", "Dive Deeper", "Ask a follow-up…"

## Creative Direction
- Tone preset: polished
- Creative direction: quiet premium product film, "The Curious Notebook"
- Interpretation: few scenes, slow crossfades, generous whitespace, soft ambient shadows, restraint over hype
- Hook: "Got 30 seconds?"
- Outro / punchline: Spark, "One fact at a time."
- Avoid: generic SaaS language, abstract filler, mascots (Rook left out), gamified color

## Visual Identity
- Background `#F6F5F3`, text `#2B2E38`, accent `#8A82C4` (pressed `#7A73B0`)
- Display and body font: Inter (600 / 500), bundled from the app's own `@expo-google-fonts/inter`

## Storyboard
See `brag-plan.md`. Final scene timings: Hook 0-3.0s, First fact 3.0-7.38s, Swipe, swipe, like 7.38-13.18s, Dive Deeper 13.18-16.7s, Outro 16.7-20.6s.

## Audio
- Role: warm bed with sparse, motion-matched accents
- Music: `happy-beats-business-moves-vol-11` (114.84 BPM) at low volume, 1.2s fade-in, 2.4s fade-out
- Cue use: beat-locked first fact (3.70s), second swipe settle (10.54s), logo (17.91s); swipes and sheet snapped to the beat grid
- Audio-reactive: subtle. Logo glow scale follows music loudness (10 fps RMS from `assets/music-rms.js`)
- SFX: soft impact on first card, card-slide on swipes, clicks on taps, soft bong on the heart, rollover on chips, bell on the logo

## Notes
- Hyperframes domain skills were not installed, so the composition was built from `npx hyperframes docs`. `hyperframes check` passes with 0 errors; remaining warnings are structural (single-file composition) and audio slot lengths.
- Suggestion chips are fictional stand-ins; the app generates them live.
