import { useMemo } from 'react'
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppleLogo } from '../components/icons/AppleLogo'
import { FacebookLogo } from '../components/icons/FacebookLogo'
import { MailIcon } from '../components/icons/MailIcon'
import { CtaButton } from '../onboarding/CtaButton'
import { onboarding, useTheme, type Theme } from '../theme'
// Authentication remains the existing prototype completion action. This change
// only composes the controls in the room; it does not pretend to implement SSO.
export function SignUpScreen({ onContinue, overScene = false, topInset = 0 }: { onContinue: () => void; overScene?: boolean; topInset?: number }) {
  const theme = useTheme()
  const { colors } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const buttonWidth = Math.min(width-48,420)
  return <ScrollView style={{ position: 'absolute', top: topInset, bottom: 0, left: 0, right: 0, backgroundColor: overScene ? 'transparent' : colors.bg }} contentContainerStyle={{ paddingBottom: insets.bottom+24, alignItems: 'center' }}>
    <Text accessibilityRole="header" style={[styles.heading, { color: overScene ? onboarding.onRoom : colors.textPrimary }]}>Sign in to access all of Spark’s features</Text>
    <View style={styles.buttons}>
      <CtaButton label="Continue with Apple" onPress={onContinue} width={buttonWidth} variant="paper" icon={<AppleLogo size={19} color={onboarding.bubbleText} />} />
      <CtaButton label="Continue with Facebook" onPress={onContinue} width={buttonWidth} variant="paper" icon={<FacebookLogo size={19} color={onboarding.bubbleText} />} />
      <CtaButton label="Continue with Email" onPress={onContinue} width={buttonWidth} variant="paper" icon={<MailIcon size={19} color={onboarding.bubbleText} />} />
    </View>
  </ScrollView>
}
const makeStyles = ({ typography }: Theme) => StyleSheet.create({
  heading: { ...typography.h1, fontSize: 26, lineHeight: 32, textAlign: 'center', maxWidth: 400, paddingHorizontal: 24, marginBottom: 24 },
  buttons: { gap: 12, alignItems: 'center' },
})
