import { useEffect, useMemo, useState } from 'react'
import { track } from '../lib/analytics'
import { shareFact } from '../lib/shareFact'
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CollectionEditorSheet, SaveFactSheet, TextAction } from '../components/CollectionSheets'
import { BookmarkIcon } from '../components/icons/BookmarkIcon'
import { ShareIcon } from '../components/icons/ShareIcon'
import { SparkMark } from '../components/icons/SparkMark'
import { PressableScale } from '../components/PressableScale'
import { DOCK_HEIGHT } from '../constants/layout'
import { categories } from '../data/categories'
import { useBookmarkStore } from '../store/bookmarkStore'
import type { SavedFact } from '../store/bookmarkState'
import { layout, radii, spacing, useTheme, type Theme } from '../theme'
import type { Fact } from '../types'

export function ProfileScreen({ onDiveDeeper }: { onDiveDeeper: (fact: Fact) => void }) {
  const theme = useTheme()
  const { colors, typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const insets = useSafeAreaInsets()
  const savedFacts = useBookmarkStore(s => s.savedFacts)
  const collections = useBookmarkStore(s => s.collections)
  const ready = useBookmarkStore(s => s.hasHydrated)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [newestFirst, setNewestFirst] = useState(true)
  const [organizingFact, setOrganizingFact] = useState<Fact | null>(null)
  const [editor, setEditor] = useState<string | null>(null)
  const activeCollection = collections.find(c => c.id === filter)
  const editingCollection = collections.find(c => c.id === editor)
  const allSaved = Object.values(savedFacts)
  const filedIds = useMemo(() => new Set(collections.flatMap(c => c.factIds)), [collections])
  const facts = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const activeIds = new Set(activeCollection?.factIds)
    return Object.values(savedFacts).filter(({ fact }) => {
      const inFilter = filter === 'all' || (filter === 'unfiled' ? !filedIds.has(fact.id) : activeIds.has(fact.id))
      return inFilter && [fact.text, fact.categorySlug, ...fact.tags].join(' ').toLowerCase().includes(needle)
    }).sort((a, b) => newestFirst ? b.savedAt - a.savedAt : a.savedAt - b.savedAt)
  }, [savedFacts, filedIds, filter, activeCollection, query, newestFirst])
  const filters = [
    { id: 'all', name: 'All saved', count: allSaved.length },
    { id: 'unfiled', name: 'Unfiled', count: allSaved.filter(s => !filedIds.has(s.fact.id)).length },
    ...collections.map(c => ({ id: c.id, name: c.name, count: c.factIds.length })),
  ]
  const title = activeCollection?.name ?? (filter === 'unfiled' ? 'Unfiled facts' : 'All saved')
  // Once per visit to the tab: evidence that kept facts are come back to.
  useEffect(() => {
    if (ready) track('library_opened', { saved_count: Object.keys(useBookmarkStore.getState().savedFacts).length })
  }, [ready])

  if (!ready) return <View style={[styles.page, styles.empty]}><Text style={typography.body}>Loading saved facts…</Text></View>

  return <View style={[styles.page, { paddingTop: insets.top + spacing.lg }]}>
    <View style={styles.column}>
      <View style={styles.headingRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>YOUR LIBRARY</Text>
          <Text accessibilityRole="header" style={typography.h1}>Saved facts</Text>
        </View>
        <View style={styles.headingIcon}><BookmarkIcon color={colors.accentText} size={26} /></View>
      </View>
      <View style={styles.introRow}>
        <Text style={[typography.caption, { flex: 1 }]}>{allSaved.length} {allSaved.length === 1 ? 'fact' : 'facts'} to come back to</Text>
        <TextAction label="New collection" onPress={() => setEditor('new')} />
      </View>
      <View style={styles.searchRow}>
        <TextInput accessibilityLabel="Search saved facts" placeholder="Search saved facts" placeholderTextColor={colors.textMuted} value={query} onChangeText={setQuery} returnKeyType="search" style={styles.search} />
        {!!query && <TextAction label="Clear search" onPress={() => setQuery('')} />}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={styles.filterContent}>
        {filters.map(item => <PressableScale key={item.id} pressedScale={0.96} onPress={() => setFilter(item.id)} accessibilityRole="button" accessibilityLabel={item.name} accessibilityState={{ selected: filter === item.id }} style={[styles.filter, filter === item.id && styles.activeFilter]}>
          <Text numberOfLines={1} style={[typography.caption, styles.filterText, filter === item.id && { color: colors.onAccent }]}>{item.name} · {item.count}</Text>
        </PressableScale>)}
      </ScrollView>
      <View style={styles.listHeading}>
        <Text numberOfLines={1} accessibilityRole="header" style={[typography.body, { flex: 1 }]}>{title}</Text>
        {activeCollection && <TextAction label="Edit collection" onPress={() => setEditor(activeCollection.id)} />}
        <TextAction label={newestFirst ? 'Newest first' : 'Oldest first'} onPress={() => setNewestFirst(value => !value)} />
      </View>
      <FlatList
        data={facts}
        keyExtractor={item => item.fact.id}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: DOCK_HEIGHT + insets.bottom + spacing.lg, gap: spacing.md }}
        renderItem={({ item }: { item: SavedFact }) => <View style={styles.factCard}>
          <Text style={styles.category}>{categories.find(c => c.slug === item.fact.categorySlug)?.name ?? item.fact.categorySlug}</Text>
          <Text selectable style={typography.bodyLg}>{item.fact.text}</Text>
          <View style={styles.cardFooter}>
            <Text numberOfLines={2} style={[typography.caption, { flex: 1 }]}>{collections.filter(c => c.factIds.includes(item.fact.id)).map(c => c.name).join(' · ') || 'All saved'}</Text>
            <PressableScale pressedScale={0.96} onPress={() => onDiveDeeper(item.fact)} accessibilityRole="button" accessibilityLabel="Dive deeper into this fact" style={styles.iconButton}>
              <SparkMark size={20} color={colors.accentText} />
            </PressableScale>
            <PressableScale pressedScale={0.96} onPress={() => shareFact(item.fact, 'library')} accessibilityRole="button" accessibilityLabel="Share saved fact" style={styles.iconButton}>
              <ShareIcon size={20} color={colors.textSecondary} />
            </PressableScale>
            <PressableScale pressedScale={0.96} onPress={() => setOrganizingFact(item.fact)} accessibilityRole="button" accessibilityLabel="Organize saved fact" style={styles.iconButton}>
              <BookmarkIcon size={20} color={colors.accentText} filled />
            </PressableScale>
          </View>
        </View>}
        ListEmptyComponent={<View style={styles.empty}>
          <BookmarkIcon size={32} color={colors.accentText} />
          <Text style={typography.h2}>{query.trim() ? 'No matching facts' : filter === 'all' ? 'Keep your curiosity' : 'A little room for discovery'}</Text>
          <Text style={[typography.body, styles.emptyText]}>{query.trim() ? 'Try another word or look in All saved.' : filter === 'all' ? 'Tap the bookmark beside Share on any fact. Your favorites will be waiting here.' : filter === 'unfiled' ? 'Every saved fact has a home in a collection.' : 'Save a fact, then choose this collection to add it here.'}</Text>
        </View>}
      />
    </View>
    {organizingFact && <SaveFactSheet fact={organizingFact} onClose={() => setOrganizingFact(null)} />}
    {editor && <CollectionEditorSheet key={editor} collection={editingCollection} onClose={() => setEditor(null)} onCreated={id => { setFilter(id); setEditor(null) }} onDeleted={() => { setFilter('all'); setEditor(null) }} />}
  </View>
}

