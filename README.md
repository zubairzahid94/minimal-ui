# minimal-ui

Small, single-purpose, real `npm install`-able React UI components, inspired by
[Jakub Antalik's Libraries](https://github.com/Jakubantalik/Libraries).

**Gallery: [minimalui.pages.dev](https://minimalui.pages.dev)**

## Packages

| Package | Description | Demo |
|---|---|---|
| [`guide-light`](packages/guide-light) | A form whose Submit points at what is missing: a spark runs up a rail to the first field that fails and focuses it | [minimalui.pages.dev/guide-light](https://minimalui.pages.dev/guide-light) |
| [`copy-light`](packages/copy-light) | A copy button that shows exactly what it copied: a beam reads the value, hidden tail and masked middle included | [minimalui.pages.dev/copy-light](https://minimalui.pages.dev/copy-light) |
| [`limit-glow`](packages/limit-glow) | A text field whose border is the length meter; text past the limit spills out of the field | [minimalui.pages.dev/limit-glow](https://minimalui.pages.dev/limit-glow) |
| [`sync-switch`](packages/sync-switch) | A switch that shows its save request: light runs behind the thumb until the change is confirmed or rolled back | [minimalui.pages.dev/sync-switch](https://minimalui.pages.dev/sync-switch) |
| [`@zubairzahid94/run-rail`](packages/run-rail) | A step list for long runs where light flows from step to step as each finishes | [minimalui.pages.dev/run-rail](https://minimalui.pages.dev/run-rail) |
| [`hold-to-confirm`](packages/hold-to-confirm) | A press-and-hold confirmation button for destructive or high-stakes actions | [minimalui.pages.dev/hold-to-confirm](https://minimalui.pages.dev/hold-to-confirm) |

Each package lives under `packages/<name>` and is published to npm standalone:
merging a version bump to `main` publishes it automatically, with provenance.
All demos live in one gallery app under `sites/gallery` (Vite + React,
deployed to Cloudflare Pages: `main` to production, every other branch to a
preview).
