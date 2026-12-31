import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/cs-mastery/', // GitHub Pages repo name
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['**/*'],
      manifest: {
        name: 'CS Mastery',
        short_name: 'CSM',
        description: 'Duolingo-style CS learning app — offline, gamified, adaptive.',
        theme_color: '#081C20',
        background_color: '#081C20',
        display: 'standalone',
        start_url: '/cs-mastery/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,jpg,png,svg,ico,woff2}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024, // 10 MiB — covers the large content bundle (every topic ships 5 hands-on labs)
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts', expiration: { maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
        additionalManifestEntries: [],
      },

    }),
  ],
})
