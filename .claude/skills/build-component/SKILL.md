---
name: build-component
description: Builds a picked minimal-ui component end to end (spec, npm package, gallery page, self-review) and opens a PR without merging it. Use after a propose-component pick, or when asked to build a new minimal-ui component.
---

# Build component

Input: the component's slug, the prototype folder (if it came from a
proposal round) and any changes the owner asked for. Output: one open PR
whose preview the owner reviews. **Never merge it.**

`packages/hold-to-confirm` and
`sites/gallery/src/components/hold-to-confirm/` are the reference
implementation. "Same as hold-to-confirm" below means: open the file there and
mirror it.

## 1. Load context

Read in full: `CLAUDE.md`, `docs/inspirations.md`, `docs/ledger.md`,
`docs/superpowers/specs/2026-08-26-hold-to-confirm-design.md`, every file in
`packages/hold-to-confirm/` (except `dist/`), every file in
`sites/gallery/src/components/hold-to-confirm/`, and the prototype folder.

## 2. Branch and name

If on `main`, `git switch -c component/<slug>`; otherwise stay on the current
branch (propose-component already made it).

Check the npm name is free: `npm view <name>` must 404. If it is taken, pick
the nearest clear, short name, use it everywhere below, and say so in the PR.

## 3. Spec

Write `docs/superpowers/specs/<YYYY-MM-DD>-<slug>-design.md` with the same
sections as the hold-to-confirm design spec: Background (with gap analysis
against the ledger), Goals, Non-goals, Package (Component, Props table,
Interaction and visual mechanics, Accessibility), Repo structure, Build and
publish pipeline, Demo page, Testing. Fold in the owner's changes. Props get
the defaults a person would ship without reading the docs.

Commit: `docs(<slug>): design spec`.

## 4. Package

Build `packages/<slug>/` with the exact file layout of hold-to-confirm:
`src/index.ts`, the component, its hooks, `dev/` (App, index.html, main,
vite.config), `package.json`, `tsconfig.json`, `README.md`, `LICENSE`.

- `package.json`: every field and script of hold-to-confirm's, with name,
  description, `repository.directory`, `homepage`, `keywords` changed.
  `"version": "0.1.0"`. No `dependencies`.
- Real implementation, not the prototype pasted in: typed props, stable
  callbacks, cleanup of listeners and frames, SSR-safe (no `window` at module
  scope), `className` and `style` forwarded to the root.
- Keyboard, touch and ARIA per `better-accessibility`;
  `prefers-reduced-motion` per `better-motion`.
- README: same sections as hold-to-confirm's.

Run `npm install` at the root so the lockfile picks up the workspace.

## 5. Gallery page

- `sites/gallery/src/components/<slug>/index.tsx`: default-export a page that
  wraps its sections in `<Page title sourceHref accent>`, in this order: hero
  (an `h1` with `tabIndex={-1}`), live examples, an in-context example,
  `<InstallSection pkg>`, usage, playground (toggles regenerate the code
  sample). Styles in a `styles.css` beside it. Pick an accent pair that suits
  the component; check `--accent-lifted` text reaches 4.5:1 on `#121212`.
- Add an entry at the top of `src/components/registry.ts`.
- Add `"<name>": "*"` to `sites/gallery/package.json` dependencies.
- Delete the week's prototypes: `git rm -r sites/gallery/src/proposals/<WEEK>`.

## 6. Self-review, then fix

Review the package and the page against each taste skill: read its SKILL.md
and its "Before you finish" table, open the reference files the component
touches (for example `better-motion/drag.md` for a draggable), and walk the
component through them.

- `better-accessibility`: the keyboard-only walk and the screen-reader walk.
- `better-motion`: every animated state, reversed mid-flight and replayed
  slowed per `slow-motion.md`.
- `better-ui`: radii, shadows, icon strokes, hover gating.
- `emil-design-eng`: the animation decision framework, and whether it feels
  right.

With a browser tool, run the walks for real in `npm run dev -w @sites/gallery`
and emulate reduced motion and touch. Report anything you could not run as
`Not verified`.

**Fix every finding, then re-check it.** Keep a table of
`| Finding | Skill | Fix |` for the PR. A finding left unfixed needs a
one-line reason in that table.

## 7. Bookkeeping

- README: add a row to the Packages table, demo link
  `https://minimal-ui-9ew.pages.dev/<slug>`.
- Ledger: add a Shipped row (package, `0.1.0`, today, one line on the gap).

## 8. Done means

All three pass from the repo root, plus the em dash check comes back empty:

```bash
for d in packages/*/; do npm run build -w "./${d%/}"; done
npm run typecheck --workspaces --if-present
npm run build -w @sites/gallery
git diff --name-only --diff-filter=d origin/main -- packages sites docs README.md | xargs -r grep -n $'\xe2\x80\x94'   # U+2014, the em dash
```

## 9. Screenshots

Build the gallery, serve it with `npx vite preview` from `sites/gallery`
(in the background) and capture the page at 1000px wide: the hero and live examples, one
mid-interaction state, and the playground. Host them on the `pr-assets`
branch so they never land in main:

```bash
git fetch origin pr-assets || true
git worktree add ../pr-assets origin/pr-assets 2>/dev/null \
  || { git worktree add --detach ../pr-assets && git -C ../pr-assets switch --orphan pr-assets; }
mkdir -p ../pr-assets/<slug> && cp <screenshots> ../pr-assets/<slug>/
git -C ../pr-assets add -A && git -C ../pr-assets commit -m "assets: <slug> screenshots"
git -C ../pr-assets push origin HEAD:pr-assets
git worktree remove ../pr-assets
```

Link them as
`https://raw.githubusercontent.com/<owner>/<repo>/pr-assets/<slug>/<file>.png`.
Without a browser tool, skip this step and say so in the PR.

## 10. Open the PR and stop

Push the branch, wait for the `Deploy gallery` run, and read the `preview`
commit status (commands in the propose-component skill, step 5). Open the PR
against `main` with `gh pr create` (or the session's GitHub tools):

- Title: `feat(<slug>): <one-line description>`
- Body: the preview link to `<preview>/<slug>`; a five-line spec summary with
  a link to the spec file; the screenshots; the self-review table; the
  "Done means" results; a note that merging publishes `<name>@0.1.0` to npm.

Give the owner the PR URL and the preview URL. Stop. The owner merges.
