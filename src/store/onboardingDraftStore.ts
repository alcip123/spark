import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { EMPTY_ANSWERS, migrateAnswers, updateAnswers, type OnboardingAnswers } from '../onboarding/questionFlow'

// Separate from spark-store. Answers never change the feed, and a user's
// example is never sent anywhere or submitted as a fact. App.tsx stamps
// completedAt when the person leaves the review screen (O16, O20); Settings
// reads and writes dailyMinutes here (O12).
type DraftStore = {
  answers: OnboardingAnswers
  completedAt: number | null
  hydrated: boolean
  update: (patch: Partial<OnboardingAnswers>) => void
  complete: () => void
}
export const useOnboardingDraft = create<DraftStore>()(persist((set) => ({
  answers: EMPTY_ANSWERS,
  completedAt: null,
  hydrated: false,
  update: patch => set(state => ({ answers: updateAnswers(state.answers, patch) })),
  complete: () => set({ completedAt: Date.now() }),
}), {
  name: 'spark-onboarding-draft-v1',
  version: 1,
  migrate: saved => {
    const draft = saved as Pick<DraftStore, 'answers' | 'completedAt'>
    return { ...draft, answers: migrateAnswers(draft.answers) } as DraftStore
  },
  storage: createJSONStorage(() => AsyncStorage),
  partialize: state => ({ answers: state.answers, completedAt: state.completedAt }),
  onRehydrateStorage: () => () => useOnboardingDraft.setState({ hydrated: true }),
}))
