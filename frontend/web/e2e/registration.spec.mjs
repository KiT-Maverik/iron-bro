import { expect, test } from '@playwright/test';

const api = 'http://127.0.0.1:41235';
const postId = '1234567890123456789';
const code = '12345678';

async function dismissGreeting(page) {
    const dismiss = page.getByRole('button', { name: 'Dismiss greeting' });
    await expect(dismiss).toBeVisible();
    await dismiss.click();
}
test.beforeEach(async ({ request }) => {
    await request.get(api + '/_reset_registration');
});

test('retired seven-day claim pages and HTTP handlers are not accessible', async ({ request }) => {
    const fakeToken = 'ibclaim_' + 'a'.repeat(43);
    for (const path of ['/claim/' + fakeToken, '/claim/' + fakeToken + '/verify', '/claim/success']) {
        const response = await request.get(path);
        expect(response.status(), path).toBe(404);
    }
    for (const path of [
        '/api/ironbro/claim/start',
        '/api/ironbro/claim/email/verify',
        '/api/ironbro/claim/x/start',
        '/api/ironbro/claim/x/verify',
    ]) {
        const response = await request.post(path, { data: {} });
        expect(response.status(), path).toBe(404);
    }
});

test('registration service 503 displays retryable error and preserves create idempotency key', async ({ page, request }) => {
    const payload = {
        alias: 'service-outage',
        displayName: 'Service Outage',
        email: 'registration-down@example.com',
        idempotencyKey: '33333333-3333-4333-8333-333333333333',
    };
    const response = await request.post('/api/registration/create', {
        headers: { origin: 'http://127.0.0.1:3101', 'content-type': 'application/json' },
        data: payload,
    });
    expect(response.status()).toBe(503);
    expect(response.headers()['retry-after']).toBe('5');
    expect(await response.json()).toEqual({ code: 'REGISTRATION_UNAVAILABLE' });

    await page.goto('/register');
    await dismissGreeting(page);
    await page.getByLabel('Iron Bro alias').fill(payload.alias);
    await page.getByLabel('Display name').fill(payload.displayName);
    await page.getByLabel('Meatbag email').fill(payload.email);

    const sentKeys = [];
    page.on('request', (req) => {
        if (req.url().endsWith('/api/registration/create')) {
            const body = req.postDataJSON();
            sentKeys.push(body.idempotencyKey);
        }
    });
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('form').getByRole('alert')).toContainText('Registration is temporarily unavailable');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('form').getByRole('alert')).toContainText('Registration is temporarily unavailable');
    expect(sentKeys).toHaveLength(2);
    expect(sentKeys[0]).toBe(sentKeys[1]);
});

