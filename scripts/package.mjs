import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const version = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).version
const manifest = JSON.parse(readFileSync(resolve(root, 'extension/manifest.json'), 'utf8'))

if (manifest.version !== version) {
  throw new Error(`extension/manifest.json version ${manifest.version} does not match package.json ${version}`)
}

const build = spawnSync(process.execPath, [resolve(root, 'scripts/build.mjs')], {
  cwd: root,
  stdio: 'inherit',
})
if (build.status !== 0) {
  throw new Error('Build failed')
}

const required = [
  'manifest.json',
  'content.js',
  'popup.html',
  'popup.js',
  'popup.css',
  'icons/icon-16.png',
  'icons/icon-32.png',
  'icons/icon-48.png',
  'icons/icon-128.png',
  'icons/icon.ico',
]
const extensionDir = resolve(root, 'dist/extension')
const chromeDir = resolve(root, 'dist/package-chrome')
const firefoxDir = resolve(root, 'dist/package-firefox')
const safariDir = resolve(root, 'dist/package-safari')
const chromeZip = resolve(root, `dist/github-more-gradient-steps-chrome-${version}.zip`)
const firefoxXpi = resolve(root, `dist/github-more-gradient-steps-firefox-${version}.xpi`)
const safariZip = resolve(root, `dist/github-more-gradient-steps-safari-${version}.zip`)
const committedSafariDir = resolve(root, 'packages/safari')
const committedSafariZip = resolve(root, `packages/github-more-gradient-steps-safari-${version}.zip`)
const committedChromeZip = resolve(root, `packages/github-more-gradient-steps-chrome-${version}.zip`)
const committedFirefoxXpi = resolve(root, `packages/github-more-gradient-steps-firefox-${version}.xpi`)

rmSync(chromeDir, { recursive: true, force: true })
rmSync(firefoxDir, { recursive: true, force: true })
rmSync(safariDir, { recursive: true, force: true })
rmSync(chromeZip, { force: true })
rmSync(firefoxXpi, { force: true })
rmSync(safariZip, { force: true })
mkdirSync(chromeDir, { recursive: true })
mkdirSync(firefoxDir, { recursive: true })
mkdirSync(safariDir, { recursive: true })

cpSync(extensionDir, chromeDir, { recursive: true })
cpSync(extensionDir, firefoxDir, { recursive: true })
cpSync(extensionDir, safariDir, { recursive: true })

const chromeManifest = JSON.parse(readFileSync(resolve(chromeDir, 'manifest.json'), 'utf8'))
delete chromeManifest.browser_specific_settings
writeFileSync(resolve(chromeDir, 'manifest.json'), `${JSON.stringify(chromeManifest, null, 2)}\n`)

const safariManifest = JSON.parse(readFileSync(resolve(safariDir, 'manifest.json'), 'utf8'))
safariManifest.browser_specific_settings = {
  safari: {
    strict_min_version: '16.4',
  },
}
writeFileSync(resolve(safariDir, 'manifest.json'), `${JSON.stringify(safariManifest, null, 2)}\n`)

for (const dir of [chromeDir, firefoxDir, safariDir]) {
  for (const file of required) {
    readFileSync(resolve(dir, file))
  }
}

function zipDirectory(sourceDir, archivePath) {
  const result = spawnSync('zip', ['-r', '-X', archivePath, '.'], {
    cwd: sourceDir,
    stdio: 'inherit',
  })
  if (result.status !== 0) {
    throw new Error(`zip failed for ${archivePath}`)
  }
}

zipDirectory(chromeDir, chromeZip)
zipDirectory(firefoxDir, firefoxXpi)
zipDirectory(safariDir, safariZip)

rmSync(resolve(root, 'packages'), { recursive: true, force: true })
mkdirSync(committedSafariDir, { recursive: true })
cpSync(safariDir, committedSafariDir, { recursive: true })
cpSync(safariZip, committedSafariZip)
cpSync(chromeZip, committedChromeZip)
cpSync(firefoxXpi, committedFirefoxXpi)

console.log(chromeZip)
console.log(firefoxXpi)
console.log(safariZip)
console.log(committedChromeZip)
console.log(committedFirefoxXpi)
console.log(committedSafariZip)
