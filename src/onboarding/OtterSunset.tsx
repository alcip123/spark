import { useRef } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { SUN_HOLDS, useHeldPose } from './StopMotionScenery'

// The goals otter scene, in layers (scripts/prepare-otter-sunset.cjs): the
// sun's disc, its rays, then the scene with its sky cleared. The sky itself is
// drawn by the screen, from the top of the screen down to the horizon, so it
// runs on unbroken above the picture. Only the rays move: the same stop-motion
// wiggle as the welcome sun, looping.
const FRONT = require('../../assets/onboarding/otter-front.png')
const DISC = require('../../assets/onboarding/otter-sun-disc.png')
const RAYS = require('../../assets/onboarding/otter-sun-rays.png')
const ART_W = 852, ART_H = 580
const SUN_RECT = { left: 250, top: 0, width: 350, height: 215 }
// The disc's centre inside the sun sprites; the rays turn about it.
const SUN_CENTRE = { x: 176, y: 180 }
// Ray tilts, in degrees: smaller and centred, so the low rays never sink far
// behind the sea. Held for the welcome sun's beats.
const RAY_POSES = [-4, 0, 4] as const

/** Sunset colours, top of the screen to the horizon. */
export const SUNSET = { top: '#F3DCEB', middle: '#FAD0BF', horizon: '#FCB98C' }

// How far the scene may rise above a short slot, in art px: the sky and the top
// rays go behind the header, the disc (top at 86) stays below it. Any more
// shortfall is cropped off the empty sand at the bottom.
const MAX_RISE = 75

/**
 * Where the scene sits in a slot of this size: its top relative to the slot
 * (negative when it rises behind the header), its height, and its horizon's
 * distance from its top.
 */
export function sceneLayout(width: number, slotHeight: number) {
  const k = width / ART_W, height = ART_H * k
  const short = Math.max(0, height - slotHeight)
  return { top: -Math.min(short, MAX_RISE * k), height, horizon: 215 * k }
}
// Room above the slot that the clip box reaches into, more than any header.
const HEADROOM = 400

export function OtterSunset({ width, slotHeight, active, onReady }: {
  width: number; slotHeight: number; active: boolean; onReady: () => void
}) {
  const k = width / ART_W, height = ART_H * k
  const rays = useHeldPose(active, RAY_POSES, SUN_HOLDS, true)
  const loads = useRef(0)
  const loaded = () => { if (++loads.current === 3) onReady() }
  const sun = { position: 'absolute' as const, left: SUN_RECT.left * k, top: SUN_RECT.top * k,
    width: SUN_RECT.width * k, height: SUN_RECT.height * k }

  const { top } = sceneLayout(width, slotHeight)
  // Clipped at the slot's floor only: the box reaches up behind the header, so a
  // rising scene keeps its sky while the bottom sand is cropped.
  return <View pointerEvents="none" style={{ marginTop: -HEADROOM, height: slotHeight + HEADROOM, overflow: 'hidden' }}>
  <View testID="otter-goals-artwork" style={{ width, height, marginTop: HEADROOM + top }}>
    <Image source={DISC} accessible={false} onLoadEnd={loaded} style={sun} />
    <Animated.Image source={RAYS} accessible={false} onLoadEnd={loaded}
      style={[sun, { transformOrigin: [SUN_CENTRE.x * k, SUN_CENTRE.y * k, 0] }, rays]} />
    <Image source={FRONT} accessible={false} onLoadEnd={loaded} style={[StyleSheet.absoluteFill, { width, height }]} />
  </View>
  </View>
}
