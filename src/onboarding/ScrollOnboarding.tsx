import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from 'react'
import { BackHandler, Image, Keyboard, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ScrollViewInstance } from 'react-native'
import Animated, {
  cancelAnimation, Easing, FadeIn, FadeInDown, FadeOut, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue,
  withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue,
} from 'react-native-reanimated'
import { PopButton } from '../components/PopButton'
import { ArrowLeftIcon } from '../components/icons/ArrowLeftIcon'
import Svg, { Path } from 'react-native-svg'
import { SparkMark } from '../components/icons/SparkMark'
import { SparkMascot, type MascotAnimation } from '../mascot/SparkMascot'
import { onboardingType, sharkWelcome } from '../theme'
import { lightImpact } from './haptics'
import { Answers } from './OnboardingQuestions'
import { OptionButton } from './OptionButton'
import { ICONS } from './OtterGoalsScreen'
import { OnboardingFooter } from './OnboardingFooter'
import { GOALS, PROGRESS, PROGRESS_PARTS, SECONDS_PER_FACT, canContinue, factsInFirstWeek, type OnboardingAnswers, type QuestionStep } from './questionFlow'
import { FACTS, buildPages, type Page } from './scrollPages'
import type { RookSpot } from '../store/uiStore'

type Update = (patch: Partial<OnboardingAnswers>) => void

const TITLES: Record<QuestionStep, string> = {
  goals: 'What brings you\nto Spark?', discovery: 'How did you hear\nabout Spark?', knowledge: 'How many fun facts\ndo you know?',
  example: 'What’s a fun fact\nyou love?', routine: 'How long shall we\nspend each day?', widget: 'A little Spark on\nyour Home Screen?',
  summary: 'A small habit.\nA\u00A0world to discover.',
}
const factLine = 'Now, isn’t that fascinating?'
function lineFor(page: Page): string {
  switch (page.kind) {
    case 'question': return TITLES[page.step]
    case 'fact': return factLine
    case 'later': return page.part === 0 ? 'Don’t worry!' : 'You can always\nchange this later!'
    case 'setup': return 'Let’s set up\nyour widget!'
    case 'results': return `Look what ${page.minutes}\nminutes a day\ncan do!`
    case 'ready': return 'Now that I’ve\ngotten to know you,\nyour first swipe\nawaits!'
    case 'handoff': return ''
  }
}
const RESTING: Partial<Record<QuestionStep, MascotAnimation>> = { discovery: 'curious', knowledge: 'reading', widget: 'pointing' }
// What Rook does once he has said a page's line, and for how many ms.
type Act = readonly [MascotAnimation, number]
const ACTS: Partial<Record<QuestionStep, Act>> = {
  discovery: ['earCup', 950], knowledge: ['reading', 1000], example: ['pushGlasses', 950],
  routine: ['checkWatch', 1000], widget: ['peekOut', 1000], summary: ['dance', 1150],
}
const GLANCE: Act = ['glanceUp', 400]
const PAGE_ACTS: Partial<Record<Page['kind'], Act>> = { fact: ['pageFlip', 1000], later: ['idle', 400], results: ['celebrating', 1150], ready: ['wink', 950] }
const actFor = (page: Page): Act => (page.kind === 'question' ? ACTS[page.step] : PAGE_ACTS[page.kind]) ?? GLANCE
const TYPE_MS = 30
// The bubble fades in this long before the first letter, so it can be seen.
const TYPE_WAIT = 160
/** How long a page's line takes to say, then a beat before Rook acts. */
const speakMs = (page: Page) => TYPE_WAIT + lineFor(page).length * TYPE_MS + 100
const BEAT = 600
// How long each reply to "Skip For Now" stays up once it is written.
const LATER_HOLD = [900, 1500] as const
const outline = 'M22 49 C20 13 40 11 80 7 Q141 1 203 9 C225 11 223 30 226 56 Q228 90 201 95 Q139 106 62 99 Q26 99 24 71 Q10 74 3 65 Q19 63 22 49 Z'

const welcome = 'Hello, welcome\nto Spark!'
const introduction = 'My name is\nRook.'
const landingTime = 790
const jumpAt = landingTime + 160
const askAt = jumpAt + 650

