import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cmsDevMiddleware, isCmsConfigured } from './api/_lib/cms-proxy.js'

// Serves the same /api/cms and /api/ask routes as the Vercel functions in api/,
// so `npm run dev` and `npm run preview` behave like production.
function cmsProxy(env) {
  return {
    name: 'cms-proxy',
    configureServer(server) {
      server.middlewares.use(cmsDevMiddleware(env))
    },
    configurePreviewServer(server) {
      server.middlewares.use(cmsDevMiddleware(env))
    },
  }
}

export default defineConfig(({ mode }) => {
  // Every variable from .env and the shell, read here in Node only. envPrefix
  // stays at Vite's default (VITE_), so CMS_* values (the key and secret) are
  // never copied into the browser bundle. Don't add CMS_ to envPrefix.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), cmsProxy(env)],
    // Only a yes/no reaches the browser: hides "Ask VEDA" when the CMS isn't set up.
    define: { __CMS_CONFIGURED__: JSON.stringify(isCmsConfigured(env)) },
    // three.js (~140 kB gzipped) lives in the lazy "companion" chunk that loads
    // after the page is idle, so its size never blocks the first paint.
    build: { chunkSizeWarningLimit: 600 },
  }
})
