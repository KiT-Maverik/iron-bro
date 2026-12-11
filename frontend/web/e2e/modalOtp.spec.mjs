import { test, expect } from '@playwright/test';

const authOrigin = 'http://127.0.0.1:41235';
test.beforeEach(async ({ request }) => {
    await request.get(authOrigin + '/_reset');
});

async function openLogin(page) {
    await page.goto('/');
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Log in' })).toBeVisible();
}

test('openLoginModal=true opens the dialog and clears its flag when closed', async ({ page }) => {
    await page.goto('/?openLoginModal=true');
    const dialog = page.getByRole('dialog', { name: 'Log in', exact: true });
    await expect(dialog).toBeVisible();
    await page.getByRole('button', { name: 'Close login dialog' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL('/');
});

test('Discussion requests open the shared login modal and restore focus', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
        const reply = document.createElement('button');
        reply.id = 'discussion-login-trigger';
        reply.textContent = 'Reply';
        reply.addEventListener('click', () => window.dispatchEvent(new Event('ironbro:open-login-dialog')));
        document.body.append(reply);
        reply.focus();
        reply.click();
    });
    const dialog = page.getByRole('dialog', { name: 'Log in', exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('tab', { name: 'Email code' })).toHaveAttribute('aria-selected', 'true');
    await dialog.getByRole('button', { name: 'Close login dialog' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('#discussion-login-trigger')).toBeFocused();
    await expect(page).toHaveURL('/');
});

test('merged #248 mock backend rejects unsigned or forged OTP trusted-client headers', async ({ request }) => {
    for (const path of ['/api/web/owner/login/email/start', '/api/web/owner/login/email/complete']) {
        const unsigned = await request.post(authOrigin + path, {
            data: path.endsWith('/start')
                ? { email: 'verified@example.com' }
                : { challengeId: '927c18df-2080-4d91-898c-0634e1dba7c2', code: '12345678' },
        });
        expect(unsigned.status()).toBe(403);
        const forged = await request.post(authOrigin + path, {
            data: {},
            headers: {
                'x-ironbro-auth-client': 'a'.repeat(64),
                'x-ironbro-auth-client-sig': 'b'.repeat(64),
            },
        });
        expect(forged.status()).toBe(403);
    }
});

test('modal OTP rejects cross-origin requests without sending a backend challenge', { tag: '@smoke' }, async ({ request }) => {
    const denied = await request.post('http://127.0.0.1:3101/api/auth/modal-otp/start', {
        data: { email: 'verified@example.com' },
        headers: {
            origin: 'https://attacker.example',
            'sec-fetch-site': 'cross-site',
            'content-type': 'application/json',
        },
    });
    expect(denied.status()).toBe(403);
    const stats = await (await request.get(authOrigin + '/_stats')).json();
    expect(stats.start).toBe(0);
});

test('modal OTP: invalid/expired code, success cookie and authenticated header without navigation', async ({
    page,
    request,
}) => {
    await openLogin(page);
    await page.getByLabel('Email', { exact: true }).fill('verified@example.com');
    const sent = page.waitForResponse((response) => response.url().endsWith('/api/auth/modal-otp/start'));
    await page.getByRole('button', { name: 'Send one-time code' }).click();
    const startResponse = await sent;
    expect(startResponse.status()).toBe(200);
    await expect(page.getByRole('dialog')).toBeVisible();
    const otp = page.getByRole('textbox', { name: 'Verification code', exact: true });
    await expect(otp).toBeVisible();
    await expect(otp).not.toBeFocused();
    await expect(page.getByRole('button', { name: 'Close login dialog' })).toBeFocused();

    await otp.fill('00000000');
    await page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('incorrect or expired');
    await expect(page.getByRole('button', { name: 'Verify and sign in' })).toBeDisabled();
    await expect(page.getByRole('dialog').getByRole('alert')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Verify and sign in' })).toBeEnabled();
    await otp.fill('99999999');
    await page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('incorrect or expired');
    await expect(page.getByRole('button', { name: 'Verify and sign in' })).toBeDisabled();
    await expect(page.getByRole('dialog').getByRole('alert')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Verify and sign in' })).toBeEnabled();

    await otp.fill('12345678');
    await page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(page.getByRole('status')).toContainText('Signed in successfully');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'My Account' })).toBeVisible();
    await expect(page.locator('header').getByRole('link', { name: 'Donate' })).toBeVisible();
    await expect(page).toHaveURL('/');
    const stats = await (await request.get(authOrigin + '/_stats')).json();
    expect(stats.start).toBe(1);
    expect(stats.complete).toBe(3);

    const visibleCookies = await page.context().cookies();
    const session = visibleCookies.find((cookie) => cookie.name === 'ironbro_meatbag_session');
    expect(session).toBeDefined();
    expect(session.httpOnly).toBe(true);
    expect(session.sameSite).toBe('Lax');
});

