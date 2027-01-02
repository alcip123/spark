import { StyleSheet } from 'react-native'
import { useMemo } from 'react'
import { useTheme, type Theme } from '../theme'

// Shared by save and unsave so confirmation surfaces stay visually consistent.
const makeSaveNoticeStyles = ({ colors, typography }: Theme) => StyleSheet.create({
  position: { position: 'absolute', left: 60, right: 16, alignItems: 'center', zIndex: 10 },
  banner: { maxWidth: 420, paddingHorizontal: 14, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', borderRadius: 20, backgroundColor: colors.bgAlt, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  message: { ...typography.body, textAlign: 'center' },
})

export function useSaveNoticeStyles() {
  const theme = useTheme()
  return useMemo(() => makeSaveNoticeStyles(theme), [theme])
}
