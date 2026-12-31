/// <reference types="vite/client" />

declare module '*.css?inline' {
  const css: string
  export default css
}

interface BrowserStorageArea {
  get(keys: string): Promise<Record<string, unknown>>
  set(items: Record<string, unknown>): Promise<void>
}

interface BrowserApi {
  storage: {
    sync: BrowserStorageArea
    onChanged: {
      addListener(
        callback: (
          changes: Record<string, { newValue?: unknown }>,
          area: string,
        ) => void,
      ): void
    }
  }
}

declare const chrome: BrowserApi
declare const browser: BrowserApi | undefined
