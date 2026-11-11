import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { bookmarkPersistence, createBookmarkState } from './bookmarkState'

export const useBookmarkStore = create(persist(createBookmarkState, {
  name: 'spark-bookmarks',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: bookmarkPersistence,
  onRehydrateStorage: () => state => state?.finishHydration(),
}))