function Dialogue({ text, complete, started = true, pace = text === welcome ? 40 : 48, wait = 0, fontSize = 22 }: { text: string; complete: boolean; started?: boolean; pace?: number; wait?: number; fontSize?: number }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (complete || !started) return
    const start = Date.now()
    const timer = setInterval(() => {
      const end = Math.max(0, Math.floor((Date.now() - start - wait) / pace))
      setCount(end)
      if (end >= text.length) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [text, complete, started, pace, wait])
  return <Text style={[styles.goalTitle, { fontSize, lineHeight: Math.round(fontSize * 27 / 22) }]}>{complete ? text : text.slice(0, count)}
    {!complete && <Text style={{ color: 'transparent' }}>{text.slice(count)}</Text>}
  </Text>
}

type Intro = 'drop' | 'hello' | 'name' | 'jump' | 'ask' | 'ready'
const introAnimation: Record<Intro, MascotAnimation> = {
  drop: 'airborne', hello: 'welcomeWave', name: 'speaking', jump: 'airborne', ask: 'speaking', ready: 'idle',
}

function RookEntrance({ phase, size, height, children }: {
  phase: Intro; size: number; height: number; children: React.ReactNode
}) {
  const { width } = useWindowDimensions()
  const x = (Math.min(width, 568) - 48 - size) / 2
  const clock = useSharedValue(phase === 'drop' ? 0 : landingTime)
  const ready = phase === 'ready' || phase === 'ask'
  const jumping = phase === 'jump'
  useEffect(() => {
    if (ready) return
    const target = jumping ? askAt : landingTime
    clock.value = withTiming(target, { duration: jumping ? askAt - landingTime : landingTime, easing: Easing.linear })
    return () => cancelAnimation(clock)
  }, [clock, ready, jumping])
  const motion = useAnimatedStyle(() => {
    const t = ready ? askAt : clock.value
    const fall = Math.max(0, Math.min(1, (t - 120) / 480))
    const jump = Math.max(0, Math.min(1, (t - jumpAt) / 650))
    const squash = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 600) / 190)))
      + Math.sin(Math.PI * Math.max(0, Math.min(1, (t - jumpAt + 160) / 160)))
    const y = height * 0.42 * (1 - jump) - (height * 0.5 + size * 1.6) * (1 - fall * fall)
      - height * 0.66 * jump * (1 - jump)
    const scale = 1 + 0.32 * (1 - jump)
    return { transform: [
      { translateX: x * (1 - jump) }, { translateY: y + squash * 8 },
      { rotate: `${-10 * Math.sin(jump * Math.PI)}deg` },
      { scaleX: scale + squash * 0.1 }, { scaleY: scale - squash * 0.14 },
    ] }
  }, [ready, height, size, x])
  return <Animated.View style={motion}>{children}</Animated.View>
}

// Finger travel for the whole facepalm. Rook, the bubble and the message all follow this one distance.
const FACEPALM_TRAVEL = 150
const SWIPE_SLOP = 8
// How long someone can pause after their last pick before the page bounces and "Scroll up" appears.
const SCROLL_NUDGE_IDLE_MS = 5000

function useBlockedSwipe(enabled: boolean) {
  const [status, setStatus] = useState<'initial' | 'visible' | 'dismissed'>('initial')
  const strength = useSharedValue(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const wheel = useRef(0)
  const release = useCallback(() => {
    wheel.current = 0
    setStatus('dismissed')
    strength.value = withSpring(0, { stiffness: 380, damping: 32, overshootClamping: true })
  }, [strength])
  const reveal = useCallback((distance: number) => {
    setStatus('visible')
    clearTimeout(timer.current)
    strength.value = Math.max(0, Math.min(1, distance / FACEPALM_TRAVEL))
  }, [strength])
  useEffect(() => {
    if (!enabled) {
      setStatus('dismissed')
      strength.value = 0
    }
    return () => clearTimeout(timer.current)
  }, [enabled, strength])
  const handlers = useMemo(() => {
    const pan = PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => -g.dy > Math.max(SWIPE_SLOP, Math.abs(g.dx)),
      onPanResponderGrant: (_, g) => reveal(-g.dy - SWIPE_SLOP),
      onPanResponderMove: (_, g) => reveal(-g.dy - SWIPE_SLOP),
      onPanResponderRelease: release,
      onPanResponderTerminate: release,
    })
    const onWheel = ({ deltaY }: { deltaY: number }) => {
      if (deltaY <= 0 && !wheel.current) return
      wheel.current = Math.max(0, Math.min(FACEPALM_TRAVEL, wheel.current + deltaY))
      reveal(wheel.current)
      // Wheel input has no finger-up event.
      timer.current = setTimeout(release, 140)
    }
    return { ...pan.panHandlers, ...(Platform.OS === 'web' && { onWheel }) }
  }, [reveal, release])
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, strength.value * 4),
    transform: [{ translateY: 38 * Math.exp(-8 * strength.value) - strength.value * 26 }, { scale: 1 + strength.value * 0.08 }],
  }))
  return { handlers: enabled ? handlers : {}, strength, visible: status === 'visible', shown: status !== 'initial', style }
}

/**
 * The only Rook in onboarding. He and his bubble sit above the pages and stay put while they scroll:
 * the next bubble fades in the moment a swipe commits, he says the line, then does his action.
 */
