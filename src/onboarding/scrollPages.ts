import { canContinue, type OnboardingAnswers, type QuestionStep } from './questionFlow'

// No page shows these until buildPages adds a { kind: 'fact' } page again; the widget placeholder borrows one. All four are well-established.
export const FACTS = {
  facts: { category: 'Nature', fact: 'Sharks are older than trees.', detail: 'Sharks go back roughly 450 million years. The earliest known trees appeared around 390 million years ago.' },
  conversations: { category: 'History', fact: 'Cleopatra lived closer to the moon landing than to the building of the Great Pyramid.', detail: 'The Great Pyramid was finished around 2560 BC. Cleopatra died in 30 BC, about 2,500 years later, and Apollo 11 landed about 2,000 years after that.' },
  learn: { category: 'History', fact: 'Oxford University is older than the Aztec Empire.', detail: 'There was teaching at Oxford by 1096. The Aztecs founded Tenochtitlan in 1325.' },
  scrolling: { category: 'Space', fact: 'There is a planet where a day lasts longer than a year.', detail: 'It’s Venus. One rotation takes about 243 Earth days, while one trip around the Sun takes about 225.' },
} as const
type FactId = keyof typeof FACTS

export type Page =
  | { kind: 'question'; step: QuestionStep }
  | { kind: 'fact'; id: FactId }
  /** Rook's two replies to "Skip For Now". Each moves on by itself. */
  | { kind: 'later'; part: 0 | 1 }
  /** PLACEHOLDER for adding the widget to the Home Screen. */
  | { kind: 'setup' }
  | { kind: 'results'; minutes: number }
  | { kind: 'ready' }
  /** Nothing on it: landing here opens the feed. */
  | { kind: 'handoff' }

/** The pages that exist right now. The list stops at the first unanswered question, so it can't be swiped past. */
export function buildPages(answers: OnboardingAnswers): Page[] {
  const q = (step: QuestionStep): Page => ({ kind: 'question', step })
  const all: Page[] = [q('goals'), q('discovery'), q('knowledge'),
    ...(answers.knowledge === 'new' ? [] : [q('example')]),
    q('routine'), q('widget'),
    ...(answers.widgetPreference === 'interested' ? [{ kind: 'setup' } as const] : [{ kind: 'later', part: 0 } as const, { kind: 'later', part: 1 } as const]),
    { kind: 'results', minutes: answers.dailyMinutes ?? 5 }, { kind: 'ready' }, { kind: 'handoff' }]
  const stop = all.findIndex(p => p.kind === 'question' && !canContinue(p.step, answers))
  return stop < 0 ? all : all.slice(0, stop + 1)
}
