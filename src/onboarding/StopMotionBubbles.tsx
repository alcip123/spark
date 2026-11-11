import { memo, useCallback, useRef } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue } from 'react-native-reanimated'
import { useScenePlayback } from './useScenePlayback'

const BUBBLES = [
  { x: 133, y: 356, radius: 7, rise: 48, source: require('../../assets/onboarding/compiled/bubble-133.png') },
  { x: 532, y: 364, radius: 5, rise: 54, source: require('../../assets/onboarding/compiled/bubble-532.png') },
  { x: 573, y: 388, radius: 9, rise: 76, source: require('../../assets/onboarding/compiled/bubble-573.png') },
  { x: 102, y: 409, radius: 5, rise: 88, source: require('../../assets/onboarding/compiled/bubble-102.png') },
  { x: 718, y: 560, radius: 4, rise: 30, source: require('../../assets/onboarding/compiled/bubble-718.png') },
  { x: 706, y: 602, radius: 7, rise: 44, source: require('../../assets/onboarding/compiled/bubble-706.png') },
  { x: 720, y: 652, radius: 6, rise: 64, source: require('../../assets/onboarding/compiled/bubble-720.png') },
  { x: 230, y: 659, radius: 5, rise: 38, source: require('../../assets/onboarding/compiled/bubble-230.png') },
] as const

const RisingBubble = memo(function RisingBubble({ bubble, active, sx, sy, onReady }: {
  bubble: typeof BUBBLES[number]; active: boolean; sx: number; sy: number; onReady: (id: number) => void
}) {
  const distance = useSharedValue(0)
  const drift = useSharedValue(0)
  const nextAt = useSharedValue(0)
  const clock = useFrameCallback(info => {
    if (info.timeSincePreviousFrame === null) {
      nextAt.value = info.timestamp + 500 + Math.random() * 2700
      return
    }
    if (info.timestamp < nextAt.value) return
    distance.value = distance.value >= bubble.rise ? 0 : Math.min(bubble.rise, distance.value + 3 + Math.random() * 4)
    drift.value = Math.round(Math.random() * 4 - 2)
    nextAt.value = info.timestamp + (distance.value >= bubble.rise
      ? 1600 + Math.random() * 2800 : 160 + Math.random() * 260)
  }, false)
  const reducedMotion = useScenePlayback(active, clock)
  const motion = useAnimatedStyle(() => {
    const moving = active && !reducedMotion
    return {
      opacity: moving ? Math.max(0, Math.min(1, (bubble.rise - distance.value) / 16)) : 1,
      transform: [{ translateX: moving ? drift.value * sx : 0 }, { translateY: moving ? -distance.value * sy : 0 }],
    }
  })
  return <Animated.Image testID={`rising-bubble-${bubble.x}`} source={bubble.source}
    accessible={false} pointerEvents="none" onLoadEnd={() => onReady(bubble.x)} resizeMode="stretch"
    style={[{ position: 'absolute', left: (bubble.x - bubble.radius) * sx, top: (bubble.y - bubble.radius) * sy,
      width: bubble.radius * 2 * sx, height: bubble.radius * 2 * sy }, motion]} />
})

export const StopMotionBubbles = memo(function StopMotionBubbles({ width, height, active, onReady }: {
  width: number; height: number; active: boolean; onReady: () => void
}) {
  const loaded = useRef(new Set<number>())
  const settle = useCallback((id: number) => {
    if (loaded.current.has(id)) return
    loaded.current.add(id)
    if (loaded.current.size === BUBBLES.length) onReady()
  }, [onReady])
  return <View testID="shark-welcome-bubbles" pointerEvents="none"
    style={{ position: 'absolute', top: 0, left: 0, width, height }}>
    {BUBBLES.map(bubble => <RisingBubble key={bubble.x} bubble={bubble} active={active}
      sx={width / 853} sy={height / 850} onReady={settle} />)}
  </View>
})