function Guide({ page, at, act, acted, phase, reaction, tapKey, pull, size, height, minHeight, onHeight, rookRef }: {
  page: Page; at: number; act: MascotAnimation | null; acted: boolean; phase: Intro
  reaction: number; tapKey: number; pull: SharedValue<number>
  size: number; height: number; minHeight: number; onHeight: (height: number) => void; rookRef: RefObject<ComponentRef<typeof View> | null>
}) {
  const reduced = useReducedMotion()
  const step = page.kind === 'question' ? page.step : null
  const goals = step === 'goals'
  const key = step ?? (page.kind === 'fact' ? `fact-${page.id}` : page.kind === 'later' ? `later-${page.part}` : page.kind)
  const line = lineFor(page).replace(/\n/g, ' ')
  // "What's a fun fact" is 176 wide at size 22. Narrow phones shrink it a touch so "you love?" keeps the second line to itself.
  const { width } = useWindowDimensions()
  const room = Math.min(width, 568) - 48 - size - 18 - 20
  // The widget page and everything after it keep their longest line 12 clear of the outline on each side. A letter is about 10.8 wide at size 22.
  const longest = Math.max(...lineFor(page).split('\n').map(text => text.length))
  const fitted = step === 'example' ? Math.min(22, Math.floor(22 * room / 180))
    : step === 'widget' || !step ? Math.min(22, Math.floor(22 * (room - 24) / (10.8 * longest))) : 22
  // Every line is typed out each time it comes up, answered or not.
  const [typed, setTyped] = useState<string | null>(null)
  const complete = reduced || typed === key
  const wait = goals ? 0 : TYPE_WAIT
  const talking = !goals || phase === 'ask' || phase === 'ready'
  useEffect(() => {
    if (!talking) return
    const timer = setTimeout(() => setTyped(key), wait + line.length * TYPE_MS + 100)
    return () => { clearTimeout(timer); setTyped(null) }
  }, [talking, key, line, wait])
  const open = useSharedValue(talking ? 1 : 0)
  useEffect(() => {
    // A plain fade: the bubble never scales or bounces.
    open.value = withTiming(talking ? 1 : 0, { duration: 160 })
  }, [talking, open])
  const bubble = useAnimatedStyle(() => ({ opacity: open.value, transform: [{ translateY: pull.value * 5 }, { rotate: `${pull.value * 2}deg` }] }))
  const animation: MascotAnimation = act ?? (goals && phase !== 'ready' ? introAnimation[phase]
    : reaction ? 'happy' : !complete ? 'speaking' : (acted && step && RESTING[step]) || 'idle')
  return <View style={styles.guide} pointerEvents="none">
    {/* Without a bubble the row would shrink and move him, so it keeps its height. */}
    <View style={[styles.greeting, { marginTop: height * 0.06 }, page.kind === 'handoff' && { minHeight }]} onLayout={e => onHeight(e.nativeEvent.layout.height)}>
      <RookEntrance phase={phase} height={height} size={size}>
        <View ref={rookRef} collapsable={false}><SparkMascot animation={animation} hintPull={pull} playKey={`${reaction}-${at}`} tapKey={tapKey} size={size} /></View>
      </RookEntrance>
      {/* A new bubble for each line, so it fades in over the old one fading out. */}
      {page.kind !== 'handoff' && <Animated.View key={key} style={{ flex: 1 }} entering={FadeIn.duration(320).reduceMotion(ReduceMotion.System)}
        exiting={FadeOut.duration(110).reduceMotion(ReduceMotion.System)}>
      <Animated.View style={[styles.goalBubble, bubble]} testID="question-bubble" accessible={talking} accessibilityElementsHidden={!talking}
        importantForAccessibility={talking ? 'yes' : 'no-hide-descendants'} accessibilityRole="header" accessibilityLabel={line}>
        <View style={styles.bubbleArt}>
          <Svg width="100%" height="100%" viewBox="0 0 230 108" preserveAspectRatio="none">
            <Path d={outline} fill="#FFFAF0" stroke="#644760" strokeWidth={2.6} strokeLinejoin="round" />
          </Svg>
        </View>
        <Dialogue text={goals || step === 'example' || step === 'widget' || !step ? lineFor(page) : line} fontSize={fitted} complete={complete} started={talking} pace={TYPE_MS} wait={wait} />
      </Animated.View>
      </Animated.View>}
    </View>
  </View>
}

/** A page fades as it leaves upwards, so nothing slides across Rook. */
function PageSlot({ at, offset, height, children }: { at: number; offset: SharedValue<number>; height: number; children: React.ReactNode }) {
  const fade = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, 1 - (offset.value - at) * 4.5)) }), [at])
  return <Animated.View style={[{ height }, fade]}>{children}</Animated.View>
}

/** Only the first question teaches scrolling, and the last page invites the first swipe. */
function ScrollCue({ onNext, label = 'Scroll up' }: { onNext: () => void; label?: string }) {
  return <Animated.View entering={FadeInDown.duration(350).reduceMotion(ReduceMotion.System)}
    exiting={FadeOut.duration(240).reduceMotion(ReduceMotion.System)}>
    <Pressable onPress={onNext} accessibilityRole="button" accessibilityLabel={`${label} to continue`} style={styles.scrollHint}>
      <View style={{ transform: [{ rotate: '90deg' }] }}><ArrowLeftIcon size={20} color={sharkWelcome.accent} /></View>
      <Text style={styles.scrollText}>{label}</Text>
    </Pressable>
  </Animated.View>
}

