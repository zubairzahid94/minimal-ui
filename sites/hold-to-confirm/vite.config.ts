import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ command }) => ({
  plugins: [react()],
  resolve: {
    alias:
      command === 'serve'
        ? ({
            // Import straight from source during dev so edits to the package
            // hot-reload without a build step. Production builds intentionally
            // do NOT use this alias — they resolve `hold-to-confirm` normally,
            // through node_modules, to the package's actual built `dist/`, so
            // the deployed site demos exactly what `npm install hold-to-confirm`
            // gives someone.
            'hold-to-confirm': path.resolve(__dirname, '../../packages/hold-to-confirm/src/index.ts'),
          } as Record<string, string>)
        : {},
  },
}))
