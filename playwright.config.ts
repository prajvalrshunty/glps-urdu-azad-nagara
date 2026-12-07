import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://localhost:8080',
    channel: 'chrome',
    headless: true,
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'node e2e/start-test-server.mjs',
    url: 'http://localhost:8080/api/v1/health',
    timeout: 60000,
    reuseExistingServer: false,
  },
});