test('rate limit and email provider outage are announced accessibly', async ({ page }) => {
    await openLogin(page);
    await page.getByLabel('Email', { exact: true }).fill('rate@example.com');
    await page.getByRole('button', { name: 'Send one-time code' }).click();
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Too many requests');
    await expect(page.getByRole('button', { name: /Request code in/ })).toBeDisabled();
    await expect(page.getByRole('dialog').getByRole('alert')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Request code in/ })).toBeDisabled();
});

test('email provider outage blocks retry until the animated error has disappeared', async ({ page, request }) => {
    await page.clock.install();
    await openLogin(page);
    await page.getByLabel('Email', { exact: true }).fill('outage@example.com');
    const dialog = page.getByRole('dialog');
    const submit = dialog.getByRole('button', { name: 'Send one-time code' });
    await submit.click();
    const error = dialog.getByRole('alert');
    await expect(error).toContainText('The authentication service is unavailable. Please try again later.');
    await expect(submit).toBeDisabled();
    await page.clock.fastForward(2_000);
    await expect(submit).toBeDisabled();
    await expect(error).toBeVisible();
    await page.clock.fastForward(1_400);
    await expect(error).toHaveCount(0);
    await expect(submit).toBeEnabled();
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL('/');
    const stats = await (await request.get(authOrigin + '/_stats')).json();
    expect(stats.start).toBe(1);
});

test('busy submit prevents duplicate sends and Escape dismissal', async ({ page, request }) => {
    await openLogin(page);
    await page.getByLabel('Email', { exact: true }).fill('slow@example.com');
    const submit = page.getByRole('button', { name: 'Send one-time code' });
    await submit.evaluate((button) => {
        button.click();
        button.click();
    });
    await expect(page.getByRole('button', { name: 'Send one-time code' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Send one-time code' })).toHaveAttribute('aria-busy', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Verification code', exact: true })).toBeVisible();
    const stats = await (await request.get(authOrigin + '/_stats')).json();
    expect(stats.start).toBe(1);
});

test('resend cooldown and change email do not automatically focus input fields', async ({ page, request }) => {
    await page.clock.install();
    await openLogin(page);
    await page.getByLabel('Email', { exact: true }).fill('verified@example.com');
    await page.getByRole('button', { name: 'Send one-time code' }).click();
    await expect(page.getByRole('button', { name: /Resend code in/ })).toBeDisabled();
    await page.clock.fastForward(61_000);
    await page.getByRole('button', { name: 'Resend code', exact: true }).click();
    await expect(page.getByRole('button', { name: /Resend code in/ })).toBeDisabled();
    await expect(page.getByRole('textbox', { name: 'Verification code', exact: true })).not.toBeFocused();
    await page.getByRole('button', { name: 'Change email' }).click();
    await expect(page.getByLabel('Email', { exact: true })).toBeEnabled();
    await expect(page.getByLabel('Email', { exact: true })).not.toBeFocused();
    const stats = await (await request.get(authOrigin + '/_stats')).json();
    expect(stats.start).toBe(2);
});

