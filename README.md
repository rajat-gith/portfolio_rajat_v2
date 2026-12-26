# Portfolio — Rajat Kumar Nayak

A modern personal portfolio built with **React (Vite)** + **Tailwind CSS**.

## Features

- 📐 **MK-V: The Build Log**: the site is drawn as a set of engineering sheets
  (drafting grid, title blocks, a bill of materials, handwritten margin notes)
- 🧍 **3D builder** (three.js, toon-shaded, ink outlines) who travels down the
  page: he hops between chapters, then flies once he has boots. Every role in
  the Work section bolts on an armor plate as you scroll past it
- 📖 Personal story chapters (MK-I → MK-III) in `src/story/story.js`
- 🔢 Achievement numbers in CMS text ("95%", "1,000+", "30-minute") are
  highlighted automatically
- ⚡ Fast first paint: three.js loads in its own chunk once the page is idle;
  CMS responses are cached in localStorage and refreshed in the background
- 🌗 Light (drafting paper) / dark (workshop at night) themes, no flash on load
- 💬 "Ask VEDA": chat answered from the CMS profile data
- 🎮 Training room: five small games
- ♿ Reduced-motion, data-saver and no-WebGL visitors get a drawn schematic
  instead of 3D

## Sections

| Sheet | Section     | Source                                           |
|-------|-------------|--------------------------------------------------|
| 00    | Hero        | `story.js` (name, tagline, spec plate) + CMS     |
| 01–03 | Story       | `story.js` chapters MK-I to MK-III               |
| 04    | Work        | CMS experience, oldest first, one plate per role |
| 05    | Builds      | CMS projects                                     |
| 06    | Systems     | CMS skills, as power cells                       |
| 07    | Record      | CMS education + certifications                   |
| 08    | Beyond      | CMS awards, activities, languages, interests     |
| 09    | Notes       | CMS blog                                         |
| 10    | Play        | Games                                            |
| 11    | Contact     | CMS social profile                               |

### Editing the story

Personal copy (chapters, spec plate numbers, margin notes, plate names) lives in
`src/story/story.js`. The 3D figure, armor and props are built from primitives in
`src/three/figure.js`; poses and movement are in `src/three/companion.js`. Pages
mark where he stands with `<Stage name="…">` (`data-stage`), and Work cards
with `data-plate="n"`.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure the CMS API (see below)
cp .env.example .env

# 3. Start dev server
npm run dev

# 4. Open http://localhost:5173
```

## CMS API configuration

All content comes from the cms-backend **public** endpoints. The browser never
calls the CMS directly: it calls this site's own routes, and small server
functions add the CMS key and secret, so no credential ever reaches visitors.

```
browser ──GET /api/cms?m=<module>──▶ api/cms.js ──GET <CMS_BASE_URL>/<module>──▶ CMS
browser ──POST /api/ask {question}─▶ api/ask.js ──POST …/ai-copilot/ask────────▶ CMS
```

Both functions share `api/_lib/cms-proxy.js`. The Vite dev and preview servers
serve the same routes (see `vite.config.js`), so `npm run dev` works the same way.

Set these in `.env` locally, and in Vercel under **Project → Settings →
Environment Variables** for deploys (then redeploy):

| Variable              | Purpose                                         |
|-----------------------|-------------------------------------------------|
| `CMS_BASE_URL`   | Public API base, e.g. `https://<host>/public`   |
| `CMS_API_KEY`    | Sent as the `X-API-Key` header (server only)    |
| `CMS_API_SECRET` | Sent as the `X-API-Secret` header (server only) |
| `CMS_TIMEOUT_MS` | Optional CMS timeout, max 55000 (default 55000) |
| `CMS_ASK_URL`    | Optional Ask AI endpoint (see below)            |

> 🔒 These variables are server-side only. Never add `CMS_` to `envPrefix` in
> `vite.config.js` or rename them to `VITE_*`: either would put the secret back
> into the public JavaScript.

What the proxy enforces:

- **Content (`/api/cms`)**: only the modules listed below (anything else → 404).
  Successful responses are cached on Vercel's CDN for 5 minutes and served stale
  for up to a day while refreshing, so visitors rarely wait for a cold CMS.
  CMS edits show up within about 5 minutes.
