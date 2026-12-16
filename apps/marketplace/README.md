# apps/marketplace

The new Duo marketplace, built with Next.js (a React framework that renders
pages on the server, so search engines and link previews see real content).
It will replace the current Vite single-page app at the repo root. For now it
only has a placeholder home page; the live site is unchanged.

## Run it

From the repo root (one install covers the whole repo):

```
npm install
npm run dev:marketplace     # http://localhost:3001
npm run lint:marketplace    # must show no warnings
npm run build:marketplace   # production build
```

It runs on port 3001 so it does not clash with the backend (3000) or the
current app (Vite, 5173).
