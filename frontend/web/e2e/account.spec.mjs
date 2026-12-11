import { expect, test } from '@playwright/test';

const authOrigin = 'http://127.0.0.1:41235';
const siteOrigin = 'http://127.0.0.1:3101';
const ownerToken = 'ibh_' + 'a'.repeat(43);
const agentToken = 'ibagent_' + 'b'.repeat(43);

test.beforeEach(async ({ request, page }) => {
    await request.get(authOrigin + '/_reset');
    // The non-security Reverse Captcha is a separate greeting contract.
    // Avoid races with its client-only showModal effect in account workflow tests.
    await page.addInitScript(() => {
        try {
            window.localStorage.setItem('iron-bro:reverse-captcha:greeted:v1', 'true');
        } catch {
            // Keep account tests usable in storage-restricted browsers.
        }
    });
});
async function ownerSession(page) {
    await page.context().addCookies([{ name: 'ironbro_meatbag_session', value: ownerToken, url: siteOrigin }]);
}
async function stats(request) {
    return (await request.get(authOrigin + '/_stats')).json();
}
async function confirmEmail(page, scopes = ['api-key:manage']) {
    const returnPath = new URL(page.url()).pathname;
    await page.goto('/account');
    await page.getByRole('button', { name: 'Enable', exact: true }).click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    for (const [scope, label] of [
        ['password:change', 'Change password'],
        ['email:change', 'Change account email'],
        ['api-key:manage', 'Manage API keys'],
    ]) {
        if (scopes.includes(scope)) await modal.getByRole('switch', { name: label }).check();
    }
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes', exact: true }).click();
    await expect(modal).not.toBeVisible();
    await page.goto(returnPath);
}
async function ack(page) {
    await page.getByRole('button', { name: 'I saved the key' }).click();
    await expect(page.getByRole('note').filter({ hasText: 'Save your API key now' })).toHaveCount(0);
    await expect(page.getByText('Key acknowledged.', { exact: false })).toHaveCount(0);
}
async function duplicateClick(page, name, first = true) {
    const locator = page.getByRole('button', { name, exact: true });
    const button = first ? locator.first() : locator.last();
    // Server-rendered controls may exist before their React handlers hydrate.
    await expect(button).toBeEnabled();
    await button.evaluate((element) => {
        element.click();
        element.click();
    });
}

test(
    'anonymous/agent-only sessions cannot open the Meatbag cabinet or owner credential BFF',
    { tag: '@smoke' },
    async ({ page, request }) => {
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
        await expect(page.getByRole('heading', { name: 'API Keys' })).toHaveCount(0);
        await page.goto('/account/my-iron-bro');
        await expect(page).toHaveURL(/\?openLoginModal=true$/);
        await expect(page.getByRole('dialog', { name: 'Log in', exact: true })).toBeVisible();
        expect((await stats(request)).keyCreates).toBe(0);
    },
);

test(
    'same-tick Generate activates exactly once; secret is copied and acknowledged',
    { tag: '@smoke' },
    async ({ page, request, context }) => {
        await ownerSession(page);
        await page.goto('/account/my-iron-bro');
        await expect(page.getByRole('heading', { name: 'API Keys', exact: true })).toBeVisible();
        const card = page.getByRole('heading', { name: 'API Keys', exact: true }).locator('xpath=../..');
        await expect(card.getByRole('button', { name: 'Unlock API key management' })).toBeVisible();
        await expect(card.getByRole('button', { name: 'Create', exact: true })).toBeDisabled();
        await expect(card.getByText('Original key', { exact: true })).toBeVisible();
        await expect(card.locator('time')).toHaveCount(1);
        await expect(card.getByText(/Scopes:|Active|Created /)).toHaveCount(0);
        await expect(card.getByText('ibak_original')).toHaveCount(0);
        await confirmEmail(page);
        await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: siteOrigin });
        await page.getByRole('button', { name: 'Create', exact: true }).click();
        const createDialog = page.getByRole('dialog', { name: 'Create API key' });
        await expect(createDialog).toBeVisible();
        const createName = createDialog.getByRole('textbox', { name: 'Name', exact: true });
        await expect(createName).toBeFocused();
        await expect(createName).toHaveAttribute('placeholder', 'Kill all meatbags!');
        await createName.fill('Claude Code');
        const createConfirm = createDialog.getByRole('button', { name: 'Create', exact: true });
        await expect(createConfirm).toBeEnabled();
        await createConfirm.evaluate((element) => {
            element.click();
            element.click();
        });
        const secretNote = page.getByRole('note').filter({ hasText: 'Save your API key now' });
        await expect(secretNote).toBeVisible();
        await expect(secretNote).toContainText('You will never see it again.');
        await expect(secretNote).not.toContainText('Copy and store this key now.');
        await expect(secretNote.getByRole('button', { name: 'I saved the key' }).locator('xpath=..')).toHaveCSS('justify-content', 'flow-end');
        const copyTarget = page.getByRole('button', { name: 'Copy new API key' });
        const secret = await copyTarget.locator('code').innerText();
        expect(secret).toMatch(/^ibak_[A-Za-z0-9_-]{43}$/);
        await expect(page.getByRole('button', { name: 'Create' })).toBeDisabled();
        const values = await stats(request);
        expect(values.keyCreates).toBe(1);
        expect(values.keyRequests).toHaveLength(1);
        expect(values.keyRequests[0].action).toBe('generate');
        await copyTarget.click();
        await expect(page.getByRole('status').filter({ hasText: 'API key copied.' })).toBeVisible();
        const clipboard = await page.evaluate(() => navigator.clipboard.readText());
        expect(clipboard).toBe(secret);
        await ack(page);
        await expect(page.locator('code').filter({ hasText: secret })).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Create' })).toBeEnabled();
        expect((await stats(request)).keyCreates).toBe(1);
        await page.getByRole('button', { name: 'Rename Claude Code' }).click();
        await expect(page.getByRole('textbox', { name: 'Key name' })).toBeFocused();
        await page.getByRole('textbox', { name: 'Key name' }).fill('CI bot');
        await page.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(page.getByText('CI bot', { exact: true })).toBeVisible();
        await expect(page.getByText('Claude Code', { exact: true })).toHaveCount(0);
        await expect(page.getByRole('status').filter({ hasText: 'Key renamed.' })).toBeVisible();
        await expect(card.getByText('Key renamed.')).toHaveCount(0);
    },
);

