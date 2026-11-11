# Onboarding questions — November 4, 2026

## User-defined sequence

Continue from the existing “Just a few quick questions before we start!” welcome now opens the new flow. Each question has its own screen. The user requested a beautiful transition; the implementation uses a 280 ms directional entrance and 180 ms fade out, with no spring, blur, or animated layout. Back reverses the entrance direction. Reduced motion removes the transition movement. The existing welcome and its optimized scenery remain intact.

| Screen | Current copy | Draft data | Behavior |
| --- | --- | --- | --- |
| Goals | What brings you to Spark? | `goals: string[]` | Multiple choices: learn something new, have better conversations, keep my mind curious, make scrolling worthwhile. |
| Discovery | How did you hear about Spark? | `discovery` | TikTok, Instagram, YouTube, friend/family, App Store, somewhere else. |
| Familiarity | How many fun facts do you know? | `knowledge` | Starting fresh, a few, quite a few, too many to count. This is self-report, not an assessment. |
| Conditional example | What’s a fun fact you love? | `example` | Shown for every answer except starting fresh. Free text, 280 characters, whitespace-only answers blocked. Changing familiarity to starting fresh clears the old example. |
| Routine | Make room for curiosity. | `dailyMinutes` | 3, 5, 10, or 15 minutes of scrolling and learning each day. A goal, not an app usage limit or reminder permission. |
| Widget offer | A little Spark on your Home Screen. | `widgetPreference` | Daily-fact preview; interested or maybe later. Declining does not block finishing. |
| Review | A small habit. A world to discover. | No extra collection | Shows the daily goal and selected goals, with a route to review answers. |

The sequence and conditional question are user requirements. Exact copy, answer options, routine durations, and clean layouts are implementation drafts for review. Each selected option is visibly and accessibly checked; Continue stays disabled until the current required input is present. The example shares the familiarity progress milestone, so branching does not make the progress indicator jump backward.

## Data boundary

Answers persist locally in `spark-onboarding-draft-v1` via `src/store/onboardingDraftStore.ts`. They are separate from `spark-store`, feed preferences, saved facts, existing onboarding completion, analytics, and any backend. Reload begins at welcome while retaining the draft for review. User examples are not published or inserted into the fact collection. The final review does not enter the feed or mark real onboarding complete. Old archived screens remain disconnected.

## Widget boundary

The current screen records interest and previews a widget. It does not install a widget, claim installation, or request notification permission. Actual Home Screen creation requires a native development/release build and an implemented widget extension; `expo-widgets` is unavailable in Expo Go. This is stated on the offer screen rather than pretending its button installs something. Reference: [Expo Widgets](https://docs.expo.dev/versions/latest/sdk/widgets/).

## Artwork

Latest decision, November 4: the user supplied and selected the otter/sunset goals mockup. The goals route now uses its exact illustration and four icons with native multi-select rows, replacing its black placeholder. See [approved asset/interaction notes](../../assets/onboarding/otter-goals.md). The other question screens keep their black-square placeholders.

User clarification, November 4: use a solid black square where each new question screen's picture will go. These placeholders are now above the questions (goals, discovery, familiarity, example, routine, widget). The widget concept card is also replaced by the black placeholder. Squares adapt to available vertical space without page scrolling and hide while the fact-entry keyboard is active. The existing shark welcome stays intact; the answer review has no illustration slot.

The next illustrations remain to be designed. Existing selected ideas are still the otters holding paws at sunset, an octopus, and a dancing honeybee. None has been assigned to a question or generated during this pass. Clean working layouts establish the flow first; they do not supersede the illustrated creative direction.

## Validation

- TypeScript and question-state checks pass (`npx tsx scripts/check-onboarding-questions.ts`).
- iOS/Hermes export passes with the complete question flow and bundled artwork.
- Browser flow tests at 393×852 and 375×667 passed all screens, selected states, required-input gating, conditional branching, backward navigation, review, draft persistence after reload, and untouched main-feed storage.
- Reduced-motion flow, declining the widget, and simulated iPhone top/bottom safe areas passed.
- Fact entry compacts its layout while focused to leave room for the native keyboard. Physical iPhone keyboard/transition feel still needs device review.
- React Doctor remains at the existing 76/100 baseline with unrelated warnings.
