import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter'
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { BackHandler, Modal, View } from 'react-native'
import Animated, { FadeInDown, FadeInUp, ReduceMotion } from 'react-native-reanimated'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { initAnalytics, track } from './src/lib/analytics'
import { useOnboardingDraft } from './src/store/onboardingDraftStore'
import { AnimatedSplash, REVEAL_DELAY_MS } from './src/components/AnimatedSplash'
import { BottomDock } from './src/components/BottomDock'
import { DiveDeeperScreen } from './src/screens/DiveDeeperScreen'
import { FeedScreen } from './src/screens/FeedScreen'
import { FirstLaunchFlow } from './src/onboarding/FirstLaunchFlow'
import { RookArrival } from './src/onboarding/RookArrival'
import { ProfileScreen } from './src/screens/ProfileScreen'
import { SettingsScreen } from './src/screens/SettingsScreen'
import { useFeedStore } from './src/store/feedStore'
import { useUiStore, type RookSpot } from './src/store/uiStore'
import { useTheme } from './src/theme'
import type { Fact } from './src/types'

// Keep the native splash up until AnimatedSplash has mounted and can take
// over seamlessly (it renders the same logo at the same size/position).
SplashScreen.preventAutoHideAsync().catch(() => {})

// Explicit development launch flag; no persisted completion flag is reset.
const ONBOARDING_PREVIEW = __DEV__ && process.env.EXPO_PUBLIC_ONBOARDING_PREVIEW === '1'

