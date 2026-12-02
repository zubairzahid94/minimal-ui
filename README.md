# minimal-ui

Small, single-purpose, real `npm install`-able React UI components, inspired by
[Jakub Antalik's Libraries](https://github.com/Jakubantalik/Libraries).

**Gallery: [minimal-ui-9ew.pages.dev](https://minimal-ui-9ew.pages.dev)**

## Packages

| Package | Description | Demo |
|---|---|---|
| [`hold-to-confirm`](packages/hold-to-confirm) | A press-and-hold confirmation button for destructive or high-stakes actions | [minimal-ui-9ew.pages.dev/hold-to-confirm](https://minimal-ui-9ew.pages.dev/hold-to-confirm) |

Each package lives under `packages/<name>` and is published to npm standalone:
merging a version bump to `main` publishes it automatically, with provenance.
All demos live in one gallery app under `sites/gallery` (Vite + React,
deployed to Cloudflare Pages: `main` to production, every other branch to a
preview).