- **Ask AI (`/api/ask`)**: same-site requests only, questions up to 500
  characters, and 6 questions a minute / 30 an hour per visitor (300 an hour in
  total per server instance). These limits are kept in memory, so they are
  best-effort; keep rate limits and a spending cap on the CMS as well.

Modules (`GET /api/cms?m=<module>` → `GET <CMS_BASE_URL>/<module>`):

| Module          | Section                 |
|-----------------|-------------------------|
| `profile`       | Hero                    |
| `socialProfile` | Hero links, Contact     |
| `experience`    | Experience              |
| `skill`         | Skills                  |
| `project`       | Projects                |
| `education`     | Education               |
| `certification` | Education (certs)       |
| `blog`          | Blog (published only)   |
| `extra/volunteering`    | Beyond the code (activities) |
| `extra/extracurricular` | Beyond the code (activities) |
| `extra/awardHonors`     | Beyond the code (awards)     |
| `extra/languages`       | Beyond the code (languages)  |
| `extra/interests`       | Beyond the code (interests)  |

### Ask AI about me

The floating **✨ Ask AI** button (and the hero's "Ask AI about me" button) opens a
chat that sends visitor questions to the CMS:

```
POST /api/ask   body: { "question": "..." }   (max 500 chars)
  → POST <host>/ai-copilot/ask   (server adds X-API-Key / X-API-Secret)
→ { data: { answer, sources: [{ section, title, snippet, relevance_score }], confidence } }
```

The CMS proxies it to the ai-portfolio-copilot RAG service, which answers only
from the profile's indexed data. Run **Sync** in the CMS dashboard after editing
content so answers stay current. The CMS URL defaults to `CMS_BASE_URL` with
`/public` replaced by `/ai-copilot/ask`; set `CMS_ASK_URL` to override it.
Low-confidence answers are flagged in the UI, and rate limits (429) and
cold-start timeouts show friendly retry messages.

Because all CMS calls now come from the server, the CMS no longer needs to allow
this site's origin in CORS.

Responses may be a bare value or wrapped as `{ data: ... }`. Each module is
normalised in `api.js` so components always get consistent shapes. If a
section can't load, it shows an inline notice and the rest of the page still renders.

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/       # UI components (one per section)
│   ├── Navbar.jsx
│   ├── Hero.jsx
│   ├── Experience.jsx
│   ├── Skills.jsx
│   ├── Projects.jsx
│   ├── Education.jsx
│   ├── Blogs.jsx
│   ├── ReactionGame.jsx
│   ├── Contact.jsx
│   ├── Footer.jsx
│   ├── Floating.jsx      # BackToTop + VisitorBadge
│   ├── AskAI.jsx         # "Ask AI about me" chat widget
│   ├── ScrollProgress.jsx
│   └── Skeleton.jsx
├── context/
│   └── ThemeContext.jsx   # Dark/light mode state
├── hooks/
│   ├── useFetch.js        # Generic async data fetcher
│   ├── useFadeIn.js       # IntersectionObserver fade-up
│   └── useScrollSpy.js    # Active nav section tracking
├── services/
│   └── api.js             # CMS public API client + normalisers
├── story/
│   └── story.js           # personal story copy
├── three/
│   ├── figure.js          # the 3D builder, armor and props
│   └── companion.js       # scene, stages, poses, armor-by-scroll
├── utils/
│   └── highlight.jsx      # metric highlighting
├── App.jsx
├── main.jsx
└── index.css              # Tailwind + custom CSS layers
```

## Customising Your Data

Edit content in the CMS. To map a new or renamed backend field, update the
matching `normalize*` function in `/src/services/api.js`; components don't need to change.

## Tech Stack

- [React 18](https://react.dev)
- [Vite 5](https://vitejs.dev)
- [Tailwind CSS 3](https://tailwindcss.com)
- [@tailwindcss/typography](https://tailwindcss.com/docs/typography-plugin) — blog prose styling
- [React Router v6](https://reactrouter.com) (included, ready to extend)
- [three.js](https://threejs.org): the 3D builder, lazy-loaded