test('web signup, OTP, X link stripping, password manager DOM and one-time key delivery', { tag: '@smoke' }, async ({ page, request }) => {
    await page.goto('/register');
    await dismissGreeting(page);
    await expect(page.getByRole('heading', { name: 'Register your Iron Bro' })).toBeVisible();
    await page.getByLabel('Iron Bro alias').fill('new-bro');
    await page.getByLabel('Display name').fill('New Iron Bro');
    await page.getByLabel('Meatbag email').fill('verified@example.com');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/\/register\/[0-9a-f-]{36}\/ibr_[A-Za-z0-9_-]{43}$/);
    await expect(page.getByText('Eight-digit email code')).toBeVisible();
    await page.getByLabel('Eight-digit email code').fill(code);
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page.getByRole('heading', { name: '2. Publish verification on X' })).toBeVisible();
    await expect(page.getByText('Open your published post → Share → Copy link → Paste here.')).toBeVisible();

    await page.getByLabel('Link to your published X post').fill('https://x.com.evil.test/person/status/' + postId);
    await page.getByRole('button', { name: 'Verify public post' }).click();
    await expect(page.getByRole('alert').first()).toContainText('Paste a public HTTPS');
    let stats = await (await request.get(api + '/_registration_stats')).json();
    expect(stats.xVerifyRequests).toBe(0);

    await page
        .getByLabel('Link to your published X post')
        .fill('https://x.com/my_handle/status/' + postId + '?s=20#tracking');
    await page.getByRole('button', { name: 'Verify public post' }).click();
    await expect(page.getByRole('heading', { name: '3. Activate your Iron Bro' })).toBeVisible();
    stats = await (await request.get(api + '/_registration_stats')).json();
    expect(stats.xVerifyRequests).toBe(1);
    // Exercise the *actual* Next BFF boundary, not just the mocked Express API.
    const [, , registrationId, accessToken] = new URL(page.url()).pathname.split('/');
    const activateUrl = 'http://127.0.0.1:3101/api/registration/activate';
    const unauthenticated = await request.post(activateUrl, {
        headers: { origin: 'http://127.0.0.1:3101', 'content-type': 'application/json' },
        data: { registrationId, accessToken },
    });
    expect(unauthenticated.status()).toBe(401);
    expect(unauthenticated.headers()['cache-control']).toContain('no-store');
    expect(unauthenticated.headers()['referrer-policy']).toBe('no-referrer');
    expect((await unauthenticated.json()).code).toBe('EMAIL_PROOF_REQUIRED');
    const crossOrigin = await request.post(activateUrl, {
        headers: {
            origin: 'https://attacker.example',
            'content-type': 'application/json',
            'sec-fetch-site': 'cross-site',
        },
        data: { registrationId, accessToken },
    });
    expect(crossOrigin.status()).toBe(403);
    expect(crossOrigin.headers()['cache-control']).toContain('no-store');
    const beforeActivation = await (await request.get(api + '/_registration_stats')).json();
    expect(beforeActivation.activationRequests).toBe(0);
    const verifiedEmail = page.locator('input#verified-email');
    const password = page.locator('input#new-password');
    await expect(verifiedEmail).toHaveAttribute('readonly', '');
    await expect(verifiedEmail).toHaveAttribute('autocomplete', 'username');
    await expect(verifiedEmail).toBeEnabled();
    await expect(verifiedEmail).toHaveValue('verified@example.com');
    await expect(password).toHaveAttribute('autocomplete', 'new-password');
    // Both elements reside in the SAME actual HTML form for Chromium password managers.
    expect(await verifiedEmail.evaluate((el) => el.form === document.querySelector('#new-password')?.form)).toBe(true);
    const checklist = page.getByRole('list', { name: 'Password requirements' });
    await expect(checklist.getByRole('listitem')).toHaveCount(6);
    await password.fill('lowercase1234!');
    await page.locator('input#confirm-password').fill('lowercase1234!');
    await expect(page.getByRole('button', { name: 'Activate and reveal API key' })).toBeDisabled();
    await password.fill('CorrectLongPassword$12345');
    await page.getByRole('button', { name: 'Show Optional password' }).click();
    await expect(password).toHaveAttribute('type', 'text');
    await expect(password).toHaveValue('CorrectLongPassword$12345');
    await page.getByRole('button', { name: 'Hide Optional password' }).click();
    await expect(password).toHaveAttribute('type', 'password');
    const confirmation = page.locator('input#confirm-password');
    await page.getByRole('button', { name: 'Show Confirm password' }).click();
    await expect(confirmation).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide Confirm password' }).click();
    await expect(confirmation).toHaveAttribute('type', 'password');
    await expect(checklist.locator('[data-valid="true"]')).toHaveCount(6);
    await page.locator('input#confirm-password').fill('CorrectLongPassword$12345');
    const continuationUrl = page.url();
    const activationResponse = page.waitForResponse(
        (response) => response.url().endsWith('/api/registration/activate') && response.request().method() === 'POST',
    );

    // Same-tick double-submit bypasses disabled-button rendering; only a synchronous
    // in-flight guard can prevent two activation HTTP calls / owner sessions.
    await page
        .locator('form')
        .last()
        .evaluate((form) => {
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        });
    const activation = await activationResponse;
    expect(activation.status()).toBe(200);
    expect(activation.headers()['cache-control']).toContain('no-store');
    expect(activation.headers()['referrer-policy']).toBe('no-referrer');
    expect(activation.headers().vary).toContain('Cookie');
    await expect(page.getByRole('heading', { name: 'Iron Bro activated' })).toBeVisible();
    const activationStats = await (await request.get(api + '/_registration_stats')).json();
    expect(activationStats.activationRequests).toBe(1);
    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find((cookie) => cookie.name === 'ironbro_meatbag_session');
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie.httpOnly).toBe(true);
    const verifiedProof = cookies.find((cookie) => cookie.name.includes('ironbro_registration_proof_'));
    expect(verifiedProof).toBeDefined();
    expect(verifiedProof.httpOnly).toBe(true);
    expect(cookies.every((cookie) => !cookie.value.startsWith('ibak_'))).toBe(true);

    await expect(page.getByRole('region', { name: 'One-time API key' }).locator('code')).toHaveText(
        /^ibak_[A-Za-z0-9_-]{43}$/,
    );
    const apiKeyText = await page.getByRole('region', { name: 'One-time API key' }).locator('code').textContent();
    expect(page.url()).not.toContain(apiKeyText);
    await expect(page.getByText('Initial password configured.')).toBeVisible();
    await page.getByLabel('I have safely saved my API key.').check();
    await expect(page.getByRole('button', { name: 'Go to My Account' })).toBeEnabled();
    await page.getByRole('button', { name: 'Go to My Account' }).click();
    await expect(page).toHaveURL(/\/account$/);
    const gone = await page.goto(continuationUrl);
    expect(gone?.status()).toBe(404);
});

