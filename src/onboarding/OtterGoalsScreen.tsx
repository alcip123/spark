import { useCallback, useRef, useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeftIcon } from '../components/icons/ArrowLeftIcon'
import { PopButton } from '../components/PopButton'
import { sharkWelcome, typography } from '../theme'
import { GOALS, type OnboardingAnswers } from './questionFlow'

const SCENE = require('../../assets/onboarding/otter-goals-scene.png')
const ICONS: Record<string, number> = {
  learn: require('../../assets/onboarding/goal-learn.png'),
  conversations: require('../../assets/onboarding/goal-conversations.png'),
  curiosity: require('../../assets/onboarding/goal-curiosity.png'),
  scrolling: require('../../assets/onboarding/goal-scrolling.png'),
}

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
  const loaded = useRef(new Set<string>())
  const [ready, setReady] = useState(false)
  const settle = useCallback((id: string) => {
    loaded.current.add(id)
    if (loaded.current.size === 5) setReady(true)
  }, [])
  const hasSelection = answers.goals.length > 0

  return <View testID="onboarding-goals" style={[styles.page, { opacity: ready ? 1 : 0 }]}
    pointerEvents={ready ? 'auto' : 'none'} accessibilityElementsHidden={!ready}>
    <View style={styles.header}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back"
        style={({ pressed }) => [styles.back, pressed && { backgroundColor: '#F0EDF9' }]}>
        <ArrowLeftIcon size={25} color={sharkWelcome.ink} />
      </Pressable>
    </View>
    <View style={styles.progress} accessible accessibilityRole="progressbar" accessibilityLabel="Onboarding progress"
      accessibilityValue={{ min: 1, max: 5, now: 1, text: 'Step 1 of 5' }}>
      {[1, 2, 3, 4, 5].map(part => <View key={part} style={[styles.progressPart, part === 1 && styles.progressActive]} />)}
    </View>
    <View style={styles.main}>
    <View style={[styles.artworkSlot, { maxHeight: contentWidth * 580 / 852 }]}
      onLayout={event => setArtHeight(event.nativeEvent.layout.height)}>
      <Image testID="otter-goals-artwork" source={SCENE} accessible={false} resizeMode="cover"
        onLoadEnd={() => settle('scene')} style={{ width: contentWidth, height: artHeight }} />
    </View>
    <View style={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.12 }]}>What brings you{ '\n' }to Spark?</Text>
      <View style={styles.options} accessibilityHint="Select as many goals as you like.">
        {GOALS.map(goal => {
          const selected = answers.goals.includes(goal.id)
          return <Pressable key={goal.id} accessibilityRole="checkbox" accessibilityLabel={goal.label}
            accessibilityState={{ checked: selected }} aria-checked={selected}
            onPress={() => update({ goals: selected ? answers.goals.filter(id => id !== goal.id) : [...answers.goals, goal.id] })}
            style={({ pressed }) => [styles.option, { minHeight: rowHeight }, selected && styles.optionSelected,
              pressed && { transform: [{ translateY: 1 }] }]}>
            <Image source={ICONS[goal.id]} accessible={false} resizeMode="contain" onLoadEnd={() => settle(goal.id)}
              style={{ width: compact ? 52 : 58, height: compact ? 40 : 46 }} />
            <Text style={[styles.optionLabel, { fontSize: compact ? 16 : 17 }, selected && styles.selectedLabel]}>{goal.label}</Text>
          </Pressable>
        })}
      </View>
    </View>
    </View>
    <View testID="otter-goals-footer" style={styles.footer}>
      <PopButton label="Continue" onPress={onContinue} disabled={!hasSelection} fullWidth labelSize={24}
        backgroundColor={sharkWelcome.accent} pressedBackgroundColor="#757575"
        textColor="#FFFFFF" pressedTextColor="#DDDDDD" disabledBackgroundColor="#757575" disabledTextColor="#DDDDDD" />
    </View>
  </View>
}

const styles = StyleSheet.create({
  page: { flex: 1, maxWidth: 568, width: '100%', alignSelf: 'center', backgroundColor: '#FFFFFF' },
  header: { height: 48, flexShrink: 0, paddingLeft: 18, justifyContent: 'center' },
  back: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  progress: { flexDirection: 'row', flexShrink: 0, gap: 6, marginHorizontal: 25, marginTop: 7, marginBottom: 16 },
  progressPart: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#E6E0F2' },
  progressActive: { backgroundColor: sharkWelcome.accent },
  main: { flex: 1, minHeight: 0 },
  // Full-bleed art: edge to edge, never letterboxed with white bars.
  artworkSlot: { flex: 1, minHeight: 0, overflow: 'hidden' },
  content: { flexShrink: 0, paddingHorizontal: 22 },
  title: { ...typography.h1, color: sharkWelcome.ink, letterSpacing: -0.8, marginHorizontal: 4, marginTop: 12, marginBottom: 24 },
  options: { gap: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 12, paddingVertical: 4,
    borderWidth: 2, borderColor: '#E6E0F0', borderRadius: 16, backgroundColor: '#FFFFFF' },
  optionSelected: { borderColor: sharkWelcome.accent },
  optionLabel: { ...typography.h2, flex: 1, lineHeight: 21, color: sharkWelcome.ink },
  selectedLabel: { color: sharkWelcome.accent },
  footer: { flexShrink: 0, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 28 },
})
