import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));

export default defineConfig({
    testDir: '.',
    testMatch: ['devMsw.spec.mjs'],
    workers: 1,
    timeout: 45_000,
    use: { baseURL: 'http://127.0.0.1:3102', trace: 'retain-on-failure' },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
        command: 'npm run -w @iron-bro/web app:start:dev:msw -- --hostname 127.0.0.1 --port 3102',
        url: 'http://127.0.0.1:3102',
        cwd: root,
        env: {
            IRON_BRO_BACKEND_URL: 'http://127.0.0.1:9',
            NEXT_PUBLIC_API_BASE_URL: 'http://127.0.0.1:9',
            NEXT_PUBLIC_ENABLE_MSW: 'true',
            NEXT_TELEMETRY_DISABLED: '1',
        },
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
    },
});
