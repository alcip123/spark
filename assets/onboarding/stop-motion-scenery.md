# Sun and surface plant stop motion

## Current implementation — November 4 performance rebuild

The live scene uses `compiled/scene.png`, one 138×218 plant sprite, and eight 8–18 pixel bubble sprites. `scripts/compile-welcome-scenery.cjs` renders the previous SVG composition ahead of time from the original assets; rerun with `node scripts/compile-welcome-scenery.cjs` after changing its masks or source artwork. Original source files are preserved. The existing sky repair and neighboring-water patches are baked into the static background, so no SVG image clipping or masking runs during scenery animation.

`StopMotionScenery.tsx` and `StopMotionBubbles.tsx` now move native `Animated.Image` layers through Reanimated shared values on the UI thread. They have no React state updates or JS timers per animation step. `useScenePlayback.ts` starts/stops their clocks for scene readiness, reduced motion, app backgrounding, and unmount. All eight bubble images must settle before the composition appears. Sun poses remain 0°, 6°, 12° clockwise; plant remains the even 0°, −4°, 0°, +4° loop; bubble paths, irregular holds and hidden resets are preserved.

Validation: TypeScript and iOS/Hermes export pass. Browser inspection found zero scenery SVGs and zero React commits during seven seconds of active sun/plant/bubble motion. All pose ranges and hidden bubble resets passed; reduced motion stayed still. Introduction completed in 679 ms from click at 4× CPU slowdown with stable line wrapping. React Doctor remains 76/100 with the existing unrelated findings. These checks do not establish physical iPhone frame rate; user review in Expo Go is still needed.

## Earlier implementation history

November 4 typing performance: sun pose state now lives inside `StopMotionSun`, so every sun step no longer rerenders the entire welcome scene. `TypedHeadline` uses elapsed-time animation frames and at most three text runs instead of a 12 ms interval updating a separate node per character. Hidden remaining text preserves the final line wrapping. Browser validation under 4× CPU throttling completed the introduction within 719 ms of the click, with stable headline height; reduced motion renders the whole message immediately. TypeScript passes and React Doctor remains at the existing 76/100 baseline. Physical iPhone smoothness remains to be checked on-device.

Requested November 3, 2026: deliberately makeshift movement with held poses, not smooth animation. Shark remains still; bubbles now rise sporadically.

- Sun: original transparent `sun-concept-v1.png`, poses 0°, +6°, +12°. Never rotates left of upright. Each step chooses a different pose and a hold of 120, 160, 210, 280 or 520 ms, giving quick movements with occasional pauses. Rotation is around the sun disc rather than the center of its long rays. Rays still clear the water.
- Plant: original pixels from `shark-tree-still.png`, clipped in SVG and rotated about the stem at (744, 241) in the 853×850 scene. Updated November 4: steady 0°, −4°, 0°, +4° sequence, holding each pose for 380 ms (1.52-second loop). Soil and roots are outside the moving clip. Sun and bubbles retain their irregular timing.
- `plant-sky-repair.png` supplies only the small sky region underneath the original plant silhouette. The generated full scene is never used as the main illustration. All original pixels outside the plant clip, including the shark, water and bank, remain unchanged.
- The loops start after all scene layers load, pause while the app is inactive, stop on unmount, and stay neutral with reduced motion. No interpolation or spring is applied between poses.
- Implementation: `src/onboarding/StopMotionScenery.tsx` and `SharkTreeWelcome.tsx`.

November 3 cleanup: removed the lowest left purple plant spark from the moving cutout and expanded the stationary sky repair to erase its original pixels. It previously straddled the clip edge and appeared in only some poses. The four upper marks remain. Sun rotation is also clamped to 0–12° clockwise at the hook output.

November 3 bubbles: `StopMotionBubbles.tsx` lifts eight existing water bubbles using circular SVG cutouts of the original artwork. Tiny same-height neighboring water samples cover their original positions. Independent starts (0.5–3.2 seconds), upward steps (3–7 illustration pixels every 160–420 ms), slight sideways drift and hidden rests (1.6–4.4 seconds) prevent a synchronized loop. Bubbles fade over their last 16 pixels before resetting, along short paths clear of the shark, plants and bank. No new raster assets. The shared image is included in the scene loading gate; reduced motion holds the original arrangement and backgrounding pauses all timers.

## Asset provenance

Built-in image generation tool, using `shark-tree-still.png` as the edit reference. Saved project output: `assets/onboarding/plant-sky-repair.png`. The original illustration is preserved.

Exact prompt:

> Use case: precise-object-edit. Edit target: the supplied shark-and-tree illustration. Make a clean background plate for animating the existing sapling separately. Remove ONLY the above-ground small sapling at the upper right: its three green leaves, thin brown trunk above the soil, and the short purple emphasis marks above its top leaf. Fill their former positions with the same subtle off-white paper-textured sky as immediately around them. Preserve the soil surface and exposed underground roots, all tiny grass clumps, waterline, bank, underwater plants, bubbles, fish, elderly purple shark with glasses, cane and moustache EXACTLY. Do not redraw, recolor, move, zoom, crop or add anything else. Keep original square-ish composition and pixel alignment as closely as possible, original image is 853 wide by 850 high. No sun, text, labels, borders, new plants or objects. Only erase that above-ground sapling and its purple emphasis ticks. Output the full scene with the erased sapling area repaired.

Browser checks observed exactly three transforms for each asset across multiple cycles, verified the Continue flow and reduced-motion plant, and reported no page exceptions. Inspected screenshots at all plant poses for clipped leaves, doubled outlines, root alignment and sun/water separation. TypeScript passes. React Doctor remains 76/100 with existing warnings. Physical iPhone animation still needs user review.
