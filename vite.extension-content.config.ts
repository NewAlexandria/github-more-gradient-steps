import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/extension/content.ts'),
      name: 'GitHubMoreGradientStepsContent',
      formats: ['iife'],
      fileName: () => 'content.js',
    },
    outDir: resolve(__dirname, 'dist/extension'),
    emptyOutDir: false,
    sourcemap: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
})
