import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const auth = 'http://127.0.0.1:41235';
const mockAuthKey = 'modal-otp-e2e-fixture-only-key-not-for-production-2026';

export default defineConfig({
    testDir: '.',
    testMatch: ['modalOtp.spec.mjs', 'registration.spec.mjs', 'account.spec.mjs', 'reviewProfiles.spec.mjs', 'smoke.spec.mjs'],
    workers: 1,
    retries: 0,
    timeout: 30_000,
    use: {
        baseURL: 'http://127.0.0.1:3101',
        trace: 'retain-on-failure',
        ...(process.env.CHROME_EXECUTABLE
            ? { launchOptions: { executablePath: process.env.CHROME_EXECUTABLE } }
            : {}),
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: [
        {
            command: 'node frontend/web/e2e/mockAuthServer.mjs',
            url: auth + '/health',
            cwd: root,
            env: { IRON_BRO_INTERNAL_API_KEY: mockAuthKey },
            reuseExistingServer: !process.env.CI,
        },
        {
            command: 'npm exec --workspace=@iron-bro/web -- next dev --hostname 127.0.0.1 --port 3101',
            url: 'http://127.0.0.1:3101',
            cwd: root,
            env: { IRON_BRO_BACKEND_URL: auth, IRON_BRO_INTERNAL_API_KEY: mockAuthKey, NEXT_PUBLIC_IRON_BRO_E2E: 'true' },
            reuseExistingServer: !process.env.CI,
            timeout: 180_000,
        },
    ],
});