/** A small Skip in the corner of the fun fact (a swipe works too), or Continue once one is typed: then the only way on. Rides above the keyboard. */
function SkipOrContinue({ written, onNext }: { written: boolean; onNext: () => void }) {
  const box = useRef<ComponentRef<typeof View>>(null)
  const lift = useSharedValue(0)
  useEffect(() => {
    const ios = Platform.OS === 'ios'
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', e => {
      box.current?.measureInWindow((_x, y, _w, h) => {
        lift.value = withTiming(Math.max(0, y + h - e.endCoordinates.screenY), { duration: 220 })
      })
    })
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => { lift.value = withTiming(0, { duration: 220 }) })
    return () => { show.remove(); hide.remove() }
  }, [lift])
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.value }] }))
  // The outer box never moves, so it is what gets measured.
  return <View ref={box} collapsable={false} style={styles.nextButton}>
    <Animated.View style={style}>
      {written ? <Animated.View entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}>
        <PopButton label="Continue" onPress={onNext} fullWidth labelSize={22}
          backgroundColor={sharkWelcome.accent} pressedBackgroundColor={sharkWelcome.disabled}
          textColor={sharkWelcome.onAccent} pressedTextColor={sharkWelcome.onDisabled} />
      </Animated.View> : <Pressable onPress={onNext} accessibilityRole="button" accessibilityLabel="Skip this question" hitSlop={16}
        style={({ pressed }) => [styles.skip, pressed && { opacity: 0.5 }]}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>}
    </Animated.View>
  </View>
}

/** Fades in once Rook has finished this page's line, then a short beat. Can't be tapped while it is invisible. */
function AfterLine({ page, active, delay = 0, children }: { page: Page; active: boolean; delay?: number; children: React.ReactNode }) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(false)
  const opacity = useSharedValue(0)
  const wait = speakMs(page) + 300 + delay
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => {
      setShown(true)
      opacity.value = withTiming(1, { duration: 500 })
    }, reduced ? 0 : wait)
    return () => {
      clearTimeout(timer)
      setShown(false)
      opacity.value = withTiming(0, { duration: 150 })
    }
  }, [active, wait, reduced, opacity])
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }))
  return <Animated.View style={fade} pointerEvents={shown ? 'auto' : 'none'}>{children}</Animated.View>
}

/** PLACEHOLDER: stands in for the real widget design. Swap this one component for the final image. */
function WidgetPlaceholder({ size }: { size: number }) {
  return <View style={[styles.widget, { width: size, height: size }]} accessible accessibilityRole="image" accessibilityLabel="Preview of a Spark widget with a daily fun fact">
    <SparkMark size={size * 0.2} color={sharkWelcome.onAccent} />
    <Text style={[styles.widgetFact, { fontSize: size * 0.095, lineHeight: size * 0.125 }]}>{FACTS.learn.fact}</Text>
  </View>
}

/** The widget offer: the opening screen's button, with Skip right below it. */
function WidgetOffer({ onAnswer }: { onAnswer: (preference: 'interested' | 'later') => void }) {
  return <View style={styles.widgetOffer}>
    <OnboardingFooter label="Continue" onPress={() => onAnswer('interested')} />
    <Pressable onPress={() => onAnswer('later')} accessibilityRole="button" accessibilityLabel="Skip For Now"
      style={({ pressed }) => [styles.widgetSkip, pressed && { opacity: 0.5 }]}>
      <Text style={styles.skipText}>Skip For Now</Text>
    </Pressable>
  </View>
}

