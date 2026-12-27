import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import { PopButton } from '../components/PopButton'
import { ArrowLeftIcon } from '../components/icons/ArrowLeftIcon'
import { onboardingType, sharkWelcome, typography } from '../theme'
import { OptionButton } from './OptionButton'
import { SparkWordmark } from './SparkWordmark'
import { GOALS, KNOWLEDGE, MINUTES, PROGRESS, SOURCES, canContinue, type OnboardingAnswers, type QuestionStep } from './questionFlow'

const COPY: Record<QuestionStep, { eyebrow: string; title: string; detail: string }> = {
  goals: { eyebrow: 'YOUR CURIOSITY', title: 'What brings you\nto Spark?', detail: 'Pick what feels like you. You can choose more than one.' },
  discovery: { eyebrow: 'OUR FIRST HELLO', title: 'How did you hear\nabout Spark?', detail: 'We’re curious how our paths crossed. You can choose more than one.' },
  knowledge: { eyebrow: 'YOUR STARTING POINT', title: 'How many fun facts\ndo you know?', detail: 'No right answer. Just a little getting to know you.' },
  example: { eyebrow: 'LET’S HEAR ONE', title: 'What’s a fun fact\nyou love?', detail: 'Big, small, or wonderfully strange. Tell us one.' },
  routine: { eyebrow: 'A LITTLE EVERY DAY', title: 'Make room\nfor curiosity.', detail: 'How much time would you like to spend scrolling and learning each day?' },
  widget: { eyebrow: 'CURIOSITY, CLOSER', title: 'A little Spark on\nyour Home Screen.', detail: 'Would you like a widget with a daily fun fact?' },
  summary: { eyebrow: 'YOUR SPARK ROUTINE', title: 'A small habit.\nA world to discover.', detail: 'Here’s the daily learning goal you chose.' },
}

function Choice({ label, selected, onPress, multiple = false, still, compact, grid = false }: {
  label: string; selected: boolean; onPress: () => void; multiple?: boolean; still?: boolean; compact: boolean; grid?: boolean
}) {
  return <OptionButton label={label} selected={selected} multiple={multiple} still={still} onPress={onPress} radius={compact ? 15 : 18}
    style={grid && styles.gridSlot} faceStyle={[styles.choice, compact && styles.choiceCompact, grid && styles.gridChoice]}>
    <Text style={[styles.choiceLabel, compact && { fontSize: onboardingType.body }, selected && styles.choiceLabelSelected]}>{label}</Text>
    <View style={[styles.check, selected && styles.checkSelected]}>
      {selected && <Svg width={15} height={15} viewBox="0 0 20 20" accessible={false}>
        <Path d="m4 10 4 4 8-9" fill="none" stroke="white" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>}
    </View>
  </OptionButton>
}

export function Answers({ step, answers, update, compact, onInputFocus }: {
  step: QuestionStep; answers: OnboardingAnswers; update: (patch: Partial<OnboardingAnswers>) => void; compact: boolean
  onInputFocus: (focused: boolean) => void
}) {
  switch (step) {
    case 'goals': return <View style={styles.choices}>
      {GOALS.map(goal => <Choice key={goal.id} label={goal.label} multiple compact={compact}
        selected={answers.goals.includes(goal.id)} onPress={() => update({ goals: answers.goals.includes(goal.id)
          ? answers.goals.filter(id => id !== goal.id) : [...answers.goals, goal.id] })} />)}
    </View>
    case 'discovery': return <View style={styles.grid}>
      {SOURCES.map(source => <Choice key={source} label={source} multiple still compact={compact} grid
        selected={answers.discovery.includes(source)} onPress={() => update({ discovery: answers.discovery.includes(source)
          ? answers.discovery.filter(s => s !== source) : [...answers.discovery, source] })} />)}
    </View>
    case 'knowledge': return <View style={styles.choices}>
      {KNOWLEDGE.map(option => <Choice key={option.id} label={option.label} compact={compact}
        selected={answers.knowledge === option.id} onPress={() => update({ knowledge: option.id })} />)}
    </View>
    case 'example': return <View>
      <TextInput testID="fact-example" accessibilityLabel="Your fun fact" multiline maxLength={280}
        onFocus={() => onInputFocus(true)} onBlur={() => onInputFocus(false)}
        value={answers.example} onChangeText={example => update({ example })}
        placeholder="One thing that always surprises me is…" placeholderTextColor={sharkWelcome.placeholder}
        selectionColor={sharkWelcome.accent} textAlignVertical="top"
        style={[styles.input, compact && { height: 118, fontSize: onboardingType.label, lineHeight: 23 }]} />
      <Text style={styles.counter}>{answers.example.length} / 280</Text>
    </View>
    case 'routine': return <View style={styles.choices}>
      {MINUTES.map(minutes => <Choice key={minutes} label={`${minutes} minutes a day`} compact={compact}
        selected={answers.dailyMinutes === minutes} onPress={() => update({ dailyMinutes: minutes })} />)}
      {!compact && <Text style={styles.gentleNote}>A goal to enjoy, not a timer to race.</Text>}
    </View>
    case 'widget': return <View>
      <View style={styles.choices}>
        <Choice label="I’d like a widget" compact={compact} selected={answers.widgetPreference === 'interested'}
          onPress={() => update({ widgetPreference: 'interested' })} />
        <Choice label="Maybe later" compact={compact} selected={answers.widgetPreference === 'later'}
          onPress={() => update({ widgetPreference: 'later' })} />
      </View>
      <Text style={styles.gentleNote}>The widget isn’t ready yet. This just tells us you’d like one.</Text>
    </View>
    case 'summary': return <View style={styles.summary}>
      <Text style={styles.summaryNumber}>{answers.dailyMinutes}</Text>
      <Text style={styles.summaryUnit}>minutes of curiosity a day</Text>
      <View style={styles.summaryRule} />
      <Text style={styles.summaryDetail}>{answers.goals.map(id => GOALS.find(goal => goal.id === id)?.label).filter(Boolean).join(' · ')}</Text>
      <Text style={styles.summaryWidget}>{answers.widgetPreference === 'interested' ? 'Widget preference saved' : 'Widget: maybe later'}</Text>
    </View>
  }
}

