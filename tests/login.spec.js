import { test, expect } from '@playwright/test';

test('logged-out visitor sees the login page', async ({ page }) =>
{
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'BOOK-LOOK' })).toBeVisible();
    await expect(page.getByText('Sign in to continue')).toBeVisible();
});

