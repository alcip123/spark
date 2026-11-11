import * as Haptics from 'expo-haptics'
import type { ReactNode } from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { colors, radii, spacing, typography } from '../theme'

interface PopButtonProps {
  label: string
  onPress: () => void
  disabled?: boolean
  accessibilityLabel?: string
  // Leading glyph (brand logo or icon), pinned to the left edge with the
  // label centered in the button — the standard SSO-button layout (Apple's
  // own "Sign in with Apple" button does the same), not shifted by the icon.
  icon?: ReactNode
  backgroundColor?: string
  pressedBackgroundColor?: string
  textColor?: string
  pressedTextColor?: string
  disabledBackgroundColor?: string
  disabledTextColor?: string
  labelSize?: number
  // Auto-width/self-centered (Screen 1's CTA) by default; true stretches to
  // fill the available width for stacked button lists (Screen 2's sign-in).
  fullWidth?: boolean
}

// A new bolder pattern (deliberately outside the app's usual soft-shadow,
// no-heavy-outline system): thick black border, hard unblurred offset
// shadow, bold black label. The shadow is a solid Rect behind the button
// rather than a native shadow prop — RN shadow/elevation can't produce a
// crisp unblurred edge consistently across iOS/Android/web, so a duplicate
// shape offset behind is the reliable way to get a true "pop" shadow
// everywhere. Introduced for the new onboarding flow; intended to become the
// app's new shared primary-button pattern, not a one-off.
const SHADOW_OFFSET = 5
const BORDER_WIDTH = 2.5

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

// Direct vertical travel: no sideways shift, spring or overshoot.
const PRESS_IN = { duration: 80, easing: Easing.linear, reduceMotion: ReduceMotion.System }
const RELEASE = { duration: 100, easing: Easing.linear, reduceMotion: ReduceMotion.System }

export function PopButton({
  label,
  onPress,
  disabled = false,
  accessibilityLabel,
  icon,
  backgroundColor = colors.accentPrimary,
  pressedBackgroundColor = backgroundColor,
  textColor = '#000000',
  pressedTextColor = textColor,
  disabledBackgroundColor = '#757575',
  disabledTextColor = '#DDDDDD',
  labelSize = 17,
  fullWidth = false,
}: PopButtonProps) {
  const press = useSharedValue(0)
  const held = useSharedValue(false)

  const style = useAnimatedStyle(() => ({
    backgroundColor: disabled ? disabledBackgroundColor : held.value ? pressedBackgroundColor : backgroundColor,
    transform: [{ translateY: press.value }],
  }))
  const labelStyle = useAnimatedStyle(() => ({
    color: disabled ? disabledTextColor : held.value ? pressedTextColor : textColor,
  }))

  function handlePressIn() {
    held.value = true
    press.value = withTiming(SHADOW_OFFSET, PRESS_IN)
    // Haptics has no web implementation; guard rather than let it reject.
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
  }

  function handlePressOut() {
    held.value = false
    press.value = withTiming(0, RELEASE)
  }

  return (
    <View style={[styles.wrap, fullWidth && styles.fullWidth]}>
      <View style={styles.shadow} />
      <AnimatedPressable
        onPress={onPress}
        disabled={disabled}
        accessibilityState={{ disabled }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        style={[styles.button, { backgroundColor }, style]}
      >
        {icon && <View style={styles.iconSlot}>{icon}</View>}
        <Animated.Text style={[styles.label, { fontSize: labelSize }, labelStyle]}>{label}</Animated.Text>
      </AnimatedPressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    position: 'relative',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  shadow: {
    position: 'absolute',
    top: SHADOW_OFFSET,
    left: 0,
    right: 0,
    bottom: -SHADOW_OFFSET,
    backgroundColor: '#000000',
    borderRadius: radii.pill,
  },
  button: {
    borderRadius: radii.pill,
    borderWidth: BORDER_WIDTH,
    borderColor: '#000000',
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Absolute, not inline — keeps the label truly centered in the button
  // regardless of icon width, matching the standard SSO-button convention.
  iconSlot: {
    position: 'absolute',
    left: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.h2,
    fontSize: 17,
    fontWeight: '700',
  },
})
