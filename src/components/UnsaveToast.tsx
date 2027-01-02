import { useCallback, useEffect, useState } from 'react'
import { AccessibilityInfo, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import Animated, { cancelAnimation, Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { useTheme } from '../theme'
import { useSaveNoticeStyles } from './saveNoticeStyles'

// A single continuous, UV-printed 3D sheet. See assets/unsave-paper.md for the
// reproducible cloth simulation and render. No live physics / React frame loop.
const PAPER_DARK = require('../../assets/unsave-paper-atlas-dark.png')
const PAPER_LIGHT = require('../../assets/unsave-paper-atlas.png')
const FRAME_WIDTH = 256
const FRAME_HEIGHT = 96
const COLUMNS = 8
const ROWS = 14
const FOLD_FRAMES = 60
const FALL_FRAMES = 48
const FOLD_START = 320
const FOLD_DURATION = 1000
const RELEASE_AT = FOLD_START + FOLD_DURATION
const GRAVITY = 3200 // points / second²
const STILL_DURATION = 1400
const BANNER_WIDTH = 230
const BANNER_HEIGHT = 52 + 2 * StyleSheet.hairlineWidth
const HANDOFF_DURATION = 70

// Isolated beta: unsaving is immediate in the store, independent of this effect.
export function UnsaveToast() {
  const PAPER = useTheme().scheme === 'dark' ? PAPER_DARK : PAPER_LIGHT
  const saveNoticeStyles = useSaveNoticeStyles()
  const { height, width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  const [assetFailed, setAssetFailed] = useState(false)
  const [finished, setFinished] = useState(false)
  const still = reduced || assetFailed
  const entry = useSharedValue(0)
  const elapsed = useSharedValue(0)
  const fit = Math.min(1, Math.max(0.5, (width - 76) / FRAME_WIDTH))
  const fallDuration = Math.sqrt(2 * (height + FRAME_HEIGHT) / GRAVITY) * 1000
  const duration = RELEASE_AT + fallDuration
  const dismiss = useCallback(() => setFinished(true), [])

  const play = useCallback(() => {
    elapsed.value = 0
    // Linear time, not linear motion: entry eases out; the drop accelerates.
    elapsed.value = withTiming(duration, { duration, easing: Easing.linear, reduceMotion: ReduceMotion.Never }, done => {
      if (done) scheduleOnRN(dismiss)
    })
  }, [dismiss, duration, elapsed])

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility('Fact removed from saved')
    // Native text and the same entrance as SaveToast begin on mount. Image
    // decoding can delay the crumple, never the confirmation message.
    entry.value = withTiming(1, { duration: reduced ? 0 : 220, easing: Easing.out(Easing.cubic) })
    if (still) {
      elapsed.value = withTiming(STILL_DURATION, {
        duration: STILL_DURATION,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.Never,
      }, done => {
        if (done) scheduleOnRN(dismiss)
      })
    }
    return () => { cancelAnimation(entry); cancelAnimation(elapsed) }
  }, [dismiss, elapsed, entry, reduced, still])

  const entrance = useAnimatedStyle(() => ({
    opacity: entry.value,
    transform: [{ translateY: reduced ? 0 : (1 - entry.value) * -(insets.top + 100) }, { scale: fit }],
  }))

  const bannerVisibility = useAnimatedStyle(() => ({
    opacity: still
      ? Math.max(0, Math.min(1, (STILL_DURATION - elapsed.value) / 180))
      : 1 - Math.max(0, Math.min(1, (elapsed.value - FOLD_START) / HANDOFF_DURATION)),
  }))

  const travel = useAnimatedStyle(() => {
    const t = elapsed.value
    const fold = Math.max(0, Math.min(1, (t - FOLD_START) / FOLD_DURATION))
    const seconds = Math.max(0, (t - RELEASE_AT) / 1000)
    return {
      opacity: still || t >= duration ? 0 : Math.max(0, Math.min(1, (t - FOLD_START) / HANDOFF_DURATION)),
      transform: [
        { translateY: 0.5 * GRAVITY * seconds * seconds },
        { translateX: -28 * seconds + 7 * Math.sin(seconds * 3) },
        { rotate: `${-3 * fold - 34 * seconds}deg` },
        { scaleY: BANNER_HEIGHT / 54 },
      ],
    }
  })

  const atlas = useAnimatedStyle(() => {
    const t = elapsed.value
    const frame = t < RELEASE_AT
      ? Math.max(0, Math.min(FOLD_FRAMES - 1, Math.floor((t - FOLD_START) / FOLD_DURATION * FOLD_FRAMES)))
      : FOLD_FRAMES + Math.min(FALL_FRAMES - 1, Math.floor((t - RELEASE_AT) / fallDuration * FALL_FRAMES))
    return {
      transform: [
        { translateX: -(frame % COLUMNS) * FRAME_WIDTH },
        { translateY: -Math.floor(frame / COLUMNS) * FRAME_HEIGHT },
      ],
    }
  })

  // Release the large image layer after the ball leaves the viewport.
  if (finished) return null

  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[saveNoticeStyles.position, styles.position, { top: insets.top + 12 - (FRAME_HEIGHT - BANNER_HEIGHT) / 2 }]}>
      <Animated.View testID="unsave-paper" style={[styles.stage, entrance]}>
        <Animated.View testID="unsave-banner" style={[saveNoticeStyles.banner, styles.banner, bannerVisibility]}>
          <Text style={saveNoticeStyles.message}>Removed from saved</Text>
        </Animated.View>
        {!still && <Animated.View style={[styles.paperClip, travel]}>
          <Animated.Image
            testID="unsave-paper-atlas"
            source={PAPER}
            style={[styles.atlas, atlas]}
            resizeMode="stretch"
            resizeMethod="none"
            fadeDuration={0}
            onLoad={play}
            onError={() => setAssetFailed(true)}
          />
        </Animated.View>}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  position: { zIndex: 11 },
  stage: { width: FRAME_WIDTH, height: FRAME_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  paperClip: { position: 'absolute', top: 0, left: 0, width: FRAME_WIDTH, height: FRAME_HEIGHT, overflow: 'hidden' },
  atlas: { position: 'absolute', top: 0, left: 0, width: FRAME_WIDTH * COLUMNS, height: FRAME_HEIGHT * ROWS },
  banner: { width: BANNER_WIDTH, height: BANNER_HEIGHT, justifyContent: 'center' },
})
