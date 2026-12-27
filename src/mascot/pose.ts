// The mascot's animation controller. poseAt says where each part wants to be, as a pure function
// of (state, seconds in state); stepMotion gives every part its own weight on the way there.
// To add an animation: add its name, its length if it is a one-shot, and a case in poseAt.
export type MascotAnimation = 'idle' | 'greeting' | 'welcomeWave' | 'reading' | 'thinking' | 'speaking'
  | 'curious' | 'happy' | 'surprised' | 'pointing' | 'celebrating' | 'airborne' | 'tickled' | 'backflip' | 'peekaboo' | 'wink' | 'dance'
  | 'earCup' | 'pageFlip' | 'pushGlasses' | 'checkWatch' | 'peekOut' | 'glanceUp' | 'glanceDown'

export const ANIMATIONS: MascotAnimation[] = ['idle', 'greeting', 'welcomeWave', 'reading', 'thinking', 'speaking',
  'curious', 'happy', 'surprised', 'pointing', 'celebrating', 'airborne', 'tickled', 'backflip', 'peekaboo', 'wink', 'dance',
  'earCup', 'pageFlip', 'pushGlasses', 'checkWatch', 'peekOut', 'glanceUp', 'glanceDown']

/** Each tap on him plays the next of these, then starts over. Each needs a length in ONE_SHOT. */
export const TRICKS: MascotAnimation[] = ['tickled', 'wink', 'dance', 'peekaboo', 'backflip']

/** Seconds before a one-shot hands back to idle. States not listed hold until changed. */
export const ONE_SHOT: Partial<Record<MascotAnimation, number>> = {
  speaking: 2.2, curious: 1.6, happy: 1.1, surprised: 1.3, celebrating: 2, tickled: 1.35, backflip: 1.6, peekaboo: 1.9, wink: 1.35, dance: 2.15,
  earCup: 0.95, pageFlip: 1, pushGlasses: 0.95, checkWatch: 1, peekOut: 1, glanceUp: 0.4,
}

export type Pose = {
  y: number; breathe: number; head: number; wingL: number; wingR: number
  lookX: number; lookY: number; eye: number; brow: number; beak: number
  glasses: number; book: number; page: number; facepalm: number
  /** Whole-body tilt from the feet; how far the face has turned; the tuft's angle, which trails the head. */
  lean: number; faceX: number; faceY: number; tuft: number
  /** 1 swaps his eyes for happy closed ones. */
  joy: number
  /** One closed eye; both flippers reaching over the eyes; whole-body turn in degrees. */
  wink: number; hide: number; flip: number
  /** 1 shows the gold watch in his flipper. */
  watch: number
}

export function resolve(state: MascotAnimation, t: number): MascotAnimation {
  'worklet'
  const length = ONE_SHOT[state]
  return length !== undefined && t >= length ? 'idle' : state
}

/** Height of a jump under gravity: quick off the ground, slow at the top. */
function hop(t: number, length: number, height: number): number {
  'worklet'
  return t > 0 && t < length ? -4 * height * (t / length) * (1 - t / length) : 0
}

