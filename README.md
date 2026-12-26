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

All content comes from the cms-backend **public** endpoints. Set these in `.env`:

| Variable              | Purpose                                         |
|-----------------------|-------------------------------------------------|
| `CMS_BASE_URL`   | Public API base, e.g. `https://<host>/public`   |
| `CMS_API_KEY`    | Sent as the `X-API-Key` header                  |
| `CMS_API_SECRET` | Sent as the `X-API-Secret` header               |
| `CMS_TIMEOUT_MS` | Optional request timeout (default 60000)        |
| `CMS_ASK_URL`    | Optional Ask AI endpoint (see below)            |

Restart `npm run dev` after editing `.env`. For production builds, set the same
variables in your hosting provider's environment settings before `npm run build`.

> ⚠️ `CMS_*` values are embedded in the client bundle and visible to visitors.
> Use a key/secret that only grants read access to `/public` endpoints.

Endpoints used (`GET <CMS_BASE_URL>/<module>`):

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
| `extra/award-honors`    | Beyond the code (awards)     |
| `extra/languages`       | Beyond the code (languages)  |
| `extra/interests`       | Beyond the code (interests)  |

### Ask AI about me

The floating **✨ Ask AI** button (and the hero's "Ask AI about me" button) opens a
chat that sends visitor questions to the CMS:

```
POST <host>/ai-copilot/ask      body: { "question": "..." }   (max 2000 chars)
→ { data: { answer, sources: [{ section, title, snippet, relevance_score }], confidence } }
```

It uses the same `X-API-Key` / `X-API-Secret` headers. The CMS proxies it to the
ai-portfolio-copilot RAG service, which answers only from the profile's indexed
data. Run **Sync** in the CMS dashboard after editing content so answers stay current.
The URL defaults to `CMS_BASE_URL` with `/public` replaced by `/ai-copilot/ask`;
set `CMS_ASK_URL` to override it. Low-confidence answers are flagged in the UI,
and rate limits (429) and cold-start timeouts show friendly retry messages.

The backend must allow this site's origin via CORS: set `CORS_ALLOWED_ORIGINS`
(comma-separated) on cms-backend, e.g. `https://your-portfolio.com`.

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
