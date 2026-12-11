import { expect, test } from '@playwright/test';

const authOrigin = 'http://127.0.0.1:41235';
const siteOrigin = 'http://127.0.0.1:3101';
const ownerToken = 'ibh_' + 'a'.repeat(43);
const savedProfileId = '55555555-5555-4555-8555-555555555555';

test.beforeEach(async ({ page, request }) => {
    await request.get(authOrigin + '/_reset');
    // Match the account suite: suppress the unrelated first-visit Reverse Captcha greeting.
    await page.addInitScript(() => {
        try {
            window.localStorage.setItem('iron-bro:reverse-captcha:greeted:v1', 'true');
        } catch {
            // The test must still exercise owner pages when storage is restricted.
        }
    });
    await page.context().addCookies([
        { name: 'ironbro_meatbag_session', value: ownerToken, url: siteOrigin },
    ]);
});
async function state(request) {
    return (await request.get(authOrigin + '/_profile_stats')).json();
}

test('entire select control and option rows toggle, stay open, and chip removal has no outline flash', async ({ page }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const control = form.getByTestId('review-profile-control-categories');
    const toggle = form.getByRole('button', { name: 'Problem categories', exact: true });

    // A click on empty input space, not only the "Any category" button, opens the dropdown.
    await control.click({ position: { x: 8, y: 12 } });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const row = form.getByTestId('review-profile-option-categories-SEC');
    await expect(row).toBeVisible();

    // Click the middle of the option row rather than the tiny native checkbox.
    await row.click();
    await expect(form.locator('input[type="hidden"][name="categories"][value="SEC"]')).toHaveCount(1);
    await expect(row).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Clicking the same option again must deselect it without closing the menu.
    await row.click();
    await expect(form.locator('input[type="hidden"][name="categories"][value="SEC"]')).toHaveCount(0);
    await expect(row).toBeVisible();
    await row.getByText('Security', { exact: true }).click();
    await expect(form.locator('input[type="hidden"][name="categories"][value="SEC"]')).toHaveCount(1);
    await expect(row).toBeVisible();

    await page.keyboard.press('Escape');
    const remove = form.getByRole('button', { name: 'Remove Security from Problem categories' });
    await remove.focus();
    // Keyboard focus is on the chip button only; the control itself must not flash a ring.
    await expect(control).toHaveCSS('outline-style', 'none');
    await remove.click();
    await expect(control).toHaveCSS('outline-style', 'none');
    await expect(form.locator('input[type="hidden"][name="categories"]')).toHaveCount(0);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('clicking a selected chip label never toggles its dropdown', async ({ page }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const control = form.getByTestId('review-profile-control-categories');
    const toggle = form.getByRole('button', { name: 'Problem categories', exact: true });

    await toggle.click();
    await form.getByRole('checkbox', { name: 'Security' }).check();
    const chip = control.getByText('Security', { exact: true }).locator('..');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Clicking a chip while the menu is open must leave it open.
    await chip.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(control.getByText('Security', { exact: true })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await chip.getByText('Security', { exact: true }).click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    // The remove button alone deletes the selection; the remaining control opens the menu.
    await chip.getByRole('button', { name: 'Remove Security from Problem categories' }).click();
    await expect(control.getByText('Security', { exact: true })).toHaveCount(0);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await control.click({ position: { x: 8, y: 12 } });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

test('wrapped chip keeps the remove button full height and separates hover feedback', async ({ page }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const control = form.getByTestId('review-profile-control-categories');
    await form.getByRole('button', { name: 'Problem categories', exact: true }).click();
    await form.getByRole('checkbox', { name: 'Security' }).check();
    await page.keyboard.press('Escape');

    const chipLabel = control.getByText('Security', { exact: true });
    const chip = chipLabel.locator('..');
    const remove = chip.getByRole('button', { name: 'Remove Security from Problem categories' });
    // Force the label to wrap without depending on the sidebar or viewport width.
    await chipLabel.evaluate((node) => { node.style.width = '28px'; });
    const bounds = await chip.evaluate((element) => ({
        chipHeight: element.getBoundingClientRect().height,
        labelHeight: element.firstElementChild.getBoundingClientRect().height,
        buttonHeight: element.querySelector('button').getBoundingClientRect().height,
    }));
    expect(bounds.labelHeight).toBeGreaterThan(40);
    expect(Math.abs(bounds.chipHeight - bounds.buttonHeight)).toBeLessThanOrEqual(2);

    // Hover the chip label rather than its center: a wrapped label shifts the
    // center onto the remove button, which correctly has a different hover color.
    await chipLabel.hover();
    await expect(chip).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(chipLabel).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(control).toHaveCSS('background-color', 'rgb(10, 18, 21)');
    await expect(remove).toHaveCSS('background-color', 'rgb(60, 93, 67)');
    await remove.hover();
    await expect(remove).toHaveCSS('background-color', 'rgb(82, 119, 77)');

    const arrow = form.getByRole('button', { name: 'Problem categories', exact: true });
    await expect(arrow).toHaveCSS('padding-left', '4px');
    await expect(arrow).toHaveCSS('padding-right', '4px');
    await expect(arrow).toHaveCSS('border-left-width', '0px');
    await arrow.hover();
    await expect(control).toHaveCSS('background-color', 'rgb(18, 32, 27)');
    await arrow.click();
    await expect(arrow).toHaveAttribute('aria-expanded', 'true');
});

test('real Chromium multi-select supports OR selections, search Enter, Escape, chip removal, and one save', async ({ page, request }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    await form.getByRole('textbox', { name: 'Profile name' }).fill('Frontend and security');

    const category = form.getByRole('button', { name: 'Problem categories', exact: true });
    await category.click();
    await form.getByRole('checkbox', { name: 'Security' }).check();
    const search = form.getByRole('searchbox', { name: 'Search problem categories' });
    await search.fill('engineering');
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="categories"]')).toHaveCount(2);
    await expect(form.locator('input[type="hidden"][name="categories"][value="SEC"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="categories"][value="AIE"]')).toHaveCount(1);
    expect((await state(request)).saveCalls).toHaveLength(0);
    await page.keyboard.press('Escape');
    await expect(search).toHaveCount(0);
    await expect(category).toBeFocused();

    // Chip removal must update the wire payload without changing other categories.
    await form.getByRole('button', { name: 'Remove Security from Problem categories' }).click();
    await expect(form.locator('input[type="hidden"][name="categories"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="categories"][value="AIE"]')).toHaveCount(1);

    const area = form.getByRole('button', { name: 'Review areas', exact: true });
    await area.click();
    await form.getByRole('checkbox', { name: 'Frontend', exact: true }).check();
    await form.getByRole('checkbox', { name: 'Backend', exact: true }).check();
    await expect(form.locator('input[type="hidden"][name="areas"]')).toHaveCount(2);
    await page.mouse.click(10, 10);
    await expect(form.getByRole('searchbox', { name: 'Search review areas' })).toHaveCount(0);

    const sets = form.getByRole('button', { name: 'Signal Sets', exact: true });
    await sets.click();
    await form.getByRole('checkbox', { name: /Curated set 01/ }).check();
    await page.keyboard.press('Escape');
    await expect(form.locator('input[type="hidden"][name="setIds"]')).toHaveCount(1);

    await page.getByRole('button', { name: 'Create profile' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    await expect.poll(async () => (await state(request)).saveCalls.length).toBe(1);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.name).toBe('Frontend and security');
    expect(saved.config.categories).toEqual(['AIE']);
    expect(saved.config.areas).toEqual(['frontend', 'backend']);
    expect(saved.config.setIds).toEqual(['77777777-7777-4777-8777-000000000001']);
});

test('edit selection enforces 50-set maximum; removal frees exactly one slot', async ({ page, request }) => {
    await request.get(authOrigin + '/_seed_review_profile');
    await page.goto('/reviews/profiles?profileId=' + savedProfileId);
    const form = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(form.locator('input[name="setIds"]')).toHaveCount(50);
    await form.getByRole('button', { name: 'Signal Sets', exact: true }).click();
    const candidate = form.getByRole('checkbox', { name: /Curated set 51/ });
    await expect(candidate).toBeDisabled();
    await expect(form.getByRole('status')).toContainText('50 of 50 maximum signal sets selected');
    await page.keyboard.press('Escape');
    await form.getByRole('button', { name: 'Remove Curated set 01 from Signal Sets' }).click();
    await expect(form.locator('input[name="setIds"]')).toHaveCount(49);
    await form.getByRole('button', { name: 'Signal Sets', exact: true }).click();
    await expect(candidate).toBeEnabled();
    await candidate.check();
    await expect(form.locator('input[name="setIds"]')).toHaveCount(50);
    await page.keyboard.press('Escape');

    await form.getByRole('button', { name: 'Save revision' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const calls = (await state(request)).saveCalls;
    expect(calls).toHaveLength(1);
    expect(calls[0].expectedRevision).toBe(1);
    expect(calls[0].config.setIds).toHaveLength(50);
    expect(calls[0].config.setIds).toContain('77777777-7777-4777-8777-000000000051');
    expect(calls[0].config.setIds).not.toContain('77777777-7777-4777-8777-000000000001');
});

test('optional set-directory outage preserves existing selected set IDs when other fields are edited', async ({ page, request }) => {
    await request.get(authOrigin + '/_seed_review_profile');
    await request.get(authOrigin + '/_profile_sets_unavailable');
    await page.goto('/reviews/profiles?profileId=' + savedProfileId);
    const form = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(page.getByRole('alert')).toContainText('Signal Sets are temporarily unavailable');
    await expect(form.getByRole('button', { name: 'Signal Sets', exact: true })).toBeDisabled();
    await expect(form.locator('input[type="hidden"][name="setIds"]')).toHaveCount(50);
    await form.getByRole('button', { name: 'Problem categories', exact: true }).click();
    await form.getByRole('checkbox', { name: 'Performance' }).check();
    await page.keyboard.press('Escape');
    await form.getByRole('button', { name: 'Save revision' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.setIds).toHaveLength(50);
    expect(saved.config.categories).toContain('SEC');
    expect(saved.config.categories).toContain('PRF');
});

test('unavailable set directory does not block category-only creation or erase selected categories', async ({ page, request }) => {
    await request.get(authOrigin + '/_profile_sets_unavailable');
    await page.goto('/reviews/profiles/create');
    await expect(page.getByRole('alert')).toContainText('You can still create a profile');
    const form = page.locator('form#create-review-profile-form');
    await expect(form.getByRole('button', { name: 'Signal Sets', exact: true })).toBeDisabled();
    await form.getByRole('textbox', { name: 'Profile name' }).fill('Category only');
    await form.getByRole('button', { name: 'Problem categories', exact: true }).click();
    await form.getByRole('checkbox', { name: 'Security' }).check();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Create profile' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const calls = (await state(request)).saveCalls;
    expect(calls).toHaveLength(1);
    expect(calls[0].config.categories).toEqual(['SEC']);
    expect(calls[0].config.setIds).toBeUndefined();
});
