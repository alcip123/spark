import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AccessibilityInfo, AppState, Image, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import Animated, { Easing, ReduceMotion, type SharedValue, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { track } from '../lib/analytics'
import { OnboardingScreen } from '../screens/OnboardingScreen'
import { SignUpScreen } from '../screens/SignUpScreen'
import { displayType, onboarding, typography } from '../theme'
import { CtaButton } from './CtaButton'
import { PortalFrame } from './PortalFrame'
import { RookCharacter, type RookPose } from './RookCharacter'
import { renderPlaceholder } from './placeholders'
import { FOREGROUND_ORDER, LAYERS, ROOK_PLACEMENT, ROOM_ORDER, type LayerKey } from './sceneAssets'
import { WORLD, computeSceneGeometry, roomLayerTransform, type SceneGeometry } from './sceneGeometry'
import { SpeechBubble } from './SpeechBubble'
import { useWelcomeTimeline } from './useWelcomeTimeline'

export type OnboardingPhase = 'welcome' | 'entering' | 'rookGreeting' | 'curiosityPrompt' | 'topicSelection' | 'signUp'
const GREETING = "Hey there, I'm Rook!"
const PROMPT = 'Before we find your Spark, what are you curious about?'
const isInside = (p: OnboardingPhase) => p !== 'welcome' && p !== 'entering'
interface Props { phase: OnboardingPhase; onPhaseChange: (p: OnboardingPhase) => void; onComplete: () => void }

export function OnboardingScene({ phase, onPhaseChange, onComplete }: Props) {
  const { width, height, fontScale } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  const [pose, setPose] = useState<RookPose>('idle')
  const [insideTone, setInsideTone] = useState(() => isInside(phase))
  const [active, setActive] = useState(AppState.currentState === 'active')
  const [headlineHeight, setHeadlineHeight] = useState(70 * fontScale)
  const g = useMemo(() => computeSceneGeometry({ width, height, insetTop: insets.top, insetBottom: insets.bottom, fontScale, headlineHeight }), [width, height, insets.top, insets.bottom, fontScale, headlineHeight])
  const phaseRef = useRef(phase)
  useLayoutEffect(() => { phaseRef.current = phase }, [phase])
  const [shownAt] = useState(() => Date.now())
  const handleArrived = useCallback(() => {
    if (phaseRef.current === 'entering') onPhaseChange('rookGreeting')
  }, [onPhaseChange])
  const { camera, headlineOpacity, ctaOpacity, ctaDrop, rookHop, rookSettle, wallOpacity, veil, play, snapToEnd } = useWelcomeTimeline({ startInside: isInside(phase), reducedMotion: reduced, setPose, onArrived: handleArrived })
  useAnimatedReaction(() => camera.value > 0.42, (inside, previous) => {
    if (inside !== previous) scheduleOnRN(setInsideTone, inside)
  })
  useEffect(() => {
    track('welcome_screen_viewed', { animation_enabled: !reduced, platform: Platform.OS, onboarding_version: 3 })
  }, [reduced])
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      setActive(state === 'active')
      if (state !== 'active' && phaseRef.current === 'entering') {
        // Complete deterministically on interruption, before timers/runtimes suspend.
        snapToEnd()
        onPhaseChange('rookGreeting')
      }
    })
    return () => sub.remove()
  }, [snapToEnd, onPhaseChange])
  useEffect(() => {
    if (phase === 'rookGreeting') AccessibilityInfo.announceForAccessibility(GREETING)
    if (phase === 'curiosityPrompt') AccessibilityInfo.announceForAccessibility(PROMPT)
  }, [phase])
  const handleGetStarted = useCallback(() => {
    if (phaseRef.current !== 'welcome') return
    phaseRef.current = 'entering'
    track('welcome_get_started_pressed', { time_on_screen_ms: Date.now() - shownAt, onboarding_version: 3 })
    onPhaseChange('entering')
    play()
  }, [onPhaseChange, play, shownAt])
  const headlineStyle = useAnimatedStyle(() => ({ opacity: headlineOpacity.value }))
  const ctaStyle = useAnimatedStyle(() => ({ opacity: ctaOpacity.value, transform: [{ translateY: ctaDrop.value }] }))
  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }))
  const dim = useSharedValue(0)
  const formVisible = phase === 'topicSelection' || phase === 'signUp'
  useEffect(() => {
    dim.value = withTiming(formVisible ? 0.18 : 0, { duration: 280, reduceMotion: ReduceMotion.Never })
  }, [formVisible, dim])
  const dimStyle = useAnimatedStyle(() => ({ opacity: dim.value }))

  return (
    <View style={styles.root}>
      <StatusBar style={insideTone ? 'light' : 'dark'} animated />
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {ROOM_ORDER.map(key => key === 'rook'
          ? <RookLayer key={key} g={g} camera={camera} hop={rookHop} settle={rookSettle} pose={pose} reduced={reduced} idleEnabled={active && phase !== 'entering'} />
          : <RoomLayer key={key} layer={key} g={g} camera={camera} />)}
        {!isInside(phase) && <PortalFrame camera={camera} wallOpacity={wallOpacity} geometry={g} />}
        {FOREGROUND_ORDER.map(key => <RoomLayer key={key} layer={key} g={g} camera={camera} />)}
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: onboarding.room }, dimStyle]} />
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: onboarding.paper }, veilStyle]} />
      </View>
      {!isInside(phase) && <View style={StyleSheet.absoluteFill} pointerEvents={phase === 'welcome' ? 'box-none' : 'none'} accessibilityElementsHidden={phase !== 'welcome'} importantForAccessibility={phase === 'welcome' ? 'auto' : 'no-hide-descendants'}>
        <Animated.View onLayout={e => { const h = e.nativeEvent.layout.height; setHeadlineHeight(previous => Math.abs(previous-h) > 0.5 ? h : previous) }} style={[styles.headline, { top: g.headlineTop }, headlineStyle]}>
          <Text style={styles.headlineSans} accessibilityRole="header">Find your</Text>
          <Text style={styles.headlineDisplay}>Spark.</Text>
        </Animated.View>
        <Animated.View style={[styles.centered, { top: g.ctaTop }, ctaStyle]}>
          <CtaButton label="Get started" arrow width={g.ctaWidth} height={g.ctaHeight} onPress={handleGetStarted} disabled={phase !== 'welcome'} haptic />
        </Animated.View>
      </View>}
      <Stage active={phase === 'rookGreeting'} reduced={reduced}>
        <Dialogue text={GREETING} g={g} onContinue={() => onPhaseChange('curiosityPrompt')} />
      </Stage>
      <Stage active={phase === 'curiosityPrompt'} reduced={reduced}>
        <Dialogue text={PROMPT} g={g} onContinue={() => onPhaseChange('topicSelection')} />
      </Stage>
      <Stage active={phase === 'topicSelection'} reduced={reduced}>
        <OnboardingScreen topInset={g.contentTop} onContinue={() => onPhaseChange('signUp')} />
      </Stage>
      <Stage active={phase === 'signUp'} reduced={reduced}>
        <SignUpScreen overScene topInset={g.contentTop} onContinue={onComplete} />
      </Stage>
    </View>
  )
}

