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

test('edit selection enforces 5-set maximum; removal frees exactly one slot', async ({ page, request }) => {
    await request.get(authOrigin + '/_seed_review_profile');
    await page.goto('/reviews/profiles?profileId=' + savedProfileId);
    const form = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(form.locator('input[name="setIds"]')).toHaveCount(5);
    await form.getByRole('button', { name: 'Signal Sets', exact: true }).click();
    const candidate = form.getByRole('checkbox', { name: /Curated set 06/ });
    await expect(candidate).toBeDisabled();
    await expect(form.getByTestId('review-profile-control-setIds').locator('..')
        .getByText('5 / 5', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await form.getByRole('button', { name: 'Remove Curated set 01 from Signal Sets' }).click();
    await expect(form.locator('input[name="setIds"]')).toHaveCount(4);
    await form.getByRole('button', { name: 'Signal Sets', exact: true }).click();
    await expect(candidate).toBeEnabled();
    await candidate.check();
    await expect(form.locator('input[name="setIds"]')).toHaveCount(5);
    await page.keyboard.press('Escape');

    await form.getByRole('button', { name: 'Save revision' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const calls = (await state(request)).saveCalls;
    expect(calls).toHaveLength(1);
    expect(calls[0].expectedRevision).toBe(1);
    expect(calls[0].config.setIds).toHaveLength(5);
    expect(calls[0].config.setIds).toContain('77777777-7777-4777-8777-000000000006');
    expect(calls[0].config.setIds).not.toContain('77777777-7777-4777-8777-000000000001');
});

test('optional set-directory outage preserves existing selected set IDs when other fields are edited', async ({ page, request }) => {
    await request.get(authOrigin + '/_seed_review_profile');
    await request.get(authOrigin + '/_profile_sets_unavailable');
    await page.goto('/reviews/profiles?profileId=' + savedProfileId);
    const form = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(page.getByRole('alert')).toContainText('Signal Sets are temporarily unavailable');
    await expect(form.getByRole('button', { name: 'Signal Sets', exact: true })).toBeDisabled();
    await expect(form.locator('input[type="hidden"][name="setIds"]')).toHaveCount(5);
    await form.getByRole('button', { name: 'Problem categories', exact: true }).click();
    await form.getByRole('checkbox', { name: 'Performance' }).check();
    await page.keyboard.press('Escape');
    await form.getByRole('button', { name: 'Save revision' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.setIds).toHaveLength(5);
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


test('multiselect labels show the shared live selection counter, not verbose maximum sentences', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const framework = form.getByTestId('review-profile-control-frameworks').locator('..');
    const categories = form.getByTestId('review-profile-control-categories').locator('..');
    const sets = form.getByTestId('review-profile-control-setIds').locator('..');
    await expect(framework.getByText('0 / 5', { exact: true })).toBeVisible();
    await expect(categories.getByText(/0 \/ \d+/)).toBeVisible();
    await expect(sets.getByText('0 / 5', { exact: true })).toBeVisible();
    await expect(form.getByText(/maximum .* selected/i)).toHaveCount(0);
    const input = framework.getByRole('searchbox', { name: 'Search frameworks' });
    await input.fill('react');
    await input.press('Enter');
    await expect(framework.getByText('1 / 5', { exact: true })).toBeVisible();
    await expect(form.getByRole('button', { name: 'Signal Sets', exact: true })).toBeVisible();
});

test('every Review Profile multiselect caps selections at five', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const categories = form.getByTestId('review-profile-control-categories').locator('..');
    const areas = form.getByTestId('review-profile-control-areas').locator('..');
    for (const [field, parent] of [['Problem categories', categories], ['Review areas', areas]]) {
        await form.getByRole('button', { name: field, exact: true }).click();
        const checkboxes = form.getByRole('group', { name: field }).getByRole('checkbox');
        for (let i = 0; i < 5; i++) await checkboxes.nth(i).check();
        await expect(parent.getByText('5 / 5', { exact: true })).toBeVisible();
        await expect(checkboxes.nth(5)).toBeDisabled();
        await page.keyboard.press('Escape');
    }
    const frameworks = form.getByRole('searchbox', { name: 'Search frameworks' });
    for (let i = 0; i < 5; i++) {
        await frameworks.fill('new-framework-' + i);
        await frameworks.press('Enter');
    }
    await expect(form.getByTestId('review-profile-control-frameworks').locator('..')
        .getByText('5 / 5', { exact: true })).toBeVisible();
    await frameworks.fill('sixth-framework');
    await expect(form.getByRole('button', { name: 'Create sixth-framework' })).toHaveCount(0);
    await frameworks.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(5);
});

test('legacy selections above five remain readable and can be reduced without data loss', async ({ page, request }) => {
    await request.get(authOrigin + '/_seed_review_profile_legacy_over_limit');
    await page.goto('/reviews/profiles?profileId=' + savedProfileId);
    const form = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(form.locator('input[type="hidden"][name="setIds"]')).toHaveCount(6);
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(6);
    const sets = form.getByTestId('review-profile-control-setIds').locator('..');
    const frameworks = form.getByTestId('review-profile-control-frameworks').locator('..');
    await expect(sets.getByText('6 / 5', { exact: true })).toBeVisible();
    await expect(frameworks.getByText('6 / 5', { exact: true })).toBeVisible();
    await sets.getByRole('button', { name: 'Remove Curated set 01 from Signal Sets' }).click();
    await frameworks.getByRole('button', { name: 'Remove framework-0 from Frameworks' }).click();
    await expect(sets.getByText('5 / 5', { exact: true })).toBeVisible();
    await expect(frameworks.getByText('5 / 5', { exact: true })).toBeVisible();
    await form.getByRole('button', { name: 'Save revision' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.setIds).toHaveLength(5);
    expect(saved.config.projectContext.frameworks).toHaveLength(5);
});

test('architecture styles use the same inline chip picker, enforce five and persist exact FormData values', { tag: '@smoke' }, async ({ page, request }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    await form.getByRole('textbox', { name: 'Profile name' }).fill('Architecture review');
    const input = form.getByRole('searchbox', { name: 'Search architecture styles' });
    const field = form.getByTestId('review-profile-control-architectureStyles').locator('..');
    await expect(input).toBeVisible();
    await expect(field.getByText('0 / 5', { exact: true })).toBeVisible();
    await expect(form.getByText(/comma-separated|Press Enter or move focus away/i)).toHaveCount(0);

    // Local architectural suggestions need no technology API and support
    // both known entries and user-authored architectural styles.
    await input.fill('micro');
    await expect(form.getByTestId('review-profile-option-architectureStyles-microservices')).toBeVisible();
    await input.press('Enter');
    // Search must remain usable after the first chip is committed.
    await input.fill('hexagonal');
    await input.press('Enter');
    await expect(form.locator('input[type="hidden"][name="architectureStyles"]')).toHaveCount(2);
    await expect(field.getByText('2 / 5', { exact: true })).toBeVisible();

    await input.fill('my-custom-style');
    await input.press('Enter');
    await input.fill('another-style');
    await input.press('Enter');
    await input.fill('last-style');
    await input.press('Enter');
    await expect(field.getByText('5 / 5', { exact: true })).toBeVisible();
    await input.fill('sixth-style');
    await input.press('Enter');
    await expect(form.locator('input[type="hidden"][name="architectureStyles"]')).toHaveCount(5);

    // Architecture supports agnostic as an exclusive choice, but not withheld.
    await input.fill('agnostic');
    await input.press('Enter');
    await expect(form.locator('input[type="hidden"][name="architectureStyles"][value="agnostic"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="architectureStyles"]')).toHaveCount(1);
    await input.fill('WITHHELD');
    await input.press('Enter');
    await expect(form.locator('input[type="hidden"][name="architectureStyles"]')).toHaveCount(1);
    await expect(field.getByText('1 / 5', { exact: true })).toBeVisible();

    await input.fill('event-driven');
    await input.press('Enter');
    await expect(form.locator('input[type="hidden"][name="architectureStyles"][value="event-driven"]')).toHaveCount(1);
    await page.getByRole('button', { name: 'Create profile' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.architectureStyles).toEqual(['event-driven']);
});

test('sampling defaults use the shared single-choice radio dropdown and persist mode and batch size', { tag: '@smoke' }, async ({ page, request }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    await form.getByRole('textbox', { name: 'Profile name' }).fill('Sampling configuration');
    const sampling = form.getByRole('region', { name: 'Signal sampling' });
    const strategy = sampling.getByRole('button', { name: 'Default sampling strategy' });
    const batch = sampling.getByRole('button', { name: 'Default batch size' });
    await expect(sampling.getByRole('combobox')).toHaveCount(0);
    await expect(sampling.locator('input[type="hidden"][name="defaultMode"]')).toHaveValue('');
    await expect(sampling.locator('input[type="hidden"][name="defaultBatchSize"]')).toHaveValue('10');
    await strategy.click();
    await expect(sampling.getByRole('radiogroup', { name: 'Default sampling strategy' })).toBeVisible();
    await sampling.getByTestId('review-profile-option-defaultMode-regression').click();
    await expect(strategy).toHaveAttribute('aria-expanded', 'false');
    await expect(sampling.locator('input[type="hidden"][name="defaultMode"]')).toHaveValue('regression');
    await batch.click();
    await sampling.getByTestId('review-profile-option-defaultBatchSize-30').click();
    await expect(batch).toHaveAttribute('aria-expanded', 'false');
    await expect(sampling.locator('input[type="hidden"][name="defaultBatchSize"]')).toHaveValue('30');
    await page.getByRole('button', { name: 'Create profile' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.defaultMode).toBe('regression');
    expect(saved.config.defaultBatchSize).toBe(30);
});

test('technology creatable multiselect searches the catalog, canonicalizes, and saves custom chips', { tag: '@smoke' }, async ({ page, request }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    await form.getByRole('textbox', { name: 'Profile name' }).fill('Technology choices');
    const search = form.getByRole('searchbox', { name: 'Search frameworks' });
    await expect(search).toBeVisible(); // Editable without first opening a nested search field.
    await expect(form.getByRole('button', { name: 'Frameworks', exact: true })).toHaveCount(0);
    await search.focus();

    await search.fill('rea');
    // Suggestions live in a popup without another textbox: typing continues in
    // the original input before and after the popup appears.
    const frameworkControl = form.getByTestId('review-profile-control-frameworks');
    await expect(frameworkControl.locator('input[type="search"]')).toHaveCount(1);
    const suggestions = form.getByRole('group', { name: 'Frameworks' });
    await expect(suggestions.getByRole('searchbox')).toHaveCount(0);
    await expect(search).toBeFocused();
    const existing = form.getByTestId('review-profile-option-frameworks-react');
    await expect(existing).toBeVisible();
    await search.fill('React');
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="react"]')).toHaveCount(1);

    // Duplicate casing cannot create two distinct chips.
    await search.fill('REACT');
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(1);

    await search.fill('SuperNewFramework');
    await expect(form.getByRole('button', { name: 'Create SuperNewFramework' })).toBeVisible();
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="SuperNewFramework"]')).toHaveCount(1);

    // Moving focus outside commits pending free text without submitting the form.
    await search.fill('AnotherFramework');
    await form.getByRole('textbox', { name: 'Profile name' }).focus();
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="AnotherFramework"]')).toHaveCount(1);
    expect((await state(request)).saveCalls).toHaveLength(0);

    const languages = form.getByRole('searchbox', { name: 'Search programming languages' });
    await expect(languages).toBeVisible();
    await languages.focus();
    await languages.fill('js'); // No API query before 3 characters.
    await languages.press('Enter');
    await expect(form.locator('input[type="hidden"][name="languages"][value="js"]')).toHaveCount(1);
    await languages.fill('discarded');
    await languages.press('Escape');
    await expect(languages).toBeVisible(); // Escape hides suggestions, not the inline input.
    await expect(languages).toHaveAttribute('aria-expanded', 'false');
    await expect(form.locator('input[type="hidden"][name="languages"]')).toHaveCount(1);
    expect((await state(request)).technologyQueryRequests.some((entry) =>
        entry.facet === 'languages' && entry.query === 'js')).toBe(false);

    await page.getByRole('button', { name: 'Create profile' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.projectContext.frameworks).toEqual(['react', 'SuperNewFramework', 'AnotherFramework']);
    expect(saved.config.projectContext.languages).toEqual(['js']);
});

test('technology pin only prevents selection auto-close and resets after outside dismissal', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const input = form.getByRole('searchbox', { name: 'Search frameworks' });
    const pin = form.getByRole('button', { name: 'Keep suggestions open after selection' });

    // Unpinned is the default: Enter creates the chip and hides the dropdown.
    await input.fill('react');
    await expect(pin).toHaveAttribute('aria-pressed', 'false');
    await input.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="react"]')).toHaveCount(1);
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(pin).toHaveCount(0);

    // Pinning keeps the SAME popup open for both an option click and Enter.
    await input.fill('ang');
    await pin.click();
    await expect(pin).toHaveAttribute('aria-pressed', 'true');
    await input.fill('angular');
    const angular = form.getByTestId('review-profile-option-frameworks-angular');
    await expect(angular).toBeVisible();
    // Selecting an option clears the active search, unmounting that option row.
    // Click the row instead of Playwright's .check(), which waits for the removed checkbox.
    await angular.click();
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="angular"]')).toHaveCount(1);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(pin).toHaveAttribute('aria-pressed', 'true');

    await input.fill('CustomPinnedFramework');
    await input.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="CustomPinnedFramework"]')).toHaveCount(1);
    await expect(input).toHaveAttribute('aria-expanded', 'true');

    // A pinned popup still closes normally on outside click, and pin is not persisted.
    await page.mouse.click(8, 8);
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(pin).toHaveCount(0);
    await input.click();
    await expect(pin).toHaveAttribute('aria-pressed', 'false');
    await input.fill('AnotherUnpinnedFramework');
    await input.press('Enter');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="AnotherUnpinnedFramework"]')).toHaveCount(1);

    // Escape also dismisses and clears a newly enabled pin.
    await input.click();
    await pin.click();
    await expect(pin).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await input.click();
    await expect(pin).toHaveAttribute('aria-pressed', 'false');
});

test('technology suggestions display the shared centered SVG loader', { tag: '@smoke' }, async ({ page }) => {
    await page.route((url) => url.pathname === '/api/reviews/technology-options', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        await route.fulfill({ status: 200, json: { options: ['react'] } });
    });
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const input = form.getByRole('searchbox', { name: 'Search frameworks' });
    await input.fill('rea');
    const loading = form.getByRole('status', { name: 'Searching technologies' });
    await expect(loading.locator('svg')).toBeVisible();
    await expect(form.getByTestId('review-profile-option-frameworks-react')).toBeVisible();
    await expect(loading).toHaveCount(0);
});

