import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg'
import { ROOK } from './SparkMascot'

/** Rook's face on its own, for icon sizes. Same drawing as SparkMascot, standing still. */
export function RookMark({ size = 42 }: { size?: number }) {
  return <Svg width={size} height={size} viewBox="20 -4 160 160">
    <Path d="M98 28C84 10 94 2 104 6c-6 5-6 11 1 16 4-14 20-16 26-9-12 0-16 8-17 17z" fill={ROOK.body} />
    <Ellipse cx={100} cy={86} rx={72} ry={64} fill={ROOK.body} />
    <Path d="M100 58C80 30 40 44 40 90c0 32 26 50 60 50s60-18 60-50c0-46-40-60-60-32z" fill={ROOK.belly} />
    {[70, 130].map(x => <G key={x}>
      <Ellipse cx={x} cy={87} rx={12} ry={15} fill={ROOK.ink} />
      <Circle cx={x + 5} cy={80} r={4.5} fill="#FFF" />
    </G>)}
    <G stroke={ROOK.gold} strokeWidth={6} fill="none" strokeLinecap="round">
      <Circle cx={70} cy={88} r={28} /><Circle cx={130} cy={88} r={28} /><Path d="M97 80q3-5 6 0M42 85l-12-5M158 85l12-5" />
    </G>
    <Path d="M80 118q20-22 40 0-20 14-40 0z" fill={ROOK.orange} />
  </Svg>
}