function Dialogue({ text, g, onContinue }: { text: string; g: SceneGeometry; onContinue: () => void }) {
  return <>
    <ScrollView style={{ position: 'absolute', top: g.contentTop, left: 24, right: 24, bottom: g.bottomPad + g.ctaHeight + 20 }} contentContainerStyle={{ alignItems: 'center', paddingTop: 8, paddingBottom: 12 }}>
      <SpeechBubble text={text} maxWidth={Math.min(g.width - 48, 420)} />
    </ScrollView>
    <View style={[styles.centered, { bottom: g.bottomPad }]}>
      <CtaButton label="Continue" arrow width={g.ctaWidth} height={g.ctaHeight} onPress={onContinue} />
    </View>
  </>
}

function useLayerStyle(camera: SharedValue<number>, g: SceneGeometry, depth: number) {
  return useAnimatedStyle(() => {
    const t = roomLayerTransform(camera.value, g, depth)
    return { transform: [{ translateX: t.translateX }, { translateY: t.translateY }, { scale: t.scale }] }
  })
}
const plane = { position: 'absolute' as const, left: -WORLD.width / 2, top: -WORLD.height / 2, width: WORLD.width, height: WORLD.height }
const RoomLayer = memo(function RoomLayer({ layer, g, camera }: { layer: LayerKey; g: SceneGeometry; camera: SharedValue<number> }) {
  const spec = LAYERS[layer]
  const style = useLayerStyle(camera, g, spec.depth)
  const w = spec.w * WORLD.width, h = spec.h * WORLD.height
  return <Animated.View style={[plane, style]}>
    <View style={{ position: 'absolute', left: spec.x * WORLD.width, top: spec.y * WORLD.height, width: w, height: h }}>
      {spec.source ? <Image source={spec.source} style={{ width: w, height: h }} resizeMode="contain" /> : renderPlaceholder(layer, w, h)}
    </View>
  </Animated.View>
})
const RookLayer = memo(function RookLayer({ g, camera, hop, settle, pose, reduced, idleEnabled }: {
  g: SceneGeometry; camera: SharedValue<number>; hop: SharedValue<number>; settle: SharedValue<number>
  pose: RookPose; reduced: boolean; idleEnabled: boolean
}) {
  const style = useLayerStyle(camera, g, LAYERS.rook.depth)
  const w = LAYERS.rook.w * WORLD.width, h = w * ROOK_PLACEMENT.aspect
  const stepStyle = useAnimatedStyle(() => ({ transform: [{ translateX: ROOK_PLACEMENT.stepX * settle.value }, { translateY: ROOK_PLACEMENT.stepY * settle.value }] }))
  const bodyStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }))
  const shadowStyle = useAnimatedStyle(() => ({ opacity: 0.16 + hop.value * 0.004, transform: [{ scaleX: 1 + hop.value * 0.015 }] }))
  return <Animated.View style={[plane, style]}>
    <Animated.View style={[{ position: 'absolute', left: WORLD.feetX, top: WORLD.feetY }, stepStyle]}>
      <Animated.View style={[styles.contactShadow, shadowStyle]} />
      <Animated.View style={[{ position: 'absolute', left: -w * ROOK_PLACEMENT.anchorX, top: -h * ROOK_PLACEMENT.anchorY }, bodyStyle]}>
        <RookCharacter width={w} pose={pose} reducedMotion={reduced} idleEnabled={idleEnabled} />
      </Animated.View>
    </Animated.View>
  </Animated.View>
})