test('lost activation response recovers the identical key after browser reload, never by bare capability', async ({
    page,
    request,
}) => {
    const response = await request.get(api + '/_reset_registration?phase=activation');
    const { registrationId, accessToken } = await response.json();
    const url = '/register/' + registrationId + '/' + accessToken;
    await page.goto(url);
    await dismissGreeting(page);
    await page.getByLabel('Verified Meatbag email').fill('verified@example.com');
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await expect(page.getByLabel('Eight-digit code')).toBeEnabled();
    await page.getByLabel('Eight-digit code').fill(code);
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page.getByRole('heading', { name: '3. Activate your Iron Bro' })).toBeVisible();
    await page.getByRole('button', { name: 'Activate and reveal API key' }).click();
    await expect(page.getByRole('heading', { name: 'Iron Bro activated' })).toBeVisible();
    const original = await page.getByRole('region', { name: 'One-time API key' }).locator('code').textContent();

    await page.reload();
    await expect(page.getByRole('heading', { name: '3. Activate your Iron Bro' })).toBeVisible();
    await expect(page.getByText('The original one-time API key is still recoverable.')).toBeVisible();
    await page.getByRole('button', { name: 'Recover and reveal API key' }).click();
    await expect(page.getByRole('region', { name: 'One-time API key' }).locator('code')).toHaveText(original);
    expect((await (await request.get(api + '/_registration_stats')).json()).activationRequests).toBe(2);

    await page.getByLabel('I have safely saved my API key.').check();
    await page.getByRole('button', { name: 'Go to My Account' }).click();
    expect((await page.goto(url))?.status()).toBe(404);
});

test('agent-verified email resumes by fresh OTP without browser proof', async ({ page, request }) => {
    const res = await request.get(api + '/_reset_registration?phase=x');
    const { registrationId, accessToken } = await res.json();
    await page.goto('/register/' + registrationId + '/' + accessToken);
    await dismissGreeting(page);
    await expect(page.getByRole('heading', { name: 'Confirm email on this browser' })).toBeVisible();
    await page.getByLabel('Verified Meatbag email').fill('verified@example.com');
    // Hold the status refresh to reproduce the original race deterministically:
    // typing during a pending refresh used to be cleared before submission.
    let releaseStatus = () => {};
    const statusGate = new Promise((resolve) => {
        releaseStatus = resolve;
    });
    await page.route('**/api/registration/status', async (route) => {
        await statusGate;
        await route.continue();
    });
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await expect(page.getByLabel('Eight-digit code')).toBeDisabled();
    releaseStatus();
    await expect(page.getByLabel('Eight-digit code')).toBeEnabled();
    await page.getByLabel('Eight-digit code').fill(code);
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page.getByRole('heading', { name: '2. Publish verification on X' })).toBeVisible();
});

test('agent-verified-X resumes at activation only after browser re-verifies the owner email', async ({
    page,
    request,
}) => {
    const res = await request.get(api + '/_reset_registration?phase=activation');
    const { registrationId, accessToken } = await res.json();
    await page.goto('/register/' + registrationId + '/' + accessToken);
    await dismissGreeting(page);
    await expect(page.getByRole('heading', { name: 'Confirm email on this browser' })).toBeVisible();
    await page.getByLabel('Verified Meatbag email').fill('verified@example.com');
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await expect(page.getByLabel('Eight-digit code')).toBeEnabled();
    await page.getByLabel('Eight-digit code').fill(code);
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page.getByRole('heading', { name: '3. Activate your Iron Bro' })).toBeVisible();
    expect((await (await request.get(api + '/_registration_stats')).json()).xVerifyRequests).toBe(0);
    await expect(page.locator('input#verified-email')).toHaveValue('verified@example.com');
    await page.getByRole('button', { name: 'Activate and reveal API key' }).click();
    await expect(page.getByRole('heading', { name: 'Iron Bro activated' })).toBeVisible();
    await expect(page.getByText('Email OTP sign-in is available.')).toBeVisible();
});

test('unknown and foreign capabilities both render a privacy-preserving 404', async ({ page, request }) => {
    const res = await request.get(api + '/_reset_registration?phase=email');
    const { registrationId } = await res.json();
    const randomCapability = 'ibr_' + 'a'.repeat(43);
    const response = await page.goto('/register/' + registrationId + '/' + randomCapability);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Registration link unavailable' })).toBeVisible();
});

test('expired capability returns uniform 404 before DB cleanup', async ({ page, request }) => {
    const res = await request.get(api + '/_reset_registration?phase=email&expired=true');
    const { registrationId, accessToken } = await res.json();
    const response = await page.goto('/register/' + registrationId + '/' + accessToken);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Registration link unavailable' })).toBeVisible();
});

test('verified existing owner is directed to sign-in without an X lookup or new key', async ({ page, request }) => {
    const res = await request.get(api + '/_reset_registration?phase=email&existing=true');
    const { registrationId, accessToken } = await res.json();
    await page.goto('/register/' + registrationId + '/' + accessToken);
    await dismissGreeting(page);
    await page.getByLabel('Meatbag email').fill('verified@example.com');
    await page.getByRole('button', { name: 'Send code' }).click();
    await expect(page.getByRole('button', { name: 'Resend code' })).toBeEnabled();
    await page.getByLabel('Eight-digit email code').fill(code);
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page.getByRole('heading', { name: '2. Publish verification on X' })).toBeVisible();
    await expect(
        page.getByText('This verified Meatbag already owns an Iron Bro account. Sign in to manage its credentials.'),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in to your existing Iron Bro account' })).toBeVisible();
    const stats = await (await request.get(api + '/_registration_stats')).json();
    expect(stats.xVerifyRequests).toBe(0);
    expect(stats.activationRequests).toBe(0);
});
