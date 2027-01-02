import { useCallback, useEffect, useRef, useState, useMemo } from 'react'
import { Platform, StyleSheet, Text, View, useWindowDimensions, type FlatListProps } from 'react-native'
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { FactCard } from '../components/FactCard'
import { GearIcon } from '../components/icons/GearIcon'
import { GlassSurface } from '../components/GlassSurface'
import { SparkMark } from '../components/icons/SparkMark'
import { PressableScale } from '../components/PressableScale'
import { PrimaryButton } from '../components/PrimaryButton'
import { useFeed } from '../hooks/useFeed'
import { onSessionEnd, track } from '../lib/analytics'
import { useFeedStore } from '../store/feedStore'
import { useUiStore } from '../store/uiStore'
import { layout, spacing, useTheme, type Theme, radii } from '../theme'
import type { Fact } from '../types'
import { useBookmarkStore } from '../store/bookmarkStore'
import { SaveToast } from '../components/SaveToast'
import { UnsaveToast } from '../components/UnsaveToast'
import { SaveFactSheet } from '../components/CollectionSheets'
import { DEFAULT_COLLECTION_ID, POINTS_SAVE } from '../store/bookmarkState'
import * as Haptics from 'expo-haptics'
import { FirstFeedHint } from '../onboarding/FirstFeedHint'

// A fact held on screen at least this long counts as genuine interest and
// earns its category one engagement point in the personalization weights.
const DWELL_THRESHOLD_MS = 4000
const POINTS_DWELL = 1

interface FeedScreenProps {
  onOpenSettings: () => void
  showIntro?: boolean
  onDismissIntro?: () => void
}