function QuestionPage({ step, answers, update, active, hasScrolled, height, top, hint, onNext, onAnswerWidget, onReact, onTapRook, phase }: {
  onAnswerWidget: (preference: 'interested' | 'later') => void
  phase: Intro
  height: number
  /** Space kept clear for Rook and his bubble. */
  top: number
  hint: ReturnType<typeof useBlockedSwipe>
  hasScrolled: boolean
  step: QuestionStep; answers: OnboardingAnswers; update: Update; active: boolean; onNext: () => void; onReact: () => void; onTapRook: () => void
}) {
  const [typing, setTyping] = useState(false)
  const change: Update = patch => { update(patch); if (!('example' in patch)) { lightImpact(); if (step !== 'discovery') onReact() } }
  const answered = canContinue(step, answers)
  const goals = step === 'goals'
  const reduced = useReducedMotion()
  const speech = phase === 'hello' ? welcome : phase === 'name' ? introduction : null
  const ready = phase === 'ready'
  const nudge = useSharedValue(0)
  const [nudging, setNudging] = useState(false)
  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: nudge.value }] }))
  useEffect(() => {
    if (!goals || !answered || hasScrolled || !active) return
    const timer = setTimeout(() => {
      setNudging(true)
      nudge.value = withRepeat(withSequence(
        withTiming(-14, { duration: 260 }),
        withTiming(0, { duration: 390 }),
        withDelay(850, withTiming(0, { duration: 0 })),
      ), -1, false, undefined, ReduceMotion.System)
    }, SCROLL_NUDGE_IDLE_MS)
    return () => {
      clearTimeout(timer)
      setNudging(false)
      cancelAnimation(nudge)
      nudge.value = withTiming(0, { duration: 150 })
    }
    // Each pick replaces answers.goals, which restarts the wait.
  }, [goals, answered, answers.goals, hasScrolled, active, nudge])
  return <Animated.View {...(goals && hint.handlers)} style={[styles.question, goals && liftStyle]}>
    <View style={styles.center}>
      <RookSpace height={height} top={top} onTap={ready ? onTapRook : undefined} />
      {/* Closes up while typing so the keyboard doesn't cover the answer. */}
      {step !== 'widget' && <View style={{ height: typing ? 16 : height * 0.275, flexShrink: 1, minHeight: 16 }} />}
      <View style={[styles.answers, step === 'widget' && styles.widgetSpace]}>
        {step === 'goals' ? <View style={{ gap: 8 }}>
          {ready && GOALS.map((goal, i) => {
            const selected = answers.goals.includes(goal.id)
            return <Animated.View key={goal.id} entering={FadeInDown.delay(i * 55).duration(240).reduceMotion(ReduceMotion.System)}>
              <OptionButton label={goal.label} selected={selected} multiple radius={16} faceStyle={styles.option}
                onPress={() => change({ goals: selected ? answers.goals.filter(id => id !== goal.id) : [...answers.goals, goal.id] })}>
              <Image source={ICONS[goal.id]} accessible={false} resizeMode="contain" style={{ width: 48, height: 38 }} />
              <Text style={[styles.optionLabel, selected && { color: sharkWelcome.accent }]}>{goal.label}</Text>
              </OptionButton>
            </Animated.View>
          })}
        </View> : step === 'widget' ? <AfterLine page={WIDGET} active={active}><WidgetPlaceholder size={Math.min(200, height * 0.3)} /></AfterLine> : <Answers step={step} answers={answers} update={change} compact onInputFocus={setTyping} />}
      </View>
    </View>
    <View style={[styles.peekSlot, step === 'widget' && { height: 'auto' }]}>
      {step === 'widget' && <AfterLine page={WIDGET} active={active} delay={250}><WidgetOffer onAnswer={onAnswerWidget} /></AfterLine>}
      {goals && !answered && <Animated.View pointerEvents="none" accessibilityElementsHidden={!hint.visible}
        importantForAccessibility={hint.visible ? 'auto' : 'no-hide-descendants'}>
        <Animated.Text accessibilityLiveRegion="polite" style={[styles.pickHint, hint.style]}>
          psst, you gotta pick an option
        </Animated.Text>
      </Animated.View>}
      {nudging && <ScrollCue onNext={onNext} />}
      {step === 'example' && <SkipOrContinue written={answers.example.trim().length > 0} onNext={onNext} />}
    </View>
    {speech && (
      <Animated.View entering={FadeIn.duration(140).reduceMotion(ReduceMotion.System)}
        style={[styles.introBubble, { bottom: height * 0.52 + 26 }]} accessible accessibilityLabel={speech} accessibilityLiveRegion="polite">
        <View style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%" viewBox="0 0 270 144" preserveAspectRatio="none">
            <Path d="M4 56 Q1 9 42 6 Q135 0 231 6 Q269 8 266 62 Q267 118 230 118 L151 120 Q148 133 132 141 Q137 129 128 120 L39 118 Q1 117 4 56Z"
              fill="#FFFAF0" stroke="#644760" strokeWidth={2.6} strokeLinejoin="round" />
          </Svg>
        </View>
        <Dialogue key={speech} text={speech} complete={reduced} />
      </Animated.View>
    )}
  </Animated.View>
}

const WIDGET: Page = { kind: 'question', step: 'widget' }

/** The pages after the questions: something in the middle and a way on, both after Rook's line. */
function ClosingPage({ page, active, height, top, onNext, onTapRook }: {
  page: Page; active: boolean; height: number; top: number; onNext: () => void; onTapRook: () => void
}) {
  return <View style={styles.question}>
    <RookSpace height={height} top={top} onTap={onTapRook} />
    <View style={styles.widgetSpace}>
      {page.kind === 'setup' && <AfterLine page={page} active={active}><View style={styles.placeholder}>
        <Text style={styles.label}>PLACEHOLDER</Text>
        <Text style={styles.factDetail}>Adding the widget to the Home Screen will happen here.</Text>
      </View></AfterLine>}
      {page.kind === 'results' && <AfterLine page={page} active={active}><View style={[styles.factCard, styles.results]}>
        <Text style={styles.label}>IN YOUR FIRST WEEK</Text>
        <Text style={styles.resultNumber}>{factsInFirstWeek(page.minutes)} facts</Text>
        <Text style={styles.factDetail}>to learn at {page.minutes} minutes a day, about {SECONDS_PER_FACT} seconds each</Text>
      </View></AfterLine>}
    </View>
    {page.kind === 'ready'
      ? <AfterLine page={page} active={active}><ScrollCue label="Swipe up" onNext={onNext} /></AfterLine>
      : page.kind !== 'later' && <AfterLine page={page} active={active} delay={250}>
          <View style={styles.widgetOffer}><OnboardingFooter label="Continue" onPress={onNext} /></View>
        </AfterLine>}
  </View>
}

/** The gap Rook stands over. It takes his taps, so a swipe that starts on him still scrolls the page. */
function RookSpace({ height, top, onTap }: { height: number; top: number; onTap?: () => void }) {
  return <View style={{ alignSelf: 'stretch', marginTop: height * 0.06, height: top }}>
    <Pressable onPress={onTap} disabled={!onTap} accessible={false} style={{ width: 112, height: '100%' }} />
  </View>
}

