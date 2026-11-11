# Onboarding prototype — updated November 4, 2026

The newly requested question sequence is now connected after the welcome’s Continue button. See [the current flow and data notes](question-flow-2026-11-04.md). Questions collect a separate local draft; they do not reconnect archived screens, change main-feed preferences, publish facts, or mark real onboarding complete. The widget step is an offer/preview, not native widget installation in Expo Go. The flow ends in an answer/routine review.

The notes below preserve the October 28 planning reset and no longer describe the newly authorized question flow.

## Historical planning reset — October 28

Read [illustrated-onboarding-plan.md](illustrated-onboarding-plan.md) for the current
creative direction, selected graphic ideas and open data-collection decisions.

The active flow contains only the shark-and-sapling welcome. Get started is disabled
while the next screens are designed. There is no transition to interests, sign-up,
the portal scene or the feed. No onboarding answers or completion state are written.

The old flow and screenshots are saved in
[the reference archive](archive/2026-10-28-flow-before-reset/README.md).
Do not reconnect them to the prototype. The rejected text-only fact-card welcome
remains removed.

The welcome uses [the supplied reference](../../assets/onboarding/shark-tree-reference.png)
through a clipped illustration viewport, with native wordmark, headline and button.
The source image is unmodified. Status bar and home indicator artwork are excluded.

Run `npm run onboarding:preview` for an Expo Go preview. Reload returns to Welcome.
Normal returning sessions still use their existing saved completion flag to enter
the regular app. Settings → Developer → Preview onboarding opens the welcome using
session-only state; it does not reset saved completion or preferences.

FirstLaunchFlow has no store/API/analytics imports or completion callback. Fresh
preview launches skip analytics initialization. The app shell retains its normal
storage hydration and returning-user routing. Future data collection must be wired
explicitly after the user approves the new flow.
