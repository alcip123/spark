import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { EMPTY_ANSWERS, updateAnswers, type OnboardingAnswers } from '../onboarding/questionFlow'

// Separate from spark-store: reviewing this flow never completes onboarding,
// changes the feed, sends analytics, or submits a user's example as a fact.
type DraftStore = {
  answers: OnboardingAnswers
  hydrated: boolean
  update: (patch: Partial<OnboardingAnswers>) => void
}
export const useOnboardingDraft = create<DraftStore>()(persist((set) => ({
  answers: EMPTY_ANSWERS,
  hydrated: false,
  update: patch => set(state => ({ answers: updateAnswers(state.answers, patch) })),
}), {
  name: 'spark-onboarding-draft-v1',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: state => ({ answers: state.answers }),
  onRehydrateStorage: () => () => useOnboardingDraft.setState({ hydrated: true }),
}))
