import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const packagesDir = path.resolve(__dirname, '../../packages')

// Every packages/<name> maps its npm name to its src/index.ts, so a new
// package needs no config change here.
function sourceAliases(): Record<string, string> {
  const aliases: Record<string, string> = {}
  for (const dir of fs.readdirSync(packagesDir)) {
    const pkgJson = path.join(packagesDir, dir, 'package.json')
    if (!fs.existsSync(pkgJson)) continue
    const { name } = JSON.parse(fs.readFileSync(pkgJson, 'utf8')) as { name: string }
    aliases[name] = path.join(packagesDir, dir, 'src/index.ts')
  }
  return aliases
}

export default defineConfig(({ command }) => ({
  plugins: [react()],
  resolve: {
    // Dev imports straight from package source so edits hot-reload without a
    // build step. Production builds intentionally skip the alias and resolve
    // each package through node_modules to its built dist/, so the deployed
    // gallery demos exactly what `npm install <package>` gives someone.
    alias: command === 'serve' ? sourceAliases() : {},
  },
}))
