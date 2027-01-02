import { useEffect, type ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { useAnimatedStyle, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'
import { ONE_SHOT, TRICKS, facepalmAt, lid, poseAt, resolve, startMotion, staticPose, stepMotion, type MascotAnimation, type Motion, type Pose } from './pose'

export type { MascotAnimation }

// Flat vector penguin on a 200x230 grid. Every movable part is its own layer.
const W = 200, H = 230
export const ROOK = { body: '#5B3A78', wing: '#4C2F68', belly: '#FAF1E2', gold: '#C49A45', bow: '#732B4E',
  orange: '#EE9B3F', beakDark: '#C56F25', ink: '#2A1C36', blush: '#EFA9A0', book: '#3F2456', paper: '#FFF9EC' }
const C = ROOK

function Layer({ pose, move, origin, children }: {
  pose: SharedValue<Pose>; move: (p: Pose) => object; origin?: [number, number]; children: ReactNode
}) {
  const style = useAnimatedStyle(() => move(pose.value))
  return <Animated.View style={[{ position: 'absolute', width: '100%', height: '100%',
    transformOrigin: origin ? `${origin[0] / W * 100}% ${origin[1] / H * 100}%` : '50% 50%' }, style]}>
    {children}
  </Animated.View>
}
const Art = ({ children }: { children: ReactNode }) =>
  <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>{children}</Svg>
const still = () => { 'worklet'; return {} }

// Counted across pages, so the cycle carries on wherever he is tapped next.
let taps = 0

export function SparkMascot({ animation = 'idle', size = 120, active = true, playKey = 0, hintPull, tapKey = 0 }: {
  hintPull?: SharedValue<number>
  animation?: MascotAnimation; size?: number; active?: boolean
  /** Change it to replay the same one-shot animation. */
  playKey?: number | string
  /** Change it to play the next trick, for when the taps land on something else. */
  tapKey?: number
}) {
  const reduced = useReducedMotion()
  const k = size / W
  const state = useSharedValue<MascotAnimation>(animation)
  const t = useSharedValue(0)
  // Seconds since he was last tapped. The trick plays over whatever he was doing, which then resumes.
  const tapped = useSharedValue(Infinity)
  const trick = useSharedValue<MascotAnimation>('tickled')
  const playTrick = () => {
    trick.value = TRICKS[taps++ % TRICKS.length]
    tapped.value = 0
  }
  const pose = useSharedValue<Pose>(reduced ? staticPose(animation) : startMotion(animation).pose)
  const motion = useSharedValue<Motion>(startMotion(animation))

  useEffect(() => {
    state.value = animation
    t.value = 0
    tapped.value = Infinity
    if (reduced) pose.value = staticPose(animation)
  }, [animation, playKey, reduced, pose, state, t, tapped])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (tapKey) playTrick() }, [tapKey])

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    const dt = Math.min(timeSincePreviousFrame ?? 16, 50) / 1000
    t.value += dt
    tapped.value += dt
    const tricking = tapped.value < ONE_SHOT[trick.value]!
    const now = tricking ? trick.value : resolve(state.value, t.value)
    const next = stepMotion(motion.value, now, poseAt(now, tricking ? tapped.value : t.value), dt, Math.random)
    motion.value = next
    pose.value = facepalmAt({ ...next.pose, eye: Math.max(0.06, next.pose.eye * lid(next)) }, hintPull?.value ?? 0)
  }, false)
  useEffect(() => {
    frames.setActive(active && !reduced)
    return () => frames.setActive(false)
  }, [active, reduced, frames])

  return <Pressable style={{ width: size, height: size * H / W }} accessibilityRole="button"
    accessibilityLabel="Rook the penguin" accessibilityHint="Plays a little trick"
    disabled={!active || animation === 'airborne'} onPress={playTrick}>
    <View style={{ flex: 1 }} pointerEvents="none">
    {animation !== 'airborne' && <Layer pose={pose} origin={[100, 218]} move={p => { 'worklet'; return { transform: [{ scale: Math.max(0.35, 1 + Math.min(0, p.y) * 0.014) }] } }}>
      <Art><Ellipse cx={100} cy={218} rx={68} ry={8} fill={C.ink} opacity={0.08} /></Art>
    </Layer>}
    <Layer pose={pose} origin={[100, 120]} move={p => { 'worklet'; return { transform: [{ translateY: Math.min(0, p.y + 3) * k }, { rotate: `${p.flip}deg` }] } }}><Art>
      <Path d="M70 200c-20 0-32 16-22 19h38c10-3 4-19-16-19zM130 200c20 0 32 16 22 19h-38c-10-3-4-19 16-19z" fill={C.orange} />
    </Art></Layer>
    <Layer pose={pose} origin={[100, 120]} move={p => { 'worklet'; return { transform: [{ translateY: Math.min(p.y, 2) * k }, { rotate: `${p.flip}deg` }] } }}>
    <Layer pose={pose} origin={[100, 210]} move={p => { 'worklet'; 
      // Sinking squashes him, rising stretches him; width makes up for height.
      const tall = p.breathe - Math.max(-0.05, Math.min(0.1, p.y > 0 ? p.y * 0.012 : p.y * 0.002))
      return { transform: [{ rotate: `${p.lean}deg` }, { scaleX: 2 - tall }, { scaleY: tall }] }
    }}>
      <Art>
        <Ellipse cx={100} cy={158} rx={66} ry={54} fill={C.body} />
        <Ellipse cx={100} cy={164} rx={50} ry={44} fill={C.belly} />
      </Art>
      <Layer pose={pose} origin={[100, 130]} move={p => { 'worklet'; return { transform: [
        { translateY: 11 * p.facepalm * k }, { rotate: `${p.head}deg` }, { scaleY: 1 - 0.06 * p.facepalm },
      ] } }}>
        <Layer pose={pose} origin={[106, 30]} move={p => { 'worklet'; return { transform: [
          { rotate: `${Math.max(-24, Math.min(24, (p.tuft - p.head - p.lean) * 2))}deg` },
        ] } }}>
          <Art><Path d="M98 28C84 10 94 2 104 6c-6 5-6 11 1 16 4-14 20-16 26-9-12 0-16 8-17 17z" fill={C.body} /></Art>
        </Layer>
        <Art>
          <Ellipse cx={100} cy={86} rx={72} ry={64} fill={C.body} />
        </Art>
        <Layer pose={pose} move={p => { 'worklet'; return { transform: [{ translateX: p.faceX * 0.5 * k }, { translateY: p.faceY * 0.5 * k }] } }}><Art>
          <Path d="M100 58C80 30 40 44 40 90c0 32 26 50 60 50s60-18 60-50c0-46-40-60-60-32z" fill={C.belly} />
          <Ellipse cx={55} cy={115} rx={11} ry={6} fill={C.blush} opacity={0.6} />
          <Ellipse cx={145} cy={115} rx={11} ry={6} fill={C.blush} opacity={0.6} />
        </Art></Layer>
        {[70, 130].map(x => <Layer key={x} pose={pose} origin={[x, 87]} move={p => { 'worklet'; return {
          opacity: 1 - (x > 100 ? Math.max(p.joy, p.wink) : p.joy),
          transform: [{ translateX: (p.lookX + p.faceX) * k }, { translateY: (p.lookY + p.faceY) * k }, { scaleY: p.eye }],
        } }}>
          <Art>
            <Ellipse cx={x} cy={87} rx={12} ry={15} fill={C.ink} />
            <Circle cx={x + 5} cy={80} r={4.5} fill="#FFF" /><Circle cx={x - 4} cy={94} r={2} fill="#FFF" />
          </Art>
        </Layer>)}
        {[58, 118].map(x => <Layer key={x} pose={pose} move={p => { 'worklet'; return {
          opacity: x > 100 ? Math.max(p.joy, p.wink) : p.joy, transform: [{ translateX: p.faceX * k }, { translateY: p.faceY * k }],
        } }}>
          <Art><Path d={`M${x} 92q12-16 24 0`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none" /></Art>
        </Layer>)}
        <Layer pose={pose} move={p => { 'worklet'; return { opacity: Math.min(1, Math.abs(p.brow) / 3), transform: [{ translateX: p.faceX * k }, { translateY: (p.brow + p.faceY) * k }] } }}>
          <Art><Path d="M58 56q12-8 24 0M118 56q12-8 24 0" stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" /></Art>
        </Layer>
        <Layer pose={pose} move={p => { 'worklet'; return { transform: [{ translateX: p.faceX * k }, { translateY: (p.glasses + p.faceY) * k }] } }}>
          <Art><G stroke={C.gold} strokeWidth={4} fill="none" strokeLinecap="round">
            <Circle cx={70} cy={88} r={28} /><Circle cx={130} cy={88} r={28} /><Path d="M97 80q3-5 6 0M42 85l-12-5M158 85l12-5" />
          </G></Art>
        </Layer>
        <Layer pose={pose} move={p => { 'worklet'; return { transform: [{ translateX: p.faceX * 1.5 * k }, { translateY: p.faceY * 1.3 * k }] } }}>
          <Layer pose={pose} origin={[100, 119]} move={p => { 'worklet'; return { transform: [{ translateY: p.beak * 5 * k }, { scaleY: 0.45 + 0.55 * p.beak }] } }}>
            <Art><Path d="M84 119q16 34 32 0z" fill={C.beakDark} /></Art>
          </Layer>
          <Art><Path d="M80 118q20-22 40 0-20 14-40 0z" fill={C.orange} /></Art>
        </Layer>
      </Layer>
      <Art>
        <G fill={C.bow}><Path d="M98 154 66 138q-9 16 0 32zM102 154l32-16q9 16 0 32z" /><Rect x={89} y={144} width={22} height={21} rx={8} /></G>
      </Art>
      <Layer pose={pose} move={p => { 'worklet'; return { opacity: p.book, transform: [{ translateY: (1 - p.book) * 14 * k }] } }}>
        <Art>
          <Path d="M43 155Q71 150 100 163Q129 150 157 155V201Q157 206 152 206Q127 205 100 216Q73 205 48 206Q43 206 43 201Z" fill={C.book} />
          {[false, true].map(left => <G key={String(left)} transform={left ? 'translate(200 0) scale(-1 1)' : undefined}>
            <Path d="M100 162Q122 146 152 149V196Q124 194 100 208Z" fill="#EACB99" />
            <Path d="M100 162Q122 143 148 145V192Q124 191 100 208Z" fill={C.paper} />
            <Path d="M109 164Q123 156 139 155M109 172Q123 164 139 163M109 180Q119 174 131 172" stroke="#D4B683" strokeWidth={2.5} strokeLinecap="round" fill="none" />
          </G>)}
        </Art>
        <Layer pose={pose} origin={[100, 162]} move={p => {
          'worklet'
          const lift = Math.sqrt(Math.max(0, 1 - p.page * p.page))
          return { opacity: Math.min(1, lift * 6), transform: [
            { scaleX: p.page }, { skewY: `${-24 * lift}deg` },
          ] }
        }}>
          <Art>
            <Path d="M100 162Q122 143 148 145V192Q124 191 100 208Z" fill={C.paper} stroke="#EACB99" strokeWidth={1.5} />
          </Art>
        </Layer>
        <Art>
          <Path d="M44 161Q70 158 100 173Q130 158 156 161V201Q129 200 100 212Q71 200 44 201Z" fill="#277878" />
          <Path d="M47 165Q72 163 100 177Q128 163 153 165" fill="none" stroke="#72B8A7" strokeWidth={3} />
          <Path d="M95 171L105 171V211L100 214L95 211Z" fill="#195454" />
          <Path d="M123 174Q125 183 133 184Q125 186 123 195Q121 186 113 185Q121 183 123 174" fill="#FFDA80" />
          <Path d="M76 164L84 166V186L80 181L76 184Z" fill="#E97857" />
        </Art>
      </Layer>
      <Layer pose={pose} origin={[42, 138]} move={p => { 'worklet'; return { transform: [{ rotate: `${p.wingL}deg` }, { scaleY: 1 + 0.5 * p.hide }] } }}>
        <Art><Path d="M50 126C22 130 8 168 16 190c3 9 14 8 20 0 14-17 30-42 14-64z" fill={C.wing} /></Art>
      </Layer>
      <Layer pose={pose} origin={[158, 138]} move={p => { 'worklet'; return { transform: [
        { rotate: `${p.wingR}deg` }, { scaleY: 1 + 0.5 * Math.max(p.facepalm, p.hide) },
      ] } }}>
        <Art><Path d="M150 126c28 4 42 42 34 64-3 9-14 8-20 0-14-17-30-42-14-64z" fill={C.wing} /></Art>
        <Layer pose={pose} origin={[172, 172]} move={p => { 'worklet'; return { opacity: p.watch, transform: [{ rotate: '-58deg' }, { scale: 0.4 + 0.6 * p.watch }] } }}>
          <Art>
            <Path d="M172 154v36" stroke={C.gold} strokeWidth={9} strokeLinecap="round" />
            <Circle cx={172} cy={172} r={15} fill={C.paper} stroke={C.gold} strokeWidth={5} />
            <Path d="M172 163v9l6 4" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Art>
        </Layer>
      </Layer>
    </Layer>
    </Layer>
  </View></Pressable>
}
