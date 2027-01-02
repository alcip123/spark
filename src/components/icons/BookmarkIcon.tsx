import { useId } from 'react'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { sparkGradient } from '../../theme'

export function BookmarkIcon({ size = 24, color, filled = false, gradient = false }: { size?: number; color: string; filled?: boolean; gradient?: boolean }) {
  const gradientId = 'bookmark-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const ink = gradient ? `url(#${gradientId})` : color
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {gradient && <Defs>
      <LinearGradient id={gradientId} x1="10%" y1="90%" x2="90%" y2="10%">
        <Stop offset="0" stopColor={sparkGradient[0]} />
        <Stop offset="0.5" stopColor={sparkGradient[1]} />
        <Stop offset="1" stopColor={sparkGradient[2]} />
      </LinearGradient>
    </Defs>}
    <Path d="M7 4.5h10a1 1 0 0 1 1 1v15l-6-4-6 4v-15a1 1 0 0 1 1-1Z" stroke={ink} strokeWidth={1.6} strokeLinejoin="round" fill={filled ? ink : 'none'} />
  </Svg>
}
