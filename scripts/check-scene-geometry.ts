import assert from 'node:assert/strict'
import { WORLD, computeSceneGeometry, roomLayerTransform, wallScale } from '../src/onboarding/sceneGeometry'
const devices = [
  { width: 360, height: 640, insetTop: 24, insetBottom: 0 },
  { width: 375, height: 667, insetTop: 20, insetBottom: 0 },
  { width: 390, height: 844, insetTop: 47, insetBottom: 34 },
  { width: 430, height: 932, insetTop: 59, insetBottom: 34 },
  { width: 820, height: 1180, insetTop: 24, insetBottom: 20 },
]
for (const device of devices) for (const fontScale of [1, 1.5, 2]) {
  const g = computeSceneGeometry({ ...device, fontScale })
  assert.ok(g.ctaTop + g.ctaHeight <= g.height-device.insetBottom-23, 'CTA must stay in the safe area at large text sizes')
  assert.ok(g.portal.height/g.portal.width >= 1.18-1e-9, 'Arch must keep its proportions')
  assert.ok(g.ctaHeight >= 58)
  for (let step=0; step<=100; step++) {
    const c=step/100
    const bg=roomLayerTransform(c,g,0)
    let previousScale=0
    for (const depth of [0,0.05,0.5,0.85]) {
      const p=roomLayerTransform(c,g,depth)
      assert.ok(Number.isFinite(p.scale) && p.scale>0, 'Camera must not cross a layer')
      assert.ok(p.scale >= previousScale-1e-9, 'Nearer planes magnify more')
      assert.equal(p.translateY,bg.translateY,'All planes share one optical axis')
      previousScale=p.scale
    }
  }
  const hero=roomLayerTransform(1,g,0.5)
  const feet=hero.translateY + (WORLD.feetY-6-WORLD.height/2)*hero.scale
  assert.ok(feet+20 <= g.contentTop,'Foreground UI must not displace Rook')
  assert.ok(Math.abs(hero.scale-g.roomScale1)<1e-8)
  // Every viewport corner must lie within the arch at arrival, including its
  // curved crown. Checking only the bounding rectangle misses cream corners.
  const scale=wallScale(1,g), radius=g.portal.width/2-8
  for(const x of [0,g.width]) for(const y of [0,g.height]) {
    const localX=g.portal.cx+(x-g.portal.cx)/scale
    const localY=g.portal.cy+(y-g.cameraY)/scale
    assert.ok(Math.abs(localX-g.portal.cx)<radius)
    assert.ok(localY<g.portal.top+g.portal.height-8)
    const arcY=g.portal.top+g.portal.width/2
    if(localY<arcY) assert.ok((localX-g.portal.cx)**2+(localY-arcY)**2<radius**2,'Arch crown must clear screen corners')
  }
}
console.log('Scene projection, mask coverage, grounding and large-text geometry OK (15 layouts × 101 camera positions)')
