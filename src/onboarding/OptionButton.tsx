import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated'
import { sharkWelcome } from '../theme'

const DEPTH = 5
const DOWN = { duration: 70, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System }
const UP = { duration: 190, easing: Easing.out(Easing.back(2.2)), reduceMotion: ReduceMotion.System }

/** An answer that sinks onto its edge under the finger and pops back up on release, unless it is `still`. */
export function OptionButton({ label, selected, multiple = false, still = false, radius, onPress, style, faceStyle, children }: {
  label: string; selected: boolean; multiple?: boolean; still?: boolean; radius: number; onPress: () => void
  style?: StyleProp<ViewStyle>; faceStyle?: StyleProp<ViewStyle>; children: ReactNode
}) {
  const press = useSharedValue(0)
  const travel = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }))
  return <Pressable accessibilityRole={multiple ? 'checkbox' : 'radio'} accessibilityLabel={label}
    accessibilityState={{ checked: selected }} aria-checked={selected} onPress={onPress}
    onPressIn={still ? undefined : () => { press.value = withTiming(DEPTH, DOWN) }}
    // A quick tap still goes all the way down before it comes up.
    onPressOut={still ? undefined : () => { press.value = press.value < DEPTH ? withSequence(withTiming(DEPTH, DOWN), withTiming(0, UP)) : withTiming(0, UP) }}
    style={[styles.button, style]}>
    <View style={[styles.edge, { borderRadius: radius }, selected && { backgroundColor: sharkWelcome.accent }]} />
    <Animated.View style={[styles.face, { borderRadius: radius }, faceStyle, selected && styles.selected, travel]}>{children}</Animated.View>
  </Pressable>
}

const styles = StyleSheet.create({
  button: { paddingBottom: DEPTH },
  edge: { position: 'absolute', top: DEPTH, left: 0, right: 0, bottom: 0, backgroundColor: sharkWelcome.borderStrong },
  face: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2,
    borderColor: sharkWelcome.border, backgroundColor: sharkWelcome.background },
  selected: { borderColor: sharkWelcome.accent, backgroundColor: sharkWelcome.tint },
})
