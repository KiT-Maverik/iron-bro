import { test, expect } from '@playwright/test';

test('dev MSW serves review settings without an available backend', async ({ page }) => {
    await page.goto('/reviews/security');
    const retention = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Automatic review anonymization' }),
    });
    const safeguards = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Finding submission safeguards' }),
    });
    await expect(retention.getByRole('combobox', { name: 'Anonymize closed reviews after' })).toBeDisabled();
    await expect(safeguards.getByRole('group', { name: 'Finding category safeguards' })).toBeVisible();
    await expect(page.getByText('Could not load anonymization settings. Try again later.')).toHaveCount(0);
});

test('dev MSW retains changed review settings between page reloads', async ({ page }) => {
    await page.goto('/reviews/security');
    const retention = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Automatic review anonymization' }),
    });
    await retention.getByRole('button', { name: 'Unlock' }).click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    const delay = retention.getByRole('combobox', { name: 'Anonymize closed reviews after' });
    await delay.selectOption('168');
    await expect(retention.getByText('Anonymization settings updated')).toBeVisible();
    await page.reload();
    await expect(delay).toHaveValue('168');
});

test('dev MSW permits safeguards Apply after scoped confirmation', async ({ page }) => {
    await page.goto('/reviews/security');
    const card = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Finding submission safeguards' }),
    });
    const category = card.getByRole('switch', { name: 'CDQ Code Quality' });
    await expect(category).not.toBeChecked();
    for (const candidate of await card.getByRole('group', { name: 'Finding category safeguards' }).getByRole('switch').all())
        await expect(candidate).toBeDisabled();
    await expect(card.getByRole('button', { name: 'Apply' })).toBeDisabled();

    await card.getByRole('button', { name: 'Unlock' }).click();
    const modal = page.getByRole('dialog', { name: 'Enable Superuser Mode' });
    await expect(modal.getByRole('switch', { name: 'Change submission safeguards' })).toBeChecked();
    await modal.getByRole('button', { name: 'Send Confirmation Code' }).click();
    await modal.getByLabel('Enter confirmation code sent to your email').fill('12345678');
    await modal.getByRole('button', { name: 'Enable for 5 minutes' }).click();
    await expect(modal).not.toBeVisible();
    await expect(category).toBeEnabled();
    await category.check();
    await card.getByRole('button', { name: 'Apply' }).click();
    await expect(card.getByText('Safeguards updated')).toBeVisible();

    await page.reload();
    await expect(category).toBeChecked();
});
