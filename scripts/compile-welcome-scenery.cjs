// Bake the existing SVG composition into a static plate and small sprites.
// This is a build step, never work performed by the app or the user's phone.
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')
const root = path.resolve(__dirname, '../assets/onboarding')
const output = path.join(root, 'compiled')
const bubbles = [
  [133, 356, 7, 48], [532, 364, 5, 54], [573, 388, 9, 76], [102, 409, 5, 88],
  [718, 560, 4, 30], [706, 602, 7, 44], [720, 652, 6, 64], [230, 659, 5, 38],
]
const plant = 'M718 27 L799 27 L804 87 L778 126 L755 136 L754 154 L804 156 L810 180 L770 196 L751 211 L751 241 L735 241 L736 195 L727 161 L714 154 L686 153 L676 129 L706 116 L731 121 L729 91 L729 72 L726 72 Z'
const repair = 'M710 27 L799 27 L804 87 L778 126 L755 136 L754 154 L804 156 L810 180 L770 196 L751 211 L751 241 L735 241 L736 195 L727 161 L714 154 L686 153 L676 129 L706 116 L731 121 L710 91 Z'

async function main() {
  await fs.mkdir(output, { recursive: true })
  const original = (await fs.readFile(path.join(root, 'shark-tree-still.png'))).toString('base64')
  const sky = (await fs.readFile(path.join(root, 'plant-sky-repair.png'))).toString('base64')
  const image = `<image id="original" width="853" height="850" href="data:image/png;base64,${original}"/>`
  const svg = (defs, body, viewBox = '0 0 853 850', width = 853, height = 850) =>
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}"><defs>${image}${defs}</defs>${body}</svg>`)
  const masks = bubbles.map(([x, y, radius], i) => {
    const r = radius + 5
    return `<radialGradient id="fade${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset=".7" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient><mask id="repair${i}" maskUnits="userSpaceOnUse" x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#fade${i})"/></mask>`
  }).join('')
  const patches = bubbles.map((_, i) => `<g mask="url(#repair${i})"><use href="#original" x="32"/></g>`).join('')
  await sharp(svg(`<clipPath id="plant-repair"><path d="${repair}"/></clipPath>${masks}`,
    `<use href="#original"/><image width="853" height="850" preserveAspectRatio="none" href="data:image/png;base64,${sky}" clip-path="url(#plant-repair)"/>${patches}`))
    .png().toFile(path.join(output, 'scene.png'))
  await sharp(svg(`<clipPath id="plant"><path d="${plant}"/></clipPath>`,
    '<use href="#original" clip-path="url(#plant)"/>', '674 25 138 218', 138, 218))
    .png().toFile(path.join(output, 'plant.png'))
  for (const [x, y, radius] of bubbles) {
    await sharp(svg(`<clipPath id="bubble"><circle cx="${x}" cy="${y}" r="${radius}"/></clipPath>`,
      '<use href="#original" clip-path="url(#bubble)"/>', `${x-radius} ${y-radius} ${radius*2} ${radius*2}`, radius*2, radius*2))
      .png().toFile(path.join(output, `bubble-${x}.png`))
  }
  console.log('Compiled static scene, 138×218 plant and eight 8–18 px bubble sprites; originals preserved.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
