import { create } from 'zustand'
import type { Fact } from '../types'

/** Where Rook stood on screen when onboarding handed over to the feed. */
export type RookSpot = { x: number; y: number; size: number }

export type Tab = 'home' | 'diveDeeper' | 'profile'

// Transient UI state only — deliberately NOT wrapped in persist(). The active
// tab and the fact currently on screen must never survive a restart, and
// keeping them out of feedStore makes that boundary structural rather than
// something partialize has to remember.
interface UiStore {
  activeTab: Tab
  currentVisibleFact: Fact | null
  // Snapshot of the fact Dive Deeper is about, captured when the sheet opens.
  // Never driven by live viewability: the feed's viewability callback can
  // flicker to null while the sheet is showing, and that must not be able to
  // yank the fact out from under an open conversation.
  diveDeeperFact: Fact | null
  // Set while Rook is still on his way from onboarding into the Spark button.
  rookArriving: RookSpot | null
  setRookArriving: (spot: RookSpot | null) => void
  setActiveTab: (tab: Tab) => void
  openDiveDeeper: (fact?: Fact) => void
  setCurrentVisibleFact: (fact: Fact | null) => void
}

export const useUiStore = create<UiStore>()((set) => ({
  activeTab: 'home',
  currentVisibleFact: null,
  diveDeeperFact: null,
  rookArriving: null,
  setRookArriving: (rookArriving) => set({ rookArriving }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  // A given fact (a saved one, from the library) wins over the feed's.
  openDiveDeeper: (fact) =>
    set((s) => ({ diveDeeperFact: fact ?? s.currentVisibleFact ?? s.diveDeeperFact })),
  setCurrentVisibleFact: (fact) => set({ currentVisibleFact: fact }),
}))
