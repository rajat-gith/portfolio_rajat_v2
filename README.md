# Portfolio — Rajat Kumar Nayak

A modern personal portfolio built with **React (Vite)** + **Tailwind CSS**.

## Features

- 🌗 Dark / Light mode (respects system preference)
- ✨ "Ask AI about me" chat, answered from the CMS profile data
- 📡 Content served by the CMS backend public API (`/src/services/api.js`)
- 🎨 Scroll-triggered fade-in animations
- 📊 Scroll progress indicator
- 👀 Visitor counter (localStorage)
- ⚡ Reaction time mini-game
- 📝 Blog viewer with HTML rendering
- 📱 Fully responsive / mobile-first
- ♿ Accessible markup

## Sections

| Section    | Description                              |
|------------|------------------------------------------|
| Hero       | Name, role, about, CTA, social links     |
| Experience | Zig-zag timeline with tech chips         |
| Skills     | Grouped by category with level dots      |
| Projects   | Featured card + grid of projects         |
| Education  | Degree cards + certifications            |
| Blog       | Published posts with HTML modal viewer   |
| Game       | Reaction time tester                     |
| Contact    | Social links + contact form              |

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
| `VITE_CMS_BASE_URL`   | Public API base, e.g. `https://<host>/public`   |
| `VITE_CMS_API_KEY`    | Sent as the `X-API-Key` header                  |
| `VITE_CMS_API_SECRET` | Sent as the `X-API-Secret` header               |
| `VITE_CMS_TIMEOUT_MS` | Optional request timeout (default 60000)        |
| `VITE_CMS_ASK_URL`    | Optional Ask AI endpoint (see below)            |

Restart `npm run dev` after editing `.env`. For production builds, set the same
variables in your hosting provider's environment settings before `npm run build`.

> ⚠️ `VITE_*` values are embedded in the client bundle and visible to visitors.
> Use a key/secret that only grants read access to `/public` endpoints.

Endpoints used (`GET <VITE_CMS_BASE_URL>/<module>`):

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
The URL defaults to `VITE_CMS_BASE_URL` with `/public` replaced by `/ai-copilot/ask`;
set `VITE_CMS_ASK_URL` to override it. Low-confidence answers are flagged in the UI,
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
├── utils/
│   └── visitors.js        # localStorage visit counter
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