const makeStyles = ({ colors, typography }: Theme) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  column: { flex: 1, width: '100%', maxWidth: layout.maxReadingWidth, alignSelf: 'center', paddingHorizontal: spacing.lg },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  eyebrow: { ...typography.caption, fontSize: 11, letterSpacing: 1.5, marginBottom: spacing.sm },
  headingIcon: { width: 52, height: 52, borderRadius: radii.card, backgroundColor: colors.illustrationFill2, alignItems: 'center', justifyContent: 'center' },
  introRow: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.sm },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgAlt, borderRadius: radii.control, borderWidth: 1, borderColor: colors.border },
  search: { ...typography.body, flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  filters: { flexGrow: 0, marginTop: spacing.md },
  filterContent: { gap: spacing.sm, paddingVertical: spacing.xs },
  filter: { minHeight: 44, maxWidth: 220, paddingHorizontal: spacing.md, justifyContent: 'center', borderRadius: radii.pill, backgroundColor: colors.bgAlt },
  activeFilter: { backgroundColor: colors.accentSurface },
  filterText: { color: colors.textSecondary },
  listHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginVertical: spacing.sm },
  factCard: { padding: spacing.md + spacing.xs, gap: spacing.sm, backgroundColor: colors.bgAlt, borderRadius: radii.card },
  category: { ...typography.caption, color: colors.accentText },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, gap: spacing.xs },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.md },
  emptyText: { color: colors.textSecondary, textAlign: 'center', maxWidth: 330 },
})
