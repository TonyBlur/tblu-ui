import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const optionalEngine = /^(?:@codemirror\/|@fullcalendar\/|@tiptap\/|@lezer\/|codemirror(?:\/|$)|echarts(?:\/|$))/

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'library',
    emptyOutDir: false,
    lib: {
      entry: {
        dom: 'src/dom/library.js',
        'view-switch': 'src/dom/view-switch.tsx',
        motion: 'src/dom/motion.js',
        'material-math': 'src/dom/material-math.mjs',
        engines: 'src/dom/engines.js',
        ...Object.fromEntries(['forms','navigation','collections','workflow','content'].map(name =>
          ['patterns-' + name, `src/dom/patterns-${name}.js`])),
      },
      formats: ['es'],
      cssFileName: 'dom-styles',
    },
    rolldownOptions: { external: id => optionalEngine.test(id) || /^(react(?:-dom)?|lucide-react|@ui-sdk\/react|@awesome\.me\/webawesome|motion)(?:\/|$)/.test(id) && !id.endsWith('.css') },
  },
})
