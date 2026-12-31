import { defineConfig } from 'vite'
import {fileURLToPath} from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({mode})=>{
 const ios=mode==='ios'
 const base=ios?'/':'/cs-mastery/'
 return {
  base,
  ...(!ios ? {build:{rollupOptions:{input:['index.html','courtyard.html']}}} : {}),
  ...(ios?{build:{outDir:'dist-ios',emptyOutDir:true,target:'safari17'},resolve:{alias:[{find:/^(?:\.\/nativePlatform|\.\.\/lib\/nativePlatform)$/,replacement:fileURLToPath(new URL('./native/bridge.ts',import.meta.url))}]}}:{}),
  define: {
    __APP_BASE__: JSON.stringify(base),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable:ios,
      registerType: 'prompt',
      injectRegister: null,
      includeAssets: ['icon-192.png','icon-512.png','apple-touch-icon.png','sw-notifications.js'],
      manifest: {
        name: 'CS Mastery',
        short_name: 'CSM',
        description: 'Daily Java practice, engineering labs and spaced recall.',
        theme_color: '#4F46E5',
        background_color: '#020617',
        display: 'standalone',
        orientation: 'any',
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
        importScripts: ['sw-notifications.js'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/cs-mastery/index.html',
        navigateFallbackDenylist: [/\.[a-zA-Z0-9]+$/],
        globPatterns: ['**/*.{js,css,html,json,png,svg,ico,woff2}', 'jade/*.jpg'],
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
 }
})