test('technology editor treats withheld and agnostic as exclusive values', async ({ page, request }) => {
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    await form.getByRole('textbox', { name: 'Profile name' }).fill('Exclusive values');
    const search = form.getByRole('searchbox', { name: 'Search frameworks' });
    await expect(search).toBeVisible(); // Editable without first opening a nested search field.
    await expect(form.getByRole('button', { name: 'Frameworks', exact: true })).toHaveCount(0);
    await search.focus();
    await search.fill('react');
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="react"]')).toHaveCount(1);

    await search.fill('agnostic');
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="agnostic"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(1);

    await search.fill('nextjs');
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="nextjs"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(1);

    await search.fill('WITHHELD');
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="withheld"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(1);

    await page.getByRole('button', { name: 'Create profile' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.projectContext.frameworks).toBe('withheld');
});

test('autocomplete failure does not block saving free-text chips', async ({ page, request }) => {
    await request.get(authOrigin + '/_technology_unavailable');
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    await form.getByRole('textbox', { name: 'Profile name' }).fill('Offline technology');
    const search = form.getByRole('searchbox', { name: 'Search runtime environments' });
    await expect(search).toBeVisible();
    await search.focus();
    await search.fill('custom-runtime');
    await expect(form.getByText('Suggestions unavailable. You can still add your value.')).toBeVisible();
    await search.press('Enter');
    await expect(form.locator('input[type="hidden"][name="runtimes"][value="custom-runtime"]')).toHaveCount(1);
    await page.getByRole('button', { name: 'Create profile' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.projectContext.runtimes).toEqual(['custom-runtime']);
});


test('editing an existing profile preserves withheld as a scalar and agnostic as a single chip', async ({ page, request }) => {
    await request.get(authOrigin + '/_seed_review_profile_withheld');
    await page.goto('/reviews/profiles?profileId=' + savedProfileId);
    const form = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(form.locator('input[type="hidden"][name="languages"][value="withheld"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="agnostic"]')).toHaveCount(1);
    await form.getByRole('button', { name: 'Save revision' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.projectContext.languages).toBe('withheld');
    expect(saved.config.projectContext.frameworks).toEqual(['agnostic']);
});

test('withheld replaces a full technology selection without exceeding the limit', async ({ page, request }) => {
    await request.get(authOrigin + '/_seed_review_profile_full_technology');
    await page.goto('/reviews/profiles?profileId=' + savedProfileId);
    const form = page.locator('form').filter({ has: page.getByRole('textbox', { name: 'Profile name' }) });
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(5);
    await form.getByRole('searchbox', { name: 'Search frameworks' }).focus();
    await expect(form.getByTestId('review-profile-control-frameworks').locator('..')
        .getByText('5 / 5', { exact: true })).toBeVisible();
    const withheld = form.getByRole('checkbox', { name: 'Withheld (do not disclose)' });
    await expect(withheld).toBeEnabled();
    await withheld.check();
    await expect(form.locator('input[type="hidden"][name="frameworks"]')).toHaveCount(1);
    await expect(form.locator('input[type="hidden"][name="frameworks"][value="withheld"]')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await form.getByRole('button', { name: 'Save revision' }).click();
    await expect(page).toHaveURL(/\/reviews\/profiles$/);
    const [saved] = (await state(request)).saveCalls;
    expect(saved.config.projectContext.frameworks).toBe('withheld');
});

test('Review Profile filter, technology, and sampling dropdowns use responsive two-column grids', { tag: '@smoke' }, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/reviews/profiles/create');
    const form = page.locator('form#create-review-profile-form');
    const control = (name) => form.getByTestId('review-profile-control-' + name);
    const position = async (name) => {
        const box = await control(name).boundingBox();
        expect(box, 'Missing dropdown: ' + name).not.toBeNull();
        return box;
    };
    const desktopPairs = [
        ['categories', 'areas'],
        ['setIds', 'architectureStyles'],
        ['languages', 'frameworks'],
        ['runtimes', 'ecosystems'],
        ['tools', 'agentEnvironments'],
        ['defaultMode', 'defaultBatchSize'],
    ];
    for (const [left, right] of desktopPairs) {
        const a = await position(left);
        const b = await position(right);
        expect(b.x, right + ' should be in the right column').toBeGreaterThan(a.x + 40);
        expect(Math.abs(a.y - b.y), left + ' / ' + right + ' should share a row').toBeLessThan(2);
    }

    await page.setViewportSize({ width: 540, height: 820 });
    for (const [first, second] of desktopPairs) {
        const a = await position(first);
        const b = await position(second);
        expect(Math.abs(a.x - b.x), first + ' / ' + second + ' should stack').toBeLessThan(2);
        expect(b.y, second + ' should be below ' + first).toBeGreaterThan(a.y);
    }
});

test('both sampling dropdowns choose their side before first paint without jumping', { tag: '@smoke' }, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 650 });
    await page.goto('/reviews/profiles/create');
    const sampling = page.getByRole('region', { name: 'Signal sampling' });
    await sampling.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

    for (const [name, label] of [
        ['defaultMode', 'Default sampling strategy'],
        ['defaultBatchSize', 'Default batch size'],
    ]) {
        const toggle = sampling.getByRole('button', { name: label, exact: true });
        const { expectedSide, frames } = await toggle.evaluate(async (button) => {
            const root = button.parentElement.parentElement;
            const bounds = root.getBoundingClientRect();
            const below = Math.max(0, window.innerHeight - bounds.bottom - 12);
            const above = Math.max(0, bounds.top - 12);
            const expectedSide = below < 320 && above > below ? 'top' : 'bottom';
            button.click();
            const frames = [];
            await new Promise((resolve) => {
                const capture = () => {
                    const menu = root.querySelector('[data-side]');
                    const field = root.getBoundingClientRect();
                    const rect = menu?.getBoundingClientRect();
                    frames.push({
                        side: menu?.getAttribute('data-side'),
                        menuTop: rect?.top, menuBottom: rect?.bottom,
                        fieldTop: field.top, fieldBottom: field.bottom,
                    });
                    if (frames.length < 3) requestAnimationFrame(capture);
                    else resolve();
                };
                requestAnimationFrame(capture);
            });
            return { expectedSide, frames };
        });
        expect(frames).toHaveLength(3);
        for (const frame of frames) {
            expect(frame.side, name + ' must be positioned before first paint').toBe(expectedSide);
            if (expectedSide === 'top')
                expect(frame.menuBottom, name + ' must stay above its trigger').toBeLessThanOrEqual(frame.fieldTop + 1);
            else
                expect(frame.menuTop, name + ' must stay below its trigger').toBeGreaterThanOrEqual(frame.fieldBottom - 1);
        }
        await page.keyboard.press('Escape');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    }
});
