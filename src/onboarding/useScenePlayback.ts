import { useEffect } from 'react'
import { AppState } from 'react-native'
import { useReducedMotion, type FrameCallback } from 'react-native-reanimated'

/** Only lifecycle events cross JS; all per-frame motion stays on the UI thread. */
export function useScenePlayback(active: boolean, clock: FrameCallback) {
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    const sync = () => clock.setActive(active && !reducedMotion &&
      (AppState.currentState === 'active' || AppState.currentState === null))
    sync()
    const subscription = AppState.addEventListener('change', sync)
    return () => { clock.setActive(false); subscription.remove() }
  }, [active, reducedMotion, clock])
  return reducedMotion
}
