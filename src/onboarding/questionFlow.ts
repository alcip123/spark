export const GOALS = [
  { id: 'facts', label: 'Sharpen up on facts' },
  { id: 'conversations', label: 'Become more interesting' },
  { id: 'learn', label: 'Learn something new' },
  { id: 'scrolling', label: 'Make scrolling worthwhile' },
] as const
export const SOURCES = ['TikTok', 'Instagram', 'YouTube', 'Friend or family', 'App Store', 'Somewhere else'] as const
export const KNOWLEDGE = [
  { id: 'new', label: 'I’m starting fresh' },
  { id: 'few', label: 'A few good ones' },
  { id: 'many', label: 'Quite a few' },
  { id: 'lots', label: 'Too many to count' },
] as const
export const MINUTES = [3, 5, 10, 15] as const
export type QuestionStep = 'goals' | 'discovery' | 'knowledge' | 'example' | 'routine' | 'widget' | 'summary'
export type OnboardingAnswers = {
  goals: string[]
  discovery: typeof SOURCES[number][]
  knowledge: typeof KNOWLEDGE[number]['id'] | null
  example: string
  dailyMinutes: typeof MINUTES[number] | null
  widgetPreference: 'interested' | 'later' | null
}
export const EMPTY_ANSWERS: OnboardingAnswers = {
  goals: [], discovery: [], knowledge: null, example: '', dailyMinutes: null, widgetPreference: null,
}
export const PROGRESS: Record<QuestionStep, number> = {
  goals: 1, discovery: 2, knowledge: 3, example: 3, routine: 4, widget: 5, summary: 5,
}
export function canContinue(step: QuestionStep, answers: OnboardingAnswers) {
  switch (step) {
    case 'goals': return answers.goals.length > 0
    case 'discovery': return answers.discovery.length > 0
    case 'knowledge': return answers.knowledge !== null
    case 'example': return answers.example.trim().length > 0
    case 'routine': return answers.dailyMinutes !== null
    case 'widget': return answers.widgetPreference !== null
    case 'summary': return true
  }
}
/** The rule for leaving onboarding: every step the chosen branch shows has an answer. */
export function isComplete(answers: OnboardingAnswers) {
  return (['goals', 'discovery', 'knowledge', 'routine', 'widget'] as const).every(step => canContinue(step, answers))
    && (answers.knowledge === 'new' || canContinue('example', answers))
}
export function nextQuestion(step: QuestionStep, answers: OnboardingAnswers): QuestionStep {
  switch (step) {
    case 'goals': return 'discovery'
    case 'discovery': return 'knowledge'
    case 'knowledge': return answers.knowledge === 'new' ? 'routine' : 'example'
    case 'example': return 'routine'
    case 'routine': return 'widget'
    case 'widget': return 'summary'
    case 'summary': return 'goals'
  }
}
export function previousQuestion(step: QuestionStep, answers: OnboardingAnswers): QuestionStep | 'welcome' {
  switch (step) {
    case 'goals': return 'welcome'
    case 'discovery': return 'goals'
    case 'knowledge': return 'discovery'
    case 'example': return 'knowledge'
    case 'routine': return answers.knowledge === 'new' ? 'knowledge' : 'example'
    case 'widget': return 'routine'
    case 'summary': return 'widget'
  }
}
/** Drafts saved before question 2 took several answers hold one source, or null. */
export function migrateAnswers(saved: Omit<OnboardingAnswers, 'discovery'> & { discovery: unknown }): OnboardingAnswers {
  return { ...saved, discovery: SOURCES.filter(s => Array.isArray(saved.discovery) ? saved.discovery.includes(s) : saved.discovery === s) }
}
export function updateAnswers(answers: OnboardingAnswers, patch: Partial<OnboardingAnswers>): OnboardingAnswers {
  return { ...answers, ...patch, ...(patch.knowledge === 'new' ? { example: '' } : {}) }
}
