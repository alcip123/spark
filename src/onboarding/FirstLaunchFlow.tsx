import { useCallback, useEffect, useRef, useState } from 'react'
import { Keyboard, StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeIn, FadeInLeft, FadeInRight, FadeOut, ReduceMotion, useReducedMotion } from 'react-native-reanimated'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sharkWelcome } from '../theme'
import { SharkTreeWelcome } from './SharkTreeWelcome'
import { ScrollOnboarding } from './ScrollOnboarding'
import { useOnboardingDraft } from '../store/onboardingDraftStore'
import { isComplete, type QuestionStep } from './questionFlow'
import type { RookSpot } from '../store/uiStore'

// New question flow, with its own local draft. The archived flow, feed store,
// analytics and onboarding-complete flag remain disconnected. This flow only
// reports that the person finished; App.tsx decides what completing means.
export function FirstLaunchFlow({ onComplete, onStepViewed }: {
  onComplete: (rook: RookSpot) => void; onStepViewed?: (step: QuestionStep | 'welcome') => void
}) {
  const insets = useSafeAreaInsets()
  const reducedMotion = useReducedMotion()
  const [page, setPage] = useState<QuestionStep | 'welcome'>('welcome')
  const [direction, setDirection] = useState(1)
  const returning = useRef(false)
  const blockedUntil = useRef(0)
  const answers = useOnboardingDraft(s => s.answers)
  const update = useOnboardingDraft(s => s.update)
  const hydrated = useOnboardingDraft(s => s.hydrated)
  const navigate = useCallback((next: QuestionStep | 'welcome', backwards = false) => {
    if (performance.now() < blockedUntil.current) return
    blockedUntil.current = performance.now() + (reducedMotion ? 0 : 280)
    Keyboard.dismiss()
    returning.current = next === 'welcome'
    setDirection(backwards ? -1 : 1)
    setPage(next)
  }, [reducedMotion])
  // Once per screen shown, including revisits: this is the drop-off measure.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (page === 'welcome') onStepViewed?.(page) }, [page])
  // Welcome → goals is a plain crossfade (forward into goals only comes from welcome).
  const enter = page === 'goals' && direction > 0
    ? FadeIn.duration(400).reduceMotion(ReduceMotion.System)
    : (direction > 0 ? FadeInRight : FadeInLeft).duration(280).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)
  const leave = FadeOut.duration(180).reduceMotion(ReduceMotion.System)
  return <View testID="first-launch" style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
    <StatusBar style="dark" />
    {hydrated && <View style={styles.stage}>
      <Animated.View key={page === 'welcome' ? 'welcome' : 'scroll'} entering={page === 'welcome' && !returning.current ? undefined : enter}
        exiting={leave} style={StyleSheet.absoluteFill}>
        {page === 'welcome'
          ? <SharkTreeWelcome onContinue={() => navigate('goals')} />
          : <ScrollOnboarding answers={answers} update={update} onExit={() => navigate('welcome', true)}
              onStepViewed={onStepViewed} onComplete={rook => { if (isComplete(answers)) onComplete(rook) }} />}
      </Animated.View>
    </View>}
  </View>
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: sharkWelcome.background },
  stage: { flex: 1, overflow: 'hidden' },
})
