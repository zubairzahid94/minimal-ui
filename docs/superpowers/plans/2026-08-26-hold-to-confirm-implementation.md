# hold-to-confirm Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a publish-ready `hold-to-confirm` npm package (a press-and-hold `<HoldButton>` React component) inside a `minimal-ui` monorepo, following the same build/publish pipeline as Jakub Antalik's Libraries.

**Architecture:** npm-workspaces monorepo with one package so far (`packages/hold-to-confirm`). The component splits interaction logic (`useHold`, a framework-agnostic hold/release/keyboard state machine) from presentation (`HoldButton`, which renders a native `<button>` with a CSS-driven progress overlay — no JS-ticked animation loop while idle). A local-only Vite dev harness (`packages/hold-to-confirm/dev/`) provides a real browser to manually verify pointer/touch/keyboard/reduced-motion behavior; it is never published and is a separate thing from the future public demo site (`sites/hold-to-confirm`), whose visual design is out of scope for this plan.

**Tech Stack:** React ≥18 (peer dep), TypeScript, `tsup` (build), Vite (dev harness only).

**Spec:** `docs/superpowers/specs/2026-08-26-hold-to-confirm-design.md`

## Global Constraints

- Node `>=20` (matches upstream's `.node-version` pin).
- `react`/`react-dom` peer dependency `>=18`.
- Build command: `tsup src/index.ts --format esm,cjs --dts --sourcemap --clean` (exact match to upstream).
- Package `package.json`: `"type": "module"`, `"sideEffects": false`, `"files": ["dist"]`, MIT license.
- Defaults: `duration` = `1500`ms, `variant` = `'fill'`, `confirmThreshold` = `1`.
- No automated unit-test framework in v1 — verification gate is `tsc --noEmit` plus manual browser verification via the dev harness. This is an explicit spec decision, not a shortcut.
- No required CSS framework or animation library dependency.
- Repo root name: `minimal-ui`. Package name: `hold-to-confirm`. Component: `HoldButton`.
- Copyright holder for `LICENSE`/`package.json` `author`: Zubair Zahid.
- The demo site (`sites/hold-to-confirm`) and its visual design are explicitly **out of scope** for this plan — separate future brainstorm + plan, per the spec.
- `npm publish` is a manual step the user runs themselves after this plan is done — no task in this plan executes it.

---

### Task 1: Root monorepo scaffold

**Files:**
- Create: `package.json` (repo root)
- Create: `.node-version`
- Create: `.gitignore`
- Create: `LICENSE`
- Create: `README.md` (repo root)

**Interfaces:**
- Consumes: nothing (first task)
- Produces: an npm-workspaces root that recognizes `packages/*` — later tasks add `packages/hold-to-confirm` under it.

- [ ] **Step 1: Create the root `package.json`**

```json
{
  "name": "minimal-ui",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "workspaces": [
    "packages/*"
  ],
  "engines": {
    "node": ">=20"
  }
}
```

- [ ] **Step 2: Create `.node-version`**

```
20
```

- [ ] **Step 3: Create `.gitignore`**

```
node_modules/
dist/
.DS_Store
*.log
```

- [ ] **Step 4: Create the root `LICENSE`**

```
MIT License

Copyright (c) 2026 Zubair Zahid

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

- [ ] **Step 5: Create the root `README.md`**

```markdown
# minimal-ui

Small, single-purpose, real `npm install`-able React UI components — inspired by
[Jakub Antalik's Libraries](https://github.com/Jakubantalik/Libraries).

## Packages

- [`hold-to-confirm`](packages/hold-to-confirm) — a press-and-hold confirmation
  button for destructive or high-stakes actions.
```

- [ ] **Step 6: Verify the workspace root installs cleanly**

Run: `npm install`
Expected: exits 0. `packages/*` matches nothing yet, so npm installs only the root's (empty) dependency set — this is expected, not an error.

- [ ] **Step 7: Commit**

```bash
git add package.json .node-version .gitignore LICENSE README.md
git commit -m "chore: scaffold minimal-ui monorepo root"
```

---

### Task 2: hold-to-confirm package config

**Files:**
- Create: `packages/hold-to-confirm/package.json`
- Create: `packages/hold-to-confirm/tsconfig.json`
- Create: `packages/hold-to-confirm/LICENSE`

**Interfaces:**
- Consumes: root workspace from Task 1.
- Produces: an installable, buildable, typecheckable workspace member at `packages/hold-to-confirm`, with `npm run <script> -w hold-to-confirm` available for `dev`, `build`, `typecheck`.

- [ ] **Step 1: Create `packages/hold-to-confirm/package.json`**

```json
{
  "name": "hold-to-confirm",
  "version": "0.1.0",
  "description": "A press-and-hold confirmation button for React: fill or ring progress, keyboard and touch support, zero required styling framework.",
  "license": "MIT",
  "type": "module",
  "sideEffects": false,
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    }
  },
  "files": ["dist"],
  "author": "Zubair Zahid",
  "scripts": {
    "dev": "vite --config dev/vite.config.ts",
    "build": "tsup src/index.ts --format esm,cjs --dts --sourcemap --clean",
    "typecheck": "tsc --noEmit",
    "prepublishOnly": "npm run build"
  },
  "peerDependencies": {
    "react": ">=18",
    "react-dom": ">=18"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "tsup": "^8.1.0",
    "typescript": "^5.5.3",
    "vite": "^5.3.3"
  },
  "keywords": ["react", "hold-to-confirm", "press-and-hold", "button", "confirmation"]
}
```

Note: `repository`/`homepage`/`bugs` fields are intentionally omitted — add them once the real GitHub repo exists (see "Post-plan manual steps" at the end of this document).

- [ ] **Step 2: Create `packages/hold-to-confirm/tsconfig.json`**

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
    "declaration": true,
    "noEmit": true
  },
  "include": ["src", "dev"]
}
```

- [ ] **Step 3: Create `packages/hold-to-confirm/LICENSE`**

Same MIT text as the root `LICENSE` (Task 1, Step 4) — copy it verbatim (npm packages are expected to ship their own `LICENSE` inside the published tarball since `files` doesn't include the repo root).

- [ ] **Step 4: Install and verify the workspace is recognized**

Run: `npm install`
Expected: exits 0, and `hold-to-confirm@0.1.0` now appears under `node_modules/.package-lock.json` / is listed by:

Run: `npm ls --workspaces`
Expected: output includes `hold-to-confirm@0.1.0 -> ./packages/hold-to-confirm`

- [ ] **Step 5: Commit**

```bash
git add packages/hold-to-confirm/package.json packages/hold-to-confirm/tsconfig.json packages/hold-to-confirm/LICENSE
git commit -m "chore: add hold-to-confirm package config"
```

---

### Task 3: `useHold` interaction hook

**Files:**
- Create: `packages/hold-to-confirm/src/useHold.ts`

**Interfaces:**
- Consumes: React (`useCallback`, `useEffect`, `useRef`, `useState`) from the `react` peer dependency.
- Produces (consumed by Task 4):
  ```ts
  export interface UseHoldOptions {
    duration: number
    confirmThreshold: number
    disabled?: boolean
    onConfirm: () => void
    onCancel?: () => void
    onProgress?: (progress: number) => void
  }

  export interface UseHoldHandlers {
    onPointerDown: (event: React.PointerEvent) => void
    onPointerUp: (event: React.PointerEvent) => void
    onPointerLeave: (event: React.PointerEvent) => void
    onPointerCancel: (event: React.PointerEvent) => void
    onKeyDown: (event: React.KeyboardEvent) => void
    onKeyUp: (event: React.KeyboardEvent) => void
    onContextMenu: (event: React.MouseEvent) => void
  }

  export interface UseHoldResult {
    holding: boolean
    confirmed: boolean
    handlers: UseHoldHandlers
  }

  export function useHold(options: UseHoldOptions): UseHoldResult
  ```

- [ ] **Step 1: Write `packages/hold-to-confirm/src/useHold.ts`**

```ts
import { useCallback, useEffect, useRef, useState } from 'react'
import type * as React from 'react'

export interface UseHoldOptions {
  duration: number
  confirmThreshold: number
  disabled?: boolean
  onConfirm: () => void
  onCancel?: () => void
  onProgress?: (progress: number) => void
}

export interface UseHoldHandlers {
  onPointerDown: (event: React.PointerEvent) => void
  onPointerUp: (event: React.PointerEvent) => void
  onPointerLeave: (event: React.PointerEvent) => void
  onPointerCancel: (event: React.PointerEvent) => void
  onKeyDown: (event: React.KeyboardEvent) => void
  onKeyUp: (event: React.KeyboardEvent) => void
  onContextMenu: (event: React.MouseEvent) => void
}

export interface UseHoldResult {
  holding: boolean
  confirmed: boolean
  handlers: UseHoldHandlers
}

const HOLD_KEYS = new Set([' ', 'Spacebar', 'Enter'])

export function useHold(options: UseHoldOptions): UseHoldResult {
  const [holding, setHolding] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef = useRef<number | null>(null)
  const startedAtRef = useRef(0)

  // Read latest option values inside callbacks without re-creating the
  // callbacks (and re-attaching handlers) on every prop change.
  const optionsRef = useRef(options)
  optionsRef.current = options

  const clearTimers = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const tick = useCallback(() => {
    const elapsed = performance.now() - startedAtRef.current
    const progress = Math.min(1, elapsed / optionsRef.current.duration)
    optionsRef.current.onProgress?.(progress)
    if (progress < 1) {
      rafRef.current = requestAnimationFrame(tick)
    }
  }, [])

  const complete = useCallback(() => {
    clearTimers()
    setHolding(false)
    setConfirmed(true)
    optionsRef.current.onProgress?.(1)
    optionsRef.current.onConfirm()
  }, [clearTimers])

  const start = useCallback(() => {
    if (optionsRef.current.disabled || confirmed || holding) return
    startedAtRef.current = performance.now()
    setHolding(true)
    if (optionsRef.current.onProgress) {
      optionsRef.current.onProgress(0)
      rafRef.current = requestAnimationFrame(tick)
    }
    const fireAt = optionsRef.current.duration * optionsRef.current.confirmThreshold
    timeoutRef.current = setTimeout(complete, fireAt)
  }, [confirmed, holding, tick, complete])

  const cancel = useCallback(() => {
    if (!holding) return
    clearTimers()
    setHolding(false)
    optionsRef.current.onProgress?.(0)
    optionsRef.current.onCancel?.()
  }, [holding, clearTimers])

  // Stop any in-flight timer/rAF if the component unmounts mid-hold.
  useEffect(() => () => clearTimers(), [clearTimers])

  const onPointerDown = useCallback(
    (event: React.PointerEvent) => {
      // Ignore right/middle mouse clicks — a destructive action shouldn't be
      // holdable with a non-primary button. Touch/pen report button 0.
      if (event.button !== 0 && event.pointerType === 'mouse') return
      start()
    },
    [start],
  )
  const onPointerUp = useCallback(() => cancel(), [cancel])
  const onPointerLeave = useCallback(() => cancel(), [cancel])
  const onPointerCancel = useCallback(() => cancel(), [cancel])

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!HOLD_KEYS.has(event.key) || event.repeat) return
      event.preventDefault()
      start()
    },
    [start],
  )
  const onKeyUp = useCallback(
    (event: React.KeyboardEvent) => {
      if (!HOLD_KEYS.has(event.key)) return
      cancel()
    },
    [cancel],
  )

  // A long touch-hold would otherwise open the OS text-selection/context
  // menu and eat the gesture before it reaches onPointerUp.
  const onContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault()
  }, [])

  return {
    holding,
    confirmed,
    handlers: {
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      onKeyDown,
      onKeyUp,
      onContextMenu,
    },
  }
}
```

- [ ] **Step 2: Run the typecheck**

Run: `npm run typecheck -w hold-to-confirm`
Expected: exits 0, no errors. (This is the first real compile of the package's source — the automated verification gate for this task, per the spec's "no test framework" decision.)

- [ ] **Step 3: Commit**

```bash
git add packages/hold-to-confirm/src/useHold.ts
git commit -m "feat: add useHold interaction state machine"
```

---

### Task 4: Dev harness + `HoldButton` (fill variant)

**Files:**
- Create: `packages/hold-to-confirm/src/HoldButton.tsx`
- Create: `packages/hold-to-confirm/dev/vite.config.ts`
- Create: `packages/hold-to-confirm/dev/index.html`
- Create: `packages/hold-to-confirm/dev/main.tsx`
- Create: `packages/hold-to-confirm/dev/App.tsx`

**Interfaces:**
- Consumes: `useHold` from `./useHold` (Task 3).
- Produces (consumed by Task 5 and Task 6):
  ```ts
  export type HoldVariant = 'fill' | 'ring'
  export interface HoldButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onProgress' | 'children'> {
    onConfirm: () => void
    duration?: number
    variant?: HoldVariant
    confirmThreshold?: number
    color?: string
    onCancel?: () => void
    onProgress?: (progress: number) => void
    children?: ReactNode
  }
  export const HoldButton: ForwardRefExoticComponent<HoldButtonProps & RefAttributes<HTMLButtonElement>>
  ```

- [ ] **Step 1: Write `packages/hold-to-confirm/src/HoldButton.tsx`** (fill variant only — the ring variant is added in Task 5)

```tsx
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { useHold } from './useHold'

export type HoldVariant = 'fill' | 'ring'

export interface HoldButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onProgress' | 'children'> {
  onConfirm: () => void
  duration?: number
  variant?: HoldVariant
  confirmThreshold?: number
  color?: string
  onCancel?: () => void
  onProgress?: (progress: number) => void
  children?: ReactNode
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const listener = () => setReduced(query.matches)
    query.addEventListener('change', listener)
    return () => query.removeEventListener('change', listener)
  }, [])
  return reduced
}

function textFromChildren(children: ReactNode): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  return undefined
}

export const HoldButton = forwardRef<HTMLButtonElement, HoldButtonProps>(function HoldButton(
  {
    onConfirm,
    duration = 1500,
    variant = 'fill',
    confirmThreshold = 1,
    color = '#2563eb',
    disabled = false,
    onCancel,
    onProgress,
    className,
    style,
    children,
    'aria-label': ariaLabel,
    ...rest
  },
  forwardedRef,
) {
  const reducedMotion = usePrefersReducedMotion()
  const innerRef = useRef<HTMLButtonElement | null>(null)

  const { holding, confirmed, handlers } = useHold({
    duration,
    confirmThreshold,
    disabled,
    onConfirm,
    onCancel,
    onProgress,
  })

  const setRefs = (node: HTMLButtonElement | null) => {
    innerRef.current = node
    if (typeof forwardedRef === 'function') forwardedRef(node)
    else if (forwardedRef) (forwardedRef as { current: HTMLButtonElement | null }).current = node
  }

  const childText = textFromChildren(children)
  // Native <button> gets its accessible name from visible text automatically;
  // only inject a fallback when there's no text at all (icon-only buttons)
  // and the consumer hasn't supplied their own aria-label.
  const fallbackLabel = ariaLabel ?? (childText ? undefined : 'Hold to confirm')

  const active = holding || confirmed
  // Reduced motion: the transition always finishes in a fixed 150ms, so it
  // reads as a quick fade cue instead of a progressive fill tracking the
  // real hold duration. The actual hold timing (safety-relevant) never
  // changes — only the visual feedback does.
  const transitionMs = reducedMotion ? 150 : duration

  const overlayStyle: CSSProperties = {
    position: 'absolute',
    inset: 0,
    transformOrigin: 'left center',
    transform: `scaleX(${active ? 1 : 0})`,
    transition: holding ? `transform ${transitionMs}ms linear` : 'transform 150ms ease-out',
    background: color,
    opacity: reducedMotion ? 0.35 : 0.25,
    borderRadius: 'inherit',
    pointerEvents: 'none',
  }

  return (
    <button
      {...rest}
      {...handlers}
      ref={setRefs}
      disabled={disabled || confirmed}
      aria-busy={holding || undefined}
      aria-label={fallbackLabel}
      className={className}
      style={{
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        userSelect: 'none',
        touchAction: 'none',
        ...style,
      }}
    >
      <span style={overlayStyle} aria-hidden="true" />
      <span style={{ position: 'relative' }}>{children}</span>
    </button>
  )
})
```

- [ ] **Step 2: Write `packages/hold-to-confirm/dev/vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: __dirname,
  plugins: [react()],
})
```

- [ ] **Step 3: Write `packages/hold-to-confirm/dev/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>hold-to-confirm dev</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Write `packages/hold-to-confirm/dev/main.tsx`**

```tsx
import { createRoot } from 'react-dom/client'
import { App } from './App'

const container = document.getElementById('root')
if (!container) throw new Error('missing #root element')
createRoot(container).render(<App />)
```

- [ ] **Step 5: Write `packages/hold-to-confirm/dev/App.tsx`**

```tsx
import { useState } from 'react'
import { HoldButton } from '../src/HoldButton'

export function App() {
  const [log, setLog] = useState<string[]>([])
  const record = (message: string) => setLog((prev) => [message, ...prev].slice(0, 5))

  return (
    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        padding: 40,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        maxWidth: 480,
      }}
    >
      <h1>hold-to-confirm dev harness</h1>

      <section>
        <h2>Fill variant</h2>
        <HoldButton
          onConfirm={() => record('fill: confirmed')}
          onCancel={() => record('fill: cancelled')}
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            border: '1px solid #ccc',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          Hold to delete
        </HoldButton>
      </section>

      <section>
        <h2>Disabled</h2>
        <HoldButton
          disabled
          onConfirm={() => record('disabled: should never fire')}
          style={{ padding: '10px 20px', borderRadius: 8 }}
        >
          Hold (disabled)
        </HoldButton>
      </section>

      <section>
        <h3>Event log</h3>
        <ul>
          {log.map((entry, index) => (
            <li key={index}>{entry}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
```

- [ ] **Step 6: Run the typecheck**

Run: `npm run typecheck -w hold-to-confirm`
Expected: exits 0, no errors.

- [ ] **Step 7: Manually verify in the browser**

Run: `npm run dev -w hold-to-confirm`, open the printed local URL.

Verify each, in order:
1. Press and hold "Hold to delete" without releasing for ~1.5s. Expect: a colored overlay sweeps left-to-right across the button as you hold, and once it fully fills, `fill: confirmed` appears at the top of the Event log and the button becomes visibly disabled (greyed, no longer clickable).
2. Reload the page. Press "Hold to delete" and release after ~0.5s (before it fills). Expect: the overlay animates back to empty and `fill: cancelled` appears in the log; the button stays enabled.
3. Reload. Tab to the "Hold to delete" button with the keyboard and hold `Space` down for ~1.5s, then release. Expect: same fill behavior and `fill: confirmed` log entry, driven entirely by keyboard.
4. Reload. Tab to the button, press `Space`, and release it after ~0.5s. Expect: `fill: cancelled`.
5. Try pressing and holding "Hold (disabled)". Expect: nothing happens — no overlay animation, no log entry.
6. In your OS/browser accessibility settings, enable "reduce motion", reload, and hold "Hold to delete" again. Expect: the overlay pops to full almost immediately (fast fade, not a 1.5s sweep) and still requires the full ~1.5s hold before `fill: confirmed` fires — the visual is fast, the actual required hold time is unchanged.

- [ ] **Step 8: Commit**

```bash
git add packages/hold-to-confirm/src/HoldButton.tsx packages/hold-to-confirm/dev
git commit -m "feat: add HoldButton (fill variant) and dev harness"
```

---

### Task 5: `HoldButton` ring variant

**Files:**
- Modify: `packages/hold-to-confirm/src/HoldButton.tsx` (full-file replacement below)
- Modify: `packages/hold-to-confirm/dev/App.tsx` (add a ring-variant example)

**Interfaces:**
- Consumes: same `useHold` as Task 4.
- Produces: same `HoldButtonProps`/`HoldVariant` as Task 4, now with `variant="ring"` fully implemented (previously accepted by the type but not rendered correctly).

- [ ] **Step 1: Replace `packages/hold-to-confirm/src/HoldButton.tsx` with the full version below**

```tsx
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { useHold } from './useHold'

export type HoldVariant = 'fill' | 'ring'

export interface HoldButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onProgress' | 'children'> {
  onConfirm: () => void
  duration?: number
  variant?: HoldVariant
  confirmThreshold?: number
  color?: string
  onCancel?: () => void
  onProgress?: (progress: number) => void
  children?: ReactNode
}

const RING_PROPERTY_NAME = '--htc-progress'
let ringPropertyRegistered = false

// `@property` must be registered before the browser will interpolate a
// custom property smoothly; without it, --htc-progress would jump straight
// from 0% to 100% instead of animating. Registered once, lazily, on first
// mount of a ring-variant button — never at module import time, so simply
// importing the package has no side effects (keeps `sideEffects: false`
// accurate for bundlers).
function registerRingProperty() {
  if (ringPropertyRegistered || typeof document === 'undefined') return
  ringPropertyRegistered = true
  const style = document.createElement('style')
  style.textContent = `@property ${RING_PROPERTY_NAME} { syntax: '<percentage>'; inherits: false; initial-value: 0%; }`
  document.head.appendChild(style)
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const listener = () => setReduced(query.matches)
    query.addEventListener('change', listener)
    return () => query.removeEventListener('change', listener)
  }, [])
  return reduced
}

function textFromChildren(children: ReactNode): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  return undefined
}

export const HoldButton = forwardRef<HTMLButtonElement, HoldButtonProps>(function HoldButton(
  {
    onConfirm,
    duration = 1500,
    variant = 'fill',
    confirmThreshold = 1,
    color = '#2563eb',
    disabled = false,
    onCancel,
    onProgress,
    className,
    style,
    children,
    'aria-label': ariaLabel,
    ...rest
  },
  forwardedRef,
) {
  const reducedMotion = usePrefersReducedMotion()
  const innerRef = useRef<HTMLButtonElement | null>(null)

  const { holding, confirmed, handlers } = useHold({
    duration,
    confirmThreshold,
    disabled,
    onConfirm,
    onCancel,
    onProgress,
  })

  useEffect(() => {
    if (variant === 'ring') registerRingProperty()
  }, [variant])

  const setRefs = (node: HTMLButtonElement | null) => {
    innerRef.current = node
    if (typeof forwardedRef === 'function') forwardedRef(node)
    else if (forwardedRef) (forwardedRef as { current: HTMLButtonElement | null }).current = node
  }

  const childText = textFromChildren(children)
  const fallbackLabel = ariaLabel ?? (childText ? undefined : 'Hold to confirm')

  const active = holding || confirmed
  const transitionMs = reducedMotion ? 150 : duration

  const overlayStyle: CSSProperties =
    variant === 'ring'
      ? ({
          position: 'absolute',
          inset: -6,
          borderRadius: '9999px',
          background: `conic-gradient(${color} var(${RING_PROPERTY_NAME}), transparent 0)`,
          WebkitMask:
            'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
          [RING_PROPERTY_NAME]: active ? '100%' : '0%',
          transition: holding
            ? `${RING_PROPERTY_NAME} ${transitionMs}ms linear`
            : `${RING_PROPERTY_NAME} 150ms ease-out`,
          pointerEvents: 'none',
        } as CSSProperties)
      : {
          position: 'absolute',
          inset: 0,
          transformOrigin: 'left center',
          transform: `scaleX(${active ? 1 : 0})`,
          transition: holding
            ? `transform ${transitionMs}ms linear`
            : 'transform 150ms ease-out',
          background: color,
          opacity: reducedMotion ? 0.35 : 0.25,
          borderRadius: 'inherit',
          pointerEvents: 'none',
        }

  return (
    <button
      {...rest}
      {...handlers}
      ref={setRefs}
      disabled={disabled || confirmed}
      aria-busy={holding || undefined}
      aria-label={fallbackLabel}
      className={className}
      style={{
        position: 'relative',
        isolation: 'isolate',
        overflow: variant === 'fill' ? 'hidden' : 'visible',
        userSelect: 'none',
        touchAction: 'none',
        ...style,
      }}
    >
      <span style={overlayStyle} aria-hidden="true" />
      <span style={{ position: 'relative' }}>{children}</span>
    </button>
  )
})
```

- [ ] **Step 2: Add a ring-variant example to `packages/hold-to-confirm/dev/App.tsx`**

Insert this `<section>` between the "Fill variant" and "Disabled" sections:

```tsx
      <section>
        <h2>Ring variant (icon-only)</h2>
        <HoldButton
          variant="ring"
          duration={1200}
          onConfirm={() => record('ring: confirmed')}
          onCancel={() => record('ring: cancelled')}
          style={{
            width: 48,
            height: 48,
            borderRadius: '9999px',
            border: '1px solid #ccc',
            background: '#fff',
            cursor: 'pointer',
            fontSize: 20,
          }}
        >
          ⏻
        </HoldButton>
      </section>
```

- [ ] **Step 3: Run the typecheck**

Run: `npm run typecheck -w hold-to-confirm`
Expected: exits 0, no errors.

- [ ] **Step 4: Manually verify in the browser**

Run: `npm run dev -w hold-to-confirm`.

Verify:
1. Press and hold the ring (power icon) button for ~1.2s. Expect: a ring sweeps clockwise around the icon as you hold, and on completion `ring: confirmed` appears in the log and the button disables.
2. Release early (~0.5s in). Expect: the ring animates back to empty and `ring: cancelled` appears.
3. Inspect the ring button's accessible name (e.g. via browser devtools' Accessibility pane, or a screen reader). Expect: it reads "Hold to confirm" (the icon character alone isn't meaningful text, so the fallback `aria-label` kicked in) — since no explicit `aria-label` was passed in this example.
4. While holding either button, check the accessibility tree / `aria-busy` attribute in devtools. Expect: `aria-busy="true"` is present only while holding, absent otherwise.

- [ ] **Step 5: Commit**

```bash
git add packages/hold-to-confirm/src/HoldButton.tsx packages/hold-to-confirm/dev/App.tsx
git commit -m "feat: add HoldButton ring variant"
```

---

### Task 6: Public API, package README, and publish-readiness verification

**Files:**
- Create: `packages/hold-to-confirm/src/index.ts`
- Create: `packages/hold-to-confirm/README.md`

**Interfaces:**
- Consumes: `HoldButton`, `HoldButtonProps`, `HoldVariant` from `./HoldButton` (Task 5).
- Produces: the package's public entry point — everything a consumer gets from `import { HoldButton } from 'hold-to-confirm'`.

- [ ] **Step 1: Write `packages/hold-to-confirm/src/index.ts`**

```ts
export { HoldButton } from './HoldButton'
export type { HoldButtonProps, HoldVariant } from './HoldButton'
```

- [ ] **Step 2: Write `packages/hold-to-confirm/README.md`**

```markdown
# hold-to-confirm

A press-and-hold confirmation button for React. Built for destructive or
high-stakes actions (delete, power off, send) where a plain click is too
easy to trigger by accident.

## Installation

\`\`\`bash
npm install hold-to-confirm
\`\`\`

## Usage

\`\`\`tsx
import { HoldButton } from 'hold-to-confirm'

function DeleteRow({ id }: { id: string }) {
  return (
    <HoldButton onConfirm={() => deleteItem(id)}>
      Hold to delete
    </HoldButton>
  )
}
\`\`\`

Icon-only buttons work the same way, using the ring variant:

\`\`\`tsx
<HoldButton variant="ring" onConfirm={shutDown} aria-label="Hold to power off">
  <PowerIcon />
</HoldButton>
\`\`\`

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onConfirm` | `() => void` | required | Fires once, when the hold completes |
| `duration` | `number` (ms) | `1500` | Time required to hold to confirm |
| `variant` | `'fill' \| 'ring'` | `'fill'` | `fill` sweeps across the button (best for text buttons); `ring` draws a ring around it (best for icon-only buttons) |
| `confirmThreshold` | `number` (0–1) | `1` | Fraction of `duration` after which `onConfirm` fires |
| `color` | `string` | `#2563eb` | Progress color |
| `disabled` | `boolean` | `false` | |
| `onCancel` | `() => void` | — | Fires on early release/blur/pointer-cancel |
| `onProgress` | `(progress: number) => void` | — | Raw 0–1 progress, for driving your own UI |
| `className` / `style` | — | — | Applied to the root `<button>` |

After a successful confirm, the button becomes disabled. There's no built-in
reset — render a new instance (e.g. via `key`) if you need to allow another
hold.

## Accessibility

- Works with mouse, touch, and keyboard (`Space`/`Enter` to hold).
- `aria-busy="true"` while holding.
- If your `children` isn't plain text (e.g. an icon) and you haven't passed
  your own `aria-label`, one is generated automatically so the button is
  never left unlabeled.
- Respects `prefers-reduced-motion`: the progress cue becomes a quick fade
  instead of a sweep animation. The actual required hold time is unchanged.

## License

MIT
```

- [ ] **Step 3: Run the full verification sequence**

Run: `npm run typecheck -w hold-to-confirm`
Expected: exits 0.

Run: `npm run build -w hold-to-confirm`
Expected: exits 0, and creates `packages/hold-to-confirm/dist/index.js`, `dist/index.cjs`, `dist/index.d.ts` (plus `.map` files).

Run: `cd packages/hold-to-confirm && npm pack --dry-run`
Expected: the listed tarball contents are exactly `dist/**`, `package.json`, `README.md`, `LICENSE` — nothing from `src/` or `dev/` is included (confirms the `files` field is doing its job).

- [ ] **Step 4: Commit**

```bash
git add packages/hold-to-confirm/src/index.ts packages/hold-to-confirm/README.md
git commit -m "feat: add public API and package README"
```

---

## Post-plan manual steps (not automated by this plan)

These are yours to do — none of them are run automatically, since they're either irreversible, external, or need information only you have:

1. Create the GitHub repo under your account, add it as `origin`, push `main`.
2. Add `repository`, `homepage`, and `bugs` fields to `packages/hold-to-confirm/package.json` once the repo URL exists.
3. `npm login` (one-time, if you haven't already).
4. From `packages/hold-to-confirm`: `npm publish --access public`.
5. Tag the release (e.g. `git tag hold-to-confirm@0.1.0 && git push --tags`).
