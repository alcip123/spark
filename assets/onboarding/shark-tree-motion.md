# Shark welcome motion

The user requested integrating the latest Genjutsu shark movement into the main app while keeping the original shark-and-tree scene (October 28, 2026).

- `shark-tree-reference.png`: untouched original user-supplied design.
- `shark-tree-background.png`: background plate made with the built-in image-generation tool, removing only the static shark and cane from the illustration crop. The tree, shoreline and pale underwater composition remain.
- `shark-tree-motion.mp4`: local H.264, 854×850, 24 fps, 11.92 seconds. No audio track. The shark is keyed out of the blue source video and composited onto the background plate. A reversed final turn returns him to idle before looping. Underwater plants sway continuously with three gentle current cycles per loop, staggered slightly across the scene. Movement increases toward the frond tips and tapers to zero at the roots. The current continues forward during the shark's return turn and matches across the loop boundary.
- `shark-tree-motion-poster.jpg`: the first composited frame, used during loading, on playback failure, and with reduced motion enabled.

Source clip: `../../../render/shark-motion-preview/shark-genjutsu-greeting-v1.mp4`. Rebuild with `node render/shark-motion-preview/compose-onboarding.cjs` from the main Spark folder (requires FFmpeg and the app's Sharp dependency).

The source clip still has the previously reported facial-expression and cane-hand changes. Integration preserves that supplied movement; it does not fix those animation defects. The user requested using this clip after reviewing that limitation.

Playback lives in `src/onboarding/SharkWelcomeMotion.tsx`, used by `SharkTreeWelcome` in the existing `FirstLaunchFlow`. Video is bundled, muted, inline, looped, paused when the app is inactive, and released when unmounted. It does not need a network request to Higgsfield. No obsolete screens or onboarding data writes are reconnected.