export function poseAt(requested: MascotAnimation, t: number): Pose {
  'worklet'
  const state = resolve(requested, t)
  const sin = Math.sin, PI = Math.PI
  const breath = sin(t * 2.05 + 0.5 * sin(t * 0.37))
  const p: Pose = { y: 0, breathe: 1 + 0.012 * breath, head: 0, wingL: 0, wingR: 0, lookX: 0, lookY: 0, eye: 1, brow: 0,
    beak: 0, glasses: 0, book: 0, page: 1, facepalm: 0, lean: 0, faceX: 0, faceY: 0, tuft: 0, joy: 0, wink: 0, hide: 0, flip: 0, watch: 0 }
  switch (state) {
    case 'idle':
      p.lean = 0.8 * sin(t * 0.71) + 0.4 * sin(t * 1.13)
      p.head = -0.9 * sin(t * 0.71 - 0.6)
      p.wingL = 1.5 + 1.5 * breath
      p.wingR = -p.wingL
      break
    case 'airborne':
      p.wingL = 84 + 14 * sin(t * 15)
      p.wingR = -p.wingL
      p.beak = 0.7
      p.brow = -5
      p.eye = 1.1
      break
    case 'welcomeWave':
    case 'greeting': {
      const excited = state === 'welcomeWave'
      // Hold the flipper up and keep waving until Continue changes the pose.
      const rise = Math.max(0, Math.min(1, (t - 0.35) / 0.32))
      const lift = rise * rise * (3 - 2 * rise)
      const beat = Math.max(0, (t - 0.67) / (excited ? 0.4 : 0.55))
      const swing = Math.cos(beat * 2 * PI)
      const amplitude = excited ? 27 : Math.max(16, 22 - 3 * beat)
      // The flipper dips before it goes up, and the body sways against it.
      const dip = t < 0.35 ? sin(t / 0.35 * PI) : 0
      p.wingR = 13 * dip + lift * (-127 + amplitude * swing)
      p.wingL = lift * 7
      p.head = lift * (-6 - 2 * swing)
      p.lean = 1.5 * dip - lift * (1.6 + 1.1 * swing)
      p.y = 2 * dip - lift * (1.5 - swing)
      p.beak = lift * (0.18 + 0.72 * Math.abs(sin((t - 0.35) * 11))) * Math.max(0, Math.min(1, (1.55 - t) / 0.3))
      break
    }
    case 'thinking':
      p.head = 8 + 1.4 * sin(t * 0.9); p.lean = 1.5; p.brow = -4
      p.wingR = 132 + 3 * Math.max(0, sin(t * 4.6)) * (sin(t * 0.9) > 0 ? 1 : 0)
      p.lookX = 3 + 1.2 * sin(t * 0.8); p.lookY = -4; break
    case 'speaking':
      // Uneven syllables, with a nod on the stressed ones.
      p.beak = Math.abs(sin(t * 9.3)) * (0.6 + 0.4 * sin(t * 5.1 + 1))
      p.head = 2.4 * sin(t * 2.9); p.lean = -1.2 * sin(t * 2.9 - 0.7); p.lookY = 0.9 * sin(t * 4.3)
      p.brow = -3.5 * Math.max(0, sin(t * 2.3)); break
    case 'curious': p.head = -9; p.lean = -1.8; p.lookX = -2; p.lookY = 2; p.brow = -7; p.glasses = -5; break
    case 'happy': {
      // A glance at the choice, a crouch, a hop and a smaller second one.
      p.y = t < 0.13 ? 6 : hop(t - 0.13, 0.42, 17) + hop(t - 0.61, 0.28, 6)
      if (t < 0.2) { p.lookX = 3; p.lookY = 5 }
      const up = t > 0.13 && t < 0.8
      p.wingL = t < 0.13 ? -8 : up ? 46 : 4; p.wingR = -p.wingL
      p.beak = up ? 0.6 : 0; p.brow = up ? -6 : 0; p.head = t < 0.13 ? 0 : t < 0.55 ? -4 : 3; break
    }
    case 'surprised':
      p.eye = 1.25; p.brow = -10; p.beak = t < 0.8 ? 1 : 0.35; p.y = hop(t - 0.04, 0.34, 10)
      p.wingL = t < 0.7 ? 38 : 10; p.wingR = -p.wingL; p.lookY = t < 0.6 ? 0 : 4; break
    case 'tickled': {
      // Squished by the finger, giggles holding his belly, then looks back at you.
      if (t < 0.09) { p.y = 8; p.eye = 1.2; p.brow = -8; p.wingL = 14; p.wingR = -14; break }
      if (t > 1.05) { p.brow = -5; p.head = -4; p.beak = 0.25; break }
      const fade = 1 - 0.5 * (t - 0.09)
      p.joy = 1
      p.lean = 8 * fade * sin(t * 12)
      p.head = -7 * fade * sin(t * 12 - 0.5)
      p.y = -4 * fade * Math.abs(sin(t * 13))
      p.wingL = -40 + 7 * sin(t * 24); p.wingR = 40 + 7 * sin(t * 24)
      p.beak = 0.65 + 0.35 * sin(t * 24); p.brow = -5; break
    }
    case 'backflip': {
      // Crouch, over he goes, and a proud landing.
      const air = (t - 0.2) / 0.64
      if (air < 0) { p.y = 9; p.wingL = -10; p.wingR = 10; p.lookY = -2; p.brow = -3; break }
      if (air < 1) {
        p.y = hop(t - 0.2, 0.64, 60)
        p.flip = 360 * air * air * (3 - 2 * air)
        p.wingL = 58; p.wingR = -58; p.eye = 1.15; p.brow = -7; p.beak = 0.6; break
      }
      p.y = air < 1.15 ? 7 : 0
      p.wingL = 112; p.wingR = -112; p.joy = 1; p.beak = 0.8; p.brow = -5; p.head = -4; break
    }
    case 'peekaboo':
      if (t < 0.95) { p.hide = 1; p.wingL = -150; p.wingR = 150; p.y = 3; p.head = t > 0.45 ? 3 * sin(t * 16) : 0; p.eye = 0.1; break }
      p.y = hop(t - 0.95, 0.34, 11); p.wingL = 78; p.wingR = -78; p.beak = 1; p.brow = -9
      if (t < 1.4) p.eye = 1.25; else p.joy = 1
      break
    case 'wink':
      p.head = 10; p.lean = 2.5; p.brow = -5; p.glasses = t < 0.35 ? -4 : 0; p.wingR = -74; p.wingL = 8
      p.wink = t > 0.28 && t < 1 ? 1 : 0; p.beak = t > 0.28 ? 0.45 : 0; break
    case 'dance': {
      const beat = sin(t * 8.8)
      p.lean = 10 * beat; p.head = -8 * beat; p.y = -7 * Math.abs(beat)
      p.wingL = 58 + 46 * beat; p.wingR = -58 + 46 * beat
      p.joy = 1; p.beak = 0.5; p.brow = -5; break
    }
    // What he does while an onboarding page changes. His feet stay where they are.
    case 'earCup':
      p.lean = 6; p.head = 5; p.wingR = -143 + 6 * sin(t * 14); p.wingL = 6; p.lookX = 4; p.brow = -7; p.eye = 1.12; break
    case 'reading':
    case 'pageFlip': {
      // Finish the first spread on arrival, then read two lines between turns.
      const time = state === 'reading' ? (t + 3.1) % 4.4 : t + 3.1
      const turn = Math.max(0, Math.min(1, (time - 3.52) / 0.63))
      const angle = PI * turn * turn * (3 - 2 * turn)
      const lift = sin(angle)
      const scan = Math.min(1, (time % 1.76) / 1.48)
      p.page = Math.cos(angle)
      p.book = 1
      p.wingL = -39
      p.wingR = 39 + 9 * lift
      p.lookX = time < 3.52 ? -3 + 6 * scan : 3 * p.page
      p.lookY = 6 + (time >= 1.76 && time < 3.52 ? 1 : 0) - 3 * lift
      p.head = 0.7 * p.lookX
      p.glasses = 2 - lift
      break
    }
    case 'pushGlasses':
      if (t < 0.26) { p.glasses = 15; p.lookY = 4; p.head = 5; p.wingL = 90; break }
      p.glasses = t < 0.66 ? -4 : 0; p.wingL = t < 0.66 ? 146 : 20
      p.head = 4; p.lean = 5; p.lookX = 3; p.eye = 1.18; p.brow = -9; break
    case 'checkWatch':
      p.watch = t < 0.82 ? 1 : 0; p.wingR = 58; p.wingL = 6; p.lookX = 1; p.lookY = 6; p.head = 6; p.lean = 1; p.brow = t > 0.55 ? -8 : 2; break
    case 'peekOut':
      if (t < 0.56) { p.hide = 1; p.wingL = -150; p.wingR = 150; p.eye = 0.1; p.head = 3 * sin(t * 16); break }
      p.wingL = 74; p.wingR = -74; p.beak = 1; p.brow = -9
      if (t < 0.8) p.eye = 1.25; else p.joy = 1
      break
    case 'glanceUp': p.lookY = -5; p.head = -3; p.brow = -4; break
    case 'glanceDown': p.lookX = 2; p.lookY = 7; p.head = 6; p.lean = 2; break
    case 'pointing': p.wingR = -92 + 5 * sin(t * 1.9); p.lookX = 4; p.head = 4; p.lean = 1.5; break
    case 'celebrating':
      p.y = t < 0.12 ? 6 : hop((t - 0.12) % 0.56, 0.48, 17)
      p.wingL = 112 + 14 * sin(t * 11); p.wingR = -112 + 14 * sin(t * 11 + 0.7)
      p.lean = 2.5 * sin(t * 5.6); p.beak = 0.8; p.brow = -5; break
  }
  return p
}

