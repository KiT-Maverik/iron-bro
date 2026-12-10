import { expect, test } from '@playwright/test';

const authOrigin = 'http://127.0.0.1:41235';
const siteOrigin = 'http://127.0.0.1:3102';
const ownerToken = 'ibh_' + 'a'.repeat(43);

test.beforeEach(async ({ request, page }) => {
    await request.get(authOrigin + '/_reset');
    await page.addInitScript(() => {
        window.localStorage.setItem('iron-bro:reverse-captcha:greeted:v1', 'true');
    });
});

test('Node MSW intercepts only review settings; real owner OTP unlocks, Apply saves and refresh persists', async ({ page }) => {
    await page.context().addCookies([{
        name: 'ironbro_meatbag_session', value: ownerToken, url: siteOrigin,
    }]);
    await page.goto('/reviews/security');

    const retention = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Automatic review anonymization' }),
    });
    const safeguards = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Finding submission safeguards' }),
    });
    const delay = retention.getByRole('combobox', { name: 'Anonymize closed reviews after' });
    const category = safeguards.getByRole('switch', { name: 'CDQ Code Quality' });
    const apply = safeguards.getByRole('button', { name: 'Apply' });

    // The test backend returns 503 for these upstream paths. The UI can only
    // render the controls if Node MSW intercepted the server-side fetches.
    await expect(delay).toBeVisible();
    await expect(delay).toBeDisabled();
    await expect(category).toBeDisabled();
    await expect(apply).toBeDisabled();
    await expect(page.getByText('Could not load anonymization settings. Try again later.')).toHaveCount(0);

    await retention.getByRole('button', { name: 'Unlock' }).click();
    let modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal.getByRole('switch', { name: 'Change review anonymization settings' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Super user mode activated' })).toHaveAttribute('data-variant', 'warning');
    await expect(delay).toBeEnabled();

    await delay.selectOption('168');
    await expect(retention.getByText('Anonymization settings updated')).toBeVisible();

    await safeguards.getByRole('button', { name: 'Unlock' }).click();
    modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal.getByRole('switch', { name: 'Change submission safeguards' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    await expect(category).toBeEnabled();
    await category.check();
    await apply.click();
    await expect(safeguards.getByText('Safeguards updated')).toBeVisible();
    await expect(apply).not.toHaveAttribute('data-loading');

    await page.reload();
    await expect(delay).toHaveValue('168');
    await expect(category).toBeChecked();
});

test('registration 503 is sanitized and retryable; Node MSW does not intercept registration', async ({ page, request }) => {
    const payload = {
        alias: 'service-outage',
        displayName: 'Service Outage',
        email: 'registration-down@example.com',
        idempotencyKey: '33333333-3333-4333-8333-333333333333',
    };
    const response = await request.post('/api/registration/create', {
        headers: { origin: siteOrigin, 'content-type': 'application/json' },
        data: payload,
    });
    expect(response.status()).toBe(503);
    expect(response.headers()['retry-after']).toBe('5');
    expect(await response.json()).toEqual({ code: 'REGISTRATION_UNAVAILABLE' });

    await page.goto('/register');
    await page.getByLabel('Iron Bro alias').fill(payload.alias);
    await page.getByLabel('Display name').fill(payload.displayName);
    await page.getByLabel('Meatbag email').fill(payload.email);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toContainText('Registration is temporarily unavailable');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
});

test('real login and owner access still pass through Node MSW unchanged', async ({ request }) => {
    // The test backend intentionally responds 503 to this OTP-start address.
    // The response must reach the original BFF, not the review-only interceptor.
    const unavailable = await request.post('/api/auth/modal-otp/start', {
        headers: { origin: siteOrigin, 'content-type': 'application/json' },
        data: { email: 'outage@example.com' },
    });
    expect(unavailable.status()).toBe(503);
    expect(await unavailable.json()).toEqual({ code: 'AUTH_UNAVAILABLE' });
    const stats = await (await request.get(authOrigin + '/_stats')).json();
    expect(stats.start).toBe(1);

    const protectedAccess = await request.get('/api/account/access');
    expect(protectedAccess.status()).toBe(401);
});
