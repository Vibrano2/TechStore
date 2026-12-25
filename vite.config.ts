import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    // No manual vendor chunks: on the production host every request
    // costs ~0.9s TTFB, so splitting React/router/icons into separate
    // files multiplied first-load latency and caused a blank screen.
    // Route-level lazy chunks still split per page.
  }
})