// [speed, damping] per part. Eyes are quick, the head is heavy, flippers and tuft are loose.
// Damping below 1 overshoots a little and settles.
const SPRINGS = {
  y: [32, 0.75], head: [11, 0.6], wingL: [22, 0.6], wingR: [22, 0.62], lookX: [40, 1], lookY: [40, 1], eye: [28, 0.8],
  brow: [20, 0.7], beak: [45, 0.9], glasses: [16, 0.5], book: [14, 1], lean: [9, 0.6],
  faceX: [10, 0.85], faceY: [10, 0.85], tuft: [15, 0.25], joy: [40, 1], wink: [45, 1], hide: [22, 1], watch: [18, 1],
} as const
type Part = keyof typeof SPRINGS
const PARTS = Object.keys(SPRINGS) as Part[]

/**
 * The facepalm, placed by the finger: `pull` is how far the blocked swipe has gone, 0 to 1.
 * No clock and no springs, so it moves, stops and reverses exactly with the scroll.
 */
export function facepalmAt(rest: Pose, pull: number): Pose {
  'worklet'
  if (pull <= 0) return rest
  const span = (from: number, to: number) => { 'worklet'; return Math.max(0, Math.min(1, (pull - from) / (to - from))) }
  const reach = span(0, 0.62)   // flipper travels up to the face
  const drop = span(0.35, 0.7)  // head sinks into it
  const shake = Math.sin(span(0.66, 0.9) * 2 * Math.PI)
  const peek = span(0.88, 1)
  const wide = span(0, 0.12) * (1 - span(0.2, 0.5))
  const shut = span(0.25, 0.55) * (1 - peek)
  const palm: Pose = { ...rest, joy: 0, wink: 0, hide: 0, watch: 0, facepalm: reach, wingL: 0, wingR: 143 * reach + 3 * shake,
    head: 10 * drop + 4 * shake - 4 * peek, lean: 2.5 * drop + shake, y: 4 * drop,
    eye: 1 + 0.15 * wide - 0.92 * shut - 0.2 * peek, brow: -8 * wide + 4 * shut - 7 * peek, beak: 0, glasses: 5 * drop,
    lookX: 3 * peek, lookY: 4 * drop - 2 * peek, faceX: 3 * peek, faceY: 3 * drop - peek }
  palm.tuft = palm.head + palm.lean
  // The first few points of travel take over from whatever he was doing.
  const k = Math.min(1, pull / 0.1)
  for (const part of PARTS) palm[part] = rest[part] + (palm[part] - rest[part]) * k
  return palm
}

