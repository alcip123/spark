import { useState, type ReactNode, useMemo } from 'react'
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useBookmarkStore } from '../store/bookmarkStore'
import { POINTS_SAVE, type FactCollection } from '../store/bookmarkState'
import { useFeedStore } from '../store/feedStore'
import { track } from '../lib/analytics'
import { layout, radii, spacing, useTheme, type Theme } from '../theme'
import type { Fact } from '../types'
import Svg, { Path } from 'react-native-svg'
import { PressableScale } from './PressableScale'

type CollectionSymbol = 'close' | 'back' | 'plus' | 'shuffle' | 'folder'
function CollectionIcon({ symbol }: { symbol: CollectionSymbol }) {
  const theme = useTheme()
  const { colors } = theme
  const paths = { close: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', plus: 'M12 5v14M5 12h14', shuffle: 'M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 6-6s4-6 6-6h3m-4-4 4 4-4 4', folder: 'M3 7V5h7l2 3h9v12H3V7Z' }
  return <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Path d={paths[symbol]} stroke={colors.accentText} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></Svg>
}
function IconAction({ symbol, label, onPress }: { symbol: CollectionSymbol; label: string; onPress: () => void }) {
  const theme = useTheme()
  const styles = useMemo(() => makeStyles(theme), [theme])
  return <PressableScale pressedScale={0.96} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconAction}><CollectionIcon symbol={symbol} /></PressableScale>
}
function LibrarySheet({ title, onClose, onBack, onAdd, children }: { title: string; onClose: () => void; onBack?: () => void; onAdd?: () => void; children: ReactNode }) {
  const theme = useTheme()
  const { typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  return <Modal visible animationType={reduced ? 'none' : 'slide'} presentationStyle="pageSheet" allowSwipeDismissal onRequestClose={onClose}>
    <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View accessibilityViewIsModal style={[styles.sheet, { paddingTop: Platform.OS === 'ios' ? spacing.sm : insets.top + spacing.sm, paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <IconAction symbol={onBack ? 'back' : 'close'} label={onBack ? 'Back to saved collections' : 'Close saved collections'} onPress={onBack ?? onClose} />
          <Text accessibilityRole="header" style={[typography.h2, styles.title]}>{title}</Text>
          {onAdd ? <IconAction symbol="plus" label="New collection" onPress={onAdd} /> : <View style={styles.iconAction} />}
        </View>
        {children}
      </View>
    </KeyboardAvoidingView>
  </Modal>
}

export function TextAction({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  const theme = useTheme()
  const { colors, typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  return <PressableScale pressedScale={0.96} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} style={[styles.textAction, disabled && { opacity: 0.45 }]}>
    <Text style={[typography.caption, { color: colors.accentText }]}>{label}</Text>
  </PressableScale>
}

function NameForm({ initialName = '', submitLabel, onSubmit }: { initialName?: string; submitLabel: string; onSubmit: (name: string) => boolean }) {
  const theme = useTheme()
  const { colors, typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')
  const submit = () => {
    if (!onSubmit(name)) setError('Choose a different collection name.')
  }
  return <View style={styles.form}>
    <Text style={typography.caption}>Collection name</Text>
    <TextInput accessibilityLabel="Collection name" placeholder="e.g. Dinner conversations" placeholderTextColor={colors.textMuted} value={name} onChangeText={value => { setName(value); setError('') }} maxLength={60} returnKeyType="done" onSubmitEditing={submit} style={styles.input} autoCapitalize="sentences" />
    {!!error && <Text accessibilityRole="alert" style={typography.caption}>{error}</Text>}
    <PressableScale pressedScale={0.96} onPress={submit} disabled={!name.trim()} accessibilityRole="button" accessibilityLabel={submitLabel} accessibilityState={{ disabled: !name.trim() }} style={[styles.primary, !name.trim() && { opacity: 0.45 }]}>
      <Text style={[typography.body, { color: colors.onAccent }]}>{submitLabel}</Text>
    </PressableScale>
  </View>
}

const NAME_SUGGESTIONS = ['Brain Candy', 'Rabbit Hole', 'Wait, Really?', 'Pocket Wonders', 'Dinner Party Gold', 'Tiny Mind Blowers', 'Curiosity Cabinet', 'Oddly Fascinating']
function NewCollectionForm({ onSubmit }: { onSubmit: (name: string) => boolean }) {
  const theme = useTheme()
  const { colors, typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const [name, setName] = useState('')
  const [suggestion, setSuggestion] = useState(() => Math.floor(Math.random() * NAME_SUGGESTIONS.length))
  const [error, setError] = useState('')
  const submit = () => {
    if (!onSubmit(name.trim() || NAME_SUGGESTIONS[suggestion])) setError('You already have a collection with that name. Try another!')
  }
  return <View style={styles.creation}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.creationContent}>
      <Text style={[typography.bodyLg, { color: colors.textSecondary }]}>Name your new collection! You can always rename it later.</Text>
      <View style={styles.nameBox}>
        <TextInput accessibilityLabel="Collection name" placeholder={NAME_SUGGESTIONS[suggestion]} placeholderTextColor={colors.textMuted} value={name} onChangeText={value => { setName(value); setError('') }} maxLength={60} returnKeyType="done" onSubmitEditing={submit} style={styles.nameInput} autoCapitalize="sentences" />
        <IconAction symbol="shuffle" label="Suggest a collection name" onPress={() => {
          const next = (suggestion + 1) % NAME_SUGGESTIONS.length
          setSuggestion(next)
          setName(NAME_SUGGESTIONS[next])
          setError('')
        }} />
      </View>
      {!!error && <Text accessibilityRole="alert" style={typography.caption}>{error}</Text>}
    </ScrollView>
    <PressableScale pressedScale={0.96} onPress={submit} accessibilityRole="button" accessibilityLabel="Save collection" style={styles.primary}><Text style={[typography.body, { color: colors.onAccent }]}>Save</Text></PressableScale>
  </View>
}

export function SaveFactSheet({ fact, onClose, onSelect, sourceId }: { fact: Fact; onClose: () => void; onSelect?: (collection: FactCollection) => void; sourceId?: string }) {
  const theme = useTheme()
  const { colors, typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const collections = useBookmarkStore(s => s.collections)
  const setMembership = useBookmarkStore(s => s.setMembership)
  const createCollection = useBookmarkStore(s => s.createCollection)
  const removeFact = useBookmarkStore(s => s.removeFact)
  const [creating, setCreating] = useState(false)
  return <LibrarySheet title={creating ? 'New Collection' : onSelect ? 'Save to collection' : 'Saved Collections'} onClose={onClose} onBack={creating ? () => setCreating(false) : undefined} onAdd={creating ? undefined : () => setCreating(true)}>
    {creating ? <NewCollectionForm onSubmit={name => {
      const id = createCollection(name)
      if (!id) return false
      if (onSelect) {
        const collection = useBookmarkStore.getState().collections.find(c => c.id === id)!
        onSelect(collection)
        return true
      }
      setMembership(fact.id, id, true)
      setCreating(false)
      return true
    }} /> : <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      {collections.map(collection => {
        const checked = onSelect ? collection.id === sourceId : collection.factIds.includes(fact.id)
        return <PressableScale key={collection.id} pressedScale={0.96} onPress={() => onSelect ? onSelect(collection) : setMembership(fact.id, collection.id, !checked)} accessibilityRole={onSelect ? 'button' : 'checkbox'} accessibilityLabel={collection.name} accessibilityState={onSelect ? { selected: checked } : { checked }} aria-checked={onSelect ? undefined : checked} style={styles.collectionRow}>
          <View style={styles.folder}><CollectionIcon symbol="folder" /></View>
          <View style={{ flex: 1 }}>
            <Text style={typography.body}>{collection.name}</Text>
            <Text style={typography.caption}>{collection.factIds.length} {collection.factIds.length === 1 ? 'fact' : 'facts'}</Text>
          </View>
          <View style={[styles.checkbox, checked && styles.checked]}><Text style={{ color: colors.onAccent }}>{checked ? '\u2713' : ''}</Text></View>
        </PressableScale>
      })}
      {!onSelect && <TextAction label="Remove from saved" onPress={() => {
        removeFact(fact.id)
        useFeedStore.getState().recordEngagement(fact, -POINTS_SAVE)
        track('fact_unsaved', { fact_id: fact.id, category: fact.categorySlug, entry: 'library' })
        onClose()
      }} />}
    </ScrollView>}
  </LibrarySheet>
}

export function CollectionEditorSheet({ collection, onClose, onCreated, onDeleted }: {
  collection?: FactCollection; onClose: () => void; onCreated: (id: string) => void; onDeleted: () => void
}) {
  const theme = useTheme()
  const { typography } = theme
  const styles = useMemo(() => makeStyles(theme), [theme])
  const createCollection = useBookmarkStore(s => s.createCollection)
  const renameCollection = useBookmarkStore(s => s.renameCollection)
  const deleteCollection = useBookmarkStore(s => s.deleteCollection)
  const [confirmDelete, setConfirmDelete] = useState(false)
  if (!collection) return <LibrarySheet title="New Collection" onClose={onClose} onBack={onClose}><NewCollectionForm onSubmit={name => {
    const id = createCollection(name)
    if (!id) return false
    onCreated(id)
    return true
  }} /></LibrarySheet>
  return <LibrarySheet title="Edit collection" onClose={onClose}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
    <NameForm initialName={collection?.name} submitLabel={collection ? 'Save name' : 'Create collection'} onSubmit={name => {
      if (collection) {
        if (!renameCollection(collection.id, name)) return false
        onClose()
      } else {
        const id = createCollection(name)
        if (!id) return false
        onCreated(id)
      }
      return true
    }} />
    {collection && (confirmDelete ? <View style={styles.form}>
      <Text style={typography.body}>Delete “{collection.name}”? Your facts will stay in All saved.</Text>
      <TextAction label="Confirm delete collection" onPress={() => { deleteCollection(collection.id); onDeleted() }} />
      <TextAction label="Keep collection" onPress={() => setConfirmDelete(false)} />
    </View> : <TextAction label="Delete collection" onPress={() => setConfirmDelete(true)} />)}
    </ScrollView>
  </LibrarySheet>
}

const makeStyles = ({ colors, typography }: Theme) => StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.bgAlt },
  sheet: { flex: 1, width: '100%', maxWidth: layout.maxReadingWidth, alignSelf: 'center', backgroundColor: colors.bgAlt },
  handle: { width: 36, height: 5, borderRadius: 3, backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, marginBottom: spacing.lg },
  title: { flex: 1, fontSize: 22, lineHeight: 28, textAlign: 'center' },
  iconAction: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  folder: { width: 52, height: 52, borderRadius: radii.control, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  creation: { flex: 1, paddingHorizontal: spacing.lg },
  creationContent: { gap: spacing.lg, paddingBottom: spacing.lg },
  nameBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: radii.control, padding: spacing.sm },
  nameInput: { ...typography.body, flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: spacing.sm },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  textAction: { minHeight: 44, paddingHorizontal: spacing.sm, justifyContent: 'center', alignItems: 'center' },
  factPreview: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.bg, borderRadius: radii.card },
  collectionRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  checkbox: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: colors.borderAccent, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.accentSurface, borderColor: colors.accentSurface },
  form: { gap: spacing.sm },
  input: { ...typography.body, minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: radii.control, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.bg },
  primary: { minHeight: 48, padding: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.accentSurface, alignItems: 'center', justifyContent: 'center' },
})
