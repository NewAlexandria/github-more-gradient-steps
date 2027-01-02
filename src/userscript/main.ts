import { applyGradient } from '../core/apply'
import { buildPalette, spectrumFor } from '../core/palette'
import { startRuntime } from '../core/runtime'
import { DEFAULT_SETTINGS, normalizeSettings, SETTINGS_KEY, type Settings } from '../core/settings'
import { isDarkTheme } from '../core/theme'
import { bindForm, fillForm, renderPreview } from '../ui/controls'
import panelCss from '../ui/panel.css?inline'

const PANEL_ATTR = 'data-mgs-panel'

let settings = loadSettings()
const runtime = startRuntime(() => settings)

injectStyle()
ensurePanel()
const panelObserver = new MutationObserver(() => ensurePanel())
panelObserver.observe(document.documentElement, { childList: true, subtree: true })

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? normalizeSettings(JSON.parse(raw)) : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

function saveSettings(next: Settings): void {
  settings = next
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  runtime.refresh()
  updatePreview()
}

function injectStyle(): void {
  if (document.getElementById('mgs-panel-style')) return
  const style = document.createElement('style')
  style.id = 'mgs-panel-style'
  style.textContent = panelCss
  document.documentElement.append(style)
}

function ensurePanel(): void {
  const host = document.querySelector('.js-yearly-contributions')
  if (!host || host.querySelector(`[${PANEL_ATTR}]`)) return

  const panel = document.createElement('details')
  panel.setAttribute(PANEL_ATTR, '')
  panel.className = 'mgs-panel'
  panel.open = false
  panel.innerHTML = `
    <summary>More gradient steps</summary>
    <form class="mgs-form">
      <label class="mgs-row"><input type="checkbox" name="enabled" /> Recolor this calendar</label>
      <label>Steps <span data-steps-value>6</span>
        <input type="range" name="steps" min="2" max="32" step="1" />
      </label>
      <label>Outline top days <span data-top-days-value>5</span>
        <input type="range" name="topDays" min="3" max="5" step="1" />
      </label>
      <label>Scale
        <select name="scale">
          <option value="log">Log</option>
          <option value="linear">Linear</option>
          <option value="quantile">Quantile</option>
        </select>
      </label>
      <label>Preset
        <select name="preset">
          <option value="github">GitHub green</option>
          <option value="ocean">Ocean</option>
          <option value="ember">Ember</option>
          <option value="violet">Violet</option>
          <option value="rainbow">Rainbow</option>
          <option value="heat">Green, yellow, red</option>
          <option value="rwb">Red, white, blue</option>
          <option value="custom">Custom</option>
        </select>
      </label>
      <div class="mgs-custom" data-custom-colors hidden>
        <label>Custom colors
          <select name="customStops">
            <option value="2">Two colors</option>
            <option value="3">Three colors</option>
          </select>
        </label>
        <div class="mgs-row">
          <label>Low <input type="color" name="low" /></label>
          <label data-custom-mid hidden>Mid <input type="color" name="mid" /></label>
          <label>High <input type="color" name="high" /></label>
        </div>
      </div>
      <div class="mgs-preview" data-preview></div>
    </form>
  `
  host.append(panel)
  const form = panel.querySelector('form')
  if (!(form instanceof HTMLFormElement)) return
  fillForm(form, settings)
  bindForm(form, saveSettings)
  updatePreview()
}

function updatePreview(): void {
  const preview = document.querySelector<HTMLElement>(`[${PANEL_ATTR}] [data-preview]`)
  if (!preview) return
  const spectrum = spectrumFor(settings.preset, isDarkTheme(), settings)
  renderPreview(preview, [spectrum.empty, ...buildPalette(settings.steps, spectrum.stops)])
  if (settings.enabled) applyGradient(settings, document)
}
