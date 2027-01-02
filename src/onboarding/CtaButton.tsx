import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { onboarding, onboardingType, typography } from '../theme'
import { lightImpact } from './haptics'
interface Props {
  label: string; onPress: () => void; width: number; height?: number
  arrow?: boolean; accessibilityLabel?: string; disabled?: boolean; haptic?: boolean
  icon?: ReactNode; variant?: 'plum' | 'paper'
}
const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
export function CtaButton({ label, onPress, width, height = 58, arrow = false, accessibilityLabel, disabled = false, haptic = false, icon, variant = 'plum' }: Props) {
  const pressed = useSharedValue(0)
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.02 * pressed.value }] }))
  const paper = variant === 'paper'
  return <AnimatedPressable
    disabled={disabled}
    onPress={() => { if (haptic) lightImpact(); onPress() }}
    onPressIn={() => { pressed.value = withTiming(1, { duration: 90, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System }) }}
    onPressOut={() => { pressed.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System }) }}
    accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ disabled }}
    style={[styles.button, { width, minHeight: height, backgroundColor: paper ? onboarding.bubble : onboarding.buttonFill, opacity: disabled ? 0.5 : 1 }, style]}>
    {icon && <View style={styles.icon}>{icon}</View>}
    <Text style={[styles.label, { color: paper ? onboarding.bubbleText : onboarding.buttonText }]}>{label}</Text>
    {arrow && <Text accessible={false} style={[styles.arrow, { color: paper ? onboarding.bubbleText : onboarding.buttonText }]}>→</Text>}
  </AnimatedPressable>
}
const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 24, paddingVertical: 16, paddingHorizontal: 28, boxShadow: '0px 4px 14px rgba(40, 22, 54, 0.14)' },
  label: { ...typography.h2, fontSize: onboardingType.labelLg, lineHeight: 23, textAlign: 'center', flexShrink: 1 },
  arrow: { ...typography.body, fontSize: onboardingType.lead, opacity: 0.7 },
  icon: { width: 22, alignItems: 'center', marginRight: 4 },
})
