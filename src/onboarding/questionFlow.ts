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
/**
 * What the testimonial page promises. A fact averages 14.5 words: under 4 seconds at 238 words a minute, the average
 * adult silent reading speed for non-fiction (Brysbaert 2019). The rest of the 10 seconds is for taking it in and swiping.
 * One week, because a month would promise more facts than the catalog holds. The check script guards both.
 */
export const SECONDS_PER_FACT = 10
export const factsInFirstWeek = (minutes: number) => minutes * 60 / SECONDS_PER_FACT * 7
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
/** Full at the widget page, where the bar then fades out. The optional example only half fills its part. */
export const PROGRESS_PARTS = [1, 2, 3, 4, 5] as const
export const PROGRESS: Record<QuestionStep, number> = {
  goals: 1, discovery: 2, knowledge: 3, example: 3.5, routine: 4, widget: 5, summary: 5,
}
export function canContinue(step: QuestionStep, answers: OnboardingAnswers) {
  switch (step) {
    case 'goals': return answers.goals.length > 0
    case 'discovery': return answers.discovery.length > 0
    case 'knowledge': return answers.knowledge !== null
    case 'example': return true // optional: it can be skipped
    case 'routine': return answers.dailyMinutes !== null
    case 'widget': return answers.widgetPreference !== null
    case 'summary': return true
  }
}
/** The rule for leaving onboarding: every step has an answer, except the example, which is optional. */
export function isComplete(answers: OnboardingAnswers) {
  return (['goals', 'discovery', 'knowledge', 'routine', 'widget'] as const).every(step => canContinue(step, answers))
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
