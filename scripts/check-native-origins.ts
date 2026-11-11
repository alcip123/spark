import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import { computeSceneGeometry, pointOrigin, wallScale } from '../src/onboarding/sceneGeometry'

// Exercise the installed RN processor, not a duplicate of its parsing logic.
// Browser CSS accepts decimal origin strings and cannot expose this regression.
const require = createRequire(import.meta.url)
const processorPath = require.resolve('react-native/Libraries/StyleSheet/processTransformOrigin')
const { code } = require('@babel/core').transformSync(readFileSync(processorPath, 'utf8'), {
  configFile: false,
  babelrc: false,
  plugins: ['@babel/plugin-transform-flow-strip-types', '@babel/plugin-transform-modules-commonjs'],
})
const processorModule = { exports: {} as { default?: (value: unknown) => Array<number | string> } }
runInNewContext(code, {
  module: processorModule, exports: processorModule.exports,
  require: createRequire(processorPath), __DEV__: true,
})
const processOrigin = processorModule.exports.default!
const g = computeSceneGeometry({ width: 390, height: 844, insetTop: 47, insetBottom: 34 })
const oldOrigin = processOrigin(`${g.portal.cx}px ${g.portal.cy}px`)
const origin = processOrigin(pointOrigin(g.portal.cx, g.portal.cy))
assert.deepEqual(Array.from(origin), [g.portal.cx, g.portal.cy, 0])

// The real rendered pivot, not just the intended geometry, must track the
// camera axis throughout the push. A bad origin amplifies with wall scale.
for (let frame = 0; frame <= 100; frame++) {
  const c = frame / 100
  const y = Number(origin[1]) + (g.portal.cy - Number(origin[1])) * wallScale(c, g)
    + c * (g.cameraY - g.portal.cy)
  assert.ok(Math.abs(y - (g.portal.cy + c * (g.cameraY - g.portal.cy))) < 1e-8)
}
const width = 331.5, height = width * 1283 / 1226
const feet = pointOrigin(width * 0.56, height * 0.943)
assert.deepEqual(Array.from(processOrigin(feet)), feet, 'Rook must keep the actual decimal feet anchor')

// Cover the component wiring as well as the helper: reintroducing a CSS
// string in either Animated.View would bypass this fix.
for (const file of ['PortalFrame.tsx', 'RookCharacter.tsx']) {
  const source = readFileSync(new URL(`../src/onboarding/${file}`, import.meta.url), 'utf8')
  assert.match(source, /transformOrigin:\s*pointOrigin\(/, `${file} must use the numeric origin`)
}
console.log('Native origin regression OK: portal and Rook retain decimal coordinates')
console.log('Installed RN parsing of the former portal string:', oldOrigin, 'intended:', origin)
