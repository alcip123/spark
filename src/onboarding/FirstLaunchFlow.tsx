import { useCallback, useEffect, useRef, useState } from 'react'
import { BackHandler, Keyboard, StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeInLeft, FadeInRight, FadeOut, ReduceMotion, useReducedMotion } from 'react-native-reanimated'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sharkWelcome } from '../theme'
import { SharkTreeWelcome } from './SharkTreeWelcome'
import { OnboardingQuestions } from './OnboardingQuestions'
import { OtterGoalsScreen } from './OtterGoalsScreen'
import { useOnboardingDraft } from '../store/onboardingDraftStore'
import { canContinue, nextQuestion, previousQuestion, type QuestionStep } from './questionFlow'

// New question flow, with its own local draft. The archived flow, feed store,
// analytics and onboarding-complete flag remain disconnected.
export function FirstLaunchFlow() {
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
  const back = useCallback(() => {
    if (page !== 'welcome') navigate(previousQuestion(page, answers), true)
  }, [page, answers, navigate])
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page === 'welcome') return false
      back()
      return true
    })
    return () => subscription.remove()
  }, [page, back])
  const enter = (direction > 0 ? FadeInRight : FadeInLeft).duration(280).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)
  const leave = FadeOut.duration(180).reduceMotion(ReduceMotion.System)
  return <View testID="first-launch" style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
    <StatusBar style="dark" />
    {hydrated && <View style={styles.stage}>
      <Animated.View key={page} entering={page === 'welcome' && !returning.current ? undefined : enter}
        exiting={leave} style={StyleSheet.absoluteFill}>
        {page === 'welcome'
          ? <SharkTreeWelcome initialIntroduction={returning.current} onContinue={() => navigate('goals')} />
          : page === 'goals'
            ? <OtterGoalsScreen answers={answers} update={update} onBack={back}
                onContinue={() => { if (canContinue('goals', answers)) navigate('discovery') }} />
          : <OnboardingQuestions step={page} answers={answers} update={update} onBack={back}
            onContinue={() => { if (canContinue(page, answers)) navigate(nextQuestion(page, answers), page === 'summary') }} />}
      </Animated.View>
    </View>}
  </View>
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: sharkWelcome.background },
  stage: { flex: 1, overflow: 'hidden' },
})
