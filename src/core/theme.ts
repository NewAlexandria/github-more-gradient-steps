export function isDarkTheme(root: ParentNode = document): boolean {
  const html = root instanceof Document ? root.documentElement : document.documentElement
  const mode = html.getAttribute('data-color-mode')
  if (mode === 'dark') return true
  if (mode === 'light') return false
  if (mode === 'auto') {
    const darkTheme = html.getAttribute('data-dark-theme')
    if (darkTheme && window.matchMedia('(prefers-color-scheme: dark)').matches) return true
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}
