import { StyleSheet, View } from 'react-native'
import { PopButton } from '../components/PopButton'
import { sharkWelcome } from '../theme'

export function OnboardingFooter({ label, onPress }: { label: string; onPress: () => void }) {
  return <View style={styles.footer}>
    <PopButton label={label} onPress={onPress} fullWidth
      backgroundColor={sharkWelcome.accent} pressedBackgroundColor={sharkWelcome.disabled}
      textColor={sharkWelcome.onAccent} pressedTextColor={sharkWelcome.onDisabled} labelSize={24} />
  </View>
}

const styles = StyleSheet.create({
  footer: { width: '100%', maxWidth: 568, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 24 },
})
