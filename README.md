# minimal-ui

Small, single-purpose, real `npm install`-able React UI components, inspired by
[Jakub Antalik's Libraries](https://github.com/Jakubantalik/Libraries).

## Packages

| Package | Description | Demo |
|---|---|---|
| [`hold-to-confirm`](packages/hold-to-confirm) | A press-and-hold confirmation button for destructive or high-stakes actions | [hold-to-confirm.pages.dev](https://hold-to-confirm.pages.dev/) |

Each package lives under `packages/<name>`, is published to npm standalone, and
has its own demo site under `sites/<name>` (Vite + React, deployed to
Cloudflare Pages via `.github/workflows/deploy-site.yml`). Add a row here for
each new package as it ships.