export default function App() {
  const { colors, scheme: colorScheme } = useTheme()
  const [fontsLoaded] = useFonts({
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  })
  const hasHydrated = useFeedStore((s) => s.hasHydrated)
  const onboardingComplete = useFeedStore((s) => s.onboardingComplete)
  const activeTab = useUiStore((s) => s.activeTab)
  const setActiveTab = useUiStore((s) => s.setActiveTab)
  const openDiveDeeper = useUiStore((s) => s.openDiveDeeper)
  const rookArriving = useUiStore((s) => s.rookArriving)
  const sparkButton = useRef<ComponentRef<typeof View>>(null)
  const [settingsVisible, setSettingsVisible] = useState(false)
  const [diveDeeperVisible, setDiveDeeperVisible] = useState(false)
  const [splashDone, setSplashDone] = useState(false)
  const [previewRequested, setPreviewRequested] = useState(false)
  // A preview is a design tool: it records nothing and completes nothing.
  const previewing = ONBOARDING_PREVIEW || previewRequested
  const showOnboarding = previewing || !onboardingComplete
  // True only in the session where onboarding was just finished: shows the
  // swipe hint (O21). Deliberately not persisted.
  const [justOnboarded, setJustOnboarded] = useState(false)

  // D01: from the dock (the fact on screen) or a library row (that saved fact).
  function showDiveDeeper(fact?: Fact) {
    const target = fact ?? useUiStore.getState().currentVisibleFact
    if (target) track('dive_deeper_opened', { fact_id: target.id, entry: fact ? 'library' : 'dock' })
    openDiveDeeper(fact)
    setDiveDeeperVisible(true)
  }

  // O20: the first swipe at the end of onboarding. A preview only closes itself
  // and writes nothing; a real first run commits and hands over to the feed.
  function finishOnboarding(rook: RookSpot) {
    if (ONBOARDING_PREVIEW) return
    // Before the switch to the feed, so its first frame already has him.
    setActiveTab('home')
    useUiStore.getState().setRookArriving(rook)
    if (previewRequested) return setPreviewRequested(false)
    const { answers, complete } = useOnboardingDraft.getState()
    complete()
    // DEC-2: multiple-choice answers only. The typed example is never sent.
    track('onboarding_completed', {
      goals: answers.goals.join(','),
      source: answers.discovery.join(','),
      familiarity: answers.knowledge,
      daily_minutes: answers.dailyMinutes,
      widget: answers.widgetPreference,
      gave_example: answers.example.trim().length > 0,
    })
    // The person is already in the app: go straight to the feed rather than
    // replaying the launch splash over it.
    setSplashDone(true)
    setJustOnboarded(true)
    useFeedStore.getState().setOnboardingComplete(true)
  }

  // Two independent async-readiness checks (font loading + Zustand/AsyncStorage
  // hydration) gate the first real render. Rendering before hydration finishes
  // would flash Onboarding for a returning user whose onboardingComplete=true
  // hasn't loaded from storage yet. While loading, AnimatedSplash holds the
  // static logo; once ready it bursts and reveals the screen mounting beneath.
  const ready = fontsLoaded && hasHydrated

  useEffect(() => {
    if (ready && showOnboarding) SplashScreen.hideAsync().catch(() => {})
  }, [ready, showOnboarding])

  // Android system Back: step back to Home from other tabs instead of exiting
  // the app. (The Settings and Dive Deeper modals already handle Back via
  // onRequestClose while visible.)
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showOnboarding) return false
      if (useUiStore.getState().activeTab !== 'home') {
        setActiveTab('home')
        return true
      }
      return false
    })
    return () => sub.remove()
  }, [setActiveTab, showOnboarding])

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        {ready && (
          <Animated.View
            entering={showOnboarding ? undefined : FadeInUp.duration(600).delay(REVEAL_DELAY_MS).reduceMotion(ReduceMotion.System)}
            style={{ flex: 1 }}
          >
            {/* Real onboarding is measured too (DEC-1): without this a person
                who leaves mid-flow would never be sent or counted. */}
            {!previewing && <StartAnalytics />}
            {!showOnboarding ? (
              <>
                {/* Home stays mounted (hidden, not unmounted) so FlatList scroll
                    position and feed state survive tab switches. */}
                <Animated.View entering={rookArriving ? FadeInDown.duration(380).reduceMotion(ReduceMotion.System) : undefined}
                  style={{ flex: 1, display: activeTab === 'home' ? 'flex' : 'none' }}>
                  <FeedScreen onOpenSettings={() => setSettingsVisible(true)}
                    showIntro={justOnboarded && !rookArriving} onDismissIntro={() => setJustOnboarded(false)} />
                </Animated.View>
                {activeTab === 'profile' && <ProfileScreen onDiveDeeper={showDiveDeeper} />}
                <BottomDock
                  activeTab={activeTab}
                  onSelectTab={setActiveTab}
                  onDiveDeeper={() => showDiveDeeper()}
                  rookArriving={!!rookArriving}
                  sparkButtonRef={sparkButton}
                />
                {rookArriving && <RookArrival from={rookArriving} target={sparkButton}
                  onLanded={() => useUiStore.getState().setRookArriving(null)} />}
              </>
            ) : (
              <FirstLaunchFlow onComplete={finishOnboarding}
                onStepViewed={previewing ? undefined : (step) => track('onboarding_step_viewed', { step })} />
            )}
          </Animated.View>
        )}
        <Modal
          visible={settingsVisible}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSettingsVisible(false)}
        >
          <SettingsScreen onClose={() => setSettingsVisible(false)} onPreviewOnboarding={() => setPreviewRequested(true)} />
        </Modal>
        <Modal
          visible={diveDeeperVisible}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setDiveDeeperVisible(false)}
        >
          <DiveDeeperScreen onClose={() => setDiveDeeperVisible(false)} />
        </Modal>
        {(!ready || (!showOnboarding && !splashDone)) && <AnimatedSplash ready={ready} onDone={() => setSplashDone(true)} />}
        {/* Status bar icons contrast against the scheme's background */}
        {!showOnboarding && <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />}
      </View>
    </SafeAreaProvider>
  )
}

// Mounted for the real app and real onboarding, never for the onboarding preview.
function StartAnalytics() {
  useEffect(() => { initAnalytics() }, [])
  return null
}
