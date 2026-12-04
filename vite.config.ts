import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // 'prompt' : la mise à jour ne recharge jamais la page pendant une saisie.
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'UNB-360',
        short_name: 'UNB-360',
        description: 'Un campus mieux organisé, une vie étudiante simplifiée. Projet de hackathon, non officiel.',
        lang: 'fr',
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#174EA6',
        background_color: '#F6F8FC',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Fichiers statiques uniquement. Aucune réponse de Supabase n'est mise en cache
        // (données personnelles, téléphones partagés). Seules les polices latines sont préchargées.
        globPatterns: ['**/*.{js,css,html}', '**/inter-latin-*.woff2'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
