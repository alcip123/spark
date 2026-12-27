import assert from 'node:assert/strict'
import { EMPTY_ANSWERS, canContinue, isComplete, migrateAnswers, nextQuestion, previousQuestion, updateAnswers } from '../src/onboarding/questionFlow'

assert.equal(canContinue('goals', EMPTY_ANSWERS), false)
let answers = updateAnswers(EMPTY_ANSWERS, { goals: ['learn'], discovery: ['YouTube'], knowledge: 'new', dailyMinutes: 5 })
assert.equal(nextQuestion('knowledge', answers), 'routine')
assert.equal(previousQuestion('routine', answers), 'knowledge')
for (const knowledge of ['few', 'many', 'lots'] as const) {
  answers = updateAnswers(answers, { knowledge })
  assert.equal(nextQuestion('knowledge', answers), 'example')
  assert.equal(previousQuestion('routine', answers), 'example')
}
assert.equal(canContinue('example', updateAnswers(answers, { example: '   ' })), false)
answers = updateAnswers(answers, { example: 'A favorite fact.' })
assert.equal(canContinue('example', answers), true)
assert.equal(updateAnswers(answers, { knowledge: 'new' }).example, '')
assert.equal(canContinue('routine', updateAnswers(answers, { dailyMinutes: null })), false)
assert.equal(canContinue('widget', answers), false)
assert.equal(canContinue('widget', updateAnswers(answers, { widgetPreference: 'later' })), true)
assert.equal(previousQuestion('goals', answers), 'welcome')
assert.equal(nextQuestion('widget', answers), 'summary')
assert.equal(nextQuestion('summary', answers), 'goals')
assert.deepEqual(EMPTY_ANSWERS.goals, [])
// Question 2 takes several answers; none picked keeps it unanswered.
assert.equal(canContinue('discovery', EMPTY_ANSWERS), false)
assert.equal(canContinue('discovery', updateAnswers(answers, { discovery: ['TikTok', 'YouTube'] })), true)
assert.equal(canContinue('discovery', updateAnswers(answers, { discovery: [] })), false)
for (const [saved, now] of [['TikTok', ['TikTok']], [null, []], [undefined, []], [['TikTok', 'YouTube'], ['TikTok', 'YouTube']]])
  assert.deepEqual(migrateAnswers({ ...answers, discovery: saved }).discovery, now)
// Completion (O20): every shown step answered; the example only counts on its branch.
assert.equal(isComplete(EMPTY_ANSWERS), false)
assert.equal(isComplete(answers), false) // widget unanswered
const done = updateAnswers(answers, { widgetPreference: 'later' })
assert.equal(isComplete(done), true)
assert.equal(isComplete(updateAnswers(done, { example: '  ' })), false)
assert.equal(isComplete(updateAnswers(done, { knowledge: 'new' })), true) // example cleared, not required
assert.equal(isComplete(updateAnswers(done, { goals: [] })), false)
console.log('PASS: validation, all knowledge branches, back navigation, stale-example cleanup, optional widget choice, completion rule.')