export function FeedScreen({ onOpenSettings, showIntro = false, onDismissIntro }: FeedScreenProps) {
  const theme = useTheme()
  const { colors, typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const { height: windowHeight, width } = useWindowDimensions()
  const [viewportHeight, setViewportHeight] = useState(0)
  const height = viewportHeight || windowHeight
  const insets = useSafeAreaInsets()
  // On phone-width screens this resolves to spacing.lg unchanged (no
  // regression there); on wide viewports/tablets it tracks the centered
  // content column's edge instead of drifting off to the raw screen edge,
  // where it visibly disconnects from the (also-centered) fact text.
  const contentInset = Math.max(spacing.lg, (width - layout.maxReadingWidth) / 2 + spacing.lg)
  const { feed, loadMore, hasMore } = useFeed()
  const textSize = useFeedStore((s) => s.textSize)
  const recordEngagement = useFeedStore((s) => s.recordEngagement)
  const recordSeen = useFeedStore((s) => s.recordSeen)
  const saveFact = useBookmarkStore(s => s.saveFact)
  const [saveNotice, setSaveNotice] = useState<{ id: number; folder: string; folderId: string; fact: Fact } | null>(null)
  const [folderPicker, setFolderPicker] = useState<{ fact: Fact; folderId: string } | null>(null)
  const [unsaveNotice, setUnsaveNotice] = useState(0)
  const handleSave = useCallback((fact: Fact) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    const current = useBookmarkStore.getState()
    if (current.savedFacts[fact.id]) {
      current.removeFact(fact.id)
      recordEngagement(fact, -POINTS_SAVE)
      track('fact_unsaved', { fact_id: fact.id, category: fact.categorySlug, entry: 'feed' })
      setSaveNotice(null)
      setUnsaveNotice(value => value + 1)
      return
    }
    saveFact(fact)
    recordEngagement(fact, POINTS_SAVE)
    track('fact_saved', { fact_id: fact.id, category: fact.categorySlug })
    setUnsaveNotice(0)
    const store = useBookmarkStore.getState()
    const folder = store.collections.find(c => c.id === DEFAULT_COLLECTION_ID)
    setSaveNotice(previous => ({ id: (previous?.id ?? 0) + 1, folder: folder?.name ?? 'Funniest Facts', folderId: DEFAULT_COLLECTION_ID, fact }))
  }, [saveFact, recordEngagement])

  // Drives each card's settle-in depth effect (see FactCard) — one shared
  // scroll position, read by whichever cards are near the viewport.
  const scrollY = useSharedValue(0)
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
  })

  // Stable renderItem so FactCard's memo isn't defeated by a fresh closure
  // on every FeedScreen render.
  const renderItem = useCallback(
    ({ item, index }: { item: Fact; index: number }) => (
      <FactCard fact={item} textSize={textSize} index={index} scrollY={scrollY} onSave={handleSave} pageHeight={height} />
    ),
    [textSize, scrollY, handleSave, height]
  )

  // Dwell tracking: when the visible fact changes, the previous one earns a
  // point if it was held on screen past the threshold. Each fact can earn its
  // dwell point only once per session.
  const current = useRef<{ id: string; slug: string; tags: string[]; since: number } | null>(null)
  const dwellCredited = useRef(new Set<string>())
  // A view is normally reported when the next fact appears, so the last fact
  // of a session never was. Report it as the session ends instead.
  const reportedAtSessionEnd = useRef<string | null>(null)
  useEffect(() => onSessionEnd(() => {
    const fact = current.current
    if (!fact || reportedAtSessionEnd.current === fact.id) return
    const dwellMs = Date.now() - fact.since
    track('fact_viewed', { fact_id: fact.id, category: fact.slug, dwell_ms: dwellMs, met_threshold: dwellMs >= DWELL_THRESHOLD_MS })
    reportedAtSessionEnd.current = fact.id
  }), [])
  // Read through a ref: FlatList throws if onViewableItemsChanged changes
  // identity, so the callback below must not depend on a prop.
  const dismissIntro = useRef(onDismissIntro)
  dismissIntro.current = onDismissIntro
  const onViewableItemsChanged = useCallback<NonNullable<FlatListProps<Fact>['onViewableItemsChanged']>>(
    ({ viewableItems }) => {
      const visible = viewableItems.find((t) => t.isViewable)
      const fact = visible ? (visible.item as Fact) : null
      if (fact?.id === current.current?.id) return

      const prev = current.current
      if (prev) {
        const dwellMs = Date.now() - prev.since
        // Already reported when the app went to the background: one view, one event.
        if (reportedAtSessionEnd.current !== prev.id) track('fact_viewed', {
          fact_id: prev.id,
          category: prev.slug,
          dwell_ms: dwellMs,
          met_threshold: dwellMs >= DWELL_THRESHOLD_MS,
        })
        if (dwellMs >= DWELL_THRESHOLD_MS && !dwellCredited.current.has(prev.id)) {
          dwellCredited.current.add(prev.id)
          recordEngagement({ categorySlug: prev.slug, tags: prev.tags }, POINTS_DWELL)
        }
      }

      current.current = fact
        ? { id: fact.id, slug: fact.categorySlug, tags: fact.tags, since: Date.now() }
        : null
      // Persisted view history so a just-shown fact doesn't resurface right away
      if (fact) recordSeen(fact.id)
      // Dive Deeper reads this to know which fact the chat is about
      useUiStore.getState().setCurrentVisibleFact(fact)
      if (visible && (visible.index ?? 0) > 0) dismissIntro.current?.()
    },
    [recordEngagement, recordSeen]
  )

  if (feed.length === 0) {
    return (
      <View style={[styles.emptyState, { height }]}>
        <SparkMark size={40} color={colors.borderAccent} />
        <Text style={[typography.h2, { marginTop: spacing.lg }]}>You're all caught up</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>
          You've seen every fact we have right now. Broaden your topics to keep going, or check
          back soon for more.
        </Text>
        <View style={styles.emptyCtaWrap}>
          <PrimaryButton label="Adjust your topics" onPress={onOpenSettings} accessibilityLabel="Adjust topics" />
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container} onLayout={event => {
      const measured = event.nativeEvent.layout.height
      if (measured > 0) setViewportHeight(measured)
    }}>
      {!!unsaveNotice && <UnsaveToast key={unsaveNotice} />}
      {saveNotice && <SaveToast key={saveNotice.id} folder={saveNotice.folder} onChangeFolder={() => {
        setFolderPicker({ fact: saveNotice.fact, folderId: saveNotice.folderId })
        setSaveNotice(null)
      }} />}
      {folderPicker && <SaveFactSheet fact={folderPicker.fact} sourceId={folderPicker.folderId} onClose={() => setFolderPicker(null)} onSelect={collection => {
        useBookmarkStore.getState().moveFact(folderPicker.fact.id, folderPicker.folderId, collection.id)
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
        setSaveNotice({ id: Date.now(), folder: collection.name, folderId: collection.id, fact: folderPicker.fact })
        setFolderPicker(null)
      }} />}
      <Animated.FlatList
        testID="fact-feed"
        data={feed}
        keyExtractor={(item: Fact) => item.id}
        renderItem={renderItem}
        // One-card-per-swipe paging, split by platform: on native, snapToInterval
        // alone (combining it with pagingEnabled is a conflicting scroll spec on
        // iOS); on web, pagingEnabled (which react-native-web implements via CSS
        // scroll-snap — snapToInterval is a no-op there).
        pagingEnabled={Platform.OS === 'web'}
        snapToInterval={Platform.OS === 'web' ? undefined : height}
        snapToAlignment="start"
        disableIntervalMomentum
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onEndReached={hasMore ? loadMore : undefined}
        onEndReachedThreshold={0.5}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      />

      {showIntro && onDismissIntro && <FirstFeedHint top={insets.top + spacing.md} left={contentInset + 54} onDismiss={onDismissIntro} />}

      {/* Floating settings button, top-left per the reference layout; offset
          below the status bar / Dynamic Island via the live safe-area inset */}
      <PressableScale
        style={[styles.circleButton, { top: insets.top + spacing.md, left: contentInset }]}
        onPress={onOpenSettings}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Settings"
      >
        <GlassSurface variant="chrome" radius={22} />
        <GearIcon size={20} color={colors.textPrimary} />
      </PressableScale>
    </View>
  )
}

const makeStyles = ({ colors }: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.bg,
  },
  emptyCtaWrap: {
    marginTop: spacing.lg,
  },
  circleButton: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
