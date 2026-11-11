import { Platform, Share } from 'react-native'
import { useFeedStore } from '../store/feedStore'
import type { Fact } from '../types'
import { track } from './analytics'

// Engagement points feeding the personalization weights in useFeed
const POINTS_SHARE = 2

/** L04: one share path for the feed and the library, so both are counted alike. */
export function shareFact(fact: Fact, entry: 'feed' | 'library') {
  // Credited when the sheet opens: Android can't tell us whether it was used.
  useFeedStore.getState().recordEngagement(fact, POINTS_SHARE)
  track('fact_shared', { fact_id: fact.id, category: fact.categorySlug, entry })
  Share.share({ message: fact.text })
    .then((result) => {
      if (Platform.OS === 'ios' && result.action === Share.sharedAction) {
        track('fact_share_completed', { fact_id: fact.id, entry })
      }
    })
    .catch(() => {})
}
