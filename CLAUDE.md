# minimal-ui

Small, single-purpose React components, each a real npm package with a tiny
teaching page in one gallery. One new component ships per week through the
`propose-component` and `build-component` skills in `.claude/skills/`.

## Before proposing or designing anything

Read `docs/inspirations.md` (the bar), `docs/ledger.md` (what shipped, what
was rejected and why, which patterns are saturated) and `docs/taste.md` (what
the owner's replies have taught about what lands). A proposal that repeats a
rejected idea, or lands on a saturated pattern, is wasted work.

## Package rules

`packages/hold-to-confirm` is the reference implementation. Copy its shape.

- **Zero runtime dependencies.** `dependencies` stays absent. React and
  react-dom are `peerDependencies` at `>=18`; everything else is a
  devDependency.
- **Same package.json shape as hold-to-confirm:** `type: module`,
  `sideEffects: false`, `main` / `module` / `types`, the dual `exports` map
  with `.d.ts` and `.d.cts`, `files: ["dist"]`, `repository` with
  `directory: packages/<name>` (npm provenance verifies it), `homepage`,
  `bugs`, `author`, MIT `LICENSE`, and the same four scripts (`dev`, `build`,
  `typecheck`, `prepublishOnly`).
- **Build with tsup** to ESM + CJS + `.d.ts`:
  `tsup src/index.ts --format esm,cjs --dts --sourcemap --clean`.
- **Layout:** `src/index.ts`, the component, any hooks, `dev/` playground,
  `README.md`, `LICENSE`, `tsconfig.json`.
- **New packages start at `0.1.0`.** Merging a version bump to main publishes
  it (`.github/workflows/publish.yml`); there is no manual publish.

## Interaction rules

- **Every input path works:** keyboard (APG key map), touch and mouse through
  pointer events, a single-pointer alternative for any drag.
- **ARIA through native elements first**, then the minimum ARIA that names the
  role, state and value. Status changes announce.
- **`prefers-reduced-motion` respected:** movement, scale and blur become an
  opacity cross-fade or an instant state; the component still works and still
  shows its state.
- Taste skills in `.claude/skills/` hold the exact values:
  `emil-design-eng`, `better-ui`, `better-motion`, `better-accessibility`.

## Writing rules

- **No em dashes anywhere you write:** code comments, docs, specs, UI copy,
  commit messages, PR text. Use a comma, colon, period or parentheses. Files
  that predate this rule under `docs/superpowers/plans` and
  `docs/superpowers/specs`, and the vendored third-party skills in
  `.claude/skills/` (managed by `skills-lock.json`), stay as they are.
- Specs go in `docs/superpowers/specs/YYYY-MM-DD-<name>-design.md`, in the
  section format of `2026-08-26-hold-to-confirm-design.md`.

## Gallery

`sites/gallery` is the one demo site (Vite + React, no router dependency). Each
component page lives in `src/components/<slug>/` and is registered in
`src/components/registry.ts`. Every page keeps the order: hero, live examples,
install, usage, playground. Proposal prototypes live in
`src/proposals/<YYYY>-W<ww>/<slug>/` and are discovered automatically; see the
comment in `src/proposals/registry.ts`.

Deploys run through `.github/workflows/deploy-gallery.yml`: main goes to
production at https://minimalui.pages.dev, every other branch gets a preview,
and the preview URL is posted as the commit status `preview` and as a PR
comment. The Pages project is `minimalui` (the `minimal-ui` name belongs to
another Cloudflare account). Read preview URLs from the commit status, never
build them by hand.

## Done means

From the repo root, all three pass:

```bash
for d in packages/*/; do npm run build -w "./${d%/}"; done
npm run typecheck --workspaces --if-present
npm run build -w @sites/gallery
```

Packages build before the gallery typechecks, because the gallery resolves each
package's types from its `dist/`.
