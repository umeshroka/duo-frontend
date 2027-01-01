# apps/marketplace

The new Duo marketplace, built with Next.js (a React framework that renders
pages on the server, so search engines and link previews see real content).
It will replace the current Vite single-page app at the repo root. It has all
of today's read-only pages: home, the artworks, artists and editorials lists,
one page per artwork, artist and editorial, masterclasses, services, about and
"Page Not Found", inside a shared menu bar and footer. Visitors can sign up
and sign in, and see, change and delete their account on the profile page,
and send an enquiry about an artwork; the masterclass and service enquiries come
next (P1-3). The live site is unchanged.

## Run it

From the repo root (one install covers the whole repo):

```
npm install
npm run dev:marketplace     # http://localhost:3001
npm run lint:marketplace    # must show no warnings
npm run build:marketplace   # production build
npm run test:marketplace    # tests (Vitest, in test/)
```

Pages with data read it from the Python API (`services/api` in duo-backend), so
start that too, and tell the marketplace where it is: copy
`apps/marketplace/.env.example` to `apps/marketplace/.env.local`. `API_URL` is
the API's address, and must also be set wherever the site is hosted. Without it
those pages say they failed to load. The build and the tests do not need it.

`NEXT_PUBLIC_API_URL` is the same address for what the visitor's browser sends
itself, such as the sign-in form. It is copied into the site when it is built, so
after changing it, build again (or restart `npm run dev:marketplace`).

It runs on port 3001 so it does not clash with the backend (3000) or the
current app (Vite, 5173).

## Where things are

- `app/`: one folder per page address; `layout.jsx` is the frame around them all.
- `components/`: parts used by more than one page, such as the menu bar.
- `components/WindowProvider.jsx`: the windows that open over a page, such as Sign In.
- `components/EnquireButton.jsx`, `components/EnquiryWindow.jsx`: the button that opens
  an enquiry, and its form. Sending needs a signed-in visitor.
- `components/AccountForm.jsx`: what the sign-in and sign-up forms share.
- `components/Profile.jsx`, `components/DeleteAccount.jsx`: the profile page's parts.
- `lib/api.js`: the one place that reads from the Python API.
- `lib/browserApi.js`: sends forms from the visitor's browser to the Python API, and
  reads what only a signed-in visitor may see.
- `lib/login.js`: remembers who is signed in.
- `lib/artist.js`: how an artist's years and short bio are written.
- `lib/date.js`: how dates are written (31/12/2026, Singapore time).
- `test/`: the tests; `fakeApi.js` is a pretend API for them,
  `visitor.js` a made-up visitor.
- Styling is Tailwind, the same version as the current site, plus the shared
  colours and fonts in `packages/ui`.
