# Illustrated onboarding — working plan

Updated November 4, 2026. These decisions come from the user's onboarding planning conversation.
The current question sequence and local-draft implementation are recorded in
[question-flow-2026-11-04.md](question-flow-2026-11-04.md). This document preserves the selected illustration concepts;
older portal specifications and the October 28 prototype-boundary notes below are historical references.
The welcome currently has a still shark, moving sun/plant/bubbles, and the Get Started!/Continue introduction;
see [current scenery notes](../../assets/onboarding/stop-motion-scenery.md).

## Core idea

Spark is a fact company. Each onboarding screen should feature a different popular,
surprising fact expressed through an illustration. The fact should usually relate
to the question or purpose of that screen. The shark welcome establishes the idea:
an elderly shark beside a young tree visually expresses “sharks are older than trees.”

Different screens should have distinct scenes and compositions. Use the supplied
shark reference as the visual starting point for a coherent family of graphics:
soft illustrated characters, purple/lavender accents, generous white space, and
playful visual storytelling. Final treatments for later screens remain to be designed.

We are planning the information to collect and the flow before designing the remaining
screens. Do not invent questions, account gates, permissions, reminders, or a fixed
screen count just to accommodate an illustration. Do not generate artwork yet.

## Selected graphic directions

### 1. Shark and sapling — existing welcome

- Fact: Sharks' evolutionary lineage predates trees.
- Graphic: The supplied elderly purple shark, with spectacles, white hair/moustache
  and walking stick, underwater beside a young tree on the bank.
- Screen: Welcome. Centered purple spark wordmark, “Find your spark,” Get started.
- Reference: [original supplied image](../../assets/onboarding/shark-tree-reference.png).
- Status: Selected design; welcome now plays the latest Genjutsu shark movement
  inside the original shark-and-tree composition, as requested October 28.
  The blue source-video background is removed. A bundled silent loop includes a
  return to idle; reduced motion and playback failures use a still poster.
  [Asset and playback notes](../../assets/onboarding/shark-tree-motion.md).
- Fact source: [Horniman Museum](https://www.horniman.ac.uk/story/fact-file-sharks/).

### 2. Sea otters holding paws and watching a sunset

- November 4: user supplied the final goals-screen mockup, with two otters viewed from behind holding paws beside the water at sunset. This replaces the goals placeholder in the live flow. Exact supplied artwork and illustrated option icons are preserved in [the otter goals assets](../../assets/onboarding/otter-goals.md). The earlier unassigned-concept notes below are historical.

- Fact: Sea otters sometimes hold paws while resting together on the water.
- User's scene idea: Otters holding paws, looking into a sunset.
- Preserve the connection between the two otters and their shared view of the
  sunset. This is the specific scene requested; composition, colors and animation
  are still open.
- Status: Selected concept, not generated or assigned to an onboarding question.
- Accuracy: Paw-holding is an occasional behavior, not a universal sleeping habit.
  Watching the sunset is artistic storytelling, not an additional factual claim.
- Fact source: [Seattle Aquarium](https://www.seattleaquarium.org/animal/sea-otter/).

### 3. Octopus — scene to explore

- User likes an octopus-based direction. No exact pose, scene or screen is chosen.
- Candidate fact from the discussion: Octopuses have three hearts.
- Keep the three-heart idea as a candidate, not a finalized composition. Blue blood
  is another fact discussed, but has not been selected for this scene.
- Status: Selected animal direction; fact treatment, graphic and question are open.
- Fact source: [National Wildlife Federation](https://www.nwf.org/Home/Educational-Resources/Wildlife-Guide/Invertebrates/Octopuses).

### 4. Dancing honeybee

- Fact: Honeybees use a waggle dance to communicate the direction and distance of food.
- Graphic direction: A dancing honeybee; make the dance the central visual idea.
- Other bees, flowers, paths and motion can be explored later; none is required yet.
- Status: Selected concept, not generated or assigned to an onboarding question.
- Fact source: [American Museum of Natural History](https://www.amnh.org/explore/news-blogs/honey-bee-waggle-dance).

## Decisions still open

- What information onboarding should collect, and what each answer changes.
- Screen order and number of screens beyond Welcome.
- Which selected fact belongs to which question.
- Whether facts are stated openly or revealed through an optional explanation.
- Final artwork compositions and any animation.

Previous suggestions such as interests, intent, account creation and daily reminders
are not approved requirements. Other facts in the brainstorming list are not selected.

## Prototype boundary during planning

The live prototype contains only the shark welcome. Get started retains its visual
design but is disabled until a new next step is designed. No placeholder questionnaire
or extra screen is inserted.

The active onboarding component has no user-store, API or analytics integration and
no completion callback. It cannot save interests, mark onboarding complete, or enter
the real feed. Fresh preview launches do not initialize session analytics. The app
still uses its existing completion flag to route normal returning sessions to the
feed; their saved data is not cleared. Settings' developer action opens a temporary
preview rather than resetting the persisted completion flag.

The removed interest flow previously used Zustand/AsyncStorage (`spark-store`), not
a remote onboarding database. Its old writes are disconnected from the prototype.
Any future data collection will need deliberate new wiring after the plan is agreed.

## Historical reference

[Duolingo recording review](duolingo-flow-review.md) documents the user-supplied
October 28 recording: observed flow, information requested, strengths, and possible
Spark adaptations. These are research notes, not approved new steps or data fields.

[Archived flow and screenshots](archive/2026-10-28-flow-before-reset/README.md).
Do not reconnect these screens while designing the replacement flow.
