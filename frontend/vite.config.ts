import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      // 1. Disable Service Worker completely in development mode
      devOptions: {
        enabled: false
      },
      includeAssets: ['favicon.svg', 'pwa-192x192.png', 'pwa-512x512.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        navigateFallback: '/index.html',
        // 2. Prevent Workbox from intercepting socket.io requests
        runtimeCaching: [
          {
            urlPattern: /socket\.io/,
            handler: 'NetworkOnly',
          }
        ],
        // Ensure routes are allowed
        navigateFallbackAllowlist: [
          /^\/$/,
          /vote/,
          /screen/,
          /admin/
        ],
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: 'Shutter Studio Interactive',
        short_name: 'ShutterStudio',
        description: 'Interactive Sentiment Heatmap Experience',
        theme_color: '#0f071d',
        background_color: '#0f071d',
        start_url: '/',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    strictPort: true,
    host: true,
    cors: true
  },
  preview: {
    port: 5173,
    strictPort: true,
    host: true
  }
});
