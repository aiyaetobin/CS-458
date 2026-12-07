import { test, expect } from '@playwright/test';


const fakeOffers = [
    {
        title: 'The Hobbit - Paperback',
        link: 'https://www.example.com/listing/1',
        condition: 'Used',
        price: 8.5,
        shipping: 4,
        total: 12.5,
    },
    {
        title: 'The Hobbit - Hardcover',
        link: 'https://www.example.com/listing/2',
        condition: 'New',
        price: 18.99,
        shipping: 0,
        total: 18.99,
    },
];

test.beforeEach('supply test login', async ({ page }) =>
{
    await page.route('http://localhost:3000/session', async (route) =>
    {
        await route.fulfill({ json: { loggedIn: true, user: { name: "test user" } } });
    });

    await page.goto('/');

});

test('logged in user can view dashboard', async ({ page }) =>
{
    await expect(page.getByText('Welcome, test user!')).toBeVisible();
    await expect(page.getByText('Sign in to continue')).not.toBeVisible();
});

test('clicking search with no parameters tells user to enter them', async ({ page }) =>
{
    await page.getByRole("button", { name: 'Search', exact: true }).click();
    await expect(page.getByRole('Alert')).toHaveText('Enter an ISBN, title, or author to search.');
});

test('request to /api/prices returns the expected offers', async ({ page }) =>
{
    // answer the price search with fake offers instead of calling eBay
    let requestedUrl = null;
    await page.route('http://localhost:3000/api/prices?*', async (route) =>
    {
        requestedUrl = new URL(route.request().url());
        await route.fulfill({ json: { count: fakeOffers.length, offers: fakeOffers } });
    });

    await page.getByLabel('Title').fill('The Hobbit');
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    // the dashboard sent the title the user typed
    await expect(page.getByRole('heading', { name: 'eBay prices' })).toBeVisible();
    expect(requestedUrl.searchParams.get('title')).toBe('The Hobbit');

    // one table row per fake offer, cheapest first
    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(2);

    const firstRow = rows.nth(0);
    await expect(firstRow.getByRole('link', { name: 'The Hobbit - Paperback' }))
        .toHaveAttribute('href', 'https://www.example.com/listing/1');
    await expect(firstRow).toContainText('Used');
    await expect(firstRow).toContainText('$8.50');
    await expect(firstRow).toContainText('$4.00');
    await expect(firstRow).toContainText('$12.50');

    const secondRow = rows.nth(1);
    await expect(secondRow.getByRole('link', { name: 'The Hobbit - Hardcover' }))
        .toHaveAttribute('href', 'https://www.example.com/listing/2');
    await expect(secondRow).toContainText('New');
    await expect(secondRow).toContainText('$18.99');
    await expect(secondRow).toContainText('$0.00');
}); 

const priceIsbn = (page) => page.locator('#ISBN');

test('searching an ISBN the library owns shows the owned badge', async ({ page }) =>
{
    // fake eBay results; the ownership check goes to the real library catalog
    await page.route('http://localhost:3000/api/prices?*', async (route) =>
    {
        await route.fulfill({ json: { count: fakeOffers.length, offers: fakeOffers } });
    });

    await priceIsbn(page).fill('9780765376671');
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'eBay prices' })).toBeVisible();
    await expect(page.getByText("Already in the library's collection")).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("Not in the library's collection")).not.toBeVisible();
});

test('searching an ISBN the library does not own shows the not-owned badge', async ({ page }) =>
{
    await page.route('http://localhost:3000/api/prices?*', async (route) =>
    {
        await route.fulfill({ json: { count: fakeOffers.length, offers: fakeOffers } });
    });
    await page.route('http://localhost:3000/api/owned/*', async (route) =>
    {
        await route.fulfill({ json: { isbn: '9780000000002', owned: false, numberOfRecords: 0 } });
    });

    await priceIsbn(page).fill('9780000000002');
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    await expect(page.getByText("Not in the library's collection")).toBeVisible();
    await expect(page.getByText("Already in the library's collection")).not.toBeVisible();
});

const fakeReportItems = [
    { isbn: '9781433502415', title: 'Bible studies for beginners /', author: 'Smith, John', loanCount: 0 },
    { isbn: '9781433502415', title: 'A guide to the Psalms :', author: 'Doe, Jane', loanCount: 1 },
    { isbn: '9781433502415', title: 'Readings in Genesis', author: 'Lee, Ann', loanCount: 3 },
];

// fake the report endpoint so no real catalog calls are made
async function fakeReport(page, body, status = 200)
{
    await page.route('http://localhost:3000/api/report?*', async (route) =>
    {
        await route.fulfill({ status, json: body });
    });
}

async function generateReport(page, isbn)
{
    await page.locator('#report-isbn').fill(isbn);
    await page.getByRole('button', { name: 'Generate report' }).click();
}

test('generating a report shows the least-used items', async ({ page }) =>
{
    await fakeReport(page, { items: fakeReportItems });
    await generateReport(page, '9781433502415');

    await expect(page.getByRole('heading', { name: 'Least-used items' })).toBeVisible();
    await expect(page.getByText('3 least-loaned items in the section 9781433502415 would go in.')).toBeVisible();

    const rows = page.locator('.report-card tbody tr');
    await expect(rows).toHaveCount(3);

    // trailing catalog punctuation like " /" is removed from titles
    await expect(rows.nth(0)).toContainText('Bible studies for beginners');
    await expect(rows.nth(0)).not.toContainText('beginners /');
    await expect(rows.nth(0)).toContainText('Smith, John · ISBN 9781433502415');
    await expect(rows.nth(0).locator('td.numeric')).toHaveText('0');
});

test('a report with no items says nothing was found', async ({ page }) =>
{
    await fakeReport(page, { items: [] });
    await generateReport(page, '9781433502415');

    await expect(page.getByText('No items found in the same section as 9781433502415.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save report' })).not.toBeVisible();
});

test('generating a report with no ISBN asks for one', async ({ page }) =>
{
    await page.getByRole('button', { name: 'Generate report' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter an ISBN to generate a report.');
});

test('a generated report can be saved', async ({ page }) =>
{
    await fakeReport(page, { items: fakeReportItems });
    await page.route('http://localhost:3000/api/reports', async (route) =>
    {
        await route.fulfill({ status: 201, json: { message: 'report saved successfully', reportId: 1 } });
    });

    await generateReport(page, '9781433502415');
    await page.getByRole('button', { name: 'Save report' }).click();

    await expect(page.getByRole('button', { name: 'Saved ✓' })).toBeDisabled();
    await expect(page.getByText('Added to your')).toBeVisible();
});