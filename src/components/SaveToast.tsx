import { useEffect, useState } from 'react'
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sparkGradient } from '../theme'
import { useSaveNoticeStyles } from './saveNoticeStyles'

export function SaveToast({ folder, onChangeFolder }: { folder: string; onChangeFolder: () => void }) {
  const saveNoticeStyles = useSaveNoticeStyles()
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  const progress = useSharedValue(0)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    progress.value = withTiming(1, { duration: reduced ? 0 : 220, easing: Easing.out(Easing.cubic) })
    AccessibilityInfo.announceForAccessibility(`Saved to ${folder}`)
    const dismiss = setTimeout(() => {
      progress.value = withTiming(0, { duration: reduced ? 0 : 180 })
      setHidden(true)
    }, 4000)
    return () => clearTimeout(dismiss)
  }, [folder, progress, reduced])
  const motion = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: reduced ? 0 : (1 - progress.value) * -(insets.top + 100) }],
  }))
  return <View pointerEvents={hidden ? 'none' : 'box-none'} accessibilityElementsHidden={hidden} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'} style={[saveNoticeStyles.position, { top: insets.top + 12 }]}>
    <Animated.View style={[saveNoticeStyles.banner, motion]}>
      <Text style={saveNoticeStyles.message}>Saved to</Text>
      <Pressable onPress={onChangeFolder} accessibilityRole="button" accessibilityLabel={`Change collection from ${folder}`} style={styles.folderButton}>
        <Text style={[saveNoticeStyles.message, styles.folder]}>{folder}</Text>
      </Pressable>
    </Animated.View>
  </View>
}

const styles = StyleSheet.create({
  folderButton: { minHeight: 44, flexShrink: 1, justifyContent: 'center', paddingHorizontal: 6 },
  folder: { color: sparkGradient[1], fontFamily: 'Inter_600SemiBold' },
})
