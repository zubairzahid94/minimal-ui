---
name: propose-component
description: Weekly minimal-ui proposal round. Pitches 3-4 original components as live prototypes on a preview deploy, waits for the owner's pick, logs the rejects, then hands off to build-component.
disable-model-invocation: true
---

# Propose component

One round per week. The output is a preview URL with 3-4 working prototypes
and a numbered list, then a **stop** until the owner picks. Nothing is built
as a package in this skill.

## 1. Load the bar

Read in full, every round:

- `CLAUDE.md`
- `docs/inspirations.md`. The prism picker described there is the bar every
  candidate is measured against.
- `docs/ledger.md`: shipped, rejected (with reasons), saturated patterns.
- `docs/taste.md`: what has landed with the owner and what has not. Every
  candidate must pass its rules.
- The competition: clone `https://github.com/Jakubantalik/Libraries.dev`
  (`git clone --depth 1`, outside the repo) and read
  `skills/libraries-dev/SKILL.md` and every file in its `references/`. Note
  what each library covers so a candidate does not repeat it.
- The four taste skills, as files: `.claude/skills/emil-design-eng/SKILL.md`,
  `better-ui/SKILL.md`, `better-motion/SKILL.md`,
  `better-accessibility/SKILL.md`. Read them; do not invoke them.

Done when you can state, without looking, the bar's three tests (below) and
every rejected idea with its reason.

## 2. Open the week

```bash
WEEK=$(date +%G-W%V)          # ISO week, e.g. 2026-W49
git fetch origin
git switch -c "proposals/$WEEK" origin/main
```

If `origin/proposals/$WEEK` already exists, check the ledger's "Proposed and
rejected" table for rows with that week:

- **Rows exist:** that round is closed. Take the next round id, `$WEEK-2`,
  then `$WEEK-3`, the first with no `origin/proposals/<id>` branch, and use it
  as `WEEK` from here on: branch, prototype folder, URLs and ledger rows.
- **No rows:** a round is in flight. Stop and ask the owner whether to resume
  it or start over.

## 3. Generate, then cut

Write ~10 candidates in a scratch list. For each: the familiar control it
reimagines, the physical metaphor, and two real product surfaces where it
would ship (a settings page, a checkout, an editor toolbar: concrete).

Grade every candidate on the bar's three tests:

- **Useful:** it replaces a control real products already need. Two concrete
  product surfaces, or it fails.
- **Unique:** not in the ledger's saturated list, not a rejected idea (unless
  the pitch answers the recorded reason), and not a headline component in a
  big free kit. If web search is available, search `"<idea> react component"`
  and check Magic UI, Aceternity UI, React Bits, shadcn/ui and Origin UI.
  Note what you found. A pattern you find already covered goes into the
  ledger's saturated list in step 8.
- **Motion-native:** the removal test. Delete the motion in your head; if the
  component still works the same way, the motion is decoration and the idea
  is weak. Favor real physical metaphors whose physics drive the motion, as
  the prism does.

Cut to the strongest 3-4. **Vary them:** different base controls and
different metaphors. Four takes on one idea is one proposal.

## 4. Build the prototypes

One folder per pick, discovered automatically by the gallery (contract in
`sites/gallery/src/proposals/registry.ts`):

```
sites/gallery/src/proposals/<WEEK>/<slug>/meta.ts     export const meta: ProposalMeta
sites/gallery/src/proposals/<WEEK>/<slug>/index.tsx   export default function Prototype()
```

- `meta.pitch` is one paragraph: what it is, where it is used, why it is not
  a clone. `meta.order` is its number in the list, from 1.
- A prototype is **working**, not a mock: real pointer and touch input, real
  motion driven by the metaphor, a keyboard path, a reduced-motion fallback.
  Ugly corners are fine; fake interactions are not.
- Zero dependencies, same as a package: what the prototype proves must be
  buildable under the house rules.
- Put styles in a `styles.css` beside `index.tsx`, class names prefixed with
  the slug, so prototypes never collide with each other or the gallery.

Done when every prototype responds to mouse, touch emulation and keyboard in
`npm run dev -w @sites/gallery`, and the CLAUDE.md "Done means" commands pass.
If a browser tool is available, open each prototype and interact with it
before moving on.

## 5. Push and get the preview

```bash
git add sites/gallery/src/proposals
git commit -m "proposals($WEEK): <slug-1>, <slug-2>, <slug-3>"
git push -u origin "proposals/$WEEK"
```

The `Deploy gallery` workflow deploys the branch and posts the URL as the
commit status named `preview`. Wait for the run, then read the status:

```bash
SHA=$(git rev-parse HEAD)
# The run takes a few seconds to register after a push; wait for it by commit.
until RUN=$(gh run list --commit "$SHA" --workflow deploy-gallery.yml --json databaseId --jq '.[0].databaseId') && [ -n "$RUN" ]; do sleep 5; done
gh run watch "$RUN" --exit-status
gh api "repos/{owner}/{repo}/commits/$SHA/status" --jq '.statuses[] | select(.context=="preview") | .target_url'
```

A new preview hostname can fail TLS for a minute or two while Cloudflare
issues its certificate. Retry the URL before calling it broken.

Without `gh`, use the session's GitHub tools for the same two reads. If the
run fails, fix it and push again; a link that does not load is not a
proposal.

## 6. Present and stop

Reply with the URL to `<preview>/proposals/<WEEK>` and a numbered list, one
line each: number, name, the one-sentence hook. Nothing else.

Then **stop and wait.** The round resumes only on the owner's reply.

## 7. Read the pick

The reply may be a bare number (`2`) or a number plus changes
(`2, but make the dial snap to 15deg`). Carry the changes verbatim into the
build. If the reply picks none, record every proposal as rejected (step 8),
push the ledger to main through a small PR, and end the round. Keep the
`proposals/<WEEK>` branch: it is the round's history.

Then update `docs/taste.md` with what the reply teaches: a rule you can
check a future candidate against, in the owner's words where you can.
It ships in the same commit as the ledger rows.

## 8. Log the rejects, then build

```bash
git switch -c "component/<picked-slug>"     # from proposals/<WEEK>
```

Add one row per unpicked proposal to the ledger's "Proposed and rejected"
table: idea, week, today's date, and the owner's reason in their words, or
"not picked" when none was given. Add any newly found saturated patterns.
Commit: `docs(ledger): log <WEEK> proposals` (with the `docs/taste.md`
update from step 7).

Then run the `build-component` skill on this branch, passing the picked slug,
the prototype path `sites/gallery/src/proposals/<WEEK>/<slug>/`, and the
owner's changes.
