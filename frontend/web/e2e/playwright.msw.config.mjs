import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const auth = 'http://127.0.0.1:41235';
const key = 'modal-otp-e2e-fixture-only-key-not-for-production-2026';

export default defineConfig({
    testDir: '.',
    testMatch: ['nodeMsw.spec.mjs'],
    workers: 1,
    retries: 0,
    timeout: 45_000,
    use: { baseURL: 'http://127.0.0.1:3102', trace: 'retain-on-failure' },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: [
        {
            command: 'node frontend/web/e2e/mockAuthServer.mjs',
            url: auth + '/health',
            cwd: root,
            env: {
                IRON_BRO_INTERNAL_API_KEY: key,
                MOCK_REVIEWS_UNAVAILABLE: 'true',
            },
            reuseExistingServer: !process.env.CI,
        },
        {
            command: 'npm run -w @iron-bro/web app:start:dev:msw -- --hostname 127.0.0.1 --port 3102',
            url: 'http://127.0.0.1:3102',
            cwd: root,
            env: {
                IRON_BRO_BACKEND_URL: auth,
                IRON_BRO_INTERNAL_API_KEY: key,
                NEXT_PUBLIC_API_BASE_URL: auth,
                NEXT_TELEMETRY_DISABLED: '1',
            },
            reuseExistingServer: !process.env.CI,
            timeout: 180_000,
        },
    ],
});
