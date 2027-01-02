import assert from 'node:assert/strict'
import { ANIMATIONS, ONE_SHOT, poseAt, resolve } from '../src/mascot/pose'
import { buildPages } from '../src/onboarding/scrollPages'
import { EMPTY_ANSWERS, type OnboardingAnswers } from '../src/onboarding/questionFlow'

for (const a of ANIMATIONS) for (let t = 0; t < 8; t += 0.05)
  assert.ok(Object.values(poseAt(a, t)).every(Number.isFinite), `${a} @ ${t}`)
for (const [a, length] of Object.entries(ONE_SHOT)) assert.equal(resolve(a as never, length!), 'idle')
assert.equal(resolve('reading', 999), 'reading')
assert.equal(resolve('greeting', 999), 'greeting')
assert.equal(resolve('welcomeWave', 999), 'welcomeWave')
assert.ok(Math.abs(poseAt('welcomeWave', 10.67).wingR - poseAt('welcomeWave', 10.87).wingR) > 53)
assert.ok(Math.abs(poseAt('greeting', 11.67).wingR - poseAt('greeting', 11.945).wingR) > 30)
assert.equal(poseAt('speaking', 1).wingR, 0)

assert.deepEqual(buildPages(EMPTY_ANSWERS), [{ kind: 'question', step: 'goals' }])
const some = { ...EMPTY_ANSWERS, goals: ['scrolling'] }
assert.deepEqual(buildPages(some).map(p => p.kind), ['question', 'question'])
assert.deepEqual(buildPages({ ...some, discovery: ['TikTok'], knowledge: 'new' })[3], { kind: 'question', step: 'routine' })
const done: OnboardingAnswers = { ...some, discovery: ['TikTok'], knowledge: 'new', dailyMinutes: 5, widgetPreference: 'later' }
const all = buildPages({ ...done, goals: ['scrolling'] })
assert.equal(all.at(-1)!.kind, 'handoff')
assert.ok(!all.some(p => p.kind === 'question' && p.step === 'example'))
assert.ok(!all.some(p => p.kind === 'fact'))
// After the widget: two replies for a skip, setup for a yes, and both end the same way.
const closing = (widgetPreference: 'later' | 'interested') => buildPages({ ...done, widgetPreference }).slice(5).map(p => p.kind)
assert.deepEqual(closing('later'), ['later', 'later', 'results', 'ready', 'handoff'])
assert.deepEqual(closing('interested'), ['setup', 'results', 'ready', 'handoff'])
assert.deepEqual(buildPages({ ...done, dailyMinutes: 15 }).find(p => p.kind === 'results'), { kind: 'results', minutes: 15 })
const skipped = buildPages({ ...done, knowledge: 'few' }) // example left empty
assert.deepEqual(skipped[3], { kind: 'question', step: 'example' })
assert.equal(skipped.at(-1)!.kind, 'handoff')
console.log(`PASS: all ${ANIMATIONS.length} animations, one-shot handback, page gating, branches, handoff.`)

// Reduce Motion freezes one frame: it must not catch the book mid page-turn.
import { staticPose } from '../src/mascot/pose'
assert.ok(Math.abs(staticPose('reading').page) > 0.99, 'reading rests with the page flat, on either side')
assert.equal(staticPose('reading').book, 1)

// Springs: every animation stays finite and in reach at 60 fps and at the 50 ms frame cap.
import { lid, startMotion, stepMotion } from '../src/mascot/pose'
for (const a of ANIMATIONS) for (const dt of [1 / 60, 0.05]) {
  let m = startMotion('airborne')
  const blinks: number[] = []
  for (let t = 0; t < 30; t += dt) {
    const at = m.blinkAt
    m = stepMotion(m, resolve(a, t), poseAt(a, t), dt, Math.random)
    if (m.blinkAt > at) blinks.push(m.blinkAt - at)
    assert.ok(Object.values(m.pose).every(Number.isFinite) && Math.abs(m.pose.y) < 72 && m.pose.flip >= 0 && m.pose.flip < 361 && Math.abs(m.pose.wingR) < 185, `${a} @ ${t}`)
    assert.ok(lid(m) > 0 && lid(m) <= 1)
  }
  assert.ok(new Set(blinks.map(b => b.toFixed(1))).size > 2, 'blinks are uneven')
}
// Every trick has a length and ends upright, even when another one interrupts it half-way round.
import { TRICKS } from '../src/mascot/pose'
for (const trick of TRICKS) {
  assert.ok(ONE_SHOT[trick]! > 1)
  for (const cut of [0.5, 9]) {
    let m = startMotion('idle')
    for (let t = 0; t < 4; t += 1 / 60) { const now = t < cut ? resolve(trick, t) : 'idle'; m = stepMotion(m, now, poseAt(now, t), 1 / 60, Math.random) }
    assert.ok(m.pose.flip === 0 && Math.abs(m.pose.y) < 1 && m.pose.hide < 0.01 && m.pose.joy < 0.01 && m.pose.wink < 0.01, `${trick} settles`)
  }
}

// The facepalm is placed by the finger alone: same pull, same pose; no jumps between neighbouring pulls.
import { facepalmAt } from '../src/mascot/pose'
const rest = poseAt('idle', 3)
assert.deepEqual(facepalmAt(rest, 0), rest)
assert.deepEqual(facepalmAt(rest, 0.5), facepalmAt(rest, 0.5))
for (let px = 1, last = rest; px <= 150; px++) {
  const now = facepalmAt(rest, px / 150)
  assert.ok(now.wingR >= last.wingR - 0.6 && Math.abs(now.wingR - last.wingR) < 3.5 && Math.abs(now.head - last.head) < 1.2
    && Math.abs(now.eye - last.eye) < 0.08, `smooth at ${px}px`)
  last = now
}
console.log('PASS: springs stay in reach, blinks are uneven, facepalm follows the finger smoothly.')
