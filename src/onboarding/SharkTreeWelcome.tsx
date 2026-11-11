import { memo, useCallback, useEffect, useState } from 'react'
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PopButton } from '../components/PopButton'
import { sharkWelcome, typography } from '../theme'
import { SparkWordmark } from './SparkWordmark'
import { StopMotionPlant, StopMotionSun } from './StopMotionScenery'
import { StopMotionBubbles } from './StopMotionBubbles'

// Original approved illustration; motion is saved separately for reference.
// Wordmark, headline and CTA remain native, accessible UI.
const STILL = require('../../assets/onboarding/compiled/scene.png')
const ART_WIDTH = 853
const ART_HEIGHT = 850
const WELCOME_TEXT = 'Find your\nSpark'
const INTRODUCTION_TEXT = 'Just a few quick questions before we start!'
const TYPE_INTERVAL_MS = 25

const TypedHeadline = memo(function TypedHeadline({ text, accentFrom, onComplete, intervalMs = TYPE_INTERVAL_MS, pauseAfter, pauseMs = 0 }: {
  text: string; accentFrom?: number; onComplete?: () => void; intervalMs?: number; pauseAfter?: number; pauseMs?: number
}) {
  const reducedMotion = useReducedMotion()
  const [visibleCharacters, setVisibleCharacters] = useState(0)
  useEffect(() => {
    if (reducedMotion) return
    const started = performance.now()
    let frame: number
    const tick = (now: number) => {
      // One update per display frame. Catch up to elapsed time instead of
      // extending the animation whenever a JS timer is delayed by scene work.
      const elapsed = now - started
      const pausedTime = pauseAfter === undefined ? 0
        : Math.min(pauseMs, Math.max(0, elapsed - pauseAfter * intervalMs))
      const count = Math.min(text.length, Math.floor((elapsed - pausedTime) / intervalMs))
      setVisibleCharacters(count)
      if (count >= text.length) {
        onComplete?.()
      } else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reducedMotion, onComplete, text, intervalMs, pauseAfter, pauseMs])
  const count = reducedMotion ? text.length : visibleCharacters
  // Three text runs instead of a native text node for every letter. The hidden
  // suffix still reserves the complete phrase, keeping wrapping and centering fixed.
  const accentStart = accentFrom ?? text.length
  return <>
    <Text>{text.slice(0, Math.min(count, accentStart))}</Text>
    {count > accentStart && <Text style={styles.accent}>{text.slice(accentStart, count)}</Text>}
    <Text style={styles.untyped}>{text.slice(count)}</Text>
  </>
})

export function SharkTreeWelcome({ onContinue, initialIntroduction = false }: {
  onContinue: () => void; initialIntroduction?: boolean
}) {
  const [artworkSettled, setArtworkSettled] = useState(false)
  const [sunSettled, setSunSettled] = useState(false)
  const [plantSettled, setPlantSettled] = useState(false)
  const [bubblesSettled, setBubblesSettled] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [typingReady, setTypingReady] = useState(false)
  const [showIntroduction, setShowIntroduction] = useState(initialIntroduction)
  const [revealComplete, setRevealComplete] = useState(false)
  const finishReveal = useCallback(() => setRevealComplete(true), [])
  const finishPlantLoad = useCallback(() => setPlantSettled(true), [])
  const finishBubblesLoad = useCallback(() => setBubblesSettled(true), [])
  const finishSunLoad = useCallback(() => setSunSettled(true), [])
  // App already waits for fonts. Mount images invisibly, then reveal the entire
  // composition together when the scene layers finish loading.
  useEffect(() => {
    if (!artworkSettled || !sunSettled || !plantSettled || !bubblesSettled) return
    const frame = requestAnimationFrame(() => setSceneReady(true))
    return () => cancelAnimationFrame(frame)
  }, [artworkSettled, sunSettled, plantSettled, bubblesSettled])
  useEffect(() => {
    if (!sceneReady) return
    // Give the revealed scene a paint before starting the welcome copy.
    const frame = requestAnimationFrame(() => setTypingReady(true))
    return () => cancelAnimationFrame(frame)
  }, [sceneReady])
  const { width, height, fontScale } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const contentWidth = Math.min(width, 568)
  const titleSize = Math.min(44, contentWidth * 0.112)
  const uiHeight = 14 + 44 * fontScale + 30 + 34 + titleSize * 2.16 * fontScale + 28 + 108
  const artHeight = Math.min(ART_HEIGHT * contentWidth / ART_WIDTH,
    Math.max(160, height - insets.top - insets.bottom - uiHeight))
  const artWidth = artHeight * ART_WIDTH / ART_HEIGHT

  return <View testID="shark-welcome-page" style={[styles.page, !sceneReady && styles.loading]}
    pointerEvents={sceneReady ? 'auto' : 'none'} accessibilityElementsHidden={!sceneReady}
    importantForAccessibility={sceneReady ? 'auto' : 'no-hide-descendants'}>
    <View style={styles.content}>
      <SparkWordmark shine={revealComplete} />
      <View testID="shark-welcome-scene" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[styles.artwork, { width: artWidth, height: artHeight }]}>
        <Image testID="shark-welcome-still" source={STILL} accessible={false}
          onLoadEnd={() => setArtworkSettled(true)}
          resizeMode="contain" style={{ width: artWidth, height: artHeight }} />
        <StopMotionPlant width={artWidth} height={artHeight} active={sceneReady} onReady={finishPlantLoad} />
        <StopMotionBubbles width={artWidth} height={artHeight} active={sceneReady} onReady={finishBubblesLoad} />
        <StopMotionSun width={artWidth} height={artHeight} active={sceneReady} onReady={finishSunLoad} />
      </View>
      <Text testID="shark-welcome-headline" accessibilityRole="header" accessibilityLiveRegion="polite"
        accessibilityLabel={showIntroduction ? INTRODUCTION_TEXT : 'Find your Spark'}
        style={[styles.headline, { fontSize: titleSize, lineHeight: titleSize * 1.08 },
          showIntroduction && { fontSize: titleSize * 0.62, lineHeight: titleSize * 0.72, letterSpacing: -0.4 }]}>
        {showIntroduction
          ? <TypedHeadline key="introduction" text={INTRODUCTION_TEXT} intervalMs={25}
              pauseAfter={INTRODUCTION_TEXT.indexOf(' before')} pauseMs={350} />
          : typingReady ? <TypedHeadline key="welcome" text={WELCOME_TEXT} accentFrom={10} intervalMs={50} onComplete={finishReveal} />
            : <Text style={styles.untyped}>{WELCOME_TEXT}</Text>}
      </Text>
    </View>
    <View style={styles.footer}>
      <PopButton label={showIntroduction ? 'Continue' : 'Get Started!'}
        onPress={() => showIntroduction ? onContinue() : setShowIntroduction(true)} fullWidth
        backgroundColor={sharkWelcome.accent} pressedBackgroundColor="#757575"
        textColor={sharkWelcome.onAccent} pressedTextColor="#DDDDDD" labelSize={24} />
    </View>
  </View>
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: sharkWelcome.background },
  loading: { opacity: 0 },
  content: { flex: 1, minHeight: 0, alignItems: 'center', paddingTop: 14, paddingBottom: 28 },
  artwork: { overflow: 'visible', marginTop: 30 },
  headline: { ...typography.h1, textAlign: 'center', letterSpacing: -1.5, color: sharkWelcome.ink, marginTop: 34, paddingHorizontal: 24 },
  accent: { color: sharkWelcome.accent },
  untyped: { color: 'transparent' },
  footer: { width: '100%', maxWidth: 568, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 24 },
})
