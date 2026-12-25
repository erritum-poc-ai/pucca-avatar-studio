import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './test',
  testMatch: '**/*.spec.ts',
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: { command: 'node test/serve-build.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: false },
});
