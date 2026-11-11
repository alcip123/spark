# Previous onboarding — reference only

Archived October 28, 2026, at the user's request. The screens are not part of the
active prototype. These snapshots preserve the work for reference, not restoration.

- `src__onboarding__FirstLaunchFlow.tsx.txt`: the shark welcome → optional interests
  flow, including the old preference saves and completion callback.
- `interests.png`: previous interests design.
- `first-feed.png`: previous feed arrival and hint for context.
- `src__onboarding__FirstFeedHint.tsx.txt`: first-feed swipe hint.
- `src__onboarding__OnboardingScene.tsx.txt`: historical portal/Rook flow.
- `src__screens__OnboardingScreen.tsx.txt`: historical topic selection.
- `src__screens__SignUpScreen.tsx.txt`: historical sign-up screen.
- `src__screens__WelcomeScreen.tsx.txt`: deprecated welcome screen.
- `App.tsx.txt` and `src__screens__SettingsScreen.tsx.txt`: former completion/reset wiring.

Code snapshots deliberately use `.tsx.txt` so they cannot enter the app's module
graph or TypeScript build. Relative imports in the snapshots describe their original
locations. They are reference copies, not independently runnable components.

The existing portal source and supporting assets also remain at their original
locations; App does not import that flow. The feed hint remains dormant with no
active onboarding trigger. The ordinary feed and Settings remain available to
returning users; no existing preferences, saved facts or completion state were erased.

Current plan: [illustrated-onboarding-plan.md](../../illustrated-onboarding-plan.md).
