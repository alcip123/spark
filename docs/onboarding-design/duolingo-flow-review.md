# Duolingo initial onboarding — recording review

Reviewed October 28, 2026, for Spark's onboarding planning.

## Source and review boundary

- [Original recording, renamed and organized](../../../references/onboarding-inspiration/duolingo/duolingo-initial-onboarding-2026-10-28.mov).
- Original filename: `ScreenRecording_10-28-2026 09-31-16_1.mov`.
- Duration: 78.97 seconds; portrait 1180 × 2556; contains video and audio.
- The file was moved without transcoding; SHA-256 matched before and after the move.
- Reviewed the visible flow through sampled frames across the full recording,
  with additional timestamp-specific frames to resolve short transitions and selections.
  This is a visual review, not a transcription or evaluation of the audio/haptics.
- [Review contact sheets and detail frames](../../../render/duolingo-onboarding-review/).
  Contact-sheet timestamps are approximate sampling labels; timeline ranges below
  identify scenes, not measured transition boundaries.

This recording starts at Duo's introduction and ends on a three-month benefits
screen. It does not show the first lesson, the complete onboarding, account creation
or subsequent permission requests. The introduction promises seven questions, but
five explicit answer questions and one widget offer are visible here. Do not invent
the unseen questions to make the count match.

“Collects” below means the interface asks for an answer. A recording cannot establish
what is persisted, how the backend uses it, or whether a displayed response changes
the learning algorithm. Uses and Spark recommendations are interpretations.

## Observed sequence

| Approximate time | Screen / interaction | What is visible |
| --- | --- | --- |
| 00:00–00:06 | Character introduction and scope | Duo introduces himself, then says “Just 7 quick questions before we start your first lesson!” A bottom Continue action and back arrow establish navigation. |
| 00:07–00:23 | “What would you like to learn?” | Scrollable, single-select course list, grouped by the language the learner speaks. English-speaker choices include languages as well as Chess, Math and Music. The recorder changes selections and proceeds with Japanese. |
| 00:23–00:26 | Course-building interlude | Duo appears with books. The screen names Japanese and claims “10 million people” are currently learning it. This is recorded product copy, not an independently verified audience statistic. |
| 00:26–00:40 | “How did you hear about Duolingo?” | Single-select acquisition-source choices. The selected row changes color and Continue becomes active. |
| 00:40–00:49 | “How much Japanese do you know?” | Five plain-language ability levels. The recorder tries different selections and ends on “I'm new to Japanese” at 00:46.4. The next response is “Okay, we'll start fresh!” |
| 00:50–00:58 | “Why are you learning Japanese?” | Multiple reasons can be checked. Duo reacts to selected reasons, including conversation-oriented encouragement and “Yay! Fun is my specialty!” |
| 00:58–01:01 | Routine transition | “Let's set up a learning routine!” introduces the change of topic. |
| 01:01–01:06 | “What's your daily learning goal?” | 5, 10, 15 or 20 minutes per day. The action changes from Continue to “I'm committed.” Ten minutes is selected in the recording. |
| 01:06–01:08 | Quantified payoff | A brief response refers to “25 words.” The sampled text does not establish the complete time horizon, so this review does not invent one. |
| 01:08–01:13 | Home-screen widget offer | A phone/widget illustration explains the benefit. Continue and Not now are both available. Declining produces “Okay! You can add my widget any time.” |
| 01:13–01:19 | Three-month benefit preview | The screen lists conversing with confidence, building vocabulary and developing a learning habit. The recording ends here. |

## Information requested and applicability to Spark

| Information | Evidence and answer format | Likely purpose for Duolingo (inferred) | Applicable to Spark? |
| --- | --- | --- | --- |
| Desired course / subject | “What would you like to learn?” Single choice; language and non-language courses appear. | Decide the learning content and next questions. Later questions explicitly name Japanese. | **Yes: interests.** Adapt to multiple fact categories, with room for discovery outside those choices. This is the strongest direct counterpart. |
| Language the learner speaks | Course list grouped under “For English speakers,” with other language groups visible while scrolling. This is context embedded in course selection, not a separate native-language question in the clip. | Select the appropriate instructional language/course pairing. | **Conditional.** Useful if Spark actually offers facts in multiple languages. Prefer an editable device-language default; don't ask an extra language question for an English-only experience. |
| Acquisition source | “How did you hear about Duolingo?” Visible options include Google Search, Facebook/Instagram, TV, Friends/family, TikTok, App store and YouTube. Single-select; lower options are not clearly established by the recording. | Understand marketing attribution and word of mouth. | **Useful for the business, low immediate user benefit.** If we ask, make it optional and consider asking after the first useful experience. It should not delay personalization. |
| Self-reported proficiency | New; common words; basic conversations; various topics; most topics in detail. Single-select. | Choose a starting point and avoid unsuitable introductory work. The visible “start fresh” response confirms acknowledgment, not the eventual curriculum. | **Usually no direct equivalent.** A single general-knowledge level is unreliable across unrelated topics. Consider preferred depth or familiarity only if Spark can actually adapt the content; learn from behavior otherwise. |
| Motivation | Career, productive time, connecting with people, education, travel, fun, Other. Checkboxes permit multiple answers. | Understand goals and tailor framing; algorithmic personalization is not visible. | **Potentially yes.** Candidate Spark motivations: learn something new, spend spare time well, find conversation starters, explore interests, have fun. Multiple selection fits mixed motives. Only ask if the answer changes an experience or informs a defined research question. |
| Daily time commitment | 5/10/15/20 min per day, labeled Casual/Regular/Serious/Intense. Single-select; “I'm committed” CTA. | Establish a routine and obtain a small commitment. | **Optional, later decision.** A small number of facts or a light daily discovery goal may fit Spark better than study minutes. Do not add obligation, streak pressure or labels like “Serious” without a deliberate product decision. No reminder time is collected in this clip. |
| Widget acceptance / deferral | Continue or Not now on a home-screen widget promotion. Recorder chooses Not now. | Encourage a return cue outside the app. | **Later, feature-dependent.** Relevant only if Spark has a useful widget. This is not notification permission, notification timing or proof a widget was installed. |

