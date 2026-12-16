import path from 'node:path'

import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Load every variable so non-VITE_ keys (dev proxy target) are readable here
  const env = loadEnv(mode, process.cwd(), '')

  return {
    // Sub-path the CMS is served from (Caddy); must start and end with a slash
    base: env.VITE_BASE_PATH || '/',
    plugins: [react()],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
    server: {
      port: 5173,
      proxy: {
        // Same-origin /api in dev, so no CORS and no hardcoded host in the code
        '/api': {
          target: env.DEV_API_PROXY_TARGET || 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
  }
})
