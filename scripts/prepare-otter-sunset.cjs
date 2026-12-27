// Split the goals otter scene into layers for its sunset, without redrawing:
//   otter-front.png  the scene with everything above the horizon made transparent
//   otter-sun-disc.png / otter-sun-rays.png  the sun and its rays, unmixed
//                    from the paper white, split so the rays can move alone
// In the app the sky sits at the back, then the sun, then the scene, so rays
// that swing low pass behind the sea. Re-run after otter-goals-scene.png changes.
const path = require('node:path')
const sharp = require('sharp')
const root = path.resolve(__dirname, '../assets/onboarding')
const SUN = { left: 250, top: 0, width: 350, height: 215 }
// The disc's centre and radius in the scene; the rays all start beyond RAYS_FROM.
const DISC = { cx: 426, cy: 180, r: 94 }, RAYS_FROM = 104

// Colour-to-alpha against paper white: the darkest channel sets coverage.
function unmixWhite(data, i) {
  const a = Math.min(1, (252 - Math.min(data[i], data[i + 1], data[i + 2])) / 110)
  if (a <= 0) { data[i + 3] = 0; return }
  for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - 252 * (1 - a)) / a)))
  data[i + 3] = Math.round(255 * a)
}

async function main() {
  const { data, info } = await sharp(path.join(root, 'otter-goals-scene.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  // The horizon is the first purple ink in each column (the sun and rays are orange).
  const horizon = new Int32Array(w)
  for (let x = 0; x < w; x++) {
    let y = 0
    for (; y < h; y++) {
      const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2]
      if (b - r > 30 && (r + g + b) / 3 < 190) break
    }
    horizon[x] = y
  }
  const front = Buffer.from(data), disc = Buffer.alloc(SUN.width * SUN.height * 4), rays = Buffer.alloc(SUN.width * SUN.height * 4)
  for (let x = 0; x < w; x++) for (let y = 0; y < horizon[x]; y++) {
    const i = (y * w + x) * 4
    // Keep a 2 px soft edge above the ink line so it stays anti-aliased.
    const d = horizon[x] - y
    if (d > 2) front[i + 3] = 0
    else unmixWhite(front, i)
    const sx = x - SUN.left, sy = y - SUN.top
    // The horizon's ink edge stays with the scene, out of the moving rays.
    if (d > 2 && sx >= 0 && sx < SUN.width && sy >= 0 && sy < SUN.height) {
      const o = (sy * SUN.width + sx) * 4
      const layer = Math.hypot(x - DISC.cx, y - DISC.cy) < RAYS_FROM ? disc : rays
      data.copy(layer, o, i, i + 4)
      unmixWhite(layer, o)
    }
  }
  await sharp(front, { raw: { width: w, height: h, channels: 4 } }).png().toFile(path.join(root, 'otter-front.png'))
  for (const [name, layer] of [['otter-sun-disc.png', disc], ['otter-sun-rays.png', rays]])
    await sharp(layer, { raw: { width: SUN.width, height: SUN.height, channels: 4 } }).png().toFile(path.join(root, name))
  console.log(`Saved otter-front.png (sky cleared above a ${Math.min(...horizon)}–${Math.max(...horizon)} px horizon) and the sun's disc and rays at`, SUN)
}
main().catch(error => { console.error(error); process.exitCode = 1 })
