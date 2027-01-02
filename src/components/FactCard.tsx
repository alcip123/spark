import { memo, useMemo, useRef, useState, type ComponentRef } from 'react'
import * as Haptics from 'expo-haptics'
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DOCK_HEIGHT } from '../constants/layout'
import Animated, {
  Extrapolation,
  Easing,
  ReduceMotion,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { track } from '../lib/analytics'
import { shareFact } from '../lib/shareFact'
import { useFeedStore } from '../store/feedStore'
import { layout, spacing, useTheme, type Theme, radii } from '../theme'
import type { Fact, TextSize } from '../types'
import { HeartIcon } from './icons/HeartIcon'
import { ShareIcon } from './icons/ShareIcon'
import { PressableScale } from './PressableScale'
import { SparkBurst } from './SparkBurst'
import { BookmarkIcon } from './icons/BookmarkIcon'
import { useBookmarkStore } from '../store/bookmarkStore'

const TEXT_SIZE_PT: Record<TextSize, number> = {
  small: 20,
  medium: 26,
  large: 32,
}

// Engagement points feeding the personalization weights in useFeed
const POINTS_LIKE = 3
const LIKE_PURPLE = '#8B5CF6'
const CELEBRATION_SIZE = 132
const ACTION_ICON_SIZE = 40

function likeHaptic() {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
}

// Sample once per tap, never per animation frame; avoid consecutive repeats.
const FLIGHT_VARIANTS = [
  { bend: 32, exitBend: 82, drift: 48, sway: 3, waves: 3.2, tangent: 14, lift: 48, arrival: 0.625, shrink: 0.62, duration: 560 },
  { bend: 65, exitBend: 128, drift: 78, sway: 6.5, waves: 4.4, tangent: 23, lift: 60, arrival: 0.647, shrink: 0.68, duration: 590 },
  { bend: -28, exitBend: 95, drift: 58, sway: 4.5, waves: 3.7, tangent: 16, lift: 52, arrival: 0.635, shrink: 0.64, duration: 570 },
  { bend: 44, exitBend: 145, drift: 84, sway: 7, waves: 4.8, tangent: 26, lift: 64, arrival: 0.657, shrink: 0.70, duration: 600 },
]
let previousFlightVariant = -1
function nextFlightVariant() {
  const offset = previousFlightVariant < 0 ? Math.floor(Math.random() * FLIGHT_VARIANTS.length) : 1 + Math.floor(Math.random() * (FLIGHT_VARIANTS.length - 1))
  previousFlightVariant = (Math.max(0, previousFlightVariant) + offset) % FLIGHT_VARIANTS.length
  const variant = FLIGHT_VARIANTS[previousFlightVariant]
  return { ...variant, bend: variant.bend + (Math.random() - 0.5) * 12, sway: variant.sway + Math.random() - 0.5, swayDirection: Math.random() < 0.5 ? -1 : 1 }
}

// How far (in card-heights) a card travels from center before it's fully
// settled to its resting, receded state.
const SETTLE_SCALE_FLOOR = 0.92
const SETTLE_OPACITY_FLOOR = 0.35

interface FactCardProps {
  fact: Fact
  textSize: TextSize
  index: number
  scrollY: SharedValue<number>
  onSave: (fact: Fact) => void
  pageHeight: number
}

// Memoized: a like or store update must not re-render every mounted feed card,
// only the one whose subscribed state changed.
export const FactCard = memo(function FactCard({ fact, textSize, index, scrollY, onSave, pageHeight: height }: FactCardProps) {
  const theme = useTheme()
  const { colors, typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const liked = useFeedStore((s) => s.likedFactIds.includes(fact.id))
  const saved = useBookmarkStore(s => !!s.savedFacts[fact.id])
  const bookmarksReady = useBookmarkStore(s => s.hasHydrated)
  const toggleLike = useFeedStore((s) => s.toggleLike)
  const recordEngagement = useFeedStore((s) => s.recordEngagement)
  const reducedMotion = useReducedMotion()

  // Incremented on each like to fire the SparkBurst; unliking never bursts
  const [burstTrigger, setBurstTrigger] = useState(0)
  const lastTap = useRef<{ time: number; x: number; y: number; scroll: number } | null>(null)
  const pressStarted = useRef(0)
  const cardRef = useRef<ComponentRef<typeof View>>(null)
  const likeOriginRef = useRef<ComponentRef<typeof View>>(null)
  const celebrationProgress = useSharedValue(1)
  const flight = useSharedValue({ fromX: 0, fromY: 0, toX: 0, toY: 0, exitY: -150, direction: 1, ...FLIGHT_VARIANTS[0], swayDirection: 1 })
  const celebrationStyle = useAnimatedStyle(() => {
    const t = celebrationProgress.value
    const f = flight.value
    let x = f.toX
    let y = f.toY
    let scale = 1
    let rotation = 0
    if (!reducedMotion) {
      // Two cubic arcs share a nonzero velocity at the touch point.
      // The heart passes through it rather than stopping for a separate sway.
      const arrival = f.arrival
      const incoming = t < arrival
      const u = incoming ? t / arrival : (t - arrival) / (1 - arrival)
      const v = 1 - u
      const tangentX = f.direction * f.tangent
      const tangentY = -f.lift
      const ratio = (1 - arrival) / arrival
      const startX = incoming ? f.fromX : f.toX
      const startY = incoming ? f.fromY : f.toY
      const endX = incoming ? f.toX : f.toX + f.direction * f.drift
      const endY = incoming ? f.toY : f.exitY
      const c1x = incoming ? f.fromX + f.direction * f.bend : f.toX + tangentX * ratio
      const c1y = incoming ? f.fromY + (f.toY - f.fromY) * 0.55 : f.toY + tangentY * ratio
      const c2x = incoming ? f.toX - tangentX : f.toX + f.direction * f.exitBend
      const c2y = incoming ? f.toY - tangentY : f.exitY + (f.toY - f.exitY) * 0.32
      x = v*v*v*startX + 3*v*v*u*c1x + 3*v*u*u*c2x + u*u*u*endX
      y = v*v*v*startY + 3*v*v*u*c1y + 3*v*u*u*c2y + u*u*u*endY
      const smooth = u*u*(3-2*u)
      scale = incoming ? ACTION_ICON_SIZE / CELEBRATION_SIZE + (1 - ACTION_ICON_SIZE / CELEBRATION_SIZE) * smooth : 1 - f.shrink * smooth
      // A small continuous sway overlaps travel, growth and departure.
      rotation = f.swayDirection * f.sway * Math.sin(t * Math.PI * f.waves) * Math.pow(Math.sin(t * Math.PI), 2)

    }
    return {
      opacity: celebrationProgress.value >= 1 ? 0 : reducedMotion ? Math.min(1, (1-celebrationProgress.value)*5) : 1,
      transform: [{ translateX: x - CELEBRATION_SIZE / 2 }, { translateY: y - CELEBRATION_SIZE / 2 }, { rotate: `${rotation}deg` }, { scale }],
    }
  })

  function handleFactTap(event: GestureResponderEvent) {
    const now = Date.now()
    const { pageX: x, pageY: y } = event.nativeEvent
    const previous = lastTap.current
    // A hold, distant tap, or swipe between taps is not a double-tap.
    if (now - pressStarted.current > 250) {
      lastTap.current = null
      return
    }
    lastTap.current = { time: now, x, y, scroll: scrollY.value }
    if (!previous || now - previous.time > 300 || Math.hypot(x - previous.x, y - previous.y) > 40 || Math.abs(scrollY.value - previous.scroll) > 8) return
    lastTap.current = null
    // Read current store state so rapid repeats cannot toggle or award twice.
    likeHaptic()
    if (!useFeedStore.getState().likedFactIds.includes(fact.id)) {
      recordEngagement(fact, POINTS_LIKE)
      track('fact_liked', { fact_id: fact.id, category: fact.categorySlug })
      toggleLike(fact.id)
    }
    // Measure the real button and card so safe areas and paging stay aligned.
    cardRef.current?.measureInWindow((cardX, cardY) => {
      likeOriginRef.current?.measureInWindow((buttonX, buttonY, buttonWidth, buttonHeight) => {
        cancelAnimation(celebrationProgress)
        const variation = nextFlightVariant()
        flight.value = {
          ...variation,
          fromX: buttonX + buttonWidth / 2 - cardX,
          fromY: buttonY + buttonHeight / 2 - cardY,
          toX: x - cardX,
          toY: y - cardY,
          exitY: -cardY - CELEBRATION_SIZE,
          direction: x - cardX < width / 2 ? 1 : -1,
        }
        celebrationProgress.value = 0
        celebrationProgress.value = withTiming(1, {
          duration: reducedMotion ? 650 : variation.duration,
          // Constant clock; the joined curves control velocity without a hold.
          easing: Easing.linear,
          reduceMotion: ReduceMotion.Never,
        })
      })
    })
  }

  // The fact settles to full size and full opacity as it centers, and gently
  // recedes as it scrolls away — depth tied directly to scroll position
  // rather than a timed animation, so it always tracks the finger exactly.
  // Skipped under Reduce Motion: this is the kind of scroll-parallax effect
  // that setting is specifically meant to suppress.
  const settleStyle = useAnimatedStyle(() => {
    if (reducedMotion) return { opacity: 1, transform: [{ scale: 1 }] }
    const distance = Math.abs(scrollY.value - index * height)
    const scale = interpolate(distance, [0, height], [1, SETTLE_SCALE_FLOOR], Extrapolation.CLAMP)
    const opacity = interpolate(distance, [0, height], [1, SETTLE_OPACITY_FLOOR], Extrapolation.CLAMP)
    return { opacity, transform: [{ scale }] }
  })

  function handleLike() {
    // Liking earns points; unliking takes them back so toggling can't farm weight
    recordEngagement(fact, liked ? -POINTS_LIKE : POINTS_LIKE)
    track(liked ? 'fact_unliked' : 'fact_liked', { fact_id: fact.id, category: fact.categorySlug })
    if (!liked) {
      likeHaptic()
      setBurstTrigger((n) => n + 1)
    }
    toggleLike(fact.id)
  }

  function handleShare() {
    shareFact(fact, 'feed')
  }

  return (
    <View ref={cardRef} collapsable={false} style={[styles.card, { height }]}>
      {/* The only in-flow child, so the fact centers within the full card height */}
      <Animated.View style={[styles.textWrap, settleStyle]}>
        <Text
          // Capped so extreme system font scales can't blow a fact off screen;
          // the in-app text-size setting is the intended lever beyond this.
          maxFontSizeMultiplier={1.5}
          style={[
            typography.h1,
            {
              fontSize: TEXT_SIZE_PT[textSize],
              lineHeight: TEXT_SIZE_PT[textSize] * 1.35,
              textAlign: 'center',
            },
          ]}
        >
          {fact.text}
        </Text>
      </Animated.View>
      <Pressable
        style={StyleSheet.absoluteFill}
        accessible={false}
        onPressIn={() => { pressStarted.current = Date.now() }}
        onLongPress={() => { lastTap.current = null }}
        onPress={handleFactTap}
      />
      <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.celebration}>
        <Animated.View testID="double-tap-heart" style={[styles.celebrationHeart, celebrationStyle]}>
          <HeartIcon size={CELEBRATION_SIZE} color={LIKE_PURPLE} filled />
        </Animated.View>
      </View>

      {/* Absolutely positioned so it doesn't affect the centering above;
          lifted clear of the bottom dock overlaying the card */}
      <View style={[styles.actionRow, { bottom: DOCK_HEIGHT + insets.bottom + spacing.lg + 20 }]}>
        <PressableScale
          onPress={handleShare}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Share this fact"
          style={styles.actionButton}
        >
          <View pointerEvents="none"><ShareIcon size={ACTION_ICON_SIZE} color={colors.textPrimary} /></View>
        </PressableScale>
        <View ref={likeOriginRef} collapsable={false} style={styles.burstAnchor}>
          <SparkBurst trigger={burstTrigger} />
          <PressableScale
            onPress={handleLike}
            pressedScale={0.96}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Like this fact"
            accessibilityState={{ selected: liked }}
            style={styles.actionButton}
          >
            <View pointerEvents="none">
              <HeartIcon size={ACTION_ICON_SIZE} color={liked ? colors.accentPrimary : colors.textPrimary} filled={liked} />
            </View>
          </PressableScale>
        </View>
        <PressableScale
          onPress={() => onSave(fact)}
          disabled={!bookmarksReady}
          pressedScale={0.96}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Unsave this fact' : 'Save this fact'}
          accessibilityState={{ selected: saved, disabled: !bookmarksReady }}
          style={styles.actionButton}
        >
          <View pointerEvents="none"><BookmarkIcon gradient={saved} size={ACTION_ICON_SIZE} color={colors.textPrimary} filled={saved} /></View>
        </PressableScale>
      </View>
    </View>
  )
})

const makeStyles = ({ colors }: Theme) => StyleSheet.create({
  card: {
    flexShrink: 0,
    width: '100%',
    backgroundColor: colors.bg,
  },
  textWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: layout.maxReadingWidth,
    paddingHorizontal: spacing.xl,
  },
  celebration: {
    ...StyleSheet.absoluteFill,
  },
  celebrationHeart: { position: 'absolute', top: 0, left: 0, width: CELEBRATION_SIZE, height: CELEBRATION_SIZE },
  actionRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 44,
  },
  // Positioning context for the SparkBurst so it radiates from the heart's center
  burstAnchor: {
    overflow: 'visible',
  },
  actionButton: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
