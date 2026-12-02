import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Served from https://<user>.github.io/not-an-accident/
const BASE = '/not-an-accident/';

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'script',
      includeAssets: ['icons/favicon-32.png', 'icons/apple-touch-icon.png'],
      manifest: {
        id: `${BASE}app`,
        name: 'Not An Accident: New West',
        short_name: 'Not An Accident',
        description: 'Every reported crash that killed or seriously injured someone in New Westminster, with what the pattern shows and what works.',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        orientation: 'any',
        lang: 'en-CA',
        dir: 'ltr',
        theme_color: '#22262A',
        background_color: '#ECEDEB',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cacheId: 'not-an-accident',
        globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
        globIgnores: ['data/**'],
        navigateFallback: `${BASE}index.html`,
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            // Crash data changes weekly: always try the network first.
            urlPattern: ({ url }) => url.pathname.startsWith(`${BASE}data/`),
            handler: 'NetworkFirst',
            options: { cacheName: 'not-an-accident-data', networkTimeoutSeconds: 4 },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://tiles.openfreemap.org',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'not-an-accident-tiles', expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
        ],
      },
    }),
  ],
});