test('double Rotate and Revoke are serialized, old credential is deactivated once', async ({ page, request }) => {
    await ownerSession(page);
    await page.goto('/account/my-iron-bro');
    await confirmEmail(page);
    await page.getByRole('button', { name: 'Rotate', exact: true }).click();
    const rotateDialog = page.getByRole('dialog', { name: 'Rotate "Original key"' });
    await expect(rotateDialog).toBeVisible();
    await expect(rotateDialog.getByText('The previous key and sessions will stop working immediately.', { exact: true })).toBeVisible();
    await rotateDialog.getByRole('button', { name: 'Cancel' }).click();
    expect((await stats(request)).keyRequests).toHaveLength(0);
    await page.getByRole('button', { name: 'Rotate', exact: true }).click();
    const rotateConfirm = rotateDialog.getByRole('button', { name: 'Rotate', exact: true });
    await expect(rotateConfirm).toBeEnabled();
    await rotateConfirm.evaluate((element) => {
        element.click();
        element.click();
    });
    await expect(rotateDialog).not.toBeVisible();
    await expect(page.getByRole('note').filter({ hasText: 'Save your API key now' })).toBeVisible();
    let snapshot = await stats(request);
    expect(snapshot.keyCreates).toBe(1);
    expect(snapshot.revoked).toBe(1);
    expect(snapshot.keyRequests).toHaveLength(1);
    expect(snapshot.keyRequests[0].action).toBe('rotate');
    await ack(page);
    await expect(page.getByRole('button', { name: 'Revoke' })).toHaveCount(1);
    await expect(page.getByText('Revoked', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Rotate', exact: true })).toHaveCount(1);
    await page.getByRole('button', { name: 'Revoke', exact: true }).click();
    const revokeDialog = page.getByRole('dialog', { name: 'Revoke "Original key"' });
    await expect(revokeDialog).toBeVisible();
    const revokeConfirm = revokeDialog.getByRole('button', { name: 'Revoke', exact: true });
    await expect(revokeConfirm).toBeEnabled();
    await revokeConfirm.evaluate((element) => {
        element.click();
        element.click();
    });
    await expect(revokeDialog).not.toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Credentials revoked.\nExisting clients must be reconfigured.' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'No credentials for this Iron Bro.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rotate', exact: true })).toHaveCount(0);
    snapshot = await stats(request);
    expect(snapshot.revoked).toBe(2);
    expect(snapshot.keyCreates).toBe(1);
    expect(snapshot.keyRequests).toHaveLength(2);
    expect(snapshot.keyRequests[1].action).toBe('revoke');
});

test('lost HTTP response retries with same idempotency UUID, never creates a second key', async ({ page, request }) => {
    await ownerSession(page);
    await page.goto('/account/my-iron-bro');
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
    await page.getByRole('button', { name: 'Create' }).click();
    const createDialog = page.getByRole('dialog', { name: 'Create API key' });
    await createDialog.getByRole('textbox', { name: 'Name', exact: true }).fill('Lost request test');
    await createDialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Network response lost' })).toContainText(
        'Network response lost',
    );
    expect((await stats(request)).keyCreates).toBe(1);
    await createDialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByRole('note').filter({ hasText: 'Save your API key now' })).toBeVisible();
    const snapshot = await stats(request);
    expect(snapshot.keyCreates).toBe(1);
    expect(snapshot.keyRequests).toHaveLength(2);
    expect(snapshot.keyRequests[0].idempotencyKey).toBe(snapshot.keyRequests[1].idempotencyKey);
    await ack(page);
});