// Clean slate for the post-otter screens: hides the header wordmark and the
// reserved artwork slot (a black box). Nothing is deleted; flip to true to
// restore both exactly as they were.
const SHOW_POST_OTTER_ART = false

export function OnboardingQuestions({ step, answers, update, onBack, onContinue, onReview }: {
  step: QuestionStep; answers: OnboardingAnswers; update: (patch: Partial<OnboardingAnswers>) => void
  onBack: () => void; onContinue: () => void; onReview: () => void
}) {
  const { height, fontScale } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const [inputFocused, setInputFocused] = useState(false)
  const [bodyHeight, setBodyHeight] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)
  const compact = height - insets.top - insets.bottom < 900 || fontScale > 1.15 || inputFocused
  const showArtwork = SHOW_POST_OTTER_ART && !inputFocused && step !== 'summary'
  const artworkSize = bodyHeight && contentHeight
    ? Math.max(48, Math.min(176, bodyHeight - contentHeight - (compact ? 24 : 40) - 16)) : 96
  const copy = COPY[step]
  const valid = canContinue(step, answers)
  return <KeyboardAvoidingView testID={`onboarding-${step}`} style={styles.page}
    behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
    {!inputFocused && <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && styles.backPressed]}>
        <ArrowLeftIcon color={sharkWelcome.ink} size={24} />
      </Pressable>
      {SHOW_POST_OTTER_ART && <SparkWordmark shine={false} />}
    </View>}
    {!inputFocused && <View style={[styles.progressArea, compact && { marginTop: 14, marginBottom: 8 }]}
      accessible accessibilityRole="progressbar" accessibilityLabel="Onboarding progress"
      accessibilityValue={{ min: 1, max: 5, now: PROGRESS[step], text: `Step ${PROGRESS[step]} of 5` }}>
      {[1, 2, 3, 4, 5].map(part => <View key={part} style={[styles.progressPart, part <= PROGRESS[step] && styles.progressComplete]} />)}
    </View>}
    <View onLayout={event => setBodyHeight(event.nativeEvent.layout.height)}
      style={[styles.body, compact && { paddingTop: 12, paddingBottom: 12 }]}>
      {showArtwork && <View testID="onboarding-artwork-placeholder" accessible={false}
        style={[styles.artworkPlaceholder, { width: artworkSize, height: artworkSize }]} />}
      <View onLayout={event => setContentHeight(event.nativeEvent.layout.height)} style={styles.questionContent}>
      {!inputFocused && <Text style={[styles.eyebrow, compact && { marginBottom: 8 }]}>{copy.eyebrow}</Text>}
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[styles.title, compact && styles.titleCompact]}>{copy.title}</Text>
      {!inputFocused && <Text style={[styles.detail, compact && { fontSize: onboardingType.detail, lineHeight: 20, marginBottom: 14, marginTop: 8 }]}>{copy.detail}</Text>}
      <View style={inputFocused && { marginTop: 18 }}>
        <Answers step={step} answers={answers} update={update} compact={compact} onInputFocus={setInputFocused} />
      </View>
      </View>
    </View>
    <View style={[styles.footer, compact && { paddingBottom: 14, paddingTop: 8 }]}>
      <PopButton label={step === 'summary' ? 'Start exploring' : step === 'widget' ? 'Finish setup' : 'Continue'}
        onPress={onContinue} disabled={!valid} fullWidth labelSize={22}
        backgroundColor={sharkWelcome.accent} pressedBackgroundColor={sharkWelcome.disabled}
        textColor={sharkWelcome.onAccent} pressedTextColor={sharkWelcome.onDisabled} />
      {step === 'summary'
        ? <Pressable accessibilityRole="button" onPress={onReview} style={styles.reviewLink}>
            <Text style={styles.reviewLabel}>Review my answers</Text>
          </Pressable>
        : <Text style={styles.footerNote}>{!valid ? step === 'example' ? 'Add your fact to continue' : 'Choose an answer to continue' : 'Made for your curiosity'}</Text>}
    </View>
  </KeyboardAvoidingView>
}

