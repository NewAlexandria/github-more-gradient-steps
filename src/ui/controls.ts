import { isCustomStopCount, isPresetId, type CustomStopCount, type PresetId } from '../core/palette'
import { clampSteps, isScaleMode, type ScaleMode } from '../core/scale'
import { normalizeSettings, type Settings } from '../core/settings'

export function settingsFromForm(form: HTMLFormElement): Settings {
  const data = new FormData(form)
  return normalizeSettings({
    enabled: data.get('enabled') === 'on' || data.get('enabled') === 'true',
    steps: Number(data.get('steps')),
    scale: String(data.get('scale') ?? ''),
    preset: String(data.get('preset') ?? ''),
    customStops: Number(data.get('customStops')),
    low: String(data.get('low') ?? ''),
    mid: String(data.get('mid') ?? ''),
    high: String(data.get('high') ?? ''),
    topDays: Number(data.get('topDays')),
  })
}

export function fillForm(form: HTMLFormElement, settings: Settings): void {
  const enabled = form.elements.namedItem('enabled')
  const steps = form.elements.namedItem('steps')
  const stepsValue = form.querySelector('[data-steps-value]')
  const scale = form.elements.namedItem('scale')
  const preset = form.elements.namedItem('preset')
  const customStops = form.elements.namedItem('customStops')
  const low = form.elements.namedItem('low')
  const mid = form.elements.namedItem('mid')
  const high = form.elements.namedItem('high')
  const topDays = form.elements.namedItem('topDays')
  const topDaysValue = form.querySelector('[data-top-days-value]')

  if (enabled instanceof HTMLInputElement) enabled.checked = settings.enabled
  if (steps instanceof HTMLInputElement) steps.value = String(settings.steps)
  if (stepsValue) stepsValue.textContent = String(settings.steps)
  if (scale instanceof HTMLSelectElement && isScaleMode(settings.scale)) scale.value = settings.scale
  if (preset instanceof HTMLSelectElement && isPresetId(settings.preset)) preset.value = settings.preset
  if (customStops instanceof HTMLSelectElement && isCustomStopCount(settings.customStops)) {
    customStops.value = String(settings.customStops)
  }
  if (low instanceof HTMLInputElement) low.value = settings.low
  if (mid instanceof HTMLInputElement) mid.value = settings.mid
  if (high instanceof HTMLInputElement) high.value = settings.high
  if (topDays instanceof HTMLInputElement) topDays.value = String(settings.topDays)
  if (topDaysValue) topDaysValue.textContent = String(settings.topDays)
  syncCustomFields(form, settings.preset, settings.customStops)
}

export function bindForm(form: HTMLFormElement, onChange: (settings: Settings) => void): void {
  const emit = () => {
    const settings = settingsFromForm(form)
    const stepsValue = form.querySelector('[data-steps-value]')
    const topDaysValue = form.querySelector('[data-top-days-value]')
    if (stepsValue) stepsValue.textContent = String(clampSteps(settings.steps))
    if (topDaysValue) topDaysValue.textContent = String(settings.topDays)
    syncCustomFields(form, settings.preset, settings.customStops)
    onChange(settings)
  }
  form.addEventListener('input', emit)
  form.addEventListener('change', emit)
}

export function renderPreview(target: HTMLElement, colors: string[]): void {
  target.replaceChildren()
  for (const color of colors) {
    const swatch = document.createElement('span')
    swatch.className = 'mgs-swatch'
    swatch.style.background = color
    target.append(swatch)
  }
}

function syncCustomFields(
  form: HTMLFormElement,
  preset: PresetId | ScaleMode | string,
  customStops: CustomStopCount | number,
): void {
  const custom = form.querySelector<HTMLElement>('[data-custom-colors]')
  if (custom) custom.hidden = preset !== 'custom'
  const mid = form.querySelector<HTMLElement>('[data-custom-mid]')
  if (mid) mid.hidden = preset !== 'custom' || customStops !== 3
}
