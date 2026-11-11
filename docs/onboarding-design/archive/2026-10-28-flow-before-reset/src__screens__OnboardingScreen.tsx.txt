import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CategoryPicker } from '../components/CategoryPicker'
import { CtaButton } from '../onboarding/CtaButton'
import { useFeedStore } from '../store/feedStore'
import { onboarding, typography } from '../theme'
const MIN_CATEGORIES = 3
export function OnboardingScreen({ topInset, onContinue }: { topInset: number; onContinue: () => void }) {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const savedCategories = useFeedStore(s => s.preferredCategories)
  const setPreferredCategories = useFeedStore(s => s.setPreferredCategories)
  const [selected, setSelected] = useState<string[]>(savedCategories)
  const canContinue = selected.length >= MIN_CATEGORIES
  function toggle(slug: string) { setSelected(prev => prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]) }
  function handleContinue() {
    if (!canContinue) return
    setPreferredCategories(selected)
    onContinue()
  }
  return <View style={[styles.page, { paddingTop: topInset }]}>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator>
      <Text style={styles.heading} accessibilityRole="header">What are you curious about?</Text>
      <Text style={styles.subline}>Pick at least three. There’s always more to discover.</Text>
      <CategoryPicker selected={selected} onToggle={toggle} overScene />
    </ScrollView>
    <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: insets.bottom + 24 }}>
      <CtaButton label={canContinue ? 'Continue' : 'Pick '+(MIN_CATEGORIES-selected.length)+' more'} width={Math.min(width-48,420)} onPress={handleContinue} disabled={!canContinue} arrow={canContinue} />
    </View>
  </View>
}
const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 24 },
  scroll: { flex: 1, width: '100%', maxWidth: 460, alignSelf: 'center' },
  content: { paddingBottom: 12 },
  heading: { ...typography.h1, fontSize: 26, lineHeight: 32, textAlign: 'center', color: onboarding.onRoom, marginBottom: 8 },
  subline: { ...typography.body, textAlign: 'center', color: onboarding.onRoom, opacity: 0.9, marginBottom: 20 },
})
