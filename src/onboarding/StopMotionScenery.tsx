import { memo } from 'react'
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue } from 'react-native-reanimated'
import { useScenePlayback } from './useScenePlayback'

const SUN = require('../../assets/onboarding/sun-concept-v1.png')
const PLANT = require('../../assets/onboarding/compiled/plant.png')
export const SUN_POSES = [0, 6, 12] as const
export const SUN_HOLDS = [120, 160, 210, 280, 520] as const
const PLANT_POSES = [0, -4, 0, 4] as const
const PLANT_HOLDS = [380] as const

export function useHeldPose(active: boolean, poses: readonly number[], holds: readonly number[], randomize: boolean) {
  const angle = useSharedValue(0)
  const index = useSharedValue(0)
  const nextAt = useSharedValue(0)
  const clock = useFrameCallback(info => {
    if (info.timeSincePreviousFrame === null) {
      nextAt.value = info.timestamp + holds[Math.floor(Math.random() * holds.length)]
      return
    }
    if (info.timestamp < nextAt.value) return
    const step = randomize ? 1 + Math.floor(Math.random() * (poses.length - 1)) : 1
    index.value = (index.value + step) % poses.length
    angle.value = poses[index.value]
    nextAt.value = info.timestamp + holds[Math.floor(Math.random() * holds.length)]
  }, false)
  const reducedMotion = useScenePlayback(active, clock)
  return useAnimatedStyle(() => ({
    transform: [{ rotate: `${active && !reducedMotion ? angle.value : 0}deg` }],
  }))
}

type SceneryProps = { width: number; height: number; active: boolean; onReady: () => void }

export const StopMotionSun = memo(function StopMotionSun({ width, height, active, onReady }: SceneryProps) {
  const motion = useHeldPose(active, SUN_POSES, SUN_HOLDS, true)
  return <Animated.Image testID="shark-welcome-sun" source={SUN} accessible={false} pointerEvents="none"
    onLoadEnd={onReady} resizeMode="contain"
    style={[{ position: 'absolute', top: -height * 0.055, left: width * 0.025,
      width: width * 0.32, height: width * 0.32, transformOrigin: '50% 32%' }, motion]} />
})

export const StopMotionPlant = memo(function StopMotionPlant({ width, height, active, onReady }: SceneryProps) {
  const motion = useHeldPose(active, PLANT_POSES, PLANT_HOLDS, false)
  const sx = width / 853
  const sy = height / 850
  // Same soil pivot (744,241), relative to the sprite's (674,25) origin.
  return <Animated.Image testID="plant-stop-motion-pose" source={PLANT} accessible={false} pointerEvents="none"
    onLoadEnd={onReady} resizeMode="stretch"
    style={[{ position: 'absolute', left: 674 * sx, top: 25 * sy,
      width: 138 * sx, height: 218 * sy, transformOrigin: [70 * sx, 216 * sy, 0] }, motion]} />
})
