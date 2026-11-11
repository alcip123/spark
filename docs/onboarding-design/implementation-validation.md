# Onboarding implementation update — 2026-10-05

The owner authorized implementation after the initial audit request. This revision is ready for device review, not a declaration of final visual approval.

## iPhone recording correction

The owner's 10.7-second iPhone recording exposed a native failure missed by the browser checks below. During the entrance, the portal swept upward, the cream wall hid Rook, and the room reappeared from beneath the wall. The animation was running with an incorrect pivot.

The installed React Native JS `processTransformOrigin` parser turns `195px 294.975px` into `[195, 975, 0]`. Its string parser also turns Rook's `56.00000000000001% 94.3%` into approximately zero percent on X and three percent on Y, rather than the feet anchor. Browser CSS parses those strings correctly, so browser screenshots and frame timings did not catch the failure.

Both components now pass numeric `[x, y, 0]` tuples via `pointOrigin`, bypassing decimal string parsing. `scripts/check-native-origins.ts` executes the actual installed RN parser, verifies fractional coordinates survive, checks the projected portal center throughout the entrance, and checks both component call sites. This regression, the geometry suite, and TypeScript pass. The numeric form also renders correctly on web and the iOS bundle builds. The correction still needs replay on the physical iPhone; no native smoothness claim follows from these checks.

## Implemented

- `useWelcomeTimeline.ts`: one Reanimated clock drives the entrance. Camera, fades, hop, and settling derive from it. Only discrete pose cues and completion cross to JS. The camera uses a cubic Bézier with a restrained acceleration and arrival. Backgrounding completes an interrupted entrance deterministically.
- `PortalFrame.tsx`: a static, closed arch cut out of the cream wall, transformed about the portal center. No per-frame SVG path construction or React state. The wall's projected growth clears all viewport corners before it is removed.
- `sceneGeometry.ts`, `sceneAssets.ts`: a fixed 390 × 844 world, shared optical axis, depth-dependent perspective scale, and one camera displacement. Art uses registered placements and preserves proportions. Short phones reserve more foreground UI space at arrival, rather than moving Rook later.
- `OnboardingScene.tsx`: the room and Rook persist through every step. Removed the topic-stage shrink/travel and the sign-up wash. Foreground stages fade with a small drift; hidden/outgoing stages cannot receive touches or accessibility focus. Conversation waits for Continue. Status-bar contrast follows the camera.
- `RookCharacter.tsx`: feet-anchored, restrained idle motion, paused during entrance and backgrounding. A separate ground shadow remains on the floor during the hop. PNG articulation and body turns remain unsupported rather than simulated through distortion.
- Topics and sign-up: room-specific colors, readable dark-mode presentation, scrollable content, consistent buttons, and topic persistence before sign-up. Existing prototype sign-up completion remains; this does not implement real authentication.
- Reduced motion: an opacity veil hides the camera cut, with no hop, drift, or idle movement. Its timing explicitly remains enabled so the accessibility setting does not skip the fade itself.

## Expo Go preview

From the `spark` repository directory:

```sh
npm run onboarding:preview
```

This starts an Expo Go tunnel on port 8096 and sets `EXPO_PUBLIC_ONBOARDING_PREVIEW=1` for this process. Scan the terminal QR with iPhone Camera. Reload returns to the portal even for a previously completed user. Preview completion enters the feed without overwriting the stored completion flag. Topic selections still persist. Settings → Reset onboarding explicitly resets completion as before.

Use the currently running server when one is already listening on 8096. Tunnel URLs are temporary. The computer and server must remain running. This project targets Expo SDK 57 and needs compatible Expo Go.

## Verification

- TypeScript: `node node_modules/typescript/bin/tsc --noEmit` passes.
- Geometry: `node node_modules/tsx/dist/cli.mjs scripts/check-scene-geometry.ts` passes 15 layouts (five phone/tablet sizes, three font scales) at 101 camera positions. Checks include finite, depth-ordered projection; shared optical axis; grounded Rook; safe-area CTA; and actual curved-mask coverage at arrival.
- Browser: exercised 360 × 640, 375 × 812, 430 × 932, and 820 × 1180; light, dark, and reduced motion. No page errors in the tested flows. Rechecked the final short-phone layout after giving forms more room.
- Flow: topics persist before sign-up, sign-up has only three accessible buttons, completion reaches the feed, preview reload returns to the portal, existing `onboardingComplete: true` is preserved by preview completion, and Settings reset returns to the portal. The last topic can be reached by scrolling.
- Measured desktop Chrome entrance, 360 × 640, development build: zero SVG `d` attribute updates; 11 React commits across the entrance and greeting mount; 137 sampled frames, approximately 16.9 ms p95 with one interval above 33.5 ms. Reduced-motion run: six commits, zero SVG path updates, zero intervals above 33.5 ms in 78 samples. A separate reduced-motion check observed 24 intermediate veil opacity samples, confirming an actual fade. These are browser measurements, not native iPhone performance results or a guaranteed frame rate.
- Public Expo tunnel returned HTTP 200 for the iOS manifest and Hermes-targeted development bundle after the final UI changes.
- Final React Doctor scan: no errors, three warnings (81/100). The sign-up scroll viewport now clips beneath Rook; the remaining dynamic padding is the device's bottom safe-area inset, which is not animated. The stage-presence effect deliberately retains exiting content; the AppState callback dependencies are stable during animation. These warnings were inspected and left unsuppressed; they are not evidence of per-frame React updates.

## Still requires final assets or device review

The architectural room, foreground scenery, and glow are isolated placeholders. They cannot establish the final material quality, lighting, depth cues, or composition. Rook is still the supplied PNG; notice, turn, blink, wing, speech, and landing articulation require the final Rive rig. Register replacement layers against the fixed world and preserve transparent padding/feet anchors; do not stretch each asset to screen dimensions.

Verify the entrance on the actual iPhone, including 60/120 Hz frame pacing, native SVG rendering, haptics, VoiceOver, Dynamic Type, safe areas, and interruption/resume. Browser layout checks and an iOS bundle build cannot certify those native behaviors. Keep the current art clearly identified as temporary when reviewing production quality.