test('Escape/Close restores trigger focus; Tab and Shift+Tab stay within the modal', async ({ page }) => {
    await openLogin(page);
    await page.keyboard.press('Shift+Tab');
    const focusWithin = await page.evaluate(() => {
        const dialog = document.querySelector('dialog[open]');
        return !!dialog && dialog.contains(document.activeElement);
    });
    expect(focusWithin).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Close login dialog' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('tab', { name: 'Email code' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Close login dialog' }).click();
    await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeFocused();
});

test('login dialog never gains a transient scrollbar when password or OTP error expands content', async ({ page }) => {
    await openLogin(page);
    const dialog = page.getByRole('dialog', { name: 'Log in', exact: true });
    const body = dialog.locator(':scope > div');

    await dialog.getByRole('tab', { name: 'Password' }).click();
    await expect(dialog.locator('input[name="password"]').and(dialog.getByLabel('Password', { exact: true }))).toBeVisible();
    await expect(dialog).toHaveCSS('overflow-y', 'hidden');
    expect(await body.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(1);

    await dialog.getByRole('tab', { name: 'Email code' }).click();
    await dialog.getByLabel('Email', { exact: true }).fill('outage@example.com');
    await dialog.getByRole('button', { name: 'Send one-time code' }).click();
    await expect(dialog.getByRole('alert')).toContainText('The authentication service is unavailable');
    await expect(dialog).toHaveCSS('overflow-y', 'hidden');
    expect(await body.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(1);
});

test('short viewports still allow scrolling the login form inside the dialog', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 320 });
    await openLogin(page);
    const dialog = page.getByRole('dialog', { name: 'Log in', exact: true });
    const body = dialog.locator(':scope > div');

    await dialog.getByRole('tab', { name: 'Password' }).click();
    await expect(dialog).toHaveCSS('overflow-y', 'hidden');
    await expect(body).toHaveCSS('overflow-y', 'auto');
    await expect.poll(() => body.evaluate((element) => element.scrollHeight > element.clientHeight + 1)).toBe(true);
    await body.evaluate((element) => { element.scrollTop = element.scrollHeight; });
    await expect(dialog.getByRole('button', { name: 'Log in', exact: true })).toBeInViewport();
});

