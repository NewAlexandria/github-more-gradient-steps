import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const userscriptHeader = `// ==UserScript==
// @name         GitHub More Gradient Steps
// @namespace    https://github.com/NewAlexandria/github-more-gradient-steps
// @version      0.2.0
// @description  More gradient steps for the GitHub contribution graph
// @author       NewAlexandria
// @license      MIT
// @match        https://github.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

`

await build({ configFile: resolve(root, 'vite.userscript.config.ts') })
const userscriptPath = resolve(root, 'userscript/github-more-gradient-steps.user.js')
const userscriptBody = readFileSync(userscriptPath, 'utf8').replace(/^\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\s*/, '')
writeFileSync(userscriptPath, userscriptHeader + userscriptBody)

await build({ configFile: resolve(root, 'vite.extension.config.ts') })
await build({ configFile: resolve(root, 'vite.extension-content.config.ts') })

mkdirSync(resolve(root, 'dist/extension'), { recursive: true })
copyFileSync(resolve(root, 'extension/manifest.json'), resolve(root, 'dist/extension/manifest.json'))
cpSync(resolve(root, 'icons'), resolve(root, 'dist/extension/icons'), { recursive: true })
