# Approved otter goals screen — November 4, 2026

Latest refinement: selected rows now use purple outlines/text only, with no checkmark badge. The footer no longer flex-shrinks; artwork uses the measured remaining space so the whole Continue button and its 5 px shadow remain above the bottom safe area. This supersedes the earlier checkmark description below.

The user supplied `otter-goals-reference.png` (852×1847) and explicitly chose it to replace the black-placeholder goals screen. The original is preserved verbatim from `codex-clipboard-263cc159-7788-4b23-af68-5d1c66868d0c.png`.

`scripts/prepare-otter-goals.cjs` extracts the exact scene and four illustrated icons for native UI composition. No image generation, redraw, text baked into controls, or runtime masking is used. The scene and icons render as static native images. On short displays the complete scene fits proportionally without cropping the sun or otters; the screen does not scroll.

Live component: `src/onboarding/OtterGoalsScreen.tsx`. It replaces the goals route in `FirstLaunchFlow`; later question screens retain their placeholders. Its back arrow, five-segment progress indicator, headline, icon rows and Continue button follow the supplied layout. All five images settle before the screen reveals.

All goals are independent toggles with no selection cap. Purple outlines, labels and checkmarks show selection; screen readers receive checkbox state. Continue is disabled with zero selected goals, using gray `#757575` and softened text `#DDDDDD`, matching the prior held-button palette. Selecting any goal enables the signature purple `#6050B5`; clearing all selections restores the disabled state. Existing answer persistence/back navigation remains in place. Saved answers are restored, not silently erased when revisiting.

Validation: TypeScript passes; browser checks at 393×852 and 375×667 verified empty gray/disabled, all four selected, all deselected, active purple, forward navigation, preserved selections on Back, and no control overflow or page errors. React Doctor remains 76/100 with existing unrelated warnings.
