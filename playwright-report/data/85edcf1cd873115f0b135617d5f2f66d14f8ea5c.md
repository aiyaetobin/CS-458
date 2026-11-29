# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.js >> logged in user can view dashboard
- Location: tests\dashboard.spec.js:14:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Welcome, aiya!')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Welcome, aiya!') with timeout 5000ms
  - waiting for getByText('Welcome, aiya!')

```

```yaml
- banner:
  - text: BOOK-LOOK
  - button "test user"
- main:
  - heading "Search Book on Ebay for Lowest Price" [level=1]
  - paragraph: Welcome, test user! Search by ISBN, title, or author, and filter by condition.
  - text: ISBN
  - textbox "ISBN":
    - /placeholder: e.g. 9781433502415
  - text: Title
  - textbox "Title":
    - /placeholder: e.g. The Hobbit
  - text: Author
  - textbox "Author":
    - /placeholder: e.g. J.R.R. Tolkien
  - text: Condition
  - combobox "Condition":
    - option "Any" [selected]
    - option "New"
    - option "Used"
  - paragraph: Fill in an ISBN, title, or author.
  - button "Search"
  - heading "Least-used report" [level=2]
  - paragraph: Find the 5 least-loaned items in the section an ISBN would be shelved in.
  - text: ISBN
  - textbox "ISBN":
    - /placeholder: e.g. 9781433502415
  - button "Generate report"
  - paragraph: Results will appear here after you search.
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
> 16 |     await expect(page.getByText('Welcome, aiya!')).toBeVisible();
     |                                                    ^ Error: expect(locator).toBeVisible() failed
  17 |     await expect(page.getByText('Sign in to continue')).not.toBeVisible();
  18 | });
  19 | 
  20 | test('clicking search with no parameters tells user to enter them', async ({ page }) =>
  21 | {
  22 |     await page.getByRole("button", { name: 'Search', exact: true }).click();
  23 |     await expect(page.getByRole('Alert')).toHaveText('meow');
  24 | });
```