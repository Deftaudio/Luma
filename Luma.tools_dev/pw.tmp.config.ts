import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './public/tests/e2e', fullyParallel: true, reporter: [['list']],
  use: { baseURL: 'http://localhost:8088', channel: 'chrome' }, projects: [{ name: 'chrome', use: { channel: 'chrome' } }],
  webServer: { command: 'npx http-server public -p 8088 -c-1 -s', url: 'http://localhost:8088', reuseExistingServer: false } });
