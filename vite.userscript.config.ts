import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: 'src/userscript/main.ts',
      name: 'GitHubMoreGradientSteps',
      formats: ['iife'],
      fileName: () => 'github-more-gradient-steps.user.js',
    },
    outDir: 'userscript',
    emptyOutDir: false,
    sourcemap: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
})
