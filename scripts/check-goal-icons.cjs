// Fails if an option icon would show a box on the selected (tinted) row.
const assert = require('node:assert/strict')
const path = require('node:path')
const sharp = require('sharp')
const { icons } = require('./cut-goal-icons.cjs')
Promise.all(icons().map(async file => {
  const { data, info: { width: w, height: h } } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (const p of [0, w - 1, w * (h - 1), w * h - 1])
    assert.equal(data[p * 4 + 3], 0, `${path.basename(file)} has a solid background; run node scripts/cut-goal-icons.cjs`)
})).then(() => console.log(`PASS: ${icons().length} option icons have clear backgrounds.`))
  .catch(error => { console.error(error.message); process.exitCode = 1 })
