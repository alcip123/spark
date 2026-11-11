import { memo, useEffect } from 'react'
import { Image } from 'react-native'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { LAYERS, ROOK_PLACEMENT } from './sceneAssets'
import { pointOrigin } from './sceneGeometry'
// Production seam: Rive owns internal articulation; the scene owns projection,
// feet position and the floor shadow. Unsupported PNG poses stay honest no-ops.
export type RookPose = 'idle' | 'lookUser' | 'lookGlow' | 'curiousTilt' | 'notice' | 'turnAway' | 'hopForward' | 'land' | 'turnBack' | 'greet' | 'talkIdle'
export const RookCharacter = memo(function RookCharacter({ width, pose, reducedMotion, idleEnabled }: {
  width: number; pose: RookPose; reducedMotion: boolean; idleEnabled: boolean
}) {
  const height = width * ROOK_PLACEMENT.aspect
  const breathe = useSharedValue(1)
  const tilt = useSharedValue(0)
  useEffect(() => {
    cancelAnimation(breathe)
    cancelAnimation(tilt)
    breathe.value = 1
    tilt.value = 0
    if (!idleEnabled || reducedMotion) return
    breathe.value = withRepeat(withSequence(
      withTiming(1.004, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
      withTiming(1, { duration: 3400, easing: Easing.inOut(Easing.sin) }),
      withDelay(1800, withTiming(1, { duration: 1 }))
    ), -1)
    let timer: ReturnType<typeof setTimeout>
    const schedule = () => {
      timer = setTimeout(() => {
        tilt.value = withSequence(withTiming(-0.7, { duration: 800 }), withDelay(450, withTiming(0, { duration: 1100 })))
        schedule()
      }, 9000 + Math.random() * 6000)
    }
    schedule()
    return () => { clearTimeout(timer); cancelAnimation(breathe); cancelAnimation(tilt) }
  }, [idleEnabled, reducedMotion, breathe, tilt])
  useEffect(() => {
    if (reducedMotion || pose !== 'notice') return
    tilt.value = withSequence(withTiming(-1.2, { duration: 140 }), withTiming(0, { duration: 220 }))
  }, [pose, reducedMotion, tilt])
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: tilt.value+'deg' }, { scale: breathe.value }] }))
  return <Animated.View style={[{ width, height, transformOrigin: pointOrigin(width * ROOK_PLACEMENT.anchorX, height * ROOK_PLACEMENT.anchorY) }, style]}>
    <Image source={LAYERS.rook.source} style={{ width, height }} resizeMode="contain" />
  </Animated.View>
})
