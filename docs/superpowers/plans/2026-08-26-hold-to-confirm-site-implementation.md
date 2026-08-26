# hold-to-confirm Demo Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `sites/hold-to-confirm` demo site — the visual identity locked in the site design spec, rendering real, working `<HoldButton>` examples (not mockups), teaching install/usage/playground exactly like the functional skeleton fixed in the original package spec.

**Architecture:** Vite + React + TS site inside the `minimal-ui` npm-workspaces monorepo, aliased at the Vite level to import `hold-to-confirm` directly from the package's `src/` (not `dist/`) during dev, so edits to the component hot-reload without a rebuild step — the same pattern upstream (Jakub Antalik's Libraries) documents for its own demo sites. One global stylesheet implements the design-token system as CSS custom properties; presentational sections are small, focused components; the Playground is the one stateful piece (variant/duration toggles drive both a live `<HoldButton>` preview and a matching generated code sample).

**Tech Stack:** React ≥18, TypeScript, Vite, plain CSS (custom properties) — no CSS framework, matching the package's own "zero required styling framework" ethos.

**Spec:** `docs/superpowers/specs/2026-08-26-hold-to-confirm-site-design.md` (visual identity) and `docs/superpowers/specs/2026-08-26-hold-to-confirm-design.md` (original package spec, section "Demo site" — functional skeleton)

## Global Constraints

- Site workspace package name: **`@sites/hold-to-confirm`** (scoped, private) — must NOT be named `hold-to-confirm`, which would collide with the real published package of that name inside the same workspace.
- Site depends on the real package via `"hold-to-confirm": "*"` — npm workspaces resolves this to the local `packages/hold-to-confirm` member automatically (same package name, workspace-first resolution), not the npm registry.
- **Prerequisite:** `packages/hold-to-confirm` must already be built (`npm run build -w hold-to-confirm`, producing `dist/`) before this site's `tsc --noEmit` will resolve `import ... from 'hold-to-confirm'` — TypeScript resolves via the package's `types` field in `dist/`, which is a separate concern from the Vite dev-time alias below. (This repo already has `dist/` built and published; this note is for anyone re-cloning fresh.)
- Vite dev alias: `'hold-to-confirm'` → `path.resolve(__dirname, '../../packages/hold-to-confirm/src/index.ts')`, so `import { HoldButton } from 'hold-to-confirm'` hot-reloads from source in dev.
- Design tokens (from the site design spec, exact values):
  - `--bg: #0a0a0a`, `--surface: #1a1a1a`, `--card: #121212`, `--card-code: #131313`
  - `--text: rgba(255,255,255,.92)`, `--text-muted: rgba(255,255,255,.6)`, `--text-faint: rgba(255,255,255,.4)`
  - `--border-soft: rgba(255,255,255,.07)`, `--border-soft-weak: rgba(255,255,255,.05)`
  - `--accent: #225763` (hold-to-confirm-specific), `--accent-lifted: #3f9fb0` (hold-to-confirm-specific)
  - `--font-sans: Inter, -apple-system, BlinkMacSystemFont, sans-serif`, `--font-mono: "Roboto Mono", monospace`
- Buttons: full pill (`border-radius: 999px`), no literal `border`, definition via `box-shadow: 0 4px 20px rgba(0,0,0,.4), 0 0 0 1px var(--border-soft)`. Cards/rows: 16px radius. Code blocks: 12px radius. Both via the same soft-shadow technique, never a hard border color.
- Layout: single column, `max-width: 560px`, centered, 56px top / 24px side / 64px bottom outer padding.
- Page section order (fixed): TopBar → Hero → LiveDemo → InContextExample → Install → Usage → Playground → Footer.
- No platform switcher, no multi-card example grid, no second "danger" color — `--accent`/`--accent-lifted` are the only signal colors, used consistently everywhere the hold/progress state appears.
- GitHub repo URL for links: `https://github.com/zubairzahid94/minimal-ui`. Footer credit: "Made by Zubair Zahid".
- Real `<HoldButton>` components are used throughout — this site demonstrates the actual package, not styled mockups.

---

### Task 1: Root workspace update + site scaffold

