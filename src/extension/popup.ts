import { buildPalette, spectrumFor } from '../core/palette'
import { DEFAULT_SETTINGS, normalizeSettings, SETTINGS_KEY, type Settings } from '../core/settings'
import { bindForm, fillForm, renderPreview } from '../ui/controls'

const api: BrowserApi = typeof browser !== 'undefined' && browser ? browser : chrome
const formEl = document.querySelector('#settings')
const statusEl = document.querySelector('#status')
const previewEl = document.querySelector('[data-preview]')

if (!(formEl instanceof HTMLFormElement) || !(previewEl instanceof HTMLElement) || !(statusEl instanceof HTMLElement)) {
  throw new Error('Popup markup is missing required controls.')
}

const form = formEl
const status = statusEl
const preview = previewEl

void init()

async function init(): Promise<void> {
  try {
    const settings = await loadSettings()
    fillForm(form, settings)
    paintPreview(settings)
    bindForm(form, (next) => {
      paintPreview(next)
      void saveSettings(next)
    })
    setStatus('')
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Could not load settings.', 'error')
    fillForm(form, DEFAULT_SETTINGS)
    paintPreview(DEFAULT_SETTINGS)
  }
}

async function loadSettings(): Promise<Settings> {
  const stored = await api.storage.sync.get(SETTINGS_KEY)
  return stored[SETTINGS_KEY] ? normalizeSettings(stored[SETTINGS_KEY]) : DEFAULT_SETTINGS
}

async function saveSettings(settings: Settings): Promise<void> {
  try {
    await api.storage.sync.set({ [SETTINGS_KEY]: settings })
    setStatus('Saved. Open a GitHub profile to see the new steps.')
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Could not save settings.', 'error')
  }
}

function paintPreview(settings: Settings): void {
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const spectrum = spectrumFor(settings.preset, dark, settings.low, settings.high)
  renderPreview(preview, [spectrum.empty, ...buildPalette(settings.steps, spectrum.low, spectrum.high)])
}

function setStatus(message: string, kind: 'error' | 'ok' = 'ok'): void {
  status.hidden = message.length === 0
  status.dataset.kind = kind
  status.textContent = message
}
