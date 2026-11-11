// Cross-platform Expo Go preview. Reload returns to the welcome without
// clearing the user's persisted completion flag or existing preferences.
const { spawn } = require('node:child_process')
const expoCli = require.resolve('expo/bin/cli')
const child = spawn(process.execPath, [expoCli, 'start', '--go', '--tunnel', '--port', '8096'], {
  stdio: 'inherit',
  env: { ...process.env, EXPO_PUBLIC_ONBOARDING_PREVIEW: '1' },
})
child.on('error', error => { console.error(error.message); process.exitCode = 1 })
child.on('exit', code => { process.exitCode = code ?? 1 })
