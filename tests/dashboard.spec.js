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
    await page.route('http://localhost:3000/session/api/prices?title=The+Hobbit', async (route) => {
        await route.fulfill(fakeOffers);
    })

    await page.getByLabel('Title').fill('The Hobbit');
    await page.getByRole('button', {name: "Search", exact: true}).click();
    await expect()
}); 