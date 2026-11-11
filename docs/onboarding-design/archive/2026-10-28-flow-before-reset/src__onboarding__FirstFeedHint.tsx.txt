import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { PressableScale } from '../components/PressableScale'
import { ArrowLeftIcon } from '../components/icons/ArrowLeftIcon'
import { colors, typography } from '../theme'

export function FirstFeedHint({ top, left, onDismiss }: { top: number; left: number; onDismiss: () => void }) {
  return <Animated.View testID="first-feed-hint" entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)} style={[styles.hint, { top, left }]}>
    <View accessible={false} style={styles.arrow}><ArrowLeftIcon size={18} color={colors.accentText} /></View>
    <Text style={styles.text}>Swipe up for your next Spark</Text>
    <PressableScale onPress={onDismiss} pressedScale={0.96} accessibilityRole="button" accessibilityLabel="Dismiss swipe tip" style={styles.close}>
      <Svg width={13} height={13} viewBox="0 0 16 16"><Path d="m4 4 8 8M12 4l-8 8" stroke={colors.textSecondary} strokeWidth={1.6} strokeLinecap="round" /></Svg>
    </PressableScale>
  </Animated.View>
}

const styles = StyleSheet.create({
  hint: { position: 'absolute', right: 24, maxWidth: 390, zIndex: 2, backgroundColor: colors.bgAlt, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, borderRadius: 18, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 7 },
  arrow: { transform: [{ rotate: '90deg' }] },
  text: { ...typography.caption, fontSize: 12, lineHeight: 17, flex: 1, color: colors.textSecondary },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
})
