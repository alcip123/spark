import { StyleSheet, Text, View } from 'react-native'
import { onboarding, typography } from '../theme'
// Its stage owns entry AND exit. Text never remounts in the middle of a fade.
export function SpeechBubble({ text, maxWidth }: { text: string; maxWidth: number }) {
  return <View style={[styles.wrap, { maxWidth }]}>
    <View style={styles.tail} />
    <Text style={styles.text} accessibilityRole="header">{text}</Text>
  </View>
}
const styles = StyleSheet.create({
  wrap: { backgroundColor: onboarding.bubble, borderRadius: 24, paddingVertical: 18, paddingHorizontal: 24 },
  text: { ...typography.bodyLg, color: onboarding.bubbleText, textAlign: 'center' },
  tail: { position: 'absolute', top: -6, left: '44%', width: 16, height: 16, borderRadius: 3, backgroundColor: onboarding.bubble, transform: [{ rotate: '45deg' }] },
})
