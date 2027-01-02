import { useId } from 'react'
import Svg, { ClipPath, Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { sparkGradient } from '../../theme'

interface HeartIconProps {
  size?: number
  color: string
  filled?: boolean
}

const HEART_PATH =
  'M12 21C9.5 18.8 4.7 15.2 3.6 12.4C1.4 7 4.8 3 7.8 3C9.8 3 11.2 4.2 12 5.7C12.8 4.2 14.2 3 16.2 3C19.2 3 22.6 7 20.4 12.4C19.3 15.2 14.5 18.8 12 21Z'

// A rounded heart, single stroke or filled — matches the app's rounded-cap
// stroke language rather than the unicode ♡/♥︎ glyphs it replaces.
export function HeartIcon({ size = 24, color, filled = false }: HeartIconProps) {
  const gradientId = 'heart-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Defs>
        <ClipPath id={`${gradientId}-outline`}><Path d={HEART_PATH} /></ClipPath>
        <LinearGradient id={gradientId} x1="10%" y1="90%" x2="90%" y2="10%">
          <Stop offset="0" stopColor={sparkGradient[0]} />
          <Stop offset="0.5" stopColor={sparkGradient[1]} />
          <Stop offset="1" stopColor={sparkGradient[2]} />
        </LinearGradient>
      </Defs>
      <Path
        d={HEART_PATH}
        stroke={filled ? 'none' : color}
        // Clip the outline inward so both states have identical silhouettes.
        strokeWidth={3.2}
        clipPath={filled ? undefined : `url(#${gradientId}-outline)`}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={filled ? `url(#${gradientId})` : 'none'}
      />
    </Svg>
  )
}