/** The single frame shown under Reduce Motion. Reading waits until its page turn has finished. */
export function staticPose(state: MascotAnimation): Pose {
  return poseAt(state, state === 'reading' ? 1.2 : 0.6)
}

export type Motion = {
  pose: Pose; speed: Record<Part, number>; state: MascotAnimation; clock: number
  blinkAt: number; glanceAt: number; glanceX: number; glanceY: number
}

export function startMotion(state: MascotAnimation): Motion {
  'worklet'
  const speed = {} as Record<Part, number>
  for (const part of PARTS) speed[part] = 0
  return { pose: poseAt(state === 'airborne' ? state : 'idle', 0), speed, state, clock: 0,
    blinkAt: 1.6, glanceAt: 1.2, glanceX: 0, glanceY: 0 }
}

/** Moves every part towards `goal` by dt seconds. Blinks and glances come at uneven times. */
export function stepMotion(m: Motion, state: MascotAnimation, goal: Pose, dt: number, random: () => number): Motion {
  'worklet'
  const pose = { ...m.pose }, speed = { ...m.speed }
  const clock = m.clock + dt
  let { blinkAt, glanceAt, glanceX, glanceY } = m
  // Touching down pushes the body into its feet.
  if (m.state === 'airborne' && state !== 'airborne') speed.y += 210

  if (state !== 'idle') { glanceX = 0; glanceY = 0; glanceAt = clock + 0.7 + random() }
  else if (clock > glanceAt) {
    const away = glanceX === 0 && glanceY === 0 && random() < 0.75
    glanceX = away ? (random() < 0.6 ? 1 : -1) * (2 + 2 * random()) : 0
    glanceY = away ? -1.5 + 5.5 * random() : 0
    glanceAt = clock + (away ? 0.6 + 1.1 * random() : 1.3 + 2.6 * random())
    if (random() < 0.35) blinkAt = Math.min(blinkAt, clock) // people often blink as they look away
  }
  const lookX = goal.lookX + glanceX, lookY = goal.lookY + glanceY
  const steps = Math.max(1, Math.ceil(dt / 0.008)), h = dt / steps
  for (let i = 0; i < steps; i++) {
    // Loose parts are dragged by the body: flippers float up on the way down, the tuft trails.
    const drag = Math.max(-14, Math.min(22, speed.y * 0.1))
    for (const part of PARTS) {
      const to = part === 'lookX' ? lookX : part === 'lookY' ? lookY
        : part === 'faceX' ? lookX * 1.1 : part === 'faceY' ? lookY * 0.8
        : part === 'wingL' ? goal.wingL + drag : part === 'wingR' ? goal.wingR - drag
        : part === 'tuft' ? pose.head + pose.lean - speed.y * 0.05 : goal[part]
      const w = SPRINGS[part][0]
      const z = SPRINGS[part][1]
      speed[part] += (w * w * (to - pose[part]) - 2 * z * w * speed[part]) * h
      pose[part] += speed[part] * h
    }
  }
  pose.breathe = goal.breathe
  pose.page = goal.page
  // Interrupted part-way round, he finishes the turn instead of snapping upright.
  const turn = pose.flip + 800 * dt
  pose.flip = goal.flip > 0 ? goal.flip : pose.flip > 0 && turn < 360 ? turn : 0
  if (clock > blinkAt + 0.24) blinkAt = clock + (random() < 0.16 ? 0.05 : 2 + 3.8 * random())
  return { pose, speed, state, clock, blinkAt, glanceAt, glanceX, glanceY }
}

/** Lid opening for this moment: shuts fast, opens slower. */
export function lid(m: Motion): number {
  'worklet'
  const t = m.clock - m.blinkAt
  return t <= 0 || t >= 0.24 ? 1 : t < 0.07 ? 1 - 0.92 * t / 0.07 : t < 0.1 ? 0.08 : 0.08 + 0.92 * (t - 0.1) / 0.14
}
