# minimal-ui

Small, single-purpose, real `npm install`-able React UI components, inspired by
[Jakub Antalik's Libraries](https://github.com/Jakubantalik/Libraries).

**Gallery: [minimalui.pages.dev](https://minimalui.pages.dev)**

## Packages

| Package | Description | Demo |
|---|---|---|
| [`filter-light`](packages/filter-light) | Filter chips that hold the rows they hide: hidden rows fly into the chip as light and back out | [minimalui.pages.dev/filter-light](https://minimalui.pages.dev/filter-light) |
| [`reach-light`](packages/reach-light) | A bulk action that shows what it will hit: the first press lights every selected row, the ones scrolled out of view included | [minimalui.pages.dev/reach-light](https://minimalui.pages.dev/reach-light) |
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
