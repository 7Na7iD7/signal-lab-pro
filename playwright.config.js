import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.js',
  use: { baseURL: 'http://localhost:4173', locale: 'fa-IR' },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173',
    port: 4173,
    reuseExistingServer: true,
    timeout: 120000
  }
})