**Files:**
- Modify: `package.json` (repo root)
- Create: `sites/hold-to-confirm/package.json`
- Create: `sites/hold-to-confirm/tsconfig.json`
- Create: `sites/hold-to-confirm/vite.config.ts`
- Create: `sites/hold-to-confirm/index.html`

**Interfaces:**
- Consumes: the already-published `hold-to-confirm` workspace package (`packages/hold-to-confirm`, already built and published as `0.1.0`).
- Produces: an installable, dev-runnable, typecheckable, buildable workspace member at `sites/hold-to-confirm`, with `npm run <script> -w @sites/hold-to-confirm` available for `dev`/`build`/`typecheck`.

- [ ] **Step 1: Modify root `package.json`'s `workspaces` array**

Change:
```json
"workspaces": [
  "packages/*"
]
```
to:
```json
"workspaces": [
  "packages/*",
  "sites/*"
]
```

- [ ] **Step 2: Create `sites/hold-to-confirm/package.json`**

```json
{
  "name": "@sites/hold-to-confirm",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "hold-to-confirm": "*",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/node": "^20.14.0",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.3",
    "vite": "^5.3.3"
  }
}
```

- [ ] **Step 3: Create `sites/hold-to-confirm/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true
  },
  "include": ["src", "vite.config.ts"]
}
```

- [ ] **Step 4: Create `sites/hold-to-confirm/vite.config.ts`**

```ts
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
```

- [ ] **Step 5: Create `sites/hold-to-confirm/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>hold-to-confirm — press-and-hold confirmation button for React</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Install and verify the workspace is recognized**

Run: `npm install`
Expected: exits 0.

Run: `npm ls --workspaces`
Expected: output includes `@sites/hold-to-confirm@0.0.0 -> ./sites/hold-to-confirm` (alongside the existing `hold-to-confirm@0.1.0`).

- [ ] **Step 7: Commit**

```bash
git add package.json sites/hold-to-confirm/package.json sites/hold-to-confirm/tsconfig.json sites/hold-to-confirm/vite.config.ts sites/hold-to-confirm/index.html
git commit -m "chore: scaffold sites/hold-to-confirm workspace"
```

---

### Task 2: Global styles + entry point

**Files:**
- Create: `sites/hold-to-confirm/src/styles.css`
- Create: `sites/hold-to-confirm/src/main.tsx`
- Create: `sites/hold-to-confirm/src/App.tsx` (temporary minimal content — fully replaced in Task 8)

**Interfaces:**
- Consumes: nothing from other tasks yet (no `src/` exists until this task).
- Produces: the complete CSS class vocabulary every later component task styles against (`.page`, `.topbar`, `.hero`, `.demo-row`, `.hold-btn`, `.ring-btn`, `.row-example`, `.section`, `.label`, `.code-block`, `.play-row`, `.toggle`, `.play-preview`, `.footer`, plus the `--*` custom-property tokens) — written once now since every value is already fixed by the design spec, so later tasks only add markup, never new CSS rules.

- [ ] **Step 1: Write `sites/hold-to-confirm/src/styles.css`**

```css
/* ---------------------------------------------------------------------
 * Design tokens — library-wide baseline for future minimal-ui sites.
 * Only --accent and --accent-lifted are hold-to-confirm-specific; a new
 * library's site can copy this whole file and swap just those two hex
 * values (and, if its product needs it, --font-mono).
 * --------------------------------------------------------------------- */
:root {
  --bg: #0a0a0a;
  --surface: #1a1a1a;
  --card: #121212;
  --card-code: #131313;
  --text: rgba(255, 255, 255, 0.92);
  --text-muted: rgba(255, 255, 255, 0.6);
  --text-faint: rgba(255, 255, 255, 0.4);
  --border-soft: rgba(255, 255, 255, 0.07);
  --border-soft-weak: rgba(255, 255, 255, 0.05);
  --accent: #225763; /* hold-to-confirm-specific */
  --accent-lifted: #3f9fb0; /* hold-to-confirm-specific */
  --font-sans: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'Roboto Mono', monospace;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

code,
pre {
  font-family: var(--font-mono);
}

a:focus-visible,
button:focus-visible {
  outline: 2px solid var(--accent-lifted);
  outline-offset: 2px;
}

/* Layout */

.page {
  max-width: 560px;
  margin: 0 auto;
  padding: 56px 24px 64px;
}

.section {
  margin-bottom: 44px;
}

.label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-faint);
  margin-bottom: 12px;
}

