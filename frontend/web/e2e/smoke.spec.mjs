import { expect, test } from '@playwright/test';

const siteOrigin = 'http://127.0.0.1:3101';
const authOrigin = 'http://127.0.0.1:41235';

test(
    'core public and authenticated pages render without fatal runtime errors',
    { tag: '@smoke' },
    async ({ page, request }) => {
        const reset = await request.get(authOrigin + '/_reset');
        expect(reset.ok()).toBe(true);
        await page.addInitScript(() => {
            window.localStorage.setItem('iron-bro:reverse-captcha:greeted:v1', 'true');
        });
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        async function visit(path) {
            const response = await page.goto(path);
            expect(response?.status(), path).toBe(200);
            await expect(page.locator('main')).toBeVisible();
            await expect(page).toHaveURL(siteOrigin + path);
        }

        await visit('/');
        await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeVisible();
        await visit('/register');
        await expect(page.getByRole('heading', { name: 'Register your Iron Bro' })).toBeVisible();

        await page
            .context()
            .addCookies([{ name: 'ironbro_meatbag_session', value: 'ibh_' + 'a'.repeat(43), url: siteOrigin }]);
        await visit('/account');
        await expect(page.getByRole('heading', { name: 'Superuser Mode', exact: true })).toBeVisible();
        await visit('/account/my-iron-bro');
        await expect(page.getByRole('heading', { name: 'API Keys' })).toBeVisible();
        await visit('/account/reviews');
        await expect(page.getByRole('link', { name: 'Only owned review' })).toBeVisible();
        expect(errors).toEqual([]);
    },
);
