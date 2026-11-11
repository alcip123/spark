# Shark welcome motion — October 28, 2026

## Current decision: static welcome

Sun and plant stop motion: the user requested intentionally choppy loops. The sun now alternates between three angles and the surface plant alternates between three leans anchored at the soil; frames hold about 320–480 ms with no tweening. The original shark and bubbles stay still. Only a clipped patch of generated clean sky repairs the plant's original position, while the moving plant uses the original illustration pixels. Scene readiness includes both new SVG image layers. See `assets/onboarding/stop-motion-scenery.md` for exact frames, asset provenance and generation prompt.

Latest loading, branding and timing refinement: both local illustrations mount invisibly until their load callbacks settle; the full welcome then reveals together, and the headline starts on the following animation frame. App-level font readiness was already gated. Failed image loads settle too, preventing an indefinite blank page. The wordmark, welcome's “Spark” and app display name now use capital S; other text logos were already capitalized. Technical identifiers and archived source artwork remain unchanged.

The glint now takes 2.4 seconds and starts another sweep every 10 seconds (7.6-second rest), beginning after the welcome reveal. Introduction copy uses 12 ms per character, while the welcome remains at 25 ms. Reduced motion keeps the logo still and shows either message immediately. Browser verification deliberately delayed the sun: the whole welcome stayed hidden until release, then appeared before typing. Verified repeated glint starts about 10.02 seconds apart, faster introduction, no runtime errors and reduced-motion behavior. TypeScript passed; React Doctor remained 76/100 with the same 10 existing warnings. Physical iPhone appearance still requires user verification.

Typewriter refinement: both the welcome headline and the introductory message now reveal at 25 ms per character (previously 55 ms for the welcome only). Each message starts its own reveal; the button changes to Continue immediately on the first tap. Text layout stays fixed and reduced motion shows either message immediately. The one-time logo glint still follows the welcome reveal.

Logo sunlight glint: a narrow pale-lavender diagonal highlight passes through the purple Spark letters once, starting 180 ms after the welcome typewriter finishes and lasting 1 second. The SVG gradient is confined to the text, leaving no moving rectangle over the background. It does not loop or restart when the headline changes; reduced motion leaves the logo static. TypeScript and browser timing/reduced-motion checks pass; React Doctor reports 76/100. Physical iPhone rendering remains to be checked by the user.

Launch copy refinement: “Find your spark” reveals one character every 55 ms while preserving its two-line position and purple final word. Reduced motion displays the full headline immediately; assistive technology receives the complete label. The initial button reads “Get Started!” and changes to “Continue” when the headline becomes the introduction message. Continue has no next-step action yet. Timers are cleaned up if the user advances before the reveal finishes.

Introduction correction: Get started replaces only the “Find your spark” headline with “Just a few quick questions before we start!” on the existing welcome. The logo, shark, sun and button remain in place; there is no separate introduction screen. The longer message uses smaller type in the same headline area. Local state resets on reload; no questionnaire, account step, completion write or analytics has been connected.

Sun placement preview: at the user's request, placed the generated sun in the illustration's top-left corner as a separate transparent Image layer, 32% of scene width, with small top/left insets. The original shark-and-tree bitmap is unchanged. This is a trial placement, easy to remove if rejected, rather than a final design approval.

November 3 refinement: enlarged the purple Spark wordmark from 26 to 36 points (44-point line height), adjusting the available illustration height for the fixed layout. Created a separate sun concept at `references/onboarding-sun-concept-v1.png` in the main Spark folder: pale golden watercolor, violet contours and downward rays. This is an unapproved concept only; it has not been inserted into the scene. The user wants to review the sun design before integration.