const styles = StyleSheet.create({
  page: { flex: 1, width: '100%', maxWidth: 568, alignSelf: 'center', backgroundColor: sharkWelcome.background },
  header: { alignItems: 'center', justifyContent: 'center', paddingTop: 14, height: 58 },
  back: { position: 'absolute', left: 16, top: 14, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  backPressed: { backgroundColor: sharkWelcome.pressedFill },
  progressArea: { flexDirection: 'row', gap: 6, marginHorizontal: 28, marginTop: 26, marginBottom: 12 },
  progressPart: { flex: 1, height: 5, borderRadius: 3, backgroundColor: sharkWelcome.track },
  progressComplete: { backgroundColor: sharkWelcome.accent },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 28, paddingTop: 20, paddingBottom: 20 },
  questionContent: { width: '100%' },
  artworkPlaceholder: { backgroundColor: '#000000', alignSelf: 'center', marginBottom: 16, flexShrink: 0 },
  eyebrow: { ...typography.caption, color: sharkWelcome.accent, fontSize: onboardingType.micro, letterSpacing: 1.7, marginBottom: 12 },
  title: { ...typography.h1, fontSize: onboardingType.title, lineHeight: 39, letterSpacing: -1.1, color: sharkWelcome.ink },
  titleCompact: { fontSize: onboardingType.titleCompact, lineHeight: 31, letterSpacing: -0.8 },
  detail: { ...typography.body, fontSize: onboardingType.body, lineHeight: 22, color: sharkWelcome.muted, marginTop: 12, marginBottom: 28 },
  choices: { gap: 10 },
  choice: { justifyContent: 'space-between', minHeight: 62, paddingHorizontal: 17, paddingVertical: 13 },
  choiceCompact: { minHeight: 50, paddingVertical: 10, paddingHorizontal: 14 },
  choiceLabel: { fontFamily: 'Nunito_700Bold', flex: 1, fontSize: onboardingType.label, lineHeight: 22, color: sharkWelcome.ink },
  choiceLabelSelected: { color: sharkWelcome.accent },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: sharkWelcome.borderStrong, alignItems: 'center', justifyContent: 'center' },
  checkSelected: { borderColor: sharkWelcome.accent, backgroundColor: sharkWelcome.accent },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridSlot: { width: '48%' },
  gridChoice: { minHeight: 82, flexDirection: 'column', alignItems: 'flex-start', gap: 8 },
  input: { fontFamily: 'Nunito_600SemiBold', fontSize: onboardingType.input, lineHeight: 27, color: sharkWelcome.ink, height: 178, borderWidth: 2,
    borderColor: sharkWelcome.borderStrong, borderRadius: 20, padding: 18, backgroundColor: sharkWelcome.inputFill },
  counter: { fontFamily: 'Nunito_600SemiBold', fontSize: onboardingType.note, color: sharkWelcome.muted, textAlign: 'right', marginTop: 9, fontVariant: ['tabular-nums'] },
  gentleNote: { fontFamily: 'Nunito_600SemiBold', fontSize: onboardingType.note, lineHeight: 17, color: sharkWelcome.muted, textAlign: 'center', marginTop: 12 },
  summary: { backgroundColor: sharkWelcome.tint, borderRadius: 28, padding: 28, alignItems: 'center' },
  summaryNumber: { fontFamily: 'Nunito_800ExtraBold', fontSize: onboardingType.hero, lineHeight: 88, color: sharkWelcome.accent },
  summaryUnit: { fontFamily: 'Nunito_700Bold', fontSize: onboardingType.body, color: sharkWelcome.ink, textAlign: 'center' },
  summaryRule: { height: 1, alignSelf: 'stretch', backgroundColor: sharkWelcome.divider, marginVertical: 22 },
  summaryDetail: { fontFamily: 'Nunito_600SemiBold', color: sharkWelcome.muted, textAlign: 'center', fontSize: onboardingType.detail, lineHeight: 22 },
  summaryWidget: { fontFamily: 'Nunito_600SemiBold', fontSize: onboardingType.note, color: sharkWelcome.accent, marginTop: 20 },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 20 },
  footerNote: { ...typography.caption, fontSize: onboardingType.micro, color: sharkWelcome.muted, textAlign: 'center', marginTop: 14 },
  reviewLink: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  reviewLabel: { ...typography.caption, color: sharkWelcome.accent },
})