/* Top bar */

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 72px;
  font-size: 12px;
  color: var(--text-faint);
}

.topbar a {
  color: var(--text-faint);
  text-decoration: none;
}

.gh-icon {
  width: 22px;
  height: 22px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.6;
}

/* Hero */

.hero {
  margin-bottom: 56px;
}

.hero h1 {
  font-size: 26px;
  font-weight: 600;
  margin: 0 0 8px;
  letter-spacing: -0.01em;
}

.hero p {
  font-size: 14px;
  color: var(--text-muted);
  margin: 0;
  max-width: 36ch;
  line-height: 1.5;
}

/* Buttons (chrome only — HoldButton's own fill/ring overlay is internal) */

.hold-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 20px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  background: var(--surface);
  color: #fff;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4), 0 0 0 1px var(--border-soft);
  cursor: pointer;
}

.hold-btn.compact {
  height: 32px;
  padding: 0 16px;
  font-size: 12px;
}

.ring-btn {
  width: 44px;
  height: 44px;
  border-radius: 999px;
  background: var(--surface);
  color: #fff;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4), 0 0 0 1px var(--border-soft);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

/* Live demo row */

.demo-row {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 56px;
  padding: 8px 0;
  flex-wrap: wrap;
}

.demo-caption {
  font-size: 11px;
  color: var(--text-faint);
}

/* In-context example */

.row-example {
  background: var(--card);
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 56px;
  box-shadow: 0 0 0 1px var(--border-soft-weak);
}

.row-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.row-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #1e2b2d;
  color: var(--accent-lifted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}

.row-text b {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #eee;
}

.row-text span {
  font-size: 11.5px;
  color: var(--text-faint);
}

.row-deleted {
  font-size: 13px;
  color: var(--text-faint);
  margin-bottom: 56px;
}

/* Code block */

.code-block {
  position: relative;
  background: var(--card-code);
  border-radius: 12px;
  padding: 14px 16px;
  box-shadow: 0 0 0 1px var(--border-soft-weak);
}

.code-block pre {
  margin: 0;
  font-size: 12.5px;
  color: var(--text);
  line-height: 1.6;
  white-space: pre;
  overflow-x: auto;
  padding-right: 28px;
}

.code-block .comment {
  color: rgba(255, 255, 255, 0.32);
}

.code-block .tag {
  color: #8fb3ff;
}

.code-block .accent {
  color: var(--accent-lifted);
}

.copy-btn {
  position: absolute;
  top: 12px;
  right: 14px;
  background: none;
  border: none;
  color: var(--text-faint);
  cursor: pointer;
  font-size: 13px;
  padding: 2px;
}

.copy-btn:hover {
  color: var(--text);
}

/* Playground */

.play-row {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
  font-size: 12.5px;
}

.play-row .key {
  color: var(--text-faint);
  width: 64px;
  flex-shrink: 0;
}

.toggle {
  display: flex;
  gap: 16px;
}

.toggle button {
  background: none;
  border: none;
  font: inherit;
  color: var(--text-faint);
  cursor: pointer;
  padding: 0 0 2px;
}

.toggle button.active {
  color: #fff;
  border-bottom: 1.5px solid var(--accent-lifted);
}

.play-preview {
  padding: 36px 0;
  display: flex;
  justify-content: center;
}

/* Footer */

.footer {
  font-size: 12px;
  color: var(--text-faint);
  padding-top: 24px;
  border-top: 1px solid var(--border-soft);
}

.footer b {
  color: rgba(255, 255, 255, 0.72);
  font-weight: 500;
}

.footer a {
  color: var(--text-faint);
}
```

- [ ] **Step 2: Write `sites/hold-to-confirm/src/main.tsx`**

```tsx
import { createRoot } from 'react-dom/client'
import './styles.css'
import { App } from './App'

const container = document.getElementById('root')
if (!container) throw new Error('missing #root element')
createRoot(container).render(<App />)
```

- [ ] **Step 3: Write a temporary `sites/hold-to-confirm/src/App.tsx`**

This is replaced with the full section composition in Task 8 — for now it exists only so the dev server has something real to render while styles are verified.

```tsx
export function App() {
  return (
    <div className="page">
      <div className="hero">
        <h1>Hold to confirm</h1>
        <p>Styles loading — full page assembled in a later task.</p>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run the typecheck**

Run: `npm run typecheck -w @sites/hold-to-confirm`
Expected: exits 0.

- [ ] **Step 5: Manually verify in the browser**

Run: `npm run dev -w @sites/hold-to-confirm`, open the printed local URL.

Verify: page background is near-black (`#0a0a0a`), heading reads "Hold to confirm" in white ~26px semibold, subtitle text is muted gray, content is centered in a narrow column (not full-width) with visible left/right margin on a wide window.

- [ ] **Step 6: Commit**

```bash
git add sites/hold-to-confirm/src/styles.css sites/hold-to-confirm/src/main.tsx sites/hold-to-confirm/src/App.tsx
git commit -m "feat: add design tokens, global styles, and site entry point"
```

---

### Task 3: TopBar, Hero, Footer

**Files:**
- Create: `sites/hold-to-confirm/src/components/TopBar.tsx`
- Create: `sites/hold-to-confirm/src/components/Hero.tsx`
- Create: `sites/hold-to-confirm/src/components/Footer.tsx`

**Interfaces:**
- Consumes: `.topbar`/`.gh-icon`/`.hero`/`.footer` CSS classes from Task 2.
- Produces (consumed by Task 8's `App.tsx`): `TopBar`, `Hero`, `Footer` — each a zero-prop component, default export style not used (named exports, matching the package's own convention).

- [ ] **Step 1: Write `sites/hold-to-confirm/src/components/TopBar.tsx`**

```tsx
export function TopBar() {
  return (
    <div className="topbar">
      <a href="https://github.com/zubairzahid94/minimal-ui">minimal-ui</a>
      <a
        href="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/hold-to-confirm"
        className="gh-icon"
        aria-label="View on GitHub"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
      </a>
    </div>
  )
}
```

- [ ] **Step 2: Write `sites/hold-to-confirm/src/components/Hero.tsx`**

```tsx
export function Hero() {
  return (
    <div className="hero">
      <h1>Hold to confirm</h1>
      <p>
        A press-and-hold button for destructive actions — hard to trigger by accident, easy to
        install.
      </p>
    </div>
  )
}
```

- [ ] **Step 3: Write `sites/hold-to-confirm/src/components/Footer.tsx`**

```tsx
export function Footer() {
  return (
    <div className="footer">
      Made by <b>Zubair Zahid</b> · <a href="https://github.com/zubairzahid94/minimal-ui">GitHub</a>
    </div>
  )
}
```

- [ ] **Step 4: Run the typecheck**

Run: `npm run typecheck -w @sites/hold-to-confirm`
Expected: exits 0. (These components aren't wired into `App.tsx` yet — Task 8 does that — so this only confirms they compile standalone.)

- [ ] **Step 5: Commit**

```bash
git add sites/hold-to-confirm/src/components/TopBar.tsx sites/hold-to-confirm/src/components/Hero.tsx sites/hold-to-confirm/src/components/Footer.tsx
git commit -m "feat: add TopBar, Hero, and Footer components"
```

---

### Task 4: CodeBlock

**Files:**
- Create: `sites/hold-to-confirm/src/components/CodeBlock.tsx`

**Interfaces:**
- Consumes: `.code-block`/`.copy-btn`/`.comment`/`.tag`/`.accent` CSS classes from Task 2.
- Produces (consumed by Task 6 and Task 7):
  ```ts
  export interface CodeBlockProps {
    code: string
    children: React.ReactNode
  }
  export function CodeBlock(props: CodeBlockProps): JSX.Element
  ```
  `code` is the plain-text string copied to the clipboard; `children` is the pretty-printed, syntax-colored JSX shown on screen (callers wrap tokens in `<span className="comment">`/`<span className="tag">`/`<span className="accent">` themselves — `CodeBlock` does no parsing of its own).

- [ ] **Step 1: Write `sites/hold-to-confirm/src/components/CodeBlock.tsx`**

```tsx
import { useState, type ReactNode } from 'react'

export interface CodeBlockProps {
  code: string
  children: ReactNode
}

export function CodeBlock({ code, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="code-block">
      <pre>{children}</pre>
      <button className="copy-btn" type="button" onClick={handleCopy} aria-label="Copy to clipboard">
        {copied ? '✓' : '⧉'}
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Run the typecheck**

Run: `npm run typecheck -w @sites/hold-to-confirm`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add sites/hold-to-confirm/src/components/CodeBlock.tsx
git commit -m "feat: add reusable CodeBlock component with copy-to-clipboard"
```

---

### Task 5: LiveDemo, InContextExample

**Files:**
- Create: `sites/hold-to-confirm/src/components/LiveDemo.tsx`
- Create: `sites/hold-to-confirm/src/components/InContextExample.tsx`

**Interfaces:**
- Consumes: `HoldButton` from `hold-to-confirm` (the real package, via the Task 1 Vite alias); `.demo-row`/`.demo-caption`/`.hold-btn`/`.ring-btn`/`.row-example`/`.row-left`/`.row-icon`/`.row-text`/`.row-deleted` CSS classes from Task 2.
- Produces (consumed by Task 8): `LiveDemo`, `InContextExample` — zero-prop components.

- [ ] **Step 1: Write `sites/hold-to-confirm/src/components/LiveDemo.tsx`**

```tsx
import { HoldButton } from 'hold-to-confirm'

export function LiveDemo() {
  return (
    <div className="demo-row">
      <HoldButton className="hold-btn" color="var(--accent)" onConfirm={() => {}}>
        Hold to delete
      </HoldButton>
      <HoldButton
        className="ring-btn"
        variant="ring"
        color="var(--accent-lifted)"
        onConfirm={() => {}}
        aria-label="Hold to power off"
      >
        ⏻
      </HoldButton>
      <span className="demo-caption">try holding either one</span>
    </div>
  )
}
```

- [ ] **Step 2: Write `sites/hold-to-confirm/src/components/InContextExample.tsx`**

```tsx
import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'

export function InContextExample() {
  const [deleted, setDeleted] = useState(false)

  if (deleted) {
    return <p className="row-deleted">quarterly-report.pdf deleted.</p>
  }

  return (
    <div className="row-example">
      <div className="row-left">
        <div className="row-icon" aria-hidden="true">
          📄
        </div>
        <div className="row-text">
          <b>quarterly-report.pdf</b>
          <span>2.4 MB · edited 3d ago</span>
        </div>
      </div>
      <HoldButton className="hold-btn compact" color="var(--accent)" onConfirm={() => setDeleted(true)}>
        Hold to delete
      </HoldButton>
    </div>
  )
}
```

- [ ] **Step 3: Run the typecheck**

Run: `npm run typecheck -w @sites/hold-to-confirm`
Expected: exits 0. (If this fails with "cannot find module 'hold-to-confirm'", the package hasn't been built — run `npm run build -w hold-to-confirm` first per the Global Constraints prerequisite, then retry.)

- [ ] **Step 4: Commit**

```bash
git add sites/hold-to-confirm/src/components/LiveDemo.tsx sites/hold-to-confirm/src/components/InContextExample.tsx
git commit -m "feat: add LiveDemo and InContextExample components"
```

---

### Task 6: InstallSection, UsageSection

**Files:**
- Create: `sites/hold-to-confirm/src/components/InstallSection.tsx`
- Create: `sites/hold-to-confirm/src/components/UsageSection.tsx`

**Interfaces:**
- Consumes: `CodeBlock` from `./CodeBlock` (Task 4); `.section`/`.label` CSS classes from Task 2.
- Produces (consumed by Task 8): `InstallSection`, `UsageSection` — zero-prop components.

- [ ] **Step 1: Write `sites/hold-to-confirm/src/components/InstallSection.tsx`**

```tsx
import { CodeBlock } from './CodeBlock'

const INSTALL_CODE = 'npm install hold-to-confirm'

export function InstallSection() {
  return (
    <div className="section">
      <div className="label">Install</div>
      <CodeBlock code={INSTALL_CODE}>{INSTALL_CODE}</CodeBlock>
    </div>
  )
}
```

- [ ] **Step 2: Write `sites/hold-to-confirm/src/components/UsageSection.tsx`**

```tsx
import { CodeBlock } from './CodeBlock'

const USAGE_CODE = `import { HoldButton } from 'hold-to-confirm'

<HoldButton onConfirm={remove}>
  Hold to delete
</HoldButton>`

export function UsageSection() {
  return (
    <div className="section">
      <div className="label">Usage</div>
      <CodeBlock code={USAGE_CODE}>
        <span className="comment">import</span>
        {' { '}
        <span className="tag">HoldButton</span>
        {' } '}
        <span className="comment">from</span>
        {' '}
        <span className="accent">'hold-to-confirm'</span>
        {'\n\n<'}
        <span className="tag">HoldButton</span>
        {' onConfirm={remove}>\n  Hold to delete\n</'}
        <span className="tag">HoldButton</span>
        {'>'}
      </CodeBlock>
    </div>
  )
}
```

- [ ] **Step 3: Run the typecheck**

Run: `npm run typecheck -w @sites/hold-to-confirm`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add sites/hold-to-confirm/src/components/InstallSection.tsx sites/hold-to-confirm/src/components/UsageSection.tsx
git commit -m "feat: add InstallSection and UsageSection components"
```

---

### Task 7: Playground

**Files:**
- Create: `sites/hold-to-confirm/src/components/Playground.tsx`

**Interfaces:**
- Consumes: `HoldButton` from `hold-to-confirm`; `CodeBlock` from `./CodeBlock` (Task 4); `.section`/`.label`/`.play-row`/`.toggle`/`.play-preview` CSS classes from Task 2.
- Produces (consumed by Task 8): `Playground` — zero-prop component.

- [ ] **Step 1: Write `sites/hold-to-confirm/src/components/Playground.tsx`**

```tsx
import { useState } from 'react'
import { HoldButton } from 'hold-to-confirm'
import { CodeBlock } from './CodeBlock'

type Variant = 'fill' | 'ring'
type Duration = 1000 | 1500 | 2000

const VARIANTS: Variant[] = ['fill', 'ring']
const DURATIONS: Duration[] = [1000, 1500, 2000]

export function Playground() {
  const [variant, setVariant] = useState<Variant>('fill')
  const [duration, setDuration] = useState<Duration>(1500)

  const code = `<HoldButton${variant === 'ring' ? ' variant="ring"' : ''} duration={${duration}}>
  Hold to delete
</HoldButton>`

  return (
    <div className="section">
      <div className="label">Playground</div>

      <div className="play-row">
        <span className="key">variant</span>
        <div className="toggle">
          {VARIANTS.map((v) => (
            <button
              key={v}
              type="button"
              className={v === variant ? 'active' : ''}
              onClick={() => setVariant(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="play-row">
        <span className="key">duration</span>
        <div className="toggle">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              className={d === duration ? 'active' : ''}
              onClick={() => setDuration(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="play-preview">
        {/* key forces a fresh HoldButton instance whenever variant/duration
            change, so a previously-confirmed hold never leaves the preview
            stuck disabled after switching settings. */}
        <HoldButton
          key={`${variant}-${duration}`}
          className={variant === 'ring' ? 'ring-btn' : 'hold-btn'}
          variant={variant}
          color={variant === 'ring' ? 'var(--accent-lifted)' : 'var(--accent)'}
          duration={duration}
          onConfirm={() => {}}
          aria-label={variant === 'ring' ? 'Hold to delete' : undefined}
        >
          {variant === 'ring' ? '⏻' : 'Hold to delete'}
        </HoldButton>
      </div>

      <CodeBlock code={code}>
        {'<'}
        <span className="tag">HoldButton</span>
        {variant === 'ring' ? ' variant="ring"' : ''}
        {` duration={${duration}}>`}
        {'\n  Hold to delete\n'}
        {'</'}
        <span className="tag">HoldButton</span>
        {'>'}
      </CodeBlock>
    </div>
  )
}
```

- [ ] **Step 2: Run the typecheck**

Run: `npm run typecheck -w @sites/hold-to-confirm`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add sites/hold-to-confirm/src/components/Playground.tsx
git commit -m "feat: add Playground component"
```

---

### Task 8: Final assembly and full-site verification

**Files:**
- Modify: `sites/hold-to-confirm/src/App.tsx` (full-file replacement of Task 2's temporary version)

**Interfaces:**
- Consumes: every component from Tasks 3, 4 (indirectly via 6/7), 5, 6, 7.
- Produces: the complete, real demo site.

- [ ] **Step 1: Replace `sites/hold-to-confirm/src/App.tsx` with the full composition**

```tsx
import { TopBar } from './components/TopBar'
import { Hero } from './components/Hero'
import { LiveDemo } from './components/LiveDemo'
import { InContextExample } from './components/InContextExample'
import { InstallSection } from './components/InstallSection'
import { UsageSection } from './components/UsageSection'
import { Playground } from './components/Playground'
import { Footer } from './components/Footer'

export function App() {
  return (
    <div className="page">
      <TopBar />
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection />
      <UsageSection />
      <Playground />
      <Footer />
    </div>
  )
}
```

- [ ] **Step 2: Run the typecheck**

Run: `npm run typecheck -w @sites/hold-to-confirm`
Expected: exits 0.

- [ ] **Step 3: Run the production build**

Run: `npm run build -w @sites/hold-to-confirm`
Expected: exits 0, creates `sites/hold-to-confirm/dist/` with built HTML/JS/CSS assets.

- [ ] **Step 4: Manually verify the full page in the browser**

Run: `npm run dev -w @sites/hold-to-confirm`, open the printed local URL.

Verify, in order top to bottom:
1. Top bar shows "minimal-ui" link (left) and a small GitHub icon (right).
2. Hero shows "Hold to confirm" heading and the one-line description.
3. Live demo row: hold the pill "Hold to delete" button ~1.5s to completion — it fills with the teal accent and disables. Hold the circular "⏻" button — the ring sweeps and it disables. Both use rounded/pill chrome, no hard visible border line, just a soft shadow edge.
4. In-context example: hold the compact "Hold to delete" button in the file row for ~1.5s — the row disappears and is replaced by "quarterly-report.pdf deleted."
5. Install section shows the `npm install hold-to-confirm` code block; click its copy icon and confirm the clipboard actually contains that exact string (paste it somewhere to check) and the icon briefly shows a checkmark.
6. Usage section shows the import + JSX snippet with `HoldButton` and the string literal colored differently from the rest of the text.
7. Playground: click "ring" — the preview button switches to the circular ring button and the code block updates to include `variant="ring"`. Click a different duration value — the code block's `duration={...}` updates to match. Hold the current preview button to completion, then switch variant or duration again — confirm the new preview button is NOT stuck disabled (this is the `key`-forced-remount behavior from Task 7).
8. Footer shows "Made by Zubair Zahid · GitHub" below a thin top divider line.
9. Resize the browser to a narrow (mobile-width) viewport — confirm the layout stays readable (single column already, but check nothing overflows horizontally except the code blocks, which should scroll within themselves via `overflow-x: auto`, not push the page wider).

- [ ] **Step 5: Commit**

```bash
git add sites/hold-to-confirm/src/App.tsx
git commit -m "feat: assemble full demo site page"
```

---

## Post-plan manual steps (not automated by this plan)

Deployment is via GitHub Actions (`.github/workflows/deploy-site.yml`), not Cloudflare Pages' own Git integration — the workflow builds the package then the site itself, sidestepping the root-directory/`-w` ambiguity a dashboard-driven build would hit. Setup needed (external account actions, one-time):

1. Create a Cloudflare Pages project named `hold-to-confirm` (Cloudflare dashboard, or `wrangler pages project create hold-to-confirm`) if it doesn't already exist. The workflow deploys to this project by name; it does not create it.
2. Create a Cloudflare API token (dashboard → My Profile → API Tokens) with the "Cloudflare Pages: Edit" permission scoped to your account.
3. Add two repo secrets (GitHub repo → Settings → Secrets and variables → Actions): `CLOUDFLARE_API_TOKEN` (the token from step 2) and `CLOUDFLARE_ACCOUNT_ID` (found on the Cloudflare dashboard's right sidebar on any domain/account page).
4. Push to `main` (or run the workflow manually via the Actions tab's "Run workflow" button, since it also has `workflow_dispatch` enabled) to trigger the first deploy.
5. Once deployed, consider adding the live URL to `packages/hold-to-confirm/package.json`'s `homepage` field (currently pointing at the GitHub README) and to the root `README.md`.