The held label now softens from white to light gray (#DDDDDD) together with the gray button fill, and restores to white on release. Both colors use the same held state; the large bold label remains readable. Browser press/release checks and TypeScript pass.

Held-button feedback: Get started turns gray (#757575) on press-in and returns to signature purple on press-out. Its white label remains legible; vertical press motion and no-op click behavior remain unchanged. Browser hold/release checks pass; moving the mouse outside while still held did not dispatch press-out during the browser check.

Button motion refinement: the user requested a straight down/up press without spring or bounce. `PopButton` now translates vertically by 5 points using 80 ms press / 100 ms release timing, with no horizontal movement or overshoot. The shadow is centered directly beneath the face. The user's direct-motion preference takes precedence over generic spring/scale animation guidance.

The Get started button uses the existing `PopButton` component with the outline and offset shadow from `references/Onboarding Button Style.png`. Following the user's color and typography refinement, it uses Spark purple (#6050B5) with a larger 24-point white label. It is enabled with press feedback and a deliberate no-op handler: no navigation, storage, completion updates or analytics. This supersedes earlier notes describing the CTA as disabled.

The user asked to drop the shark animation for now. The main welcome now displays `assets/onboarding/shark-tree-still.png`, copied from the original approved illustration crop (`render/shark-motion-preview/shark-tree-scene-source.png`). `SharkWelcomeMotion` is disconnected from the welcome; its component, video and production files remain saved for reference. The screen stays fixed without scrolling. Earlier motion checks below are historical and the motion check script applies only if that version is reconnected.

## Expo Go startup investigation

### iPhone illustration clipping fix

After the SDK 58 upgrade, the user's iPhone screenshot showed only an enlarged upper-left section of the illustration. The native React Native Image implementation supplies the source's 854×850 intrinsic dimensions before merging styles; `absoluteFill` supplies edge offsets but does not override those dimensions. This affected the loading, reduced-motion and error poster. Browser-only validation had missed this native sizing behavior.

Passed the calculated artwork width and height explicitly to the scene container, poster and video. All three now share numeric display dimensions while preserving the original aspect ratio. The illustration and motion assets are unchanged.

TypeScript passed. React Doctor remained 75/100 with the same 10 existing warnings. Extended the browser checks to assert poster bounds match the scene at 393×852, 320×568 and 768×1024 and during a failed video request; all checks passed, including normal playback, looping and live reduced-motion changes. Inspected the corrected static preview with the complete shark, tree and seabed visible. Confirmed the live iOS bundle returns HTTP 200 and contains the fix. Physical iPhone rendering still awaits user verification.

### SDK 58 compatibility fix

The user subsequently reported Expo Go client 58.0.5 with supported SDK 58.0.0. Spark was on SDK 57, confirming a compatibility mismatch. Upgraded Expo to 58.0.20 and aligned dependencies with `expo install --fix`, including React 19.3, React Native 0.88 and expo-video 58.0.12. Preserved the pre-upgrade package files in `render/shark-motion-preview/sdk57-dependency-backup`.

Updated View/ScrollView refs to `ComponentRef` and derived the feed viewability callback type from `FlatListProps`, matching React Native's new generated types without changing behavior.

SDK 58 validation: TypeScript passed; Expo Doctor passed all 20 checks; iOS and Android production exports passed; the browser exercise passed playback, looping, reduced motion, compact layouts and failed-video fallback. React Doctor reported 75/100 with the same 10 pre-existing warnings in OnboardingScene, ProfileScreen and SignUpScreen (previous run: 78/100); no diagnostic points to these compatibility edits.

Restarted the preview tunnel on port 8097 with a cleared cache. Verified the public manifest reports SDK 58.0.0 / exposdk:58.0.0, the iOS bundle returns HTTP 200, and MP4 byte-range streaming returns HTTP 206. New QR: `render/shark-motion-preview/expo-go-sdk58-qr.png`. The physical iPhone retry is still required to confirm the crash is resolved.

### Earlier SDK 57 investigation

The user reported that iPhone Expo Go closes at “Opening project,” without an error message. Server-side bundle checks cannot establish the native crash cause. Updated Expo 57.0.24 → 57.0.31 and expo-splash-screen 57.0.9 → 57.0.10 to resolve the two mismatches identified by Expo Doctor. All 21 Expo Doctor checks and TypeScript now pass. Restarted the onboarding preview with `--clear` on a fresh tunnel, port 8097. Verified the public iOS bundle returns HTTP 200 and the video supports byte-range streaming (HTTP 206, video/mp4). No manifest-asset warning appeared in the fresh validation request. Awaiting the user's iPhone retry; crash resolution is not yet confirmed.

Follow-up: added continuous underwater-plant sway with anchored roots and stronger tip movement. Reviewed four phases of the right-hand plants and reran the live browser playback, loop, reduced-motion, responsive-layout and failure-fallback checks successfully. Video remains 286 frames at 24 fps (11.92 seconds).

Integrated the user-selected Genjutsu movement into the existing main-app welcome route (`App` → `FirstLaunchFlow` → `SharkTreeWelcome` → `SharkWelcomeMotion`). Kept the shark-and-tree composition. The user explicitly selected this composition instead of the blue underwater video background.

## Verification

- `npx tsc --noEmit`: passed.
- React Doctor changed-scope check: 78/100 before and after, same 10 existing warnings in archived onboarding/profile/sign-up code. This tool's changed scope scans tracked diffs; the new motion component was also checked by TypeScript and the live browser exercise.
- Real Expo web entry, isolated Edge/Playwright: passed local video decoding, muted inline autoplay, no controls, correct video-to-scene dimensions, and looping across the end.
- Live reduced-motion preference: switching on removes the decoder and displays a poster; switching off resumes animation. Passed.
- Blocked video request: still poster remains visible. Passed.
- 390×844, 320×568 and 768×1024 layouts: inspected screenshots. Fixed the web video element's intrinsic sizing and fitted the illustration above the title/CTA on compact screens. No horizontal overflow. CTA visible.
- No runtime page exceptions during normal playback.
- Native iOS/Android production bundle export: passed for both platforms, including Hermes compilation and bundled poster/MP4. Export saved to `render/shark-motion-preview/native-bundle-check` in the main Spark folder. The first sandboxed attempt could not write its temporary bytecode; the same command succeeded outside the sandbox.

Reproducible browser check: `render/shark-motion-preview/check-onboarding.cjs` from the main Spark folder. Requires Playwright (set `PLAYWRIGHT_PATH` if using the bundled runtime), Edge, and the Expo preview at `SPARK_PREVIEW_URL` (default `http://localhost:8099`).

Not verified on physical iOS/Android hardware. Native background/resume behavior and device video decoding should still be checked there. The original clip's expression and hand-switching artifacts remain in the movement, as previously disclosed; compositing does not repair them.

No archived onboarding screens, completion writes, user preferences or analytics were reconnected. Get started remains disabled while the next onboarding step is being designed.

The repository-requested Expo v54 documentation URL redirects to the current docs. Playback implementation was checked against the installed SDK 57 package types and [SDK 57 video documentation](https://docs.expo.dev/versions/v57.0.0/sdk/video/).
