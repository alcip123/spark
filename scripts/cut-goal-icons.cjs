// Option icons sit on a tinted row once selected, so their white paper must be transparent.
// Clears white from the edges inward; whites inside the drawing stay. Safe to run again.
// Run after adding or replacing any assets/onboarding/goal-*.png.
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')
const root = path.resolve(__dirname, '../assets/onboarding')
const PAPER = 236

async function cut(file) {
  const { data, info: { width: w, height: h } } = await sharp(fs.readFileSync(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  if (data[3] === 0) return
  const src = Buffer.from(data)
  const paper = new Uint8Array(w * h)
  const queue = []
  const add = p => { if (!paper[p] && Math.min(src[p * 4], src[p * 4 + 1], src[p * 4 + 2]) >= PAPER) { paper[p] = 1; queue.push(p) } }
  for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x) }
  for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1) }
  while (queue.length) {
    const p = queue.pop(), x = p % w
    if (x) add(p - 1)
    if (x < w - 1) add(p + 1)
    if (p >= w) add(p - w)
    if (p < w * (h - 1)) add(p + w)
  }
  for (let p = 0; p < w * h; p++) {
    if (paper[p]) { data[p * 4 + 3] = 0; continue }
    // Soft rim: take the white out of edge pixels, judged against the darkest pixel beside them.
    let rim = false, dark = 255
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const x = p % w + dx, y = Math.floor(p / w) + dy
      if (x < 0 || y < 0 || x >= w || y >= h) continue
      const n = y * w + x
      if (paper[n]) rim = true
      dark = Math.min(dark, src[n * 4], src[n * 4 + 1], src[n * 4 + 2])
    }
    if (!rim) continue
    const min = Math.min(src[p * 4], src[p * 4 + 1], src[p * 4 + 2])
    const alpha = Math.max(0.02, Math.min(1, (255 - min) / Math.max(1, 255 - dark)))
    for (let c = 0; c < 3; c++) data[p * 4 + c] = Math.max(0, Math.round(255 - (255 - src[p * 4 + c]) / alpha))
    data[p * 4 + 3] = Math.round(alpha * 255)
  }
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toFile(file)
}

const icons = () => fs.readdirSync(root).filter(f => /^goal-.*\.png$/.test(f) && !f.includes('reference')).map(f => path.join(root, f))
const cutGoalIcons = () => Promise.all(icons().map(cut))
module.exports = { cutGoalIcons, icons }
if (require.main === module) cutGoalIcons().then(() => console.log('Option icons have clear backgrounds.'))
  .catch(error => { console.error(error); process.exitCode = 1 })
