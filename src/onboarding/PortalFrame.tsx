import { memo } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { onboarding } from '../theme'
import { type SceneGeometry, pointOrigin, wallScale } from './sceneGeometry'

function arch(x: number, y: number, w: number, h: number) {
  return 'M'+x+','+(y+h)+' V'+(y+w/2)+' A'+w/2+','+w/2+' 0 0 1 '+(x+w)+','+(y+w/2)+' V'+(y+h)+' Z'
}
// Static geometry inside a transformed native view: no animated SVG attributes,
// JS bridge or React state on the frame path. Stroke thickness scales with the wall.
export const PortalFrame = memo(function PortalFrame({ camera, wallOpacity, geometry: g }: {
  camera: SharedValue<number>; wallOpacity: SharedValue<number>; geometry: SceneGeometry
}) {
  const p = g.portal
  const hole = arch(p.left, p.top, p.width, p.height)
  const wall = 'M0,0 H'+g.width+' V'+g.height+' H0 Z '+hole
  const style = useAnimatedStyle(() => ({
    opacity: wallOpacity.value,
    transform: [{ translateY: camera.value * (g.cameraY - p.cy) }, { scale: wallScale(camera.value, g) }],
  }))
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: pointOrigin(p.cx, p.cy) }, style]}>
      <Svg width={g.width} height={g.height}>
        <Path d={wall} fill={onboarding.paper} fillRule="evenodd" />
        <Path d={hole} stroke={onboarding.frame} strokeWidth={20} strokeOpacity={0.055} fill="none" />
        <Path d={hole} stroke={onboarding.frame} strokeWidth={7} fill="none" />
        <Path d={arch(p.left+4,p.top+4,p.width-8,p.height-8)} stroke="#A28B9B" strokeWidth={3} strokeOpacity={0.6} fill="none" />
      </Svg>
    </Animated.View>
  )
})