function FactPage({ page, height, top, onTapRook }: { page: Extract<Page, { kind: 'fact' }>; height: number; top: number; onTapRook: () => void }) {
  const fact = FACTS[page.id]
  const small = height < 600
  return <View style={styles.question}>
    <RookSpace height={height} top={top} onTap={onTapRook} />
    <View style={styles.factSpace}>
      <View style={[styles.factCard, small && { padding: 18, gap: 8 }]}>
        <Text style={styles.label}>{fact.category.toUpperCase()}</Text>
        <Text style={[styles.factText, small && { fontSize: 19, lineHeight: 24 }]} accessibilityRole="header">{fact.fact}</Text>
        <Text style={styles.factDetail}>{fact.detail}</Text>
      </View>
    </View>
    <View style={styles.peekSlot} />
  </View>
}

function pageProgress(pages: Page[], i: number): number {
  const page = pages[i]
  if (page.kind === 'question') return PROGRESS[page.step]
  if (page.kind === 'fact') return pageProgress(pages, i - 1) + 0.5
  return PROGRESS_PARTS.length
}

function ProgressPart({ value, part }: { value: SharedValue<number>; part: number }) {
  const fill = useAnimatedStyle(() => ({
    width: `${100 * Math.max(0, Math.min(1, value.value - part + 1))}%` as const,
  }), [part, value])
  return <View style={styles.progressPart}><Animated.View style={[styles.fill, fill]} /></View>
}

