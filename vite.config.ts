import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/cs-mastery/', // GitHub Pages repo name
  define: {
    __APP_BASE__: JSON.stringify('/cs-mastery/'),
  },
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
        theme_color: '#4F46E5',
        background_color: '#020617',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/cs-mastery/',
        scope: '/cs-mastery/',
        id: '/cs-mastery/',
        icons: [
          { src: '/cs-mastery/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/cs-mastery/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/cs-mastery/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/cs-mastery/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,png,svg,ico,woff2}'],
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
