import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwind()],
  build: {
    outDir: 'library',
    lib: { entry: 'src/library.ts', formats: ['es'], fileName: 'index', cssFileName: 'styles' },
    rolldownOptions: {
      external: id => /^(react(?:-dom)?|@ui-sdk\/(?:react|core)|lucide-react)(?:\/|$)/.test(id),
    },
  },
})
