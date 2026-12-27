// Slice the user's approved screen into UI assets without redrawing any pixels.
// Keep labels, borders and controls native; preserve the full supplied reference.
const path = require('node:path')
const sharp = require('sharp')
const { cutGoalIcons } = require('./cut-goal-icons.cjs')
const root = path.resolve(__dirname, '../assets/onboarding')
const source = path.join(root, 'otter-goals-reference.png')
const crops = [
  ['otter-goals-scene.png', 0, 148, 852, 580],
  ['goal-learn.png', 76, 950, 136, 104],
  ['goal-conversations.png', 76, 1092, 136, 106],
  ['goal-curiosity.png', 76, 1235, 136, 104],
  ['goal-scrolling.png', 74, 1376, 138, 105],
]
Promise.all(crops.map(([file, left, top, width, height]) =>
  sharp(source).extract({ left, top, width, height }).png().toFile(path.join(root, file))))
  .then(cutGoalIcons)
  .then(() => console.log('Saved the exact otter scene and four option icons.'))
  .catch(error => { console.error(error); process.exitCode = 1 })