// Keep outgoing and incoming UI mounted for a true crossfade. Hidden stages
// cannot intercept touch or appear in the accessibility tree.
function Stage({ active, reduced, children }: { active: boolean; reduced: boolean; children: ReactNode }) {
  const p = useSharedValue(0)
  const [present, setPresent] = useState(active)
  useEffect(() => {
    if (active) setPresent(true)
    p.value = withTiming(active ? 1 : 0, { duration: active ? 280 : 180, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.Never }, finished => {
      if (finished && !active) scheduleOnRN(setPresent, false)
    })
  }, [active, p])
  const style = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: reduced ? 0 : (1-p.value) * 6 }] }))
  if (!present) return null
  return <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents={active ? 'box-none' : 'none'} aria-hidden={!active} accessibilityElementsHidden={!active} importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}>
    {children}
  </Animated.View>
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: onboarding.room, overflow: Platform.OS === 'web' ? ('clip' as 'hidden') : 'hidden' },
  headline: { position: 'absolute', left: 24, right: 24, alignItems: 'center' },
  headlineSans: { ...typography.bodyLg, fontSize: 24, lineHeight: 29, color: onboarding.headline },
  headlineDisplay: { ...displayType, fontSize: 42, lineHeight: 47, color: onboarding.headline, marginTop: -3 },
  centered: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  contactShadow: { position: 'absolute', left: -65, top: -5, width: 130, height: 13, borderRadius: 65, backgroundColor: '#251A2F' },
})
