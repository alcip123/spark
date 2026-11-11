import type { StateCreator } from 'zustand'
import type { Fact } from '../types'

export const DEFAULT_COLLECTION_ID = 'spark-funnest-facts'
// F15, provisional: keeping a fact counts as much as liking it. Callers add
// this on save and take it back on unsave, so toggling can't farm weight.
export const POINTS_SAVE = 3

function withDefault(collections: FactCollection[], factIds: string[] = []) {
  if (collections.some(c => c.id === DEFAULT_COLLECTION_ID)) return collections.map(c => c.id === DEFAULT_COLLECTION_ID && c.name === 'Funnest Facts' ? { ...c, name: 'Funniest Facts' } : c)
  const existing = collections.find(c => ['funnest facts', 'funniest facts'].includes(c.name.toLowerCase()))
  if (existing) return collections.map(c => c === existing ? { ...c, id: DEFAULT_COLLECTION_ID, name: 'Funniest Facts', factIds: [...new Set([...c.factIds, ...factIds])] } : c)
  return [{ id: DEFAULT_COLLECTION_ID, name: 'Funniest Facts', factIds }, ...collections]
}

export interface SavedFact { fact: Fact; savedAt: number }
export interface FactCollection { id: string; name: string; factIds: string[] }
export interface BookmarkState {
  savedFacts: Record<string, SavedFact>
  collections: FactCollection[]
  hasHydrated: boolean
  finishHydration: () => void
  saveFact: (fact: Fact) => void
  removeFact: (factId: string) => void
  createCollection: (name: string) => string | null
  renameCollection: (id: string, name: string) => boolean
  deleteCollection: (id: string) => void
  setMembership: (factId: string, collectionId: string, included: boolean) => void
  moveFact: (factId: string, fromId: string, toId: string) => void
}

export function normalizeCollectionName(name: string) {
  return name.trim().replace(/\s+/g, ' ')
}

export const createBookmarkState: StateCreator<BookmarkState> = (set, get) => ({
  savedFacts: {},
  collections: [],
  hasHydrated: false,
  finishHydration: () => set(state => ({ hasHydrated: true, collections: withDefault(state.collections, Object.keys(state.savedFacts)) })),
  saveFact: fact => set(state => ({
    // Store the content too: a saved fact must remain readable offline even
    // if a future feed refresh no longer contains its ID.
    savedFacts: state.savedFacts[fact.id] ? state.savedFacts : { ...state.savedFacts, [fact.id]: { fact: { ...fact, tags: [...fact.tags] }, savedAt: Date.now() } },
    collections: withDefault(state.collections).map(c => c.id === DEFAULT_COLLECTION_ID ? { ...c, factIds: [...new Set([...c.factIds, fact.id])] } : c),
  })),
  removeFact: factId => set(state => {
    const savedFacts = { ...state.savedFacts }
    delete savedFacts[factId]
    return { savedFacts, collections: state.collections.map(c => ({ ...c, factIds: c.factIds.filter(id => id !== factId) })) }
  }),
  createCollection: rawName => {
    const name = normalizeCollectionName(rawName)
    if (!name || name.length > 60 || get().collections.some(c => c.name.toLowerCase() === name.toLowerCase())) return null
    const id = `collection-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    set(state => ({ collections: [...state.collections, { id, name, factIds: [] }] }))
    return id
  },
  renameCollection: (id, rawName) => {
    const name = normalizeCollectionName(rawName)
    const collections = get().collections
    if (!name || name.length > 60 || !collections.some(c => c.id === id) || collections.some(c => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) return false
    set({ collections: collections.map(c => c.id === id ? { ...c, name } : c) })
    return true
  },
  // Collections are organizational labels. Deleting one never deletes facts.
  moveFact: (factId, fromId, toId) => set(state => {
    if (!state.savedFacts[factId] || !state.collections.some(c => c.id === toId)) return state
    return { collections: state.collections.map(c => c.id === toId
      ? { ...c, factIds: [...new Set([...c.factIds, factId])] }
      : c.id === fromId ? { ...c, factIds: c.factIds.filter(id => id !== factId) } : c) }
  }),
  deleteCollection: id => set(state => ({ collections: state.collections.filter(c => c.id !== id) })),
  setMembership: (factId, collectionId, included) => set(state => {
    if (!state.savedFacts[factId]) return state
    return { collections: state.collections.map(c => {
      if (c.id !== collectionId) return c
      const factIds = c.factIds.filter(id => id !== factId)
      return { ...c, factIds: included ? [...factIds, factId] : factIds }
    }) }
  }),
})

export const bookmarkPersistence = (state: BookmarkState) => ({ savedFacts: state.savedFacts, collections: state.collections })
