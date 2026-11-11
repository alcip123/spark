# Brag Plan: Spark

## What is this app?
Spark is a TikTok-style vertical feed where every full-screen card is one fun fact, so killing 30 seconds actually teaches you something, with a "Dive Deeper" chat for when curiosity bites.

## The angle
The feed mechanic people already can't put down, pointed at something that leaves you smarter. The video behaves like the app: calm, one thing at a time, and the "scroll" is the whole joke. No hype. The fact is the star and the chrome stays quiet, exactly as the product's design principles demand ("the fact is the only chrome that matters").

## Hook (first 2-3 seconds)
Warm-paper screen, one line of Slate Ink type fades up: **"Got 30 seconds?"** Held about 1.2s settled, then it lifts away as the first fact card rises into place.

## Key moments (the middle)
- The first real fact settles center-screen at full size: "Mario was named after Nintendo's Seattle office landlord, Mario Segale." Glass share / heart / bookmark row sits quietly under it.
- Two simulated swipes up. Each outgoing card recedes (scale to ~0.92, opacity down) while the next settles in, the app's actual scroll-parallax behavior: "The Hollywood sign originally read \"Hollywoodland.\"" then "Toy Story's Buzz Lightyear was almost named Lunar Larry."
- Double-tap on the Buzz fact: a big lavender heart flies out from the like button along a curved arc, with a soft SparkBurst, then drifts away (the app's real double-tap-to-like celebration).
- Tap the lavender Dive Deeper circle in the dock. A sheet slides up: "DIVING INTO" + the Buzz fact, and three glass suggestion chips fade in 150ms apart (the app's real staggered chips).

## Outro / punchline
Feed fades to bare warm paper. The Spark mark (the lavender spark glyph from `assets/spark-mark.svg`) draws in, then the word **Spark** and the line **"One fact at a time."** Hold, then music tails off.

## User flow worth showing
1. Entry: open the app, the feed is already there, one fact per full-screen card.
2. Key action: swipe up through facts, double-tap to like one.
3. Result: tap Dive Deeper and the same fact becomes a conversation, with follow-up questions ready to tap.

## Tone
- Preset: `polished`
- Creative direction: quiet premium product film, a well-kept notebook of interesting things ("The Curious Notebook")
- Interpretation: Few scenes, slow crossfades, generous whitespace, soft ambient shadows, and confidence through restraint. Nothing loud, no gamified sparkle: the brand explicitly rejects Duolingo-style energy.

## Format: vertical — 1080x1920
Chosen because Spark is a mobile, full-screen vertical feed; the video is the same shape as the product. (Say "landscape" for 1920x1080.)
## Duration: 20 seconds

## Visual identity (from the project)
- Background: `#F6F5F3` (Warm Paper); card/glass surfaces `#FFFFFF`
- Accent: `#8A82C4` (Periwinkle Lavender), pressed `#7A73B0`, tints `#E4E0F5` / `#C7C2DE`. The only saturated color in the whole video.
- Text: `#2B2E38` (Slate Ink); secondary `#6B7180`
- Display font: Inter 600 (fact text, 26-32pt scale in app)
- Body font: Inter 500
- Strongest visual element: the centered fact text on a flat warm-paper card with the frosted-glass action row and bottom dock, plus the lavender double-tap heart.

## Share copy (draft)
Built a feed where every swipe teaches you something. It's TikTok, but you walk away smarter. Meet Spark.

## Audio direction
- Role: warm bed with sparse, motion-matched accents
- Music: bundled `happy-beats-business-moves-vol-11-by-ende-dot-app.mp3` (≈115 BPM, light and unhurried; the calmest of the bundled set). Fallback is any other bundled track if it fights the visuals.
- Music treatment: fades in from silence over the first ~1s, sits low under the visuals, gentle lift at the logo, full fade-out over the last ~2s.
- Music cue guidance: preset read from `cues/...vol-11...music-cues.json` (114.84 BPM, beat every ≈0.52s). Strong cues to target: **3.70s** (first fact card settles), **12.65s** (Dive Deeper sheet opens), **17.91s** (logo lands). Beat-grid windows for sequential moments: swipe 1 and swipe 2 on beats near 8.96s and 10.54s; suggestion chips ≈0.15s apart are an accent, not text-reading cadence, so they get a single soft cue rather than three.
- Audio-reactive treatment: subtle. Music energy may breathe the lavender glow behind the logo and the heart; no waveform bars.
- SFX posture: sparse, motion-matched, professional restraint.
- Audio-coupled moments: soft swipe whooshes on the two card changes; a small tap/pop on the double-tap; the heart arc gets one light chime; Dive Deeper sheet gets a soft slide; the chips get a single gentle sparkle; logo gets one dry, quiet hit.
- Restraint rule: no risers, no stingers, no laughs. If a sound would make the app feel louder than it is, cut it.

## Storyboard

### Scene 1 — Hook — 3.0s
Warm paper, nothing else. "Got 30 seconds?" fades up (≈0.5s in, 1.2s settled hold, 0.5s out). A tiny lavender spark glyph can sit above the line, quiet.
Sequential/interaction: none
Audio intent: Calm opening, music fading in from silence.
Audio-coupled idea: none
Music: warm bed starts, very low
Transition mood: soft → Scene 2

### Scene 2 — First fact — 4.0s
The first feed card settles in at 3.70s on the strong cue: "Mario was named after Nintendo's Seattle office landlord, Mario Segale." (12 words, ≈3.6s settled hold; large Inter 600 centered). Share / heart / bookmark glass buttons sit beneath; the glass dock pill with Home / Dive Deeper / Profile at the very bottom.
Sequential/interaction: none (just the reading hold)
Audio intent: A small "here it is" landing, then the room to read.
Audio-coupled idea: card settle accent on the 3.70s cue
Music: bed continues, low
Transition mood: clean → Scene 3

### Scene 3 — Swipe, swipe, like — 5.0s
Simulated swipe up: Mario recedes (scale 0.92, opacity 0.35) as "The Hollywood sign originally read "Hollywoodland."" settles (6 words, ≈2.0s hold). Second swipe: "Toy Story's Buzz Lightyear was almost named Lunar Larry." settles (9 words, ≈2.7s hold). Near the end of the hold, a double-tap lands on the card: a large lavender heart flies out from the like button on a curved arc, a soft SparkBurst, and the like button fills lavender.
Sequential/interaction: yes. Two simulated swipe-ups, then a simulated double-tap with the heart flight. Each fact holds its full reading floor before the next gesture starts.
Audio intent: Gentle rhythm of discovery, then a small reward.
Audio-coupled idea: whoosh on each swipe aligned to beats near 8.96s / 10.54s; soft pop on the double-tap; one light chime as the heart flies
Music: bed continues, slight lift
Transition mood: clean → Scene 4

### Scene 4 — Dive Deeper — 4.5s
Cursor/tap on the solid lavender Dive Deeper circle in the dock at ≈12.65s. A page sheet slides up: caption "DIVING INTO" over the Buzz Lightyear fact. Three glass suggestion chips fade in 150ms apart (fictional stand-ins; the real app generates these live): "Who came up with the name Buzz?", "What was the first draft of Buzz like?", "Why change it from Lunar Larry?" Hold the full set settled for ≈2.0s so all three are readable.
Sequential/interaction: yes. Three chips arrive one by one, then a simulated tap on the first chip. The chips are a quick reveal with the full set held; they are not paced to the beat grid.
Audio intent: A step into something warmer and more personal.
Audio-coupled idea: soft sheet slide on the 12.65s cue; one gentle sparkle for the chip set; a small tap when the cursor selects
Music: bed continues
Transition mood: soft → Scene 5

### Scene 5 — Outro — 3.5s
Sheet and dock fall away to bare warm paper. The spark glyph draws in (the lavender strokes from `spark-mark.svg`), the word **Spark** settles beneath it, then **"One fact at a time."** Lands on the 17.91s cue. Hold the full lockup for ≈1.5s, then everything softly fades while the music tails off.
Sequential/interaction: none
Audio intent: A quiet, confident full stop.
Audio-coupled idea: one dry logo hit on the 17.91s cue; music swells slightly, then fades
Music: gentle lift, then fade-out
Transition mood: soft (fade to paper)

**Music mood for this video:** warm, unhurried, polished
**Audio summary:** A low warm bed fades in under a quiet hook, picks up soft swipe and tap accents through the feed, lifts slightly at the logo, and tails off into silence.

## Notes and choices to flag
- **Rook (the onboarding mascot) is left out on purpose.** The brand docs list mascots as an anti-reference; the feed is the product. Easy to add if you want the onboarding flow shown instead.
- **Suggestion chips and the "30 seconds" line are written for the video.** The facts themselves are real facts from `src/data/facts.json`. The chips are fictional stand-ins, since the app generates them from the backend.
- **No `.env` or credentials were read.** `.env` exists in the project and was skipped; nothing from it appears in the plan.
- **FFmpeg is not installed on this machine**, so a render cannot happen yet. Planning and composing can continue; `winget install --id Gyan.FFmpeg -e` fixes it.
