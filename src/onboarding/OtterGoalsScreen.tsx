import { useCallback, useEffect, useRef, useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeftIcon } from '../components/icons/ArrowLeftIcon'
import { PopButton } from '../components/PopButton'
import { onboardingType, sharkWelcome, typography } from '../theme'
import { GOALS, type OnboardingAnswers } from './questionFlow'
import { lightImpact } from './haptics'
import { OtterSunset, SUNSET, sceneLayout } from './OtterSunset'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

export const ICONS: Record<string, number> = {
  learn: require('../../assets/onboarding/goal-learn.png'),
  conversations: require('../../assets/onboarding/goal-conversations.png'),
  facts: require('../../assets/onboarding/goal-pin.png'),
  scrolling: require('../../assets/onboarding/goal-scrolling.png'),
}

// Clean slate: hides the otter-and-sunset scene (sky, picture and the sunset
// status-bar colour in FirstLaunchFlow). Nothing is deleted; flip to true to
// bring the scene back exactly as it was.
export const SHOW_OTTER = false

export function OtterGoalsScreen({ answers, update, onBack, onContinue }: {
  answers: OnboardingAnswers; update: (patch: Partial<OnboardingAnswers>) => void
  onBack: () => void; onContinue: () => void
}) {
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const contentWidth = Math.min(width, 568)
  const availableHeight = height - insets.top - insets.bottom
  const compact = availableHeight < 740
  const titleSize = compact ? 27 : 30
  const rowHeight = compact ? 52 : 58
  // Use the actual remaining space; the button/footer must never shrink.
  const [artHeight, setArtHeight] = useState(0)
  const [skyTop, setSkyTop] = useState(0)
  const loaded = useRef(new Set<string>())
  const [ready, setReady] = useState(false)
  const settle = useCallback((id: string) => {
    loaded.current.add(id)
    if (loaded.current.size === 5) setReady(true)
  }, [])
  const settleScene = useCallback(() => settle('scene'), [settle])
  // Without the scene there is nothing to wait for.
  useEffect(() => { if (!SHOW_OTTER) settle('scene') }, [settle])
  // The horizon on this page.
  const scene = sceneLayout(contentWidth, artHeight)
  const horizon = skyTop + scene.top + scene.horizon
  const hasSelection = answers.goals.length > 0

  return <View testID="onboarding-goals" style={[styles.page, { opacity: ready ? 1 : 0 }]}
    pointerEvents={ready ? 'auto' : 'none'} accessibilityElementsHidden={!ready}>
    {/* One sunset sky from the top of the screen to the horizon, behind the
        header and the picture alike, so nothing marks where one ends. It runs a
        few px past the horizon line, under the sea. */}
    {SHOW_OTTER && artHeight > 0 && <Svg width="100%" height={horizon + 4} style={styles.sky}>
      <Defs>
        <LinearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={SUNSET.top} />
          <Stop offset="0.55" stopColor={SUNSET.middle} />
          <Stop offset="1" stopColor={SUNSET.horizon} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height={horizon + 4} fill="url(#sunset)" />
    </Svg>}
    <View style={styles.header}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back"
        style={({ pressed }) => [styles.back, pressed && { backgroundColor: sharkWelcome.pressedFill }]}>
        <ArrowLeftIcon size={25} color={sharkWelcome.ink} />
      </Pressable>
    </View>
    <View style={styles.progress} accessible accessibilityRole="progressbar" accessibilityLabel="Onboarding progress"
      accessibilityValue={{ min: 1, max: 5, now: 1, text: 'Step 1 of 5' }}>
      {[1, 2, 3, 4, 5].map(part => <View key={part} style={[styles.progressPart, part === 1 && styles.progressActive]} />)}
    </View>
    <View style={[styles.main, !SHOW_OTTER && { justifyContent: 'center' }]} onLayout={event => setSkyTop(event.nativeEvent.layout.y)}>
    {SHOW_OTTER && <View style={[styles.artworkSlot, { maxHeight: contentWidth * 580 / 852 }]}
      onLayout={event => setArtHeight(event.nativeEvent.layout.height)}>
      <OtterSunset width={contentWidth} slotHeight={artHeight} active={ready} onReady={settleScene} />
    </View>}
    <View style={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.12 }]}>What brings you{ '\n' }to Spark?</Text>
      <View style={styles.options} accessibilityHint="Select as many goals as you like.">
        {GOALS.map(goal => {
          const selected = answers.goals.includes(goal.id)
          return <Pressable key={goal.id} accessibilityRole="checkbox" accessibilityLabel={goal.label}
            accessibilityState={{ checked: selected }} aria-checked={selected}
            onPress={() => { lightImpact(); update({ goals: selected ? answers.goals.filter(id => id !== goal.id) : [...answers.goals, goal.id] }) }}
            style={({ pressed }) => [styles.option, { minHeight: rowHeight }, selected && styles.optionSelected,
              pressed && { transform: [{ translateY: 1 }] }]}>
            <Image source={ICONS[goal.id]} accessible={false} resizeMode="contain" onLoadEnd={() => settle(goal.id)}
              style={{ width: compact ? 52 : 58, height: compact ? 40 : 46 }} />
            <Text style={[styles.optionLabel, { fontSize: compact ? onboardingType.label : onboardingType.labelLg }, selected && styles.selectedLabel]}>{goal.label}</Text>
          </Pressable>
        })}
      </View>
    </View>
    </View>
    <View testID="otter-goals-footer" style={styles.footer}>
      <PopButton label="Continue" onPress={onContinue} disabled={!hasSelection} fullWidth labelSize={24}
        backgroundColor={sharkWelcome.accent} pressedBackgroundColor={sharkWelcome.disabled}
        textColor={sharkWelcome.onAccent} pressedTextColor={sharkWelcome.onDisabled} disabledBackgroundColor={sharkWelcome.disabled} disabledTextColor={sharkWelcome.onDisabled} />
    </View>
  </View>
}

const styles = StyleSheet.create({
  page: { flex: 1, maxWidth: 568, width: '100%', alignSelf: 'center', backgroundColor: sharkWelcome.background },
  sky: { position: 'absolute', top: 0, left: 0 },
  // Header and progress sit above the scene, whose sky may rise behind them.
  header: { zIndex: 1, height: 48, flexShrink: 0, paddingLeft: 18, justifyContent: 'center' },
  back: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  progress: { zIndex: 1, flexDirection: 'row', flexShrink: 0, gap: 6, marginHorizontal: 25, marginTop: 7, marginBottom: 16 },
  progressPart: { flex: 1, height: 5, borderRadius: 3, backgroundColor: sharkWelcome.track },
  progressActive: { backgroundColor: sharkWelcome.accent },
  main: { flex: 1, minHeight: 0 },
  // Full-bleed art: edge to edge, never letterboxed with white bars. Not
  // clipped: a short slot lets the scene's sky rise behind the header.
  artworkSlot: { flex: 1, minHeight: 0 },
  content: { flexShrink: 0, paddingHorizontal: 22 },
  title: { ...typography.h1, color: sharkWelcome.ink, letterSpacing: -0.8, marginHorizontal: 4, marginTop: 12, marginBottom: 24 },
  options: { gap: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 12, paddingVertical: 4,
    borderWidth: 2, borderColor: sharkWelcome.border, borderRadius: 16, backgroundColor: sharkWelcome.background },
  optionSelected: { borderColor: sharkWelcome.accent },
  optionLabel: { ...typography.h2, flex: 1, lineHeight: 21, color: sharkWelcome.ink },
  selectedLabel: { color: sharkWelcome.accent },
  footer: { flexShrink: 0, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 28 },
})