The visible segment does **not** request name, email, password, age, date of birth,
gender, location, payment details, a notification schedule or an operating-system
notification permission. This does not establish whether Duolingo asks later.

## What the flow does well

These are design observations, not measured conversion or retention results.

1. **Sets an expectation before asking questions.** Naming a finite number and
   pointing toward the first lesson gives the setup a purpose and an apparent end.
   Spark can explain the value of setup once we know the actual flow length.
2. **Starts with the choice that determines the product experience.** Course choice
   comes first, and the selected course appears in later copy. Spark's counterpart
   is learning what topics interest the user, if that remains part of the plan.
3. **Shows one decision at a time.** A short prompt, answer choices and one primary
   action keep each step easy to understand. No keyboard is needed in this segment.
4. **Uses a consistent navigation layout.** The back arrow, progress bar and bottom
   CTA stay in familiar places while content changes. We can change illustrations
   across Spark screens while keeping this structure stable. Back navigation is
   visible; preservation of answers when going back was not tested in the clip.
5. **Makes selection states clear.** A chosen row has a blue fill/border and altered
   text; motivation choices also have checkmarks. The CTA becomes available after
   a selection. The recording demonstrates changing choices before continuing.
6. **Matches input type to the question.** Course and daily target are single-select;
   motivations are multi-select. The person is not forced to have only one reason.
7. **Acknowledges answers.** “We'll start fresh” and reactions to motives make the
   exchange feel responsive. Spark could respond to a choice with a short line or
   restrained character reaction. Do not claim personalization we do not implement.
8. **Alternates questions with reassurance and benefits.** The course-building,
   routine and future-benefit moments give context to the requests. This is a useful
   pacing idea, although not every interlude deserves a separate screen in Spark.
9. **Makes the value concrete.** The flow connects effort to learning outcomes and
   shows what a widget looks like. Spark should describe a real benefit of each
   choice instead of saying vaguely that it “improves your experience.”
10. **Allows a graceful refusal of the widget.** Not now is visible, and the next
    message reassures the user that the choice is reversible. This is a strong
    pattern for optional Spark features.
11. **Keeps one visual voice.** Duo's expressions and poses vary within a consistent
    illustration, typography and button system. Spark can achieve coherence with
    different fact characters through shared art direction and stable controls.
12. **Does not interrupt this segment with account entry.** The visible sequence
    focuses on choosing the experience before typing credentials. We cannot infer
    the eventual signup timing from this recording.

## What Spark should adapt carefully

- **Question count is not a target.** The seven-question promise is Duolingo's;
  Spark should ask only what it can use and fit the declared length to its own flow.
- **Do not treat the bar as a literal fraction of questions.** It also advances
  around intermediate screens in this recording. Spark's progress should represent
  the remaining work honestly.
- **The course chooser is long.** The recording spends considerable time scrolling
  the list. This shows a possible scanning burden, not proof of widespread confusion.
  Spark's topic choice can be shorter and easier to scan.
- **Acquisition attribution appears early.** It benefits the company more directly
  than the user. We do not need to copy that ordering.
- **Animation adds waiting.** Some transitions/typewriter moments temporarily show
  an inactive CTA. Keep Spark's illustration enjoyable without making reading speed
  depend on an animation. Respect reduced motion.
- **The recording does not prove the plan is actually customized.** Course-building
  copy and benefit projections are visible; their backend implementation is not.
  Avoid fabricated loading work, audience figures or unsupported learning promises.
- **Commitment language is a product choice.** Duolingo's study goals suit a learning
  program. Spark's calm discovery experience should not automatically inherit
  pressure, streaks or intensity labels.
- **A widget pitch is not a notification permission strategy.** Evaluate those as
  separate optional features when they exist, after their benefit is clear.

## Connections to Spark's selected artwork — exploratory, not approved screens

| Existing idea | Potential connection | Decision still needed |
| --- | --- | --- |
| Elderly shark and young tree | Establishes curiosity immediately on Welcome. | Already selected and implemented. |
| Octopus, possibly based on three hearts | Could support interests or what someone loves learning about. | Confirm the exact fact and scene; the user has chosen only an octopus direction. |
| Otters holding paws, watching a sunset | Could support a connection/conversation motivation, or a gentle closing moment. | Do not turn this into a mandatory social or relationship question. Placement remains open. |
| Dancing honeybee communicating a food discovery | Could support discovery, sharing or a response about what brought someone to Spark. | Do not add an attribution question just to fit the bee. Its onboarding purpose remains open. |

The immediate planning shortlist is **interests**, then **motivation if useful**.
Language, daily goals, acquisition and widgets each require a separate decision.
This is a recommendation for discussion, not an approved screen order or schema.

No prototype screens, database connections or user-data collection were added by
this review. The prototype remains the shark welcome only.