export function ScrollOnboarding({ answers, update, onExit, onComplete, onStepViewed }: {
  answers: OnboardingAnswers; update: Update; onExit: () => void; onComplete: (rook: RookSpot) => void; onStepViewed?: (step: QuestionStep) => void
}) {
  const pages = buildPages(answers)
  const scroller = useRef<ScrollViewInstance>(null)
  const [height, setHeight] = useState(0)
  const [index, setIndex] = useState(0)
  // The widget page and what follows it, and the fun fact page once a fact is typed, are left by their buttons, not a swipe.
  // Applies only once the page has settled, so it never stops a page mid-slide.
  const [settledAt, setSettledAt] = useState(0)
  const settled = pages[settledAt]
  const locked = settled?.kind === 'later' || settled?.kind === 'setup' || settled?.kind === 'results'
    || (settled?.kind === 'question' && (settled.step === 'widget' || (settled.step === 'example' && answers.example.trim().length > 0)))
  const settle = setSettledAt
  // Remember even a partial drag that snaps back to the first question.
  const [hasScrolled, setHasScrolled] = useState(false)
  const finished = useRef(false)
  const page = pages[Math.min(index, pages.length - 1)]

  const offset = useSharedValue(0)
  const reduced = useReducedMotion()
  // The page Rook is attending to: set the moment a swipe commits, before that page has arrived.
  const [rook, setRook] = useState<{ at: number; act: MascotAnimation | null; acted: boolean }>({ at: 0, act: null, acted: true })
  const [reaction, setReaction] = useState(0)
  const [tapKey, setTapKey] = useState(0)
  const [guideHeight, setGuideHeight] = useState(0)
  const actTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(actTimer.current), [])
  // Not marked as acted: that would start his resting pose (eyes down on the book) under the swipe.
  const interruptAct = () => { clearTimeout(actTimer.current); setRook(old => old.act ? { ...old, act: null } : old) }
  const heading = useRef(0)
  const depart = (target: number) => {
    const to = Math.max(0, Math.min(pages.length - 1, target))
    const from = heading.current
    if (to === from) return
    heading.current = to
    clearTimeout(actTimer.current)
    setReaction(0)
    setRook({ at: to, act: null, acted: reduced })
    if (reduced) return
    const [act, ms] = actFor(pages[to])
    actTimer.current = setTimeout(() => {
      setRook({ at: to, act, acted: false })
      // A hop from an answer picked before or during the act must not replay after it.
      actTimer.current = setTimeout(() => { setReaction(0); setRook({ at: to, act: null, acted: true }) }, ms)
    }, speakMs(pages[to]) + BEAT)
  }

  const go = (to: number) => {
    Keyboard.dismiss()
    depart(to)
    scroller.current?.scrollTo({ y: to * height, animated: Math.abs(to - index) <= 1 })
  }
  // What comes next depends on this answer, so a new answer waits for those pages to be laid out.
  const advancing = useRef(false)
  const answerWidget = (widgetPreference: 'interested' | 'later') => {
    const same = widgetPreference === answers.widgetPreference
    update({ widgetPreference })
    if (same) go(index + 1); else advancing.current = true
  }
  const back = () => {
    if (index === 0) return onExit()
    // Rook's replies move on by themselves, so going back passes over them.
    let to = index - 1
    while (pages[to].kind === 'later') to--
    go(to)
  }
  const latestBack = useRef(back)
  latestBack.current = back
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { latestBack.current(); return true })
    return () => sub.remove()
  }, [])

  const step = page.kind === 'question' ? page.step : null
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (step) onStepViewed?.(step) }, [step])
  const latestGo = useRef(go)
  latestGo.current = go
  const later = page.kind === 'later' ? page.part : null
  useEffect(() => {
    if (later === null) return
    const timer = setTimeout(() => latestGo.current(index + 1), speakMs({ kind: 'later', part: later }) + LATER_HOLD[later])
    return () => clearTimeout(timer)
  }, [later, index])

  // The first swipe has landed: the feed opens, and Rook is handed over exactly where he stands.
  const rookRef = useRef<ComponentRef<typeof View>>(null)
  const landed = settled?.kind === 'handoff'
  const complete = useRef(onComplete)
  complete.current = onComplete
  useEffect(() => {
    if (!landed || finished.current) return
    finished.current = true
    rookRef.current?.measureInWindow((x, y, width) => complete.current({ x, y, size: width }))
  }, [landed])

  const liveProgress = useSharedValue(1)
  const [phase, setPhase] = useState<Intro>(canContinue('goals', answers) ? 'ready' : reduced ? 'hello' : 'drop')
  const showProgress = phase === 'ask' || phase === 'ready'
  // On the widget page the last part fills, then the whole bar fades away.
  const barDone = page.kind !== 'question' || page.step === 'widget'
  const barOpacity = useSharedValue(1)
  useEffect(() => { barOpacity.value = withDelay(barDone ? 600 : 0, withTiming(barDone ? 0 : 1, { duration: 350 })) }, [barDone, barOpacity])
  const barStyle = useAnimatedStyle(() => ({ opacity: barOpacity.value }))
  useEffect(() => {
    if (!height) return
    let timer: ReturnType<typeof setTimeout>
    if (phase === 'drop') timer = setTimeout(() => setPhase('hello'), landingTime)
    else if (phase === 'jump') timer = setTimeout(() => setPhase('ask'), askAt - landingTime)
    else if (phase === 'ask') timer = setTimeout(() => setPhase('ready'), TITLES.goals.length * TYPE_MS + 100)
    else return
    return () => clearTimeout(timer)
  }, [phase, height])
  const hint = useBlockedSwipe(step === 'goals' && phase === 'ready' && !canContinue('goals', answers))
  const size = height < 720 ? height < 600 ? 72 : 88 : 112
  const top = Math.max(guideHeight, size * 1.15)
  const tapRook = () => setTapKey(n => n + 1)
  const progress = pageProgress(pages, Math.min(index, pages.length - 1))
  return <View testID="scroll-onboarding" style={styles.page}>
    <View style={styles.header} pointerEvents="box-none">
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Go back" style={styles.back}>
        <ArrowLeftIcon size={25} color={sharkWelcome.ink} />
      </Pressable>
      {showProgress && <Animated.View style={[styles.progress, barStyle]} accessible={!barDone} accessibilityElementsHidden={barDone}
        importantForAccessibility={barDone ? 'no-hide-descendants' : 'auto'} accessibilityRole="progressbar" accessibilityLabel="Onboarding progress"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100 / PROGRESS_PARTS.length) }}>
        {PROGRESS_PARTS.map(n => <ProgressPart key={n} part={n} value={liveProgress} />)}
      </Animated.View>}
    </View>
    {/* Height is locked to the tallest measurement so the keyboard doesn't resize the pages. */}
    <View style={{ flex: 1 }} onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); setHeight(old => Math.max(old, h)) }}>
      {height > 0 && <Guide page={pages[Math.min(rook.at, pages.length - 1)]} at={rook.at} act={rook.act} acted={rook.acted} phase={phase}
        reaction={reaction} tapKey={tapKey} pull={hint.strength} size={size} height={height} minHeight={guideHeight} rookRef={rookRef}
        onHeight={h => setGuideHeight(old => Math.max(old, h))} />}
      {height > 0 && <ScrollView ref={scroller} scrollEnabled={pages.length > 1 && !locked} pagingEnabled showsVerticalScrollIndicator={false} bounces={false}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" scrollEventThrottle={16}
        onContentSizeChange={() => { if (advancing.current) { advancing.current = false; go(index + 1) } }}
        // A new swipe never waits for him to finish.
        onScrollBeginDrag={() => { setHasScrolled(true); interruptAct() }}
        // iOS says where the swipe will land as the finger lifts; elsewhere he starts as the page passes halfway.
        onScrollEndDrag={e => { const to = e.nativeEvent.targetContentOffset; if (to) depart(Math.max(index - 1, Math.min(index + 1, Math.round(to.y / height)))) }}
        onMomentumScrollEnd={e => { const at = Math.round(e.nativeEvent.contentOffset.y / height); depart(at); settle(at) }}
        onScroll={e => {
          if (!hasScrolled && e.nativeEvent.contentOffset.y !== 0) setHasScrolled(true)
          const y = Math.max(0, Math.min(pages.length - 1, e.nativeEvent.contentOffset.y / height))
          const from = Math.floor(y)
          const start = pageProgress(pages, from)
          liveProgress.value = start + (pageProgress(pages, Math.ceil(y)) - start) * (y - from)
          offset.value = y
          const now = Math.round(y)
          if (now !== index) { setIndex(now); depart(now) }
          if (Math.abs(y - now) * height < 2) settle(now)
        }}>
        {pages.map((p, i) => {
          const near = Math.abs(i - index) <= 1
          const active = i === index
          return <PageSlot key={p.kind === 'question' ? p.step : p.kind === 'fact' ? `fact-${i}` : p.kind === 'later' ? `later-${p.part}` : p.kind} at={i} offset={offset} height={height}>
            {!near ? null
              : p.kind === 'question' ? <QuestionPage step={p.step} phase={p.step === 'goals' ? phase : 'ready'} height={height} top={top} hint={hint}
                  answers={answers} update={update} active={active} hasScrolled={hasScrolled} onNext={() => go(i + 1)} onAnswerWidget={answerWidget}
                  onReact={() => setReaction(n => n + 1)} onTapRook={tapRook} />
              : p.kind === 'fact' ? <FactPage page={p} height={height} top={top} onTapRook={tapRook} />
              : p.kind === 'handoff' ? null
              : <ClosingPage page={p} active={active} height={height} top={top} onNext={() => go(i + 1)} onTapRook={tapRook} />}
          </PageSlot>
        })}
      </ScrollView>}
    </View>
    {(phase === 'hello' || phase === 'name') && (
      <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Tap anywhere to continue"
        onPress={() => setPhase(phase === 'hello' ? 'name' : reduced ? 'ready' : 'jump')} />
    )}
  </View>
}

