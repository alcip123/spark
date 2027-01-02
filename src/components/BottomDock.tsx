import { useId, useRef, type ComponentRef, type ReactElement, type RefObject, useMemo } from 'react'
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg'
import { StyleSheet, View } from 'react-native'
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DOCK_PILL_BOTTOM_MARGIN, DOCK_PILL_HEIGHT } from '../constants/layout'
import type { Tab } from '../store/uiStore'
import { radii, spacing, useTheme, type Theme, sparkGradient } from '../theme'
import { GlassSurface } from './GlassSurface'
import { PressableScale } from './PressableScale'
import { DiscoverIcon } from './icons/DiscoverIcon'
import { ProfileIcon } from './icons/ProfileIcon'
import { SparkMark } from './icons/SparkMark'
import { RookMark } from '../mascot/RookMark'

const TABS: { tab: Tab; label: string; size?: number; Icon: (props: { size?: number; color: string }) => ReactElement }[] = [
  // Discover renders larger than its siblings (30pt vs 24pt) to anchor it as
  // the dock's primary tab — same size value feeds both active and inactive
  // renders, so the two states can't visibly drift apart.
  { tab: 'home', label: 'Discover', size: 30, Icon: DiscoverIcon },
  // Scaled with the 44pt -> 58pt Dive Deeper button so the mark keeps the
  // same proportion inside its circle.
  { tab: 'diveDeeper', label: 'Dive Deeper', size: 34, Icon: SparkMark },
  // Announced as what the tab holds; the icon and tab id are unchanged (DEC-8).
  { tab: 'profile', label: 'Saved facts', Icon: ProfileIcon },
]

interface BottomDockProps {
  activeTab: Tab
  onSelectTab: (tab: Tab) => void
  onDiveDeeper: () => void
  /** Rook is the Spark button's symbol, except while he is still jumping into it. */
  rookArriving?: boolean
  sparkButtonRef?: RefObject<ComponentRef<typeof View> | null>
}

export function BottomDock({ activeTab, onSelectTab, onDiveDeeper, rookArriving = false, sparkButtonRef }: BottomDockProps) {
  // He pops in only when he has just jumped; on any other launch he is simply there.
  const jumpedIn = useRef(false)
  if (rookArriving) jumpedIn.current = true
  const theme = useTheme()
  const { colors, shadows } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const insets = useSafeAreaInsets()
  const gradientId = 'dive-' + useId().replace(/[^a-zA-Z0-9]/g, '')

  return (
    <View style={[styles.wrapper, { bottom: insets.bottom + DOCK_PILL_BOTTOM_MARGIN }]}>
      <View style={styles.pill}>
        <GlassSurface variant="dock" radius={radii.pill} />
        {TABS.map(({ tab, label, size, Icon }) => {
          // Dive Deeper opens a sheet rather than switching tabs, so it has no
          // active state — the filled accent circle is its permanent look.
          const isDive = tab === 'diveDeeper'
          const isActive = !isDive && activeTab === tab
          return (
            <PressableScale
              key={tab}
              onPress={() => (isDive ? onDiveDeeper() : onSelectTab(tab))}
              // 44pt buttons + 4 slop = 48dp effective target on Android
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={isDive ? undefined : { selected: isActive }}
              style={isDive ? [styles.tabButton, styles.diveButton, shadows.button] : styles.tabButton}
            >
              {/* Inactive icons use textMuted at full opacity rather than a
                  lighter color plus reduced opacity — combining the two
                  compounds into a contrast failure against the glass pill
                  (textPrimary @ 0.5 measured ~2.9:1, below the 3:1 AA floor
                  for icons). textMuted is already the deliberately-engineered
                  "muted" tier (see its definition in theme.ts) — that alone
                  is the dimming treatment. Active/Dive Deeper stay full
                  opacity and their own colors, unchanged. */}
              {isDive && <View ref={sparkButtonRef} collapsable={false} pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Svg width={58} height={58} viewBox="0 0 58 58">
                  <Defs>
                    <LinearGradient id={gradientId} x1="10%" y1="90%" x2="90%" y2="10%">
                      <Stop offset="0" stopColor={sparkGradient[0]} />
                      <Stop offset="0.5" stopColor={sparkGradient[1]} />
                      <Stop offset="1" stopColor={sparkGradient[2]} />
                    </LinearGradient>
                  </Defs>
                  <Circle cx={29} cy={29} r={29} fill={`url(#${gradientId})`} />
                </Svg>
              </View>}
              {isDive && !rookArriving ? <Animated.View pointerEvents="none"
                entering={jumpedIn.current ? ZoomIn.springify().damping(9).stiffness(260).reduceMotion(ReduceMotion.System) : undefined}>
                <RookMark size={46} />
              </Animated.View> : <View pointerEvents="none"><Icon
                size={size ?? 24}
                color={isDive ? '#FFFFFF' : isActive ? colors.accentPrimary : colors.textMuted}
              /></View>}
            </PressableScale>
          )
        })}
      </View>
    </View>
  )
}

const makeStyles = ({ colors }: Theme) => StyleSheet.create({
  // Full-width, non-interactive positioning shell — centers the intrinsic-
  // width pill without stretching it. Plain Views don't intercept touches in
  // RN, so the empty space flanking the pill stays tappable to whatever is
  // beneath it.
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: DOCK_PILL_HEIGHT,
    maxWidth: '90%',
    paddingHorizontal: spacing['2xl'],
    gap: spacing.xl,
    borderRadius: radii.pill,
  },
  tabButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diveButton: {
    width: 58,
    height: 58,
    borderRadius: radii.pill,
    backgroundColor: colors.accentPrimary,
  },
})
