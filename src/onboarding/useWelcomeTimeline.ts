import { useCallback, useEffect, useRef } from 'react'
import { Easing, ReduceMotion, cancelAnimation, useAnimatedReaction, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { lightImpact } from './haptics'
import type { RookPose } from './RookCharacter'

export const ENTER_MS = 1720
export const REDUCED_ENTER_MS = 400
const cameraEase = Easing.bezier(0.42, 0, 0.22, 1).factory()
export function segment(t: number, start: number, end: number) {
  'worklet'
  return Math.max(0, Math.min(1, (t - start) / (end - start)))
}
interface Options {
  startInside: boolean; reducedMotion: boolean
  setPose: (pose: RookPose) => void; onArrived: () => void
}
// One UI-thread clock. JS receives discrete cues/completion, never camera ticks.
export function useWelcomeTimeline({ startInside, reducedMotion, setPose, onArrived }: Options) {
  const duration = reducedMotion ? REDUCED_ENTER_MS : ENTER_MS
  const elapsed = useSharedValue(startInside ? duration : 0)
  const playing = useSharedValue(false)
  const started = useRef(startInside)
  const mounted = useRef(true)
  const finish = useCallback(() => {
    if (!mounted.current) return
    lightImpact()
    onArrived()
  }, [onArrived])
  const cue = useCallback((beat: number) => {
    if (!mounted.current) return
    const poses: RookPose[] = ['idle', 'notice', 'hopForward', 'land', 'greet']
    setPose(poses[beat])
  }, [setPose])
  useAnimatedReaction(
    () => !playing.value || reducedMotion ? -1 : elapsed.value < 140 ? 0 : elapsed.value < 260 ? 1 : elapsed.value < 600 ? 2 : elapsed.value < 1530 ? 3 : 4,
    (beat, previous) => { if (beat >= 0 && beat !== previous) scheduleOnRN(cue, beat) },
    [reducedMotion, cue]
  )
  const camera = useDerivedValue(() => reducedMotion ? (elapsed.value >= 170 ? 1 : 0) : cameraEase(segment(elapsed.value, 360, 1490)))
  const headlineOpacity = useDerivedValue(() => reducedMotion ? 1 - camera.value : 1 - segment(elapsed.value, 140, 380))
  const ctaOpacity = useDerivedValue(() => headlineOpacity.value)
  const ctaDrop = useDerivedValue(() => reducedMotion ? 0 : 6 * segment(elapsed.value, 140, 380))
  const rookHop = useDerivedValue(() => {
    if (reducedMotion) return 0
    return -12 * Math.sin(Math.PI * segment(elapsed.value, 260, 600))
  })
  const rookSettle = useDerivedValue(() => reducedMotion ? camera.value : Easing.inOut(Easing.cubic)(segment(elapsed.value, 260, 600)))
  const wallOpacity = useDerivedValue(() => reducedMotion ? 1 - camera.value : 1)
  const veil = useDerivedValue(() => !reducedMotion ? 0 : elapsed.value < 170 ? segment(elapsed.value, 0, 170) : 1 - segment(elapsed.value, 170, REDUCED_ENTER_MS))
  const play = useCallback(() => {
    if (started.current) return
    started.current = true
    playing.value = true
    // Our reduced-motion path is opacity-only; its clock must not be skipped.
    elapsed.value = withTiming(duration, { duration, easing: Easing.linear, reduceMotion: ReduceMotion.Never }, (finished) => {
      playing.value = false
      if (finished) scheduleOnRN(finish)
    })
  }, [duration, elapsed, playing, finish])
  const snapToEnd = useCallback(() => {
    started.current = true
    playing.value = false
    cancelAnimation(elapsed)
    elapsed.value = duration
    setPose('idle')
  }, [duration, elapsed, playing, setPose])
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; playing.value = false; cancelAnimation(elapsed) }
  }, [elapsed, playing])
  return { camera, headlineOpacity, ctaOpacity, ctaDrop, rookHop, rookSettle, wallOpacity, veil, play, snapToEnd }
}