const styles = StyleSheet.create({
  page: { flex: 1, width: '100%', maxWidth: 568, alignSelf: 'center', backgroundColor: sharkWelcome.background },
  header: { zIndex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 25, height: 52 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  progress: { flex: 1, flexDirection: 'row', gap: 6 },
  progressPart: { flex: 1, height: 5, borderRadius: 3, backgroundColor: sharkWelcome.track },
  fill: { height: 5, borderRadius: 3, backgroundColor: sharkWelcome.accent },
  question: { flex: 1, paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center' },
  answers: { alignSelf: 'stretch' },
  option: { minHeight: 50, paddingHorizontal: 12, paddingVertical: 3 },
  introBubble: { position: 'absolute', alignSelf: 'center', width: '86%', maxWidth: 270, minHeight: 144,
    justifyContent: 'center', paddingHorizontal: 18, paddingTop: 24, paddingBottom: 46 },
  greeting: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 18 },
  guide: { ...StyleSheet.absoluteFill, zIndex: 1, overflow: 'hidden', paddingHorizontal: 24 },
  goalBubble: { minHeight: 106, justifyContent: 'center', paddingHorizontal: 10, paddingTop: 24, paddingBottom: 28 },
  bubbleArt: { position: 'absolute', left: -18, top: 0, right: 0, bottom: 0 },
  goalTitle: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, lineHeight: 27, letterSpacing: -0.4, textAlign: 'center', color: '#000' },
  optionLabel: { fontFamily: 'Nunito_700Bold', flex: 1, fontSize: onboardingType.label, lineHeight: 21, color: sharkWelcome.ink },
  scrollHint: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, height: 56, marginBottom: 18 },
  nextButton: { paddingBottom: 14 },
  skip: { alignSelf: 'flex-end', minWidth: 64, minHeight: 48, alignItems: 'flex-end', justifyContent: 'center' },
  skipText: { fontFamily: 'Nunito_700Bold', fontSize: onboardingType.labelLg, lineHeight: 26, color: sharkWelcome.muted },
  results: { alignSelf: 'stretch' },
  resultNumber: { fontFamily: 'Nunito_800ExtraBold', fontSize: 44, lineHeight: 52, color: sharkWelcome.accent, textAlign: 'center' },
  placeholder: { borderWidth: 2, borderStyle: 'dashed', borderColor: sharkWelcome.borderStrong, borderRadius: 28, padding: 24, gap: 8 },
  widgetSpace: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  widget: { borderRadius: 32, padding: 18, justifyContent: 'space-between', backgroundColor: sharkWelcome.accent },
  widgetFact: { fontFamily: 'Nunito_800ExtraBold', color: sharkWelcome.onAccent },
  widgetOffer: { marginHorizontal: -24, paddingBottom: 10 },
  widgetSkip: { alignSelf: 'center', minWidth: 96, minHeight: 48, marginTop: -12, alignItems: 'center', justifyContent: 'center' },
  scrollText: { fontFamily: 'Nunito_700Bold', fontSize: 15, color: sharkWelcome.accent },
  pickHint: { fontFamily: 'Nunito_600SemiBold', textAlign: 'center', fontSize: 15, color: '#70707E', marginBottom: 24 },
  peekSlot: { height: 78, justifyContent: 'flex-end' },
  label: { fontFamily: 'Nunito_800ExtraBold', fontSize: onboardingType.note, letterSpacing: 1.6, textAlign: 'center', color: sharkWelcome.accent },
  factSpace: { flex: 1, justifyContent: 'center' },
  factCard: { backgroundColor: sharkWelcome.tint, borderRadius: 28, padding: 24, gap: 12 },
  factText: { fontFamily: 'Nunito_800ExtraBold', fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: sharkWelcome.ink, textAlign: 'center' },
  factDetail: { fontFamily: 'Nunito_600SemiBold', fontSize: onboardingType.body, lineHeight: 22, color: sharkWelcome.muted, textAlign: 'center' },
})
