/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// BASE: caminho de publicação. GitHub Pages de projeto usa "/hardtokill/".
const base = process.env.HTK_BASE ?? '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon-32.png', 'favicon-48.png'],
      manifest: {
        id: base,
        name: 'HARD TO KILL',
        short_name: 'HARD TO KILL',
        description: 'Centro de comando pessoal: planejamento, missão diária e evolução.',
        lang: 'pt-BR',
        start_url: base,
        scope: base,
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'any',
        background_color: '#000000',
        theme_color: '#000000',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon-monochrome-512.png', sizes: '512x512', type: 'image/png', purpose: 'monochrome' }
        ]
      },
      workbox: {
        // O plano anual é embutido no bundle (somente leitura) e passa de 2 MiB; folga para versões futuras do plano.
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
        navigateFallback: 'index.html',
        // A verificação de hora (D3) precisa sempre da rede.
        navigateFallbackDenylist: [/hora\.txt/],
        cleanupOutdatedCaches: true
      }
    })
  ],
  test: {
    include: ['testes/unidade/**/*.test.ts'],
    environment: 'node'
  }
});