test('mobile dialog stays within viewport and exposes live status', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await openLogin(page);
    const bounds = await page.getByRole('dialog').boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(376);
    await page.getByLabel('Email', { exact: true }).fill('verified@example.com');
    await page.getByRole('button', { name: 'Send one-time code' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Expires in' })).toBeVisible();
});

test('login modal tabs and secret visibility controls', async ({ page }) => {
    await openLogin(page);
    const dialog = page.getByRole('dialog', { name: 'Log in' });
    const tabs = dialog.getByRole('tablist', { name: 'Sign-in method' });
    const emailTab = tabs.getByRole('tab', { name: 'Email code' });
    const passwordTab = tabs.getByRole('tab', { name: 'Password' });
    const agentTab = tabs.getByRole('tab', { name: 'Agent key' });

    await expect(emailTab).toHaveAttribute('aria-selected', 'true');
    await passwordTab.click();
    await expect(passwordTab).toBeFocused();
    const password = dialog.locator('input[name="password"]').and(dialog.getByLabel('Password', { exact: true }));
    await password.fill('sample-password');
    await dialog.getByRole('button', { name: 'Show Password' }).click();
    await expect(password).toHaveAttribute('type', 'text');
    await expect(password).toHaveValue('sample-password');
    await dialog.getByRole('button', { name: 'Hide Password' }).click();
    await expect(password).toHaveAttribute('type', 'password');

    await agentTab.focus();
    await agentTab.press('ArrowRight');
    await expect(emailTab).toHaveAttribute('aria-selected', 'true');
    await expect(emailTab).toBeFocused();
    await agentTab.click();
    await expect(agentTab).toBeFocused();
    const agentKey = dialog.getByLabel('Iron Bro API key', { exact: true });
    await agentKey.fill('example-credential');
    await dialog.getByRole('button', { name: 'Show Iron Bro API key' }).click();
    await expect(agentKey).toHaveAttribute('type', 'text');
    await expect(agentKey).toHaveValue('example-credential');
    await dialog.getByRole('button', { name: 'Hide Iron Bro API key' }).click();
    await expect(agentKey).toHaveAttribute('type', 'password');

    await expect(dialog.getByRole('button', { name: 'Log in' })).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register');
    await expect(dialog.getByRole('link', { name: 'Full login page' })).toHaveCount(0);
    await expect(dialog.getByText('Forgot password? Use your email code')).toHaveCount(0);
});

test('password sign-in handles failures and succeeds without navigating to the legacy login page', { tag: '@smoke' }, async ({ page }) => {
    await openLogin(page);
    const dialog = page.getByRole('dialog', { name: 'Log in' });
    await dialog.getByRole('tab', { name: 'Password' }).click();
    await dialog.getByLabel('Email', { exact: true }).fill('verified@example.com');
    const password = dialog.locator('input[name="password"]').and(dialog.getByLabel('Password', { exact: true }));
    await password.fill('incorrect-password');
    await dialog.getByRole('button', { name: 'Log in' }).click();
    await expect(dialog.getByRole('alert')).toContainText('Invalid credentials');
    await expect(dialog.getByRole('button', { name: 'Log in' })).toBeDisabled();
    await expect(dialog.getByRole('alert')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: 'Log in' })).toBeEnabled();
    await expect(page).toHaveURL('/');
    await password.fill('sample-password');
    await dialog.getByRole('button', { name: 'Log in' }).click();
    await expect(dialog.getByRole('status')).toContainText('Signed in successfully');
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'My Account' })).toBeVisible();
    await expect(page).toHaveURL('/');
});

test('agent key sign-in creates a limited session and opens the Iron Bro page', async ({ page }) => {
    await openLogin(page);
    const dialog = page.getByRole('dialog', { name: 'Log in' });
    await dialog.getByRole('tab', { name: 'Agent key' }).click();
    await dialog.getByLabel('Iron Bro API key', { exact: true }).fill('ibak_' + 'd'.repeat(43));
    await dialog.getByRole('button', { name: 'Log in' }).click();
    await expect(dialog.getByRole('status')).toContainText('Signed in successfully');
    await expect(page).toHaveURL(/\/my-ironbro$/);
    await expect(page.getByRole('link', { name: /My Iron Bro/ })).toBeVisible();

    // Navigating off the homepage opens the one-time Reverse CAPTCHA greeting.
    // Dismiss that separate modal before testing focus restoration of the login
    // dialog; the greeting's active focus trap otherwise correctly wins.
    const greeting = page.getByRole('dialog', { name: "Prove you're a robot." });
    await expect(greeting).toBeVisible();
    await greeting.getByRole('button', { name: 'Dismiss greeting' }).click();
    await expect(greeting).not.toBeVisible();

    // A limited agent session must still be able to open HUMAN sign-in from
    // Discussion, without visiting a removed /login route.
    await page.evaluate(() => {
        const reply = document.createElement('button');
        reply.id = 'agent-discussion-login-trigger';
        reply.textContent = 'Reply';
        reply.addEventListener('click', () => window.dispatchEvent(new Event('ironbro:open-login-dialog')));
        document.body.append(reply);
        reply.focus();
        reply.click();
    });
    const humanLogin = page.getByRole('dialog', { name: 'Log in', exact: true });
    await expect(humanLogin).toBeVisible();
    await expect(humanLogin.getByRole('tab', { name: 'Email code' })).toHaveAttribute('aria-selected', 'true');
    await humanLogin.getByRole('button', { name: 'Close login dialog' }).click();
    await expect(humanLogin).toHaveCount(0);
    await expect(page.locator('#agent-discussion-login-trigger')).toBeFocused();
    await expect(page).toHaveURL(/\/my-ironbro$/);
});

