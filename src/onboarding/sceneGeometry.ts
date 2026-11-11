// A fixed art coordinate system: resizing changes the camera, never individual art proportions.
export const WORLD = { width: 390, height: 844, feetX: 168, feetY: 637 } as const
export const CTA_HEIGHT = 58
// RN's JS string-origin parser in this version drops the integer portion of
// decimal px/% values (294.975px becomes 975px). Numeric tuples bypass it.
export function pointOrigin(x: number, y: number): [number, number, number] {
  return [x, y, 0]
}
export interface SceneInput {
  width: number; height: number; insetTop: number; insetBottom: number
  fontScale?: number; headlineHeight?: number
}
export interface PortalBox {
  left: number; top: number; width: number; height: number; cx: number; cy: number
}
export interface SceneGeometry {
  width: number; height: number; portal: PortalBox
  roomScale0: number; roomScale1: number; cameraTravel: number
  cameraY: number; wallScaleMax: number
  headlineTop: number; ctaTop: number; ctaHeight: number; ctaWidth: number
  bubbleTop: number; contentTop: number; bottomPad: number
}
export function computeSceneGeometry({ width, height, insetTop, insetBottom, fontScale = 1, headlineHeight = 70 * fontScale }: SceneInput): SceneGeometry {
  const usable = height - insetTop - insetBottom
  const top = insetTop + Math.min(usable * 0.075, 70)
  const ctaHeight = Math.max(CTA_HEIGHT, 24 * fontScale + 28)
  const gaps = usable < 700 || fontScale > 1.3 ? 22 : 30
  const available = height - insetBottom - top - headlineHeight - ctaHeight - gaps * 2 - 24
  const portalH = Math.max(64, Math.min(usable * 0.5, 500, available))
  const portalW = Math.min(width * 0.74, 360, portalH / 1.18)
  const portal = { left: (width - portalW) / 2, top, width: portalW, height: portalH, cx: width / 2, cy: top + portalH / 2 }
  const roomScale0 = portalW / WORLD.width
  const roomScale1 = Math.min(roomScale0 * 2, Math.max(roomScale0 * 1.12, Math.min(width / WORLD.width, usable / 900, 1.35)))
  // Reserve usable form space on short phones at the camera's arrival pose.
  // Later steps reuse this framing; Rook never jumps aside to make room.
  const heroFraction = 0.43 + 0.08 * Math.max(0, Math.min(1, (usable - 640) / 160))
  const heroFeet = insetTop + usable * heroFraction
  const cameraY = heroFeet - (WORLD.feetY - 6 - WORLD.height / 2) * roomScale1
  const headlineTop = top + portalH + gaps
  return {
    width, height, portal, roomScale0, roomScale1,
    cameraTravel: 1 - roomScale0 / roomScale1, cameraY,
    wallScaleMax: 2.8 * Math.max(width / portalW, height / portalH),
    headlineTop, ctaTop: headlineTop + headlineHeight + gaps,
    ctaHeight, ctaWidth: Math.min(width - 48, 420),
    bubbleTop: insetTop + 16,
    contentTop: heroFeet + Math.max(24, usable * 0.035), bottomPad: insetBottom + 24,
  }
}
// Pinhole projection. Every plane shares the optical axis and camera displacement.
export function roomLayerTransform(c: number, g: SceneGeometry, depth: number) {
  'worklet'
  const distance = 1.6 - depth * 1.2
  return {
    scale: g.roomScale0 / (1 - c * g.cameraTravel / distance),
    translateX: g.width / 2,
    translateY: g.portal.cy + c * (g.cameraY - g.portal.cy),
  }
}
export function wallScale(c: number, g: SceneGeometry) {
  'worklet'
  return 1 / (1 - c * (1 - 1 / g.wallScaleMax))
}
