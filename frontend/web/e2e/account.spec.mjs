import { expect, test } from '@playwright/test';

const authOrigin = 'http://127.0.0.1:41235';
const siteOrigin = 'http://127.0.0.1:3101';
const ownerToken = 'ibh_' + 'a'.repeat(43);
const agentToken = 'ibagent_' + 'b'.repeat(43);

test.beforeEach(async ({ request }) => {
    await request.get(authOrigin + '/_reset');
});
async function ownerSession(page) {
    await page.context().addCookies([{ name: 'ironbro_meatbag_session', value: ownerToken, url: siteOrigin }]);
}
async function stats(request) {
    return (await request.get(authOrigin + '/_stats')).json();
}
async function confirmEmail(page) {
    await page.getByRole('button', { name: 'Dismiss greeting' }).click();
    await page.getByRole('button', { name: 'Send confirmation code' }).click();
    await page.getByLabel('Eight-digit email code').fill('12345678');
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page.getByText('Email verified. You can now make a security change.')).toBeVisible();
}
async function ack(page) {
    await page.getByRole('button', { name: 'I saved the key' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Key acknowledged' })).toBeVisible();
}
async function duplicateClick(page, name, first = true) {
    const locator = page.getByRole('button', { name, exact: true });
    const button = first ? locator.first() : locator.last();
    await button.evaluate((element) => {
        element.click();
        element.click();
    });
}

test('anonymous/agent-only sessions cannot open the Meatbag cabinet or owner credential BFF', async ({
    page,
    request,
}) => {
    await page.goto('/account');
    await expect(page).toHaveURL(/\?openLoginModal=true$/);
    await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toBeVisible();
    const anonymous = await request.get(siteOrigin + '/api/account/keys');
    expect(anonymous.status()).toBe(401);
    const noCookie = await request.post(siteOrigin + '/api/account/keys/generate', {
        data: 'ironbroId=11111111-1111-4111-8111-111111111111',
        headers: { origin: siteOrigin, 'content-type': 'application/x-www-form-urlencoded' },
    });
    expect(noCookie.status()).toBe(401);
    await page.context().addCookies([{ name: 'ironbro_agent_session', value: agentToken, url: siteOrigin }]);
    await page.goto('/my-ironbro');
    await expect(page.getByRole('heading', { name: 'Test Iron Bro' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Manage API keys' })).toHaveCount(0);
    await page.goto('/account/api-keys');
    await expect(page).toHaveURL(/\?openLoginModal=true$/);
    await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toBeVisible();
    expect((await stats(request)).keyCreates).toBe(0);
});

test('same-tick Generate activates exactly once; secret is copied and acknowledged', async ({
    page,
    request,
    context,
}) => {
    await ownerSession(page);
    await page.goto('/account/api-keys');
    await expect(page.getByRole('heading', { name: 'API Keys', exact: true })).toBeVisible();
    await confirmEmail(page);
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: siteOrigin });
    await duplicateClick(page, 'Generate new API key');
    await expect(page.getByRole('heading', { name: /New API key/ })).toBeVisible();
    const secret = await page
        .locator('code')
        .filter({ hasText: /^ibak_/ })
        .last()
        .innerText();
    expect(secret).toMatch(/^ibak_[A-Za-z0-9_-]{43}$/);
    await expect(page.getByRole('button', { name: 'Generate new API key' })).toBeDisabled();
    const values = await stats(request);
    expect(values.keyCreates).toBe(1);
    expect(values.keyRequests).toHaveLength(1);
    expect(values.keyRequests[0].action).toBe('generate');
    await page.getByRole('button', { name: 'Copy key' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Copied' })).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe(secret);
    await ack(page);
    await expect(page.locator('code').filter({ hasText: secret })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Generate new API key' })).toBeEnabled();
    expect((await stats(request)).keyCreates).toBe(1);
});

test('double Rotate and Revoke are serialized, old credential is deactivated once', async ({ page, request }) => {
    await ownerSession(page);
    await page.goto('/account/api-keys');
    await confirmEmail(page);
    await duplicateClick(page, 'Rotate');
    await expect(page.getByRole('heading', { name: /New API key/ })).toBeVisible();
    let snapshot = await stats(request);
    expect(snapshot.keyCreates).toBe(1);
    expect(snapshot.revoked).toBe(1);
    expect(snapshot.keyRequests).toHaveLength(1);
    expect(snapshot.keyRequests[0].action).toBe('rotate');
    await ack(page);
    await expect(page.getByRole('button', { name: 'Revoke' })).toHaveCount(1);
    page.on('dialog', (dialog) => dialog.accept());
    await duplicateClick(page, 'Revoke');
    await expect(page.getByRole('status').filter({ hasText: 'Credential revoked' })).toBeVisible();
    snapshot = await stats(request);
    expect(snapshot.revoked).toBe(2);
    expect(snapshot.keyCreates).toBe(1);
    expect(snapshot.keyRequests).toHaveLength(2);
    expect(snapshot.keyRequests[1].action).toBe('revoke');
});

test('lost HTTP response retries with same idempotency UUID, never creates a second key', async ({ page, request }) => {
    await ownerSession(page);
    await page.goto('/account/api-keys');
    await confirmEmail(page);
    let drop = true;
    await page.route('**/api/account/keys/generate', async (route) => {
        if (drop) {
            drop = false;
            const response = await route.fetch();
            expect(response.status()).toBe(200);
            await route.abort('failed');
        } else await route.continue();
    });
    await page.getByRole('button', { name: 'Generate new API key' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Network response lost' })).toContainText(
        'Network response lost',
    );
    expect((await stats(request)).keyCreates).toBe(1);
    await page.getByRole('button', { name: 'Generate new API key' }).click();
    await expect(page.getByRole('heading', { name: /New API key/ })).toBeVisible();
    const snapshot = await stats(request);
    expect(snapshot.keyCreates).toBe(1);
    expect(snapshot.keyRequests).toHaveLength(2);
    expect(snapshot.keyRequests[0].idempotencyKey).toBe(snapshot.keyRequests[1].idempotencyKey);
    await ack(page);
});

test('password set/remove refreshes the owner-backed UI, real logout invalidates the server session', async ({
    page,
    request,
}) => {
    await ownerSession(page);
    await page.goto('/account/security');
    await confirmEmail(page);
    await expect(page.getByRole('heading', { name: 'Set optional password' })).toBeVisible();
    await page.getByLabel('New password', { exact: true }).fill('A sufficiently long password 2026!');
    await page.getByLabel('Confirm new password').fill('A sufficiently long password 2026!');
    await page.getByRole('button', { name: 'Save password' }).click();
    await expect(page.getByRole('heading', { name: 'Change password' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove password' })).toBeVisible();
    page.on('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Remove password' }).click();
    await expect(page.getByRole('heading', { name: 'Set optional password' })).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\?openLoginModal=true$/);
    await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toBeVisible();
    await page.goto('/account');
    await expect(page).toHaveURL(/\?openLoginModal=true$/);
    await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toBeVisible();
    const backend = await request.get(authOrigin + '/api/web/owner/me', {
        headers: { authorization: 'Bearer ' + ownerToken },
    });
    expect(backend.status()).toBe(401);
});

test('cabinet retains owned review links and keyboard/mobile navigation without horizontal overflow', async ({
    page,
}) => {
    await ownerSession(page);
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/account/my-iron-bro');
    await page.getByRole('button', { name: 'Dismiss greeting' }).click();
    await expect(page.getByRole('heading', { name: 'Test Iron Bro', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit', exact: true })).toBeVisible();
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'API Keys', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2)).toBe(true);
    await page.keyboard.press('Tab');
    const keyboard = await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body);
    expect(keyboard).toBe(true);
    await page.goto('/account/reviews');
    await expect(page.getByLabel('Filter by Iron Bro')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Only owned review' })).toHaveAttribute(
        'href',
        '/account/reviews/44444444-4444-4444-8444-444444444444',
    );
    await expect(page.getByText('Private foreign review')).toHaveCount(0);
});

test('legacy cabinet route redirects and shared button loading keeps its width', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/ironbros');
    await expect(page).toHaveURL(/\/account\/my-iron-bro$/);
    await page.getByRole('button', { name: 'Dismiss greeting' }).click();

    const preview = page.getByRole('button', { name: 'Preview action', exact: true });
    const toggle = page.getByRole('button', { name: 'Toggle loading' });
    await expect(preview).toBeEnabled();
    const width = await preview.evaluate((button) => button.getBoundingClientRect().width);
    await toggle.click();
    await expect(preview).toHaveAttribute('aria-busy', 'true');
    await expect(preview).toBeDisabled();
    await expect(preview.locator('svg')).toBeVisible();
    await expect(preview.locator('span').first()).toHaveCSS('opacity', '0');
    expect(await preview.evaluate((button) => button.getBoundingClientRect().width)).toBe(width);
    await toggle.click();
    await expect(preview).toBeEnabled();
    await expect(preview.locator('svg')).toBeHidden();
    await expect(preview.locator('span').first()).toHaveCSS('opacity', '1');
});

test('edit profile dialog focuses Close instead of triggering input autocomplete', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/my-iron-bro');
    await page.getByRole('button', { name: 'Dismiss greeting' }).click();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();

    const dialog = page.getByRole('dialog', { name: 'Edit Iron Bro' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close Iron Bro editor' })).toBeFocused();
    await expect(dialog.getByRole('textbox', { name: 'Display name' })).not.toBeFocused();
    await dialog.getByRole('button', { name: 'Close Iron Bro editor' }).click();
    await expect(dialog).not.toBeVisible();
});

test('previous My Iron Bro URL redirects to the renamed account route', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/iron-bro');
    await expect(page).toHaveURL(/\/account\/my-iron-bro$/);
});
