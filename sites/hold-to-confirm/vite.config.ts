import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Import straight from source during dev so edits to the package
      // hot-reload without a build step — matches upstream's documented
      // pattern for its own demo sites.
      'hold-to-confirm': path.resolve(__dirname, '../../packages/hold-to-confirm/src/index.ts'),
    },
  },
})
