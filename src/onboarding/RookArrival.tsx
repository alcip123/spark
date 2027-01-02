import { useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { SparkMascot, type MascotAnimation } from '../mascot/SparkMascot'
import type { RookSpot } from '../store/uiStore'

const STAND = 800
const NOTICE = 550
const CROUCH = 170
const AIR = 760
const JUMP_AT = STAND + NOTICE
const LANDED_AT = JUMP_AT + CROUCH + AIR
const BUTTON = 58

/** After onboarding: Rook stands over the feed where he was, notices the Spark button, and jumps into it. */
export function RookArrival({ from, target, onLanded }: {
  from: RookSpot; target: RefObject<ComponentRef<typeof View> | null>; onLanded: () => void
}) {
  const reduced = useReducedMotion()
  const [animation, setAnimation] = useState<MascotAnimation>('idle')
  const clock = useSharedValue(0)
  const dx = useSharedValue(0)
  const dy = useSharedValue(0)
  const landed = useRef(onLanded)
  landed.current = onLanded
  const { x, y, size } = from
  const tall = size * 230 / 200
  useEffect(() => {
    if (reduced) return landed.current()
    const timers = [
      setTimeout(() => setAnimation('surprised'), STAND),
      setTimeout(() => {
        // Measured at the last moment, so the dock has settled.
        target.current?.measureInWindow((bx, by, w, h) => {
          dx.value = bx + w / 2 - (x + size / 2)
          dy.value = by + h / 2 - (y + tall / 2)
        })
        clock.value = withTiming(CROUCH + AIR, { duration: CROUCH + AIR, easing: Easing.linear })
      }, JUMP_AT),
      setTimeout(() => setAnimation('airborne'), JUMP_AT + CROUCH),
      setTimeout(() => landed.current(), LANDED_AT),
    ]
    return () => { timers.forEach(clearTimeout); cancelAnimation(clock) }
  }, [reduced, target, x, y, size, tall, clock, dx, dy])
  const motion = useAnimatedStyle(() => {
    const crouch = Math.sin(Math.PI * Math.min(1, clock.value / CROUCH))
    const u = Math.max(0, Math.min(1, (clock.value - CROUCH) / AIR))
    const shrink = 1 - (1 - BUTTON * 0.72 / size) * u * u
    return {
      opacity: Math.min(1, (1 - u) * 12),
      transform: [
        // Up and over, then down: a thrown-ball arc that peaks a quarter of the way along.
        { translateX: dx.value * u }, { translateY: dy.value * (2 * u * u - u) + crouch * 8 },
        { rotate: `${360 * u * u * (3 - 2 * u)}deg` },
        { scaleX: shrink * (1 + crouch * 0.1) }, { scaleY: shrink * (1 - crouch * 0.14) },
      ],
    }
  })
  return <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Animated.View style={[{ position: 'absolute', left: x, top: y }, motion]}>
      <SparkMascot animation={animation} size={size} />
    </Animated.View>
  </View>
}
