import { startRuntime } from '../core/runtime'
import { DEFAULT_SETTINGS, normalizeSettings, SETTINGS_KEY, type Settings } from '../core/settings'

const api: BrowserApi = typeof browser !== 'undefined' && browser ? browser : chrome

let settings: Settings = DEFAULT_SETTINGS
const runtime = startRuntime(() => settings)

void loadSettings().then((next) => {
  settings = next
  runtime.refresh()
})

api.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync' && area !== 'local') return
  const change = changes[SETTINGS_KEY]
  if (!change) return
  settings = normalizeSettings(change.newValue)
  runtime.refresh()
})

async function loadSettings(): Promise<Settings> {
  const stored = await api.storage.sync.get(SETTINGS_KEY)
  return stored[SETTINGS_KEY] ? normalizeSettings(stored[SETTINGS_KEY]) : DEFAULT_SETTINGS
}
