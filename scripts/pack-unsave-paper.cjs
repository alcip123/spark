// Usage: node scripts/pack-unsave-paper.cjs <render-dir> --label-only
//        node scripts/pack-unsave-paper.cjs <render-dir>
// Dev-only: sharp is already a project dependency. Blender is an offline tool.
const sharp = require('sharp')
const path = require('node:path')
const fs = require('node:fs/promises')

async function main() {
  const directory = process.argv[2]
  if (!directory) throw new Error('Supply a temporary render directory')
  const root = path.resolve(__dirname, '..')
  const theme = process.argv.includes('--dark') ? 'dark' : 'light'
  // Read the existing app tokens; the generated surface follows the native
  // toast instead of introducing a second palette.
  const themeSource = await fs.readFile(path.join(root, 'src/theme.ts'), 'utf8')
  const block = themeSource.split(`const ${theme}Colors`)[1].split('\n}')[0]
  const token = name => {
    const match = block.match(new RegExp(`${name}:\\s*'(#[0-9A-Fa-f]{6})'`))
    if (!match) throw new Error(`Missing ${theme} color token: ${name}`)
    return match[1]
  }
  const surface = token('bgAlt'), ink = token('textPrimary'), border = token('border')
  const rgb = hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16))
  await fs.mkdir(directory, { recursive: true })
  if (process.argv.includes('--label-only')) {
    const text = await sharp({ text: {
      text: `<span foreground="${ink}">Removed from saved</span>`, font: 'Inter Medium 64', rgba: true,
      fontfile: path.join(root, 'node_modules/@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
    } }).png().toBuffer()
    const outline = Buffer.from(`<svg width="920" height="216"><rect x="0.667" y="0.667" width="918.666" height="214.666" rx="80" fill="${surface}" stroke="${border}" stroke-width="1.333"/></svg>`)
    await sharp(outline).composite([{ input: text, gravity: 'centre' }]).png().toFile(path.join(directory, 'paper-label.png'))
    return
  }
  const preview = process.argv.includes('--preview')
  const indices = preview ? [0, 16, 32, 48, 59, 76, 95, 107] : Array.from({ length: 108 }, (_, index) => index)
  const width = 512, height = 192, columns = preview ? 2 : 8, frames = indices.length
  const rows = Math.ceil(frames / columns)
  const composites = []
  // Calibrate flat diffuse lighting to the exact UI fill / ink. Preserve the
  // folds' light and shadow differences, avoiding a visible color jump at swap.
  const flat = await sharp(path.join(directory, 'paper-000.png')).ensureAlpha().raw().toBuffer()
  const paperSamples = [], inkSamples = []
  for (let y = 90; y < 102; y++) for (let x = 60; x < 70; x++) paperSamples.push([...flat.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)])
  for (let y = 70; y < 122; y++) for (let x = 90; x < 420; x++) inkSamples.push([...flat.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)])
  const lightness = pixel => pixel[0] + pixel[1] + pixel[2]
  inkSamples.sort((a, b) => theme === 'dark' ? lightness(b) - lightness(a) : lightness(a) - lightness(b))
  const average = samples => [0, 1, 2].map(channel => samples.reduce((sum, p) => sum + p[channel], 0) / samples.length)
  const fromPaper = average(paperSamples), fromInk = average(inkSamples.slice(0, 64))
  const toPaper = rgb(surface), toInk = rgb(ink)
  const gain = toPaper.map((value, c) => (value - toInk[c]) / (fromPaper[c] - fromInk[c]))
  const offset = toPaper.map((value, c) => value - gain[c] * fromPaper[c])
  for (let cell = 0; cell < frames; cell++) {
    const index = indices[cell]
    const input = path.join(directory, `paper-${String(index).padStart(3, '0')}.png`)
    const meta = await sharp(input).metadata()
    if (meta.width !== width || meta.height !== height || !meta.hasAlpha) throw new Error(`Bad frame: ${input}`)
    const pixels = await sharp(input).ensureAlpha().raw().toBuffer()
    for (let pixel = 0; pixel < pixels.length; pixel += 4) for (let channel = 0; channel < 3; channel++) {
      pixels[pixel + channel] = Math.max(0, Math.min(255, Math.round(pixels[pixel + channel] * gain[channel] + offset[channel])))
    }
    const calibrated = await sharp(pixels, { raw: { width, height, channels: 4 } }).png().toBuffer()
    composites.push({ input: calibrated, left: cell % columns * width, top: Math.floor(cell / columns) * height })
  }
  const asset = preview ? path.join(directory, 'calibrated-preview.png') : path.join(root, `assets/unsave-paper-atlas${theme === 'dark' ? '-dark' : ''}.png`)
  await sharp({ create: { width: width * columns, height: height * rows, channels: 4, background: '#00000000' } })
    .composite(composites).png({ palette: true, colours: 256, dither: 0.3, effort: 10 }).toFile(asset)
  console.log(`Packed ${frames} frames into ${asset} (${(await fs.stat(asset)).size} bytes)`)
}
main().catch(error => { console.error(error); process.exitCode = 1 })
