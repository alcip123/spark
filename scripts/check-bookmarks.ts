import assert from 'node:assert/strict'
import { createStore } from 'zustand/vanilla'
import { createJSONStorage, persist } from 'zustand/middleware'
import { bookmarkPersistence, createBookmarkState, DEFAULT_COLLECTION_ID } from '../src/store/bookmarkState'

async function check() {
  let stored: string | null = null
  const storage = createJSONStorage(() => ({
    getItem: async () => stored,
    setItem: async (_key: string, value: string) => { stored = value },
    removeItem: async () => { stored = null },
  }))
  const makeStore = () => createStore(persist(createBookmarkState, {
    name: 'test-bookmarks', storage, partialize: bookmarkPersistence, skipHydration: true,
  }))
  const store = makeStore()
  const fact = { id: 'outside-current-feed', text: 'This fact is saved offline.', categorySlug: 'science', tags: ['space'] }
  store.getState().saveFact(fact)
  assert.equal(store.getState().collections[0].name, 'Funniest Facts')
  assert.deepEqual(store.getState().collections[0].factIds, [fact.id])
  const savedAt = store.getState().savedFacts[fact.id].savedAt
  store.getState().saveFact(fact)
  assert.equal(Object.keys(store.getState().savedFacts).length, 1, 'Repeated saves must not duplicate facts')
  assert.equal(store.getState().savedFacts[fact.id].savedAt, savedAt, 'Organizing must not reset save order')
  const science = store.getState().createCollection('  Science   ideas  ')!
  const dinner = store.getState().createCollection('Dinner')!
  assert.equal(store.getState().createCollection('science ideas'), null)
  assert.equal(store.getState().createCollection('   '), null)
  assert.equal(store.getState().createCollection('a'.repeat(61)), null)
  store.getState().setMembership(fact.id, science, true)
  store.getState().setMembership(fact.id, science, true)
  store.getState().setMembership(fact.id, dinner, true)
  assert.deepEqual(store.getState().collections.map(c => c.factIds), [[fact.id], [fact.id], [fact.id]])
  store.getState().setMembership('missing', science, true)
  assert.equal(store.getState().collections[0].factIds.length, 1)
  assert.equal(store.getState().renameCollection(dinner, 'SCIENCE IDEAS'), false)
  assert.equal(store.getState().renameCollection(dinner, 'Dinner conversations'), true)

  const restored = makeStore()
  await restored.persist.rehydrate()
  assert.equal(restored.getState().savedFacts[fact.id].fact.text, fact.text, 'Offline snapshot must survive reload')
  assert.equal(restored.getState().collections[2].name, 'Dinner conversations')
  assert.deepEqual(restored.getState().collections[2].factIds, [fact.id])
  restored.getState().setMembership(fact.id, science, false)
  assert.ok(restored.getState().savedFacts[fact.id], 'Removing membership must keep the bookmark')
  restored.getState().deleteCollection(dinner)
  assert.ok(restored.getState().savedFacts[fact.id], 'Deleting a collection must keep its facts')
  restored.getState().setMembership(fact.id, science, true)
  restored.getState().removeFact(fact.id)
  assert.deepEqual(restored.getState().savedFacts, {})
  assert.deepEqual(restored.getState().collections[0].factIds, [], 'Unsave must remove stale memberships')
  const afterRemoval = makeStore()
  await afterRemoval.persist.rehydrate()
  assert.deepEqual(afterRemoval.getState().savedFacts, {})
  assert.equal(afterRemoval.getState().collections.length, 2)
  assert.equal(typeof afterRemoval.getState().saveFact, 'function', 'Rehydration retains actions')
  const legacy = createStore(createBookmarkState)
  legacy.setState({ savedFacts: { [fact.id]: { fact, savedAt: 1 } } })
  legacy.getState().finishHydration()
  legacy.getState().finishHydration()
  assert.equal(legacy.getState().collections.length, 1)
  assert.equal(legacy.getState().collections[0].id, DEFAULT_COLLECTION_ID)
  assert.deepEqual(legacy.getState().collections[0].factIds, [fact.id])
  console.log('Bookmarks OK: duplicate saves, multi-collection membership, names, snapshots, deletion and reload')
}
check().catch(error => { console.error(error); process.exitCode = 1 })
