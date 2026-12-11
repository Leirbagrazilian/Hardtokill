import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'testes/e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4317', trace: 'off', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' },
  webServer: {
    command:
      'npx tsx testes/e2e/preparar-plano.ts && HTK_PLANO_DIR=testes/e2e/.plano npm run plano:compilar && npx vite build --outDir dist-e2e --emptyOutDir && npx vite preview --outDir dist-e2e --port 4317 --strictPort',
    url: 'http://localhost:4317',
    reuseExistingServer: false,
    timeout: 180_000
  },
  projects: [
    { name: 'tablet-paisagem', use: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, hasTouch: true } },
    { name: 'tablet-retrato', use: { viewport: { width: 800, height: 1280 }, deviceScaleFactor: 1, hasTouch: true } },
    { name: 'celular', use: { ...devices['Pixel 7'] } }
  ]
});
