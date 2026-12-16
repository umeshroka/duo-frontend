# packages/ui

Duo's shared design tokens: the colours and fonts of the current site, in one
place, so every new Duo app (starting with apps/marketplace) looks the same.
Shared components will live here later.

- `tokens.css`: the colours and fonts as CSS variables (`--color-red`,
  `--font-body` and so on) plus the current site's base page style. An app
  imports it once in its root layout: `import '@duo/ui/tokens.css'`.
- `tokens.js`: the same values for JavaScript, plus the Google Fonts address:
  `import { colors, fonts, googleFontsHref } from '@duo/ui'`.
- `test/tokens.test.js`: checks both files agree with each other and with the
  current site's `src/index.css` and `index.html`.

Run the tests from the repo root: `npm run test:ui`.
