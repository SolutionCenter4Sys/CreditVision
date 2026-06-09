import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: 1,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'tests/e2e/report', open: 'never' }],
  ],
  use: {
    baseURL: 'http://localhost:4200',
    headless: false,
    slowMo: 600,                   // 600ms entre cada ação — legível em vídeo
    viewport: { width: 1280, height: 800 },
    screenshot: 'on',              // captura em todos os testes
    video: 'on',                   // grava todos os testes (não só falhas)
    trace: 'on-first-retry',
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
