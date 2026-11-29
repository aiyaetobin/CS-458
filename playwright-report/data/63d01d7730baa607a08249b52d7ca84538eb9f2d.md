# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.js >> clicking search with no parameters tells user to enter them
- Location: tests\dashboard.spec.js:20:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('Alert')
Expected: "meow"
Received: "Enter an ISBN, title, or author to search."
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('Alert') with timeout 5000ms
  - waiting for getByRole('Alert')
    14 × locator resolved to <p role="alert" class="search-error">Enter an ISBN, title, or author to search.</p>
       - unexpected value "Enter an ISBN, title, or author to search."

```

```yaml
- alert: Enter an ISBN, title, or author to search.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.beforeEach('supply test login', async ({ page }) =>
  4  | {
  5  |     await page.route('http://localhost:3000/session', async (route) =>
  6  |     {
  7  |         await route.fulfill({ json: { loggedIn: true, user: { name: "test user" } } });
  8  |     });
  9  | 
  10 |     await page.goto('/');
  11 | 
  12 | });
  13 | 
  14 | test('logged in user can view dashboard', async ({ page }) =>
  15 | {
  16 |     await expect(page.getByText('Welcome, aiya!')).toBeVisible();
  17 |     await expect(page.getByText('Sign in to continue')).not.toBeVisible();
  18 | });
  19 | 
  20 | test('clicking search with no parameters tells user to enter them', async ({ page }) =>
  21 | {
  22 |     await page.getByRole("button", { name: 'Search', exact: true }).click();
> 23 |     await expect(page.getByRole('Alert')).toHaveText('meow');
     |                                           ^ Error: expect(locator).toHaveText(expected) failed
  24 | });
```