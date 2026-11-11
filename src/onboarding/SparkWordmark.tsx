import { useEffect, useId } from 'react'
import { Platform, View, useWindowDimensions } from 'react-native'
import Animated, { cancelAnimation, Easing, useAnimatedProps, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import Svg, { Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg'
import { sharkWelcome } from '../theme'

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient)

/** A slow sunlight pass every ten seconds, clipped to the letters themselves. */
export function SparkWordmark({ shine }: { shine: boolean }) {
  const { fontScale } = useWindowDimensions()
  const reducedMotion = useReducedMotion()
  const gradientId = `spark-glint-${useId().replace(/:/g, '')}`
  const position = useSharedValue(-60)
  const gradientProps = useAnimatedProps(() => ({
    x1: position.value,
    x2: position.value + 56,
  }))

  useEffect(() => {
    if (!shine || reducedMotion) return
    position.value = withDelay(180, withRepeat(withSequence(
      withTiming(150, { duration: 2400, easing: Easing.inOut(Easing.quad) }),
      // Reset outside the letters after the pause; each pass starts 10s apart.
      withDelay(7600, withTiming(-60, { duration: 0 })),
    ), -1, false))
    return () => cancelAnimation(position)
  }, [shine, reducedMotion, position])

  return <View testID="spark-wordmark" accessible accessibilityLabel="Spark" accessibilityRole="image"
    style={{ width: 140 * fontScale, height: 44 * fontScale }}>
    <Svg width="100%" height="100%" viewBox="0 0 140 44" accessible={false}>
      <Defs>
        <AnimatedGradient id={gradientId} gradientUnits="userSpaceOnUse"
          y1={0} y2={20} animatedProps={gradientProps}>
          <Stop offset="0" stopColor={sharkWelcome.accent} />
          <Stop offset="0.25" stopColor={sharkWelcome.accent} />
          <Stop offset="0.5" stopColor="#D1C8F5" />
          <Stop offset="0.75" stopColor={sharkWelcome.accent} />
          <Stop offset="1" stopColor={sharkWelcome.accent} />
        </AnimatedGradient>
      </Defs>
      <SvgText x={70} y={35} textAnchor="middle" fontSize={36} letterSpacing={-1}
        fontFamily={Platform.OS === 'ios' ? 'System' : 'Inter_600SemiBold'}
        fontWeight={Platform.OS === 'ios' ? '600' : undefined}
        fill={`url(#${gradientId})`}>Spark</SvgText>
    </Svg>
  </View>
}
