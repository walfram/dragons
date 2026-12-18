import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/game': {
        target: 'https://dragonsofmugloar.com',
        changeOrigin: true,
        rewrite: (path) => `/api/v2${path}`,
      },
      '^/[^/]+/(investigate|messages|solve|shop)(/|$)': {
        target: 'https://dragonsofmugloar.com',
        changeOrigin: true,
        rewrite: (path) => `/api/v2${path}`,
      },
    },
  },
})
