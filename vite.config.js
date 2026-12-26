import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Expose CMS_* (as well as the default VITE_*) variables to client code via
  // import.meta.env. They end up in the public bundle, so never put a secret
  // with more than read-only /public access in a CMS_* variable.
  envPrefix: ['VITE_', 'CMS_'],
  // three.js (~140 kB gzipped) lives in the lazy "companion" chunk that loads
  // after the page is idle, so its size never blocks the first paint.
  build: { chunkSizeWarningLimit: 600 },
})
