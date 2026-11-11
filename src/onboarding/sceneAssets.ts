import type { ImageSourcePropType } from 'react-native'
// Art placements are fractions of the fixed 390 × 844 WORLD, including bleed.
// Sources remain optional until the production layers arrive. Never stretch art
// to a device aspect ratio: provide transparent, consistently registered canvases.
export type LayerKey = 'background' | 'glow' | 'midground' | 'rook' | 'rookTurn' | 'foregroundLeft' | 'foregroundRight'
export interface LayerSpec { source?: ImageSourcePropType; x: number; y: number; w: number; h: number; depth: number }
export const LAYERS: Record<LayerKey, LayerSpec> = {
  background: { x: -1.5, y: -1, w: 4, h: 3, depth: 0 },
  glow: { x: 0.72, y: 0.48, w: 0.2, h: 0.12, depth: 0.05 },
  midground: { x: -1.5, y: 0.74, w: 4, h: 2, depth: 0.5 },
  rook: { source: require('../../assets/mascot/rook.png'), x: 0, y: 0, w: 0.85, h: 0, depth: 0.5 },
  rookTurn: { x: 0, y: 0, w: 0.85, h: 0, depth: 0.5 },
  foregroundLeft: { x: -0.16, y: 0.65, w: 0.3, h: 0.22, depth: 0.85 },
  foregroundRight: { x: 0.88, y: 0.68, w: 0.28, h: 0.22, depth: 0.85 },
}
export const ROOM_ORDER: LayerKey[] = ['background', 'glow', 'midground', 'rook']
export const FOREGROUND_ORDER: LayerKey[] = ['foregroundLeft', 'foregroundRight']
export const ROOK_PLACEMENT = {
  aspect: 1283 / 1226,
  // Actual feet in the padded PNG, not the bottom of its transparent canvas.
  anchorX: 0.56, anchorY: 0.943,
  stepX: 12, stepY: -6,
} as const
