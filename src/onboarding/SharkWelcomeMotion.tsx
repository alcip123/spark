import { useEvent } from 'expo'
import { useVideoPlayer, VideoView } from 'expo-video'
import { useEffect, useState } from 'react'
import { AccessibilityInfo, AppState, Image, StyleSheet, View } from 'react-native'

const MOTION = require('../../assets/onboarding/shark-tree-motion.mp4')
const POSTER = require('../../assets/onboarding/shark-tree-motion-poster.jpg')

type SceneSize = { width: number; height: number }

/** Local, silent scene: the shark moves while the original tree composition stays still. */
export function SharkWelcomeMotion({ width, height }: SceneSize) {
  // Wait for the preference before mounting a decoder, avoiding a flash of motion.
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null)
  useEffect(() => {
    let mounted = true
    let preferenceChanged = false
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      preferenceChanged = true
      setReducedMotion(value)
    })
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (mounted && !preferenceChanged) setReducedMotion(value)
    }).catch(() => { if (mounted && !preferenceChanged) setReducedMotion(true) })
    return () => { mounted = false; subscription.remove() }
  }, [])

  return <View testID="shark-welcome-scene" style={{ width, height }} pointerEvents="none">
    {reducedMotion === false ? <PlayingScene width={width} height={height} /> : <ScenePoster width={width} height={height} />}
  </View>
}

function ScenePoster({ width, height }: SceneSize) {
  // Native Image supplies the asset's intrinsic dimensions unless explicitly
  // overridden. Edge offsets alone leave an 854×850-point poster on iPhone.
  return <Image testID="shark-welcome-poster" source={POSTER} accessible={false}
    resizeMode="contain" style={[styles.layer, { width, height }]} />
}

function PlayingScene({ width, height }: SceneSize) {
  const [firstFrame, setFirstFrame] = useState(false)
  const player = useVideoPlayer(MOTION, instance => {
    instance.muted = true
    instance.loop = true
    instance.audioMixingMode = 'mixWithOthers'
    instance.staysActiveInBackground = false
    instance.keepScreenOnWhilePlaying = false
    instance.allowsExternalPlayback = false
  })
  const { status } = useEvent(player, 'statusChange', { status: player.status })

  useEffect(() => {
    const syncPlayback = () => {
      if (AppState.currentState === 'active') player.play()
      else player.pause()
    }
    syncPlayback()
    const subscription = AppState.addEventListener('change', syncPlayback)
    return () => subscription.remove()
    // useVideoPlayer owns and releases its native decoder on unmount.
  }, [player])

  return <>
    <VideoView testID="shark-welcome-video" player={player} style={[styles.layer, { width, height }]}
      contentFit="contain" nativeControls={false} playsInline
      fullscreenOptions={{ enable: false }} allowsPictureInPicture={false}
      allowsVideoFrameAnalysis={false} surfaceType="textureView"
      onFirstFrameRender={() => setFirstFrame(true)} />
    {(!firstFrame || status === 'error') && <ScenePoster width={width} height={height} />}
  </>
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', top: 0, left: 0 },
})