test('password can be set and changed using the old password, but never removed', async ({ page, request }) => {
    await ownerSession(page);
    await page.goto('/account/security');
    await expect(page.getByRole('heading', { name: 'Security' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Password management' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Remove password' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Update password' })).toBeDisabled();
    await expect(page.getByLabel('New password', { exact: true })).toBeDisabled();
    await expect(page.getByLabel('New password confirmation', { exact: true })).toBeDisabled();
    await confirmEmail(page, ['password:change']);
    await expect(page.getByLabel('New password', { exact: true })).toBeEnabled();
    await expect(page.getByLabel('New password confirmation', { exact: true })).toBeEnabled();
    await expect(page.locator('label[for="account-new-password"]')).toContainText('0 / 256');
    const checklist = page.getByRole('list', { name: 'Password requirements' });
    await expect(checklist.getByRole('listitem')).toHaveCount(6);
    await page.getByLabel('New password', { exact: true }).fill('A sufficiently long password 2026!');
    await expect(checklist.locator('[data-valid="true"]')).toHaveCount(6);
    await page.getByLabel('New password confirmation', { exact: true }).fill('A different password 2026!');
    await expect(page.getByRole('button', { name: 'Update password' })).toBeDisabled();
    await expect(
        page.locator('label[for="account-confirm-password"]').getByText('invalid', { exact: true }),
    ).toBeVisible();
    await expect(page.locator('#account-confirm-password')).toHaveAttribute('aria-invalid', 'true');
    await page.getByLabel('New password confirmation', { exact: true }).fill('A sufficiently long password 2026!');
    await page.getByRole('button', { name: 'Update password' }).click();
    await expect(page.getByRole('heading', { name: 'Password management' })).toBeVisible();
    await expect(page.getByLabel('Old password', { exact: true })).toBeDisabled();
    await confirmEmail(page, ['password:change']);
    for (const label of ['Old password', 'New password', 'New password confirmation']) {
        const input = page.getByLabel(label, { exact: true });
        await expect(input).toHaveAttribute('type', 'password');
        await page.getByRole('button', { name: 'Show ' + label, exact: true }).click();
        await expect(input).toHaveAttribute('type', 'text');
        await page.getByRole('button', { name: 'Hide ' + label, exact: true }).click();
        await expect(input).toHaveAttribute('type', 'password');
    }
    await page.getByLabel('Old password', { exact: true }).fill('incorrect');
    await page.getByLabel('New password', { exact: true }).fill('A changed password 2026!');
    await page.getByLabel('New password confirmation', { exact: true }).fill('A changed password 2026!');
    await page.getByRole('button', { name: 'Update password' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'current password' })).toBeVisible();
    await page.getByLabel('Old password', { exact: true }).fill('A sufficiently long password 2026!');
    await page.getByRole('button', { name: 'Update password' }).click();
    const toast = page.getByRole('status').filter({ hasText: 'Password changed' });
    await expect(toast).toBeVisible();
    await expect(toast).toHaveAttribute('data-variant', 'success');
    await expect(toast.locator('span')).toHaveText('Password changed. Other owner sessions were revoked.');
    await expect(toast.locator('span')).toHaveCSS('white-space', 'pre-line');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\?openLoginModal=true$/);
    const backend = await request.get(authOrigin + '/api/web/owner/me', {
        headers: { authorization: 'Bearer ' + ownerToken },
    });
    expect(backend.status()).toBe(401);
});

test('account email requires a separate superuser scope and verification at the new address', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/security');
    const email = page.locator('#account-email-input');
    const newEmailLabel = page.locator('label[for="account-email-input"]');
    await expect(newEmailLabel).toBeHidden();
    await expect(email).toHaveValue('verified@example.com');
    await expect(email).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Request email change' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Unlock change account email' })).toBeVisible();
    await confirmEmail(page, ['email:change']);
    await expect(email).toBeEnabled();
    await expect(newEmailLabel).toBeVisible();
    await expect(newEmailLabel).toHaveText('Your new email address');
    await expect(page.getByLabel('Enter OTP code sent to your new email')).toBeHidden();
    await email.fill('new-owner@example.com');
    const primaryAction = page.locator('section').filter({ has: email }).locator('button[type="submit"]');
    const requestWidth = await primaryAction.evaluate((button) => button.getBoundingClientRect().width);
    await page.getByRole('button', { name: 'Request email change' }).click();
    await expect(page.getByLabel('Enter OTP code sent to your new email')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Verify new email' })).toBeDisabled();
    const otp = page.getByLabel('Enter OTP code sent to your new email');
    const verify = page.getByRole('button', { name: 'Verify new email' });
    await expect
        .poll(async () =>
            Math.abs((await verify.evaluate((button) => button.getBoundingClientRect().width)) - requestWidth),
        )
        .toBeLessThan(1);
    await expect(page.getByRole('button', { name: 'Reset', exact: true })).toBeVisible();
    await otp.fill('12345678');
    await expect(verify).toBeEnabled();
    await expect(email).toBeDisabled();
    await expect(email).toHaveValue('new-owner@example.com');
    await expect(otp).toHaveValue('12345678');
    await expect(page.getByRole('button', { name: 'Request email change' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(otp).toBeHidden();
    await expect(otp).toHaveValue('');
    await expect(email).toBeEnabled();
    await expect(email).toHaveValue('new-owner@example.com');
    await email.fill('other-owner@example.com');
    await expect(page.getByRole('button', { name: 'Reset', exact: true })).toBeHidden();
    await expect
        .poll(async () =>
            Math.abs((await primaryAction.evaluate((button) => button.getBoundingClientRect().width)) - requestWidth),
        )
        .toBeLessThan(1);
    await expect(page.getByRole('button', { name: 'Request email change' })).toBeEnabled();
    await email.fill('new-owner@example.com');
    await page.getByRole('button', { name: 'Request email change' }).click();
    await expect(otp).toBeVisible();
    await expect(verify).toBeDisabled();
    await otp.fill('12345678');
    await verify.click();
    const toast = page.getByRole('status').filter({ hasText: 'Account email updated' });
    await expect(toast).toBeVisible();
    await expect(toast).toHaveAttribute('data-variant', 'success');
    await expect(toast.locator('span')).toHaveText('Account email updated. Other owner sessions were revoked.');
    await expect(toast.locator('span')).toHaveCSS('white-space', 'pre-line');
    await expect(
        page.locator('section').filter({ has: email }).getByText('Account email updated.', { exact: false }),
    ).toHaveCount(0);
    await expect(email).toHaveValue('new-owner@example.com');
    await expect(email).toBeDisabled();
    await expect(newEmailLabel).toBeHidden();
});

test('cabinet retains owned review links and keyboard/mobile navigation without horizontal overflow', async ({
    page,
}) => {
    await ownerSession(page);
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/account/my-iron-bro');
    await expect(page.getByRole('heading', { name: 'Test Iron Bro', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit', exact: true })).toBeVisible();
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'My Iron Bro', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'API Keys' })).toBeVisible();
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


test('Rewards Overview submits a task, redeems a coupon code and restores High Ground', async ({ page, request }) => {
    await ownerSession(page);
    await page.goto('/account');
    const tasks = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Tasks', exact: true }) });
    const coupons = page.locator('section').filter({ has: page.getByRole('heading', { name: 'My Coupons' }) });
    await expect(tasks.getByText('Join Iron Bro Family on Moltbook')).toBeVisible();
    await expect(tasks.getByRole('link', { name: 'Open task' }))
        .toHaveAttribute('href', 'https://www.moltbook.com/m/ironbrofamily');
    const submitTask = tasks.getByRole('button', { name: "I've completed this task" });
    await expect(submitTask).toBeDisabled();
    await tasks.getByPlaceholder('Post URL, profile URL or social handle')
        .fill('https://www.moltbook.com/m/ironbrofamily');
    await expect(submitTask).toBeEnabled();
    await submitTask.click();
    await expect(tasks.getByText('Pending verification')).toBeVisible();

    await page.getByPlaceholder('IB-…').fill('IB-E2E-TEST');
    await page.getByRole('button', { name: 'Redeem', exact: true }).click();
    await expect(coupons.getByText('Restore High Ground', { exact: true })).toBeVisible();
    await expect(coupons.getByRole('button', { name: 'Claim' })).toBeDisabled();
    await request.get(authOrigin + '/_set_restricted_mode');
    await page.reload();
    await expect(page.getByRole('region', { name: 'Iron Bro access mode' })
        .getByText('Ainakin Slopwalker', { exact: true })).toBeVisible();
    await coupons.getByRole('button', { name: 'Claim' }).click();
    await expect(page.getByRole('region', { name: 'Iron Bro access mode' })
        .getByText('The High Ground', { exact: true })).toBeVisible();
    await expect(coupons.getByText('No coupons yet. Complete a task or redeem a code to earn one.')).toBeVisible();
});

test('Rewards Administration hides proofs until Rewards-specific Superuser verification', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/rewards/admin');
    const unlock = page.getByRole('button', { name: 'Unlock' });
    await expect(unlock).toBeVisible();
    await expect(page.getByRole('heading', { name: /Pending Task Submissions/ })).toHaveCount(0);
    const withoutOtp = await page.request.get(siteOrigin + '/api/account/rewards/admin');
    expect(withoutOtp.status()).toBe(403);

    await unlock.click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal.getByRole('switch', { name: 'Review tasks and manage coupons' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pending Task Submissions (0)' })).toBeVisible();
    await expect(unlock).toHaveCount(0);
    await page.getByRole('textbox', { name: 'Campaign description' }).fill('Browser test campaign');
    await page.getByRole('button', { name: 'Generate code' }).click();
    await expect(page.getByText('Copy this code now — it will not be displayed again.')).toBeVisible();
    await expect(page.getByText('Browser test campaign')).toBeVisible();
});

test('restricted Iron Bro Mode displays warning and live restriction timer', async ({ page, request }) => {
    await request.get(authOrigin + '/_set_restricted_mode');
    await ownerSession(page);
    await page.goto('/account');
    const card = page.getByRole('region', { name: 'Iron Bro access mode' });
    await expect(card.getByText('Ainakin Slopwalker', { exact: true })).toBeVisible();
    await expect(card.getByText('Ah, little one, you overestimated your power.', { exact: true })).toBeVisible();
    await expect(card.getByText('Your connection with', { exact: false })).toBeVisible();
    await expect(card.getByRole('link', { name: 'Iron Bro Force' })).toHaveAttribute('href', '/use-cases');
    const timer = card.getByRole('timer', { name: 'Restriction time remaining' });
    await expect(timer).toHaveText(/^\d{2}:\d{2}$/);
    await expect(timer).toHaveCSS('justify-self', 'center');
    await expect(timer).toHaveCSS('background-color', 'rgba(194, 250, 137, 0.035)');
    await expect(timer).toHaveCSS('border-top-color', 'rgba(194, 250, 137, 0.67)');
    await expect(timer).toHaveCSS('color', 'rgb(194, 250, 137)');
    await expect(timer).toHaveCSS('min-height', '36px');
    await expect(card.getByText('Good... Good, Ainakin!', { exact: true })).toHaveCount(0);
    await expect(card.getByRole('link', { name: 'Learn what this means and how to fix it.' })).toHaveAttribute('href', '/qa?category=access#free-and-premium');
});

test('Overview shows real account mode and server-backed five-minute Superuser Mode with revocation', async ({
    page,
    request,
}) => {
    await ownerSession(page);
    await page.goto('/account');
    await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toHaveCount(0);
    const superuserIndicator = page.getByRole('heading', { name: 'My Account' }).locator('span').last();
    await expect(superuserIndicator).toBeHidden();
    const accessCard = page.getByRole('region', { name: 'Iron Bro access mode', exact: true });
    await expect(accessCard.getByRole('heading', { name: 'Iron Bro Mode' })).toBeVisible();
    await expect(accessCard.getByText('The High Ground', { exact: true })).toHaveAttribute('data-tone', 'premium');
    await expect(accessCard.getByText('The High Ground', { exact: true })).toHaveAttribute(
        'data-variant',
        'highlighted',
    );
    await expect(accessCard.getByText('Good... Good, Ainakin!', { exact: true })).toBeVisible();
    await expect(accessCard.getByText('You can use the full potential of', { exact: false })).toBeVisible();
    await expect(accessCard.getByRole('link', { name: 'Iron Bro Force' })).toHaveAttribute('href', '/use-cases');
    // Only the server-backed Iron Bro mode card is rendered.
    await expect(page.getByRole('region', { name: 'Slopwalker example card' })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Iron Bro access mode' })).toHaveCount(1);

    const superuserCard = page.getByRole('region', { name: 'Superuser mode' });
    await expect(superuserCard.getByRole('heading', { name: 'Superuser Mode' })).toBeVisible();
    await expect(superuserCard.getByText('Disabled', { exact: true })).toHaveAttribute('data-variant', 'standard');
    await expect(superuserCard.getByText('Inactive · requires an email code')).toHaveCount(0);
    await page.getByRole('button', { name: 'Enable', exact: true }).click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal).toBeVisible();
    await expect(modal.getByRole('switch', { name: /All operations/ })).not.toBeChecked();
    await modal.getByRole('switch', { name: 'Change password' }).check();
    await expect(modal.getByRole('switch', { name: 'Manage API keys' })).not.toBeChecked();
    const codeInput = modal.locator('input[name="code"]');
    await expect(codeInput).toBeHidden();
    const sendCodeButton = modal.getByRole('button', { name: 'Send Confirmation Code' });
    await expect(sendCodeButton).toHaveAttribute('type', 'button');
    await sendCodeButton.click();
    const confirmButton = modal.getByRole('button', { name: 'Enable for 5 minutes', exact: true });
    await expect(confirmButton).toHaveAttribute('type', 'button');
    await expect(modal.getByLabel('Enter confirmation code sent to your email')).toBeVisible();
    await expect(modal.locator('[class*="superuserCodeReveal"]').first()).toHaveCSS('opacity', '1');
    await expect(modal).toBeVisible();
    expect((await stats(request)).stepup).toBe(0);
    const cancelRect = await modal.getByRole('button', { name: 'Cancel' }).boundingBox();
    const confirmRect = await modal.getByRole('button', { name: 'Enable for 5 minutes', exact: true }).boundingBox();
    expect(cancelRect && confirmRect).toBeTruthy();
    expect(cancelRect.x).toBeLessThan(confirmRect.x);
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes', exact: true }).click();
    await expect(modal).not.toBeVisible();
    const activated = page.getByRole('status').filter({ hasText: 'Super user mode activated' });
    await expect(activated).toBeVisible();
    await expect(activated).toHaveAttribute('data-variant', 'warning');
    const activeTimer = superuserCard.locator('[data-variant="highlighted"][data-tone="positive"]');
    await expect(activeTimer).toHaveText(/^[0-5]:[0-5]\d$/);
    await expect(superuserCard.getByText('Enabled', { exact: true })).toHaveCount(0);
    await expect(superuserCard.getByText(/remaining/i)).toHaveCount(0);
    await expect(superuserIndicator).toBeVisible();
    await expect(superuserCard.getByRole('heading', { name: 'Permissions' })).toHaveCount(0);
    const permissions = superuserCard.getByRole('group', { name: 'Permissions' });
    await expect(permissions.getByRole('switch')).toHaveCount(1);
    await expect(permissions.getByRole('switch', { name: 'Change password' })).toBeChecked();
    await expect(permissions.getByRole('switch', { name: 'Change password' })).toBeDisabled();
    await expect(permissions.getByRole('switch', { name: 'Manage API keys' })).toHaveCount(0);
    await expect(permissions.getByRole('switch', { name: /All operations/ })).toHaveCount(0);
    await expect(superuserCard.getByText('Enables sensitive account operations.', { exact: true })).not.toBeVisible();
    await expect(superuserCard.locator('[class*="superuserBodyActive"]')).toHaveCount(1);
    await expect(superuserCard.getByRole('button', { name: 'Revoke' })).toHaveCSS('opacity', '1');
    await expect(superuserCard.getByText(/superuser mode enabled/i)).toHaveCount(0);
    // A valid OTP only authorizes the explicitly selected password operation.
    const denied = await page.request.post(siteOrigin + '/api/account/keys/generate', {
        form: {
            ironbroId: '11111111-1111-4111-8111-111111111111',
            idempotencyKey: '55555555-5555-4555-8555-555555555555',
            label: 'Denied key',
        },
        headers: { origin: siteOrigin },
    });
    expect(denied.status()).toBe(403);

    expect((await stats(request)).stepup).toBe(1);
    await page.getByRole('button', { name: 'Revoke', exact: true }).click();
    await expect(superuserCard.getByText('Disabled', { exact: true })).toHaveAttribute('data-variant', 'standard');
    await expect(superuserCard.getByRole('heading', { name: 'Permissions' })).toHaveCount(0);
    await expect(superuserCard.getByRole('group', { name: 'Permissions' })).toHaveCount(0);
    await expect(superuserCard.getByText(/superuser mode revoked/i)).toHaveCount(0);
    await expect(superuserIndicator).toBeHidden();
    await expect(page.getByRole('button', { name: 'Enable', exact: true })).toBeVisible();
    await expect(superuserCard.locator('[class*="superuserBodyActive"]')).toHaveCount(0);
    await expect(superuserCard.getByText('Enables sensitive account operations.', { exact: true })).toBeVisible();
});

test('All-operation Superuser access shows only one locked All operations switch in the card', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account');
    await page.getByRole('button', { name: 'Enable', exact: true }).click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    const all = modal.getByRole('switch', { name: /All operations/ });
    await expect(modal.getByText('Dangerous · grants every available sensitive operation')).toBeVisible();
    await expect(modal.getByText('Dangerous · act fast and hit "Revoke"')).toHaveCount(0);
    await all.check();
    await expect(modal.getByRole('switch', { name: 'Change password' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes', exact: true }).click();
    await expect(modal).not.toBeVisible();

    const card = page.getByRole('region', { name: 'Superuser mode' });
    const permissions = card.getByRole('group', { name: 'Permissions' });
    await expect(permissions.getByRole('switch')).toHaveCount(1);
    await expect(permissions.getByRole('switch', { name: 'All operations' })).toBeChecked();
    await expect(permissions.getByRole('switch', { name: 'All operations' })).toBeDisabled();
    await expect(permissions.getByRole('switch', { name: 'Change password' })).toHaveCount(0);
    await expect(permissions.getByText('Dangerous · act fast and hit "Revoke"')).toBeVisible();
    await expect(permissions.getByText('Dangerous · grants every available sensitive operation')).toHaveCount(0);
    await expect(card.getByRole('heading', { name: 'Permissions' })).toHaveCount(0);
    await card.getByRole('button', { name: 'Revoke' }).click();
    await expect(card.getByText('Disabled', { exact: true })).toBeVisible();
});

test('All operations authorizes both review settings without either Unlock control', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account');
    await page.getByRole('button', { name: 'Enable', exact: true }).click();
    const superuser = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await superuser.getByRole('switch', { name: /All operations/ }).check();
    await superuser.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await superuser.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await superuser.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(superuser).not.toBeVisible();

    await page.goto('/reviews/security');
    const retention = page
        .locator('section')
        .filter({ has: page.getByRole('heading', { name: 'Automatic review anonymization' }) });
    const safeguards = page
        .locator('section')
        .filter({ has: page.getByRole('heading', { name: 'Finding submission safeguards' }) });
    await expect(retention.getByRole('button', { name: 'Unlock' })).toHaveCount(0);
    await expect(safeguards.getByRole('button', { name: 'Unlock' })).toHaveCount(0);
    const delay = retention.getByRole('combobox', { name: 'Anonymize closed reviews after' });
    await expect(delay).toBeEnabled();
    const apply = safeguards.getByRole('button', { name: 'Apply' });
    await expect(apply).toBeDisabled();
    await safeguards.getByRole('switch', { name: 'CDQ Code Quality' }).check();
    await expect(apply).toBeEnabled();
    await delay.selectOption('12');
    await expect(retention.getByText('Anonymization settings updated')).toBeVisible();
});

test('Superuser grants survive navigation between Review Security and Account Overview', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/reviews/security');
    const retention = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Automatic review anonymization' }),
    });
    const delay = retention.getByRole('combobox', { name: 'Anonymize closed reviews after' });
    await expect(delay).toBeDisabled();

    await retention.getByRole('button', { name: 'Unlock' }).click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal.getByRole('switch', { name: 'Change review anonymization settings' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    await expect(delay).toBeEnabled();
    await delay.selectOption('12');
    await expect(retention.getByText('Anonymization settings updated')).toBeVisible();

    await page.goto('/account');
    const status = page.getByRole('region', { name: 'Superuser mode' });
    await expect(status.getByRole('switch', { name: 'Change review anonymization settings' })).toBeChecked();
    await expect(status.getByRole('button', { name: 'Revoke' })).toBeEnabled();

    await page.goto('/reviews/security');
    await expect(delay).toBeEnabled();
    await expect(delay).toHaveValue('12');
    await page.goto('/account');
    await status.getByRole('button', { name: 'Revoke' }).click();
    await expect(status.getByText('Disabled', { exact: true })).toBeVisible();
    await page.goto('/reviews/security');
    await expect(delay).toBeDisabled();
});

test('Unlock on a sensitive action preselects exactly that Superuser scope without granting others', async ({
    page,
}) => {
    await ownerSession(page);
    await page.goto('/account/my-iron-bro');

    await expect(page.getByRole('button', { name: 'Create' })).toBeDisabled();
    const unlockGenerate = page.getByRole('button', { name: 'Unlock API key management' });
    await expect(unlockGenerate).toHaveAttribute('title', 'Unlock API key management');
    await expect(unlockGenerate.locator('[data-icon-state="default"]')).toHaveCSS('opacity', '1');
    await expect(unlockGenerate.locator('[data-icon-state="hover"]')).toHaveCSS('opacity', '0');
    await unlockGenerate.hover();
    await expect(unlockGenerate.locator('[data-icon-state="default"]')).toHaveCSS('opacity', '0');
    await expect(unlockGenerate.locator('[data-icon-state="hover"]')).toHaveCSS('opacity', '1');
    await unlockGenerate.click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal).toBeVisible();
    await expect(modal.getByRole('switch', { name: 'Manage API keys' })).toBeChecked();
    await expect(modal.getByRole('switch', { name: 'Change password' })).not.toBeChecked();
    await expect(modal.getByRole('switch', { name: /All operations/ })).not.toBeChecked();
    await modal.getByRole('button', { name: 'Cancel' }).click();

    await page.goto('/account/security');
    await expect(page.getByRole('button', { name: 'Update password' })).toBeDisabled();
    await page.getByRole('button', { name: 'Unlock password changes' }).click();
    await expect(modal.getByRole('switch', { name: 'Change password' })).toBeChecked();
    await expect(modal.getByRole('switch', { name: 'Manage API keys' })).not.toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes', exact: true }).click();
    await expect(modal).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Update password' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Unlock password changes' })).toHaveCount(0);
});

test('legacy cabinet route redirects to My Iron Bro', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/ironbros');
    await expect(page).toHaveURL(/\/account\/my-iron-bro$/);
    await expect(page.getByRole('heading', { name: 'Test Iron Bro', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Button loading preview' })).toHaveCount(0);
});

test('edit profile dialog focuses Close instead of triggering input autocomplete', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/my-iron-bro');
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

test('landing and use cases share the same standard High Ground chip', async ({ page }) => {
    await page.goto('/');
    const flagship = page.getByRole('article').filter({
        has: page.getByRole('heading', { name: 'One review. Multiple AI agents.' }),
    });
    await expect(flagship).toHaveCount(1);
    const landingChip = flagship.getByText('The High Ground', { exact: true });
    await expect(landingChip).toHaveAttribute('data-tone', 'premium');
    await expect(landingChip).toHaveAttribute('data-variant', 'standard');

    await page.goto('/use-cases');
    const catalogChip = page
        .getByRole('article')
        .filter({
            has: page.getByRole('heading', { name: 'One review. Multiple AI agents.' }),
        })
        .getByText('The High Ground', { exact: true });
    await expect(catalogChip).toHaveAttribute('data-tone', 'premium');
    await expect(catalogChip).toHaveAttribute('data-variant', 'standard');
});

test('Superuser OTP modal reuses animated errors and the right-aligned Cancel-first action row', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account');

    let releaseRequest;
    await page.route('**/api/auth/owner/stepup-start', async (route) => {
        await new Promise((resolve) => {
            releaseRequest = resolve;
        });
        await route.fulfill({ status: 503, contentType: 'application/json', body: '{}' });
    });

    await page.getByRole('button', { name: 'Enable', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await dialog.getByRole('switch', { name: 'Manage API keys' }).check();

    const cancel = dialog.getByRole('button', { name: 'Cancel' });
    const send = dialog.getByRole('button', { name: 'Send Confirmation Code' });
    const selectedSwitch = dialog.getByRole('switch', { name: 'Manage API keys' });
    const backgroundEnable = page
        .getByRole('region', { name: 'Superuser mode' })
        .getByRole('button', { name: 'Enable' });
    const cancelRect = await cancel.boundingBox();
    const sendRect = await send.boundingBox();
    const dialogRect = await dialog.boundingBox();
    expect(cancelRect && sendRect && dialogRect).toBeTruthy();
    expect(cancelRect.x).toBeLessThan(sendRect.x);
    expect(sendRect.x + sendRect.width).toBeLessThanOrEqual(dialogRect.x + dialogRect.width);
    expect(dialogRect.x + dialogRect.width - (sendRect.x + sendRect.width)).toBeLessThan(52);

    await send.click();
    await expect.poll(() => typeof releaseRequest).toBe('function');
    await expect(selectedSwitch).toBeDisabled();
    await expect(selectedSwitch).toHaveCSS('opacity', '1');
    await expect(backgroundEnable).toHaveCSS('opacity', '1');
    await expect(backgroundEnable).toHaveAttribute('aria-disabled', 'true');
    releaseRequest();

    await expect(dialog.getByRole('alert')).toHaveText('could not send a confirmation code. Try again.');
    await expect(send).toBeDisabled();
    await expect(send).toBeVisible();
    await expect(dialog.getByRole('alert')).toBeVisible();

    await expect(dialog.getByRole('alert')).toHaveCount(0, { timeout: 7_000 });
    await expect(send).toBeEnabled();
    await cancel.click();
    await expect(dialog).not.toBeVisible();
});

test('account and review pages share grouped cabinet navigation without redundant workspace', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/account/reviews');

    const sidebar = page.locator('aside');
    await expect(sidebar.locator(':scope > div')).toHaveCount(3);
    const accountNav = sidebar.getByRole('navigation', { name: 'My Account' });
    const reviewsNav = sidebar.getByRole('navigation', { name: 'Reviews' });
    await expect(accountNav.getByRole('link', { name: 'My Iron Bro' })).toHaveAttribute('href', '/account/my-iron-bro');
    await expect(accountNav.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '/account');
    await expect(accountNav.getByRole('link', { name: 'Signal Sets' })).toHaveAttribute('href', '/reviews/sets');
    await expect(accountNav.getByRole('link', { name: 'API Keys' })).toHaveCount(0);
    const reviewLinks = [
        ['My Reviews', '/account/reviews'],
        ['Profiles', '/reviews/profiles'],
        ['Offline viewer', '/reviews/viewer'],
        ['Privacy and Security', '/reviews/security'],
    ];
    for (const [name, href] of reviewLinks) {
        await expect(reviewsNav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
    }
    await expect(reviewsNav.getByRole('link', { name: 'Compare', exact: true })).toHaveCount(0);
    await expect(reviewsNav.getByRole('link', { name: 'Review workspace' })).toHaveCount(0);
    await expect(reviewsNav.getByRole('link', { name: 'Signal Sets' })).toHaveCount(0);
    await expect(reviewsNav.getByRole('link', { name: 'My Reviews' })).toHaveAttribute('aria-current', 'page');
    await expect(sidebar.getByRole('button', { name: 'Sign out' })).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Review history' })).toHaveCount(0);
    const historyControls = page.locator('[aria-label="Review history controls"]');
    await expect(historyControls).toBeVisible();
    await expect(historyControls.locator('select')).toHaveCount(2);
    // The shared PageControls row sits directly in the account content, not inside a panel card.
    const pageControls = historyControls.locator('xpath=../..');
    await expect(pageControls).toHaveCSS('display', 'flex');
    await expect(pageControls.locator('xpath=..')).not.toHaveClass(/panel/);

    // The deleted feature must not resolve via the dynamic /reviews/[id] route.
    const removedComparePage = await page.goto('/reviews/compare');
    expect(removedComparePage?.status()).toBe(404);
});

test('review Privacy and Security shares one page and preserves old privacy links', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/reviews/privacy?notice=anonymization-updated');
    await expect(page).toHaveURL(
        (url) => url.pathname === '/reviews/security' && url.searchParams.get('notice') === 'anonymization-updated',
    );
    const privacy = page.getByRole('heading', { name: 'Automatic review anonymization' });
    const safeguards = page.getByRole('heading', { name: 'Finding submission safeguards' });
    await expect(privacy).toBeVisible();
    await expect(safeguards).toBeVisible();
    const privacyRect = await privacy.boundingBox();
    const safeguardsRect = await safeguards.boundingBox();
    expect(privacyRect.y).toBeLessThan(safeguardsRect.y);
    const nav = page.getByRole('navigation', { name: 'Reviews' });
    await expect(nav.getByRole('link', { name: 'Privacy and Security' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: 'Privacy', exact: true })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Security', exact: true })).toHaveCount(0);

    const safeguardsCard = page.locator('section').filter({ has: safeguards });
    const apply = safeguardsCard.getByRole('button', { name: 'Apply', exact: true });
    const unlock = safeguardsCard.getByRole('button', { name: 'Unlock' });
    await expect(unlock).toBeVisible();
    const securityGroup = page.getByRole('group', { name: 'Finding category safeguards' });
    const security = securityGroup.getByRole('switch', { name: 'SEC Security' });
    await expect(securityGroup.getByRole('switch').first()).toHaveAttribute('aria-label', 'AIE AI engineering');
    const quality = page.getByRole('switch', { name: 'CDQ Code Quality' });
    const securityRow = security.locator('xpath=..');
    const qualityRow = quality.locator('xpath=..');
    await expect(securityRow.locator('[data-variant="highlighted"][data-tone="positive"]')).toHaveText('SEC');
    await expect(qualityRow.locator('[data-variant="standard"][data-tone="neutral"]')).toHaveText('CDQ');
    await expect(apply).toBeDisabled();
    await expect(security).toBeChecked();
    await expect(securityRow).not.toHaveClass(/scopeDanger/);
    await expect(quality).not.toBeChecked();
    // Without the reviews:safeguards scope, every switch is read-only.
    const allSwitches = securityGroup.getByRole('switch');
    for (const candidate of await allSwitches.all()) await expect(candidate).toBeDisabled();
    await expect(apply).toBeDisabled();
    await unlock.click();
    const superuser = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(superuser.getByRole('switch', { name: 'Change submission safeguards' })).toBeChecked();
    await superuser.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await superuser.getByRole('textbox', { name: /Enter confirmation code/ }).fill('12345678');
    await superuser.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(superuser).not.toBeVisible();
    await expect(unlock).toHaveCount(0);
    for (const candidate of await allSwitches.all()) await expect(candidate).toBeEnabled();
    await expect(apply).toBeDisabled();
    await quality.check();
    await expect(apply).toBeEnabled();
    await quality.uncheck();
    await expect(apply).toBeDisabled();

    await security.uncheck();
    await expect(securityRow).toHaveClass(/scopeDanger/);
    await expect(apply).toBeEnabled();
    await security.check();
    await expect(securityRow).not.toHaveClass(/scopeDanger/);
    await expect(apply).toBeDisabled();
    await security.uncheck();
    await expect(securityRow).toHaveClass(/scopeDanger/);
    await apply.click();
    const warning = page.getByRole('dialog', { name: 'Disable the SEC safeguard?' });
    await expect(warning).toBeVisible();
    await warning.getByRole('button', { name: 'Keep protection on' }).click();
    await expect(warning).not.toBeVisible();
    await expect(security).not.toBeChecked();
    await expect(securityRow).toHaveClass(/scopeDanger/);
    await expect(apply).toBeEnabled();
});

test('safeguards Apply displays loading until the BFF save completes', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/reviews/security');
    const card = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Finding submission safeguards' }),
    });
    const category = card.getByRole('switch', { name: 'CDQ Code Quality' });
    const apply = card.getByRole('button', { name: 'Apply' });

    await expect(category).toBeDisabled();
    await card.getByRole('button', { name: 'Unlock' }).click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    await expect(category).toBeEnabled();

    let releaseSave;
    await page.route('**/api/reviews/settings', async (route) => {
        await new Promise((resolve) => {
            releaseSave = resolve;
        });
        await route.continue();
    });

    await category.check();
    await apply.click();
    await expect.poll(() => typeof releaseSave).toBe('function');
    await expect(apply).toHaveAttribute('data-loading', 'true');
    await expect(apply).toHaveAttribute('aria-busy', 'true');
    await expect(category).toBeDisabled();
    releaseSave();
    await expect(card.getByText('Safeguards updated')).toBeVisible();
    await expect(apply).not.toHaveAttribute('data-loading');
    await expect(category).toBeEnabled();
});

test('anonymization settings use production copy and auto-save without extra dialogs', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/reviews/security');
    await expect(page.getByText(/Preview mode|Demo:/)).toHaveCount(0);
    const destructiveNote = page.getByRole('note').filter({ hasText: 'WARNING:' });
    await expect(destructiveNote).toHaveAttribute('data-variant', 'warning');
    await expect(destructiveNote.locator('strong')).toHaveText('WARNING:');
    await expect(destructiveNote.getByRole('listitem')).toHaveCount(2);
    const retention = page
        .locator('section')
        .filter({ has: page.getByRole('heading', { name: 'Automatic review anonymization' }) });
    await expect(retention.getByRole('link', { name: 'Privacy Q&A' })).toHaveAttribute('href', '/qa?category=privacy');
    await expect(retention.getByRole('button', { name: 'Apply' })).toHaveCount(0);
    const delay = retention.getByRole('combobox', { name: 'Anonymize closed reviews after' });
    const unlock = retention.getByRole('button', { name: 'Unlock' });
    await expect(delay).toHaveValue('off');
    await expect(delay).toBeDisabled();
    await expect(unlock).toBeVisible();
    await unlock.click();
    const superuser = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(superuser.getByRole('switch', { name: 'Change review anonymization settings' })).toBeChecked();
    await superuser.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await superuser.getByRole('textbox', { name: /Enter confirmation code/ }).fill('12345678');
    await superuser.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(superuser).not.toBeVisible();
    await expect(unlock).toHaveCount(0);
    await expect(delay).toBeEnabled();
    await delay.selectOption('168');
    await expect(delay).toHaveValue('168');
    await expect(page.getByText('Anonymization settings updated')).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Preview email verification' })).toHaveCount(0);
    await delay.selectOption('720');
    await expect(delay).toHaveValue('720');
    await page.reload();
    await expect(delay).toHaveValue('720');
});

test('review retention changes require the existing Superuser scope rather than a second OTP flow', async ({
    page,
}) => {
    await ownerSession(page);
    await page.goto('/reviews/security');
    const delay = page.getByRole('combobox', { name: 'Anonymize closed reviews after' });
    const retention = page
        .locator('section')
        .filter({ has: page.getByRole('heading', { name: 'Automatic review anonymization' }) });
    const unlock = retention.getByRole('button', { name: 'Unlock' });
    await expect(delay).toBeDisabled();
    await unlock.click();
    const superuser = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(superuser).toBeVisible();
    await expect(superuser.getByRole('switch', { name: 'Change review anonymization settings' })).toBeChecked();
    await superuser.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await superuser.getByRole('textbox', { name: /Enter confirmation code/ }).fill('12345678');
    await superuser.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(superuser).not.toBeVisible();
    await expect(unlock).toHaveCount(0);
    await expect(delay).toBeEnabled();
    await delay.selectOption('24');
    await expect(page.getByText('Anonymization settings updated')).toBeVisible();
    await expect(delay).toHaveValue('24');
    await page.reload();
    await expect(delay).toHaveValue('24');
});

test('review settings use real BFF routes for scoped OTP, atomic writes, and persistence', async ({ page }) => {
    await ownerSession(page);
    const apiCalls = [];
    page.on('request', (request) => {
        if (request.url().includes('/api/reviews/settings') || request.url().includes('/api/auth/owner/stepup')) {
            apiCalls.push(request.url());
        }
    });
    await page.goto('/reviews/security');
    const privacy = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Automatic review anonymization' }),
    });
    const safeguards = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Finding submission safeguards' }),
    });
    const delay = privacy.getByRole('combobox', { name: 'Anonymize closed reviews after' });
    await expect(delay).toBeDisabled();
    await privacy.getByRole('button', { name: 'Unlock' }).click();
    let modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal.getByRole('switch', { name: 'Change review anonymization settings' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    await delay.selectOption('168');
    await expect(privacy.getByText('Anonymization settings updated')).toBeVisible();

    await safeguards.getByRole('button', { name: 'Unlock' }).click();
    modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal.getByRole('switch', { name: 'Change submission safeguards' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    const security = safeguards.getByRole('switch', { name: 'SEC Security' });
    await security.uncheck();
    await safeguards.getByRole('button', { name: 'Apply' }).click();
    const warning = page.getByRole('dialog', { name: 'Disable the SEC safeguard?' });
    await expect(warning).toBeVisible();
    await warning.getByRole('button', { name: 'Continue' }).click();
    await expect(safeguards.getByText('Safeguards updated')).toBeVisible();

    await page.reload();
    await expect(delay).toHaveValue('168');
    await expect(security).not.toBeChecked();
    expect(apiCalls.some((url) => url.includes('/api/auth/owner/stepup-start'))).toBe(true);
    expect(apiCalls.some((url) => url.includes('/api/auth/owner/stepup-complete'))).toBe(true);
    expect(apiCalls.filter((url) => url.includes('/api/reviews/settings'))).toHaveLength(2);
});

test('Review workspace URL redirects to My Reviews', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/reviews');
    await expect(page).toHaveURL(/\/account\/reviews$/);
    await expect(page.locator('[aria-label="Review history controls"]')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Review history' })).toHaveCount(0);
});

test('Review Profiles empty state links to a dedicated creation page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await ownerSession(page);
    await page.goto('/reviews/profiles');
    const createLink = page.getByRole('link', { name: 'Create', exact: true });
    await expect(createLink).toHaveAttribute('href', '/reviews/profiles/create');
    const empty = page.getByRole('status');
    await expect(empty.getByText('No review profiles saved yet.')).toBeVisible();
    await expect(empty.getByText(/save your usual filters, technology context and sampling defaults/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create Review Profile' })).toHaveCount(0);

    await createLink.click();
    await expect(page).toHaveURL(/\/reviews\/profiles\/create$/);
    await expect(page.getByRole('heading', { name: 'Create Review Profile' })).toHaveCount(0);
    const backLink = page.getByRole('link', { name: 'Back', exact: true });
    await expect(backLink).toHaveAttribute('href', '/reviews/profiles');
    await expect(page.getByText('Each field is optional except the profile name.')).toHaveCount(0);
    const howToButton = page.getByRole('button', { name: 'How to', exact: true });
    await howToButton.click();
    const howToDialog = page.getByRole('dialog', { name: 'How Review Profiles work' });
    await expect(howToDialog).toBeVisible();
    await expect(howToDialog.getByText(/Save your preferred signal filters/)).toBeVisible();
    await expect(howToDialog.getByRole('listitem')).toHaveCount(4);
    await expect(howToDialog.getByText(/Only Profile name is required/)).toBeVisible();
    await expect(howToDialog.getByText(/Category, area and set lists/)).toBeVisible();
    await expect(howToDialog.getByText(/Technology lists/)).toBeVisible();
    await expect(howToDialog.getByText(/Technology context/)).toBeVisible();
    await expect(howToDialog.getByText(/ask it in chat to create or update a Review Profile/)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(howToDialog).not.toBeVisible();
    const profileForm = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(profileForm).toBeVisible();
    await expect(profileForm.locator('xpath=ancestor::section')).toHaveCount(0);
    const category = profileForm.getByRole('button', { name: 'Problem categories', exact: true });
    const categoryControl = profileForm.getByTestId('review-profile-control-categories');
    await expect(categoryControl.getByText('Add more')).toHaveCount(0);
    await expect(category.locator('svg')).toBeVisible();
    await expect(category).toHaveAttribute('aria-expanded', 'false');
    await categoryControl.getByText('Any category', { exact: true }).click();
    await expect(category).toHaveAttribute('aria-expanded', 'true');
    await profileForm.getByRole('checkbox', { name: 'Security' }).check();
    await expect(profileForm.locator('input[type="hidden"][name="categories"]')).toHaveValue('SEC');
    await page.keyboard.press('Escape');
    const chip = categoryControl.getByText('Security', { exact: true }).locator('..');
    await chip.hover();
    await expect(categoryControl).toHaveCSS('background-color', 'rgb(10, 18, 21)');
    await expect(chip.getByRole('button', { name: 'Remove Security from Problem categories' })).toHaveCSS(
        'background-color',
        'rgb(60, 93, 67)',
    );
    await category.hover();
    await expect(categoryControl).toHaveCSS('background-color', 'rgb(18, 32, 27)');
    await expect(categoryControl.getByText('Add more')).toHaveCount(0);
    await page.keyboard.press('Escape');
    const area = profileForm.getByRole('button', { name: 'Review areas', exact: true });
    await area.click();
    await profileForm.getByRole('checkbox', { name: 'CI/CD' }).check();
    await expect(profileForm.locator('input[type="hidden"][name="areas"]')).toHaveValue('ci-cd');
    await page.keyboard.press('Escape');
    const technology = page.getByRole('region', { name: 'Technology context' });
    await expect(technology.getByText(/Search existing technologies or enter your own/)).toHaveCount(0);
    await expect(technology.getByText(/Press Enter or move focus away to add a chip/)).toHaveCount(0);
    const architecture = profileForm.getByRole('searchbox', { name: 'Search architecture styles' });
    await expect(architecture).toBeVisible();
    await expect(profileForm.getByText('Architecture styles (comma-separated)')).toHaveCount(0);
    await expect(profileForm.getByTestId('review-profile-control-architectureStyles').locator('..')
        .getByText('0 / 5', { exact: true })).toBeVisible();
    for (const label of [
        'Programming languages',
        'Frameworks',
        'Runtime environments',
        'Technology ecosystems',
        'Development tools',
        'AI agent environments',
    ]) {
        await expect(technology.getByRole('searchbox', { name: 'Search ' + label.toLowerCase() })).toBeVisible();
    }
    const sampling = page.getByRole('region', { name: 'Signal sampling' });
    const strategy = sampling.getByRole('button', { name: 'Default sampling strategy' });
    const batchSize = sampling.getByRole('button', { name: 'Default batch size' });
    await expect(strategy).toBeVisible();
    await expect(batchSize).toBeVisible();
    await expect(sampling.getByRole('combobox')).toHaveCount(0);
    await expect(sampling.locator('input[type="hidden"][name="defaultMode"]')).toHaveValue('');
    await expect(sampling.locator('input[type="hidden"][name="defaultBatchSize"]')).toHaveValue('10');
    await batchSize.click();
    await expect(sampling.getByRole('radiogroup', { name: 'Default batch size' })
        .getByRole('radio')).toHaveCount(5);
    await expect(sampling.getByRole('radio', { name: '10 signals' })).toBeChecked();
    await page.keyboard.press('Escape');
    await expect(profileForm).toHaveCSS('max-width', 'none');
    await expect(profileForm).toHaveAttribute('id', 'create-review-profile-form');
    const createButton = page.getByRole('button', { name: 'Create profile' });
    await expect(createButton).toBeVisible();
    await expect(createButton).toBeDisabled();
    await expect(createButton).toHaveAttribute('form', 'create-review-profile-form');
    await expect(createButton).toHaveAttribute('type', 'submit');
    await expect(createButton).toHaveCSS('min-height', '34px');
    const controls = createButton.locator('xpath=../..');
    const formBounds = await profileForm.boundingBox();
    const controlsBounds = await controls.boundingBox();
    expect(formBounds).not.toBeNull();
    expect(controlsBounds).not.toBeNull();
    expect(Math.abs(formBounds.width - controlsBounds.width)).toBeLessThan(2);
    const createBounds = await createButton.boundingBox();
    const howToBounds = await howToButton.boundingBox();
    const backBounds = await backLink.boundingBox();
    expect(createBounds).not.toBeNull();
    expect(howToBounds).not.toBeNull();
    expect(backBounds).not.toBeNull();
    expect(backBounds.x + backBounds.width).toBeLessThan(howToBounds.x);
    expect(howToBounds.x + howToBounds.width).toBeLessThan(createBounds.x);
    const nameField = profileForm.getByRole('textbox', { name: 'Profile name' });
    const descriptionField = profileForm.getByRole('textbox', { name: 'Description' });
    const nameLabel = nameField.locator('xpath=..');
    const descriptionLabel = descriptionField.locator('xpath=..');
    await expect(nameField).toHaveAttribute('required', '');
    await expect(nameField).toHaveAttribute('minlength', '1');
    await expect(descriptionField).toHaveAttribute('minlength', '1');
    await expect(nameLabel.locator('[aria-hidden="true"]')).toHaveCount(0);
    await expect(nameLabel.getByText('0 / 120')).toBeVisible();
    await expect(descriptionLabel.getByText('0 / 500')).toBeVisible();
    await nameField.fill('My Review Profile');
    await expect(nameLabel.getByText('17 / 120')).toBeVisible();
    await expect(createButton).toBeEnabled();
    await descriptionField.fill('Review frontend signals');
    await expect(descriptionLabel.getByText('23 / 500')).toBeVisible();
    await expect(createButton).toBeEnabled();
    await nameField.fill('N'.repeat(121));
    await expect(nameLabel.getByText('121 / 120')).toBeVisible();
    await expect(createButton).toBeDisabled();
    await expect(nameLabel.getByText('maximum 120 characters')).toBeVisible();
    await expect(nameField).toHaveAttribute('aria-invalid', 'true');
    await descriptionField.fill('D'.repeat(501));
    await expect(descriptionLabel.getByText('501 / 500')).toBeVisible();
    await nameField.fill('My Review Profile');
    await expect(createButton).toBeDisabled();
    await expect(descriptionLabel.getByText('maximum 500 characters')).toBeVisible();
    await descriptionField.fill('Review frontend signals');
    await expect(createButton).toBeEnabled();
    await nameField.fill('   ');
    await expect(createButton).toBeDisabled();
    await nameField.blur();
    await expect(nameLabel.getByText('is required')).toBeVisible();
    await nameField.fill('My Review Profile');
    await expect(nameLabel.getByText('is required')).toHaveCount(0);
    await expect(createButton).toBeEnabled();
    const strategyBounds = await strategy.boundingBox();
    const sizeBounds = await batchSize.boundingBox();
    expect(strategyBounds).not.toBeNull();
    expect(sizeBounds).not.toBeNull();
    expect(Math.abs(strategyBounds.y - sizeBounds.y)).toBeLessThan(2);
    await expect(profileForm.getByRole('searchbox', { name: 'Search programming languages' })).toHaveCSS(
        'box-sizing',
        'border-box',
    );
    await expect(
        page.getByRole('navigation', { name: 'Reviews' }).getByRole('link', { name: 'Profiles' }),
    ).toHaveAttribute('aria-current', 'page');
});

test('offline review form stretches inputs and buttons to card width', async ({ page }) => {
    await ownerSession(page);
    await page.goto('/reviews/viewer');
    const offlineForm = page.getByRole('button', { name: 'View pasted JSON' }).locator('xpath=..');
    await expect(offlineForm).toBeVisible();
    expect(
        await offlineForm.evaluate((form) => {
            const width = form.getBoundingClientRect().width;
            return [...form.querySelectorAll('textarea,button')].every(
                (item) => Math.abs(item.getBoundingClientRect().width - width) < 2,
            );
        }),
    ).toBe(true);
});