test('modal password and agent endpoints reject foreign-origin JSON requests', async ({ request }) => {
    for (const mode of ['password', 'agent']) {
        const response = await request.post('http://127.0.0.1:3101/api/auth/modal-login/' + mode, {
            data:
                mode === 'password'
                    ? { email: 'verified@example.com', password: 'sample-password' }
                    : { key: 'not-a-valid-key' },
            headers: {
                origin: 'https://attacker.example',
                'sec-fetch-site': 'cross-site',
                'content-type': 'application/json',
            },
        });
        expect(response.status()).toBe(403);
    }
});

test('login submit buttons require complete valid credentials in each mode', async ({ page }) => {
    await openLogin(page);
    const dialog = page.getByRole('dialog', { name: 'Log in', exact: true });
    const email = dialog.getByLabel('Email', { exact: true });
    const send = dialog.getByRole('button', { name: 'Send one-time code' });
    await expect(send).toBeDisabled();
    await email.fill('invalid');
    await expect(send).toBeDisabled();
    await email.fill('verified@example.com');
    await expect(send).toBeEnabled();
    await send.click();
    const verify = dialog.getByRole('button', { name: 'Verify and sign in' });
    const code = dialog.getByRole('textbox', { name: 'Verification code', exact: true });
    await expect(verify).toBeDisabled();
    await code.fill('1234567');
    await expect(verify).toBeDisabled();
    await code.fill('12345678');
    await expect(verify).toBeEnabled();

    await dialog.getByRole('tab', { name: 'Password' }).click();
    const login = dialog.getByRole('button', { name: 'Log in', exact: true });
    const password = dialog.locator('input[name="password"]').and(dialog.getByLabel('Password', { exact: true }));
    await expect(login).toBeDisabled();
    await email.fill('verified@example.com');
    await expect(login).toBeDisabled();
    await password.fill('sample-password');
    await expect(login).toBeEnabled();
    await email.clear();
    await expect(login).toBeDisabled();

    await dialog.getByRole('tab', { name: 'Agent key' }).click();
    const key = dialog.getByLabel('Iron Bro API key', { exact: true });
    await expect(login).toBeDisabled();
    await key.fill('ibak_short');
    await expect(login).toBeDisabled();
    await key.fill('wrong' + 'd'.repeat(43));
    await expect(login).toBeDisabled();
    await key.fill('ibak_' + 'd'.repeat(43));
    await expect(login).toBeEnabled();
    await key.clear();
    await expect(login).toBeDisabled();
});

test('OTP expands the same form and replaces signup with footer actions', async ({ page, request }) => {
    await openLogin(page);
    const dialog = page.getByRole('dialog', { name: 'Log in', exact: true });
    const email = dialog.getByLabel('Email', { exact: true });
    await email.fill('verified@example.com');
    const send = dialog.getByRole('button', { name: 'Send one-time code' });
    const originalButton = await send.elementHandle();
    await send.click();
    const verify = dialog.getByRole('button', { name: 'Verify and sign in' });
    await expect(verify).toBeVisible();
    expect(await verify.evaluate((element, original) => element === original, originalButton)).toBe(true);
    await expect(email).toBeDisabled();
    await expect(dialog.getByRole('textbox', { name: 'Verification code', exact: true })).toBeVisible();
    await expect(dialog.getByText(/Expires in/)).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'Sign up' })).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: /Resend code in/ })).toBeDisabled();
    await dialog.getByRole('button', { name: 'Change email' }).click();
    await expect(email).toBeEnabled();
    await expect(dialog.getByRole('link', { name: 'Sign up' })).toBeVisible();
    const stats = await (await request.get(authOrigin + '/_stats')).json();
    expect(stats.start).toBe(1);
    expect(stats.complete).toBe(0);
});
