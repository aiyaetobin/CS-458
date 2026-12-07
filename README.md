# BOOK-LOOK

A web tool for the Cal Poly Humboldt library. Look up a book by ISBN, title, or author to:

- **Check ownership:** see whether the library already owns it, using the Alma catalog.
- **Compare prices:** see the cheapest current listings on eBay (show 10, 20, or 50).
- **Generate a shelf report:** find the book's Library of Congress call number section and list the 5 least-loaned items the library holds in that section.
- **Save reports:** signed-in users can save reports, view them later, and delete them.

Users sign in with Google.

CS 458 · Team: Aiya E Tobin, Ethan O'Reilly, Munik Klowas

## Tech stack

| Part | Tools |
|---|---|
| Client | React, Vite, Tailwind CSS, `@react-oauth/google` |
| Server | Node.js, Express 5, `express-session`, `google-auth-library` |
| Database | SQLite (`better-sqlite3`), created automatically on first run |
| External APIs | Alma (Ex Libris) SRU and REST, Library of Congress SRU, Open Library, eBay Browse API |
| Tests | Vitest (unit), Playwright (end-to-end) |

## Required to Use

- Node.js 24
- A Google OAuth client ID with `http://localhost:5173` as an authorized JavaScript origin
- An Alma API key with read access to bibs and loans
- An eBay developer app (client ID and client secret)

## Setup

1. Clone the repo:

   ```bash
   git clone https://github.com/aiyaetobin/CS-458.git
   cd CS-458
   ```

2. Install dependencies in all three places:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

3. Create `server/.env` by copying `server/.env.example`, then fill in the values:

   ```
   GOOGLE_CLIENT_ID=your Google OAuth client ID
   SESSION_SECRET=any long random string
   ALMA_API_KEY=your Alma API key
   EBAY_CLIENT_ID=your eBay client ID
   EBAY_CLIENT_SECRET=your eBay client secret
   ```

4. Create `client/.env`:

   ```
   VITE_GOOGLE_CLIENT_ID=your Google OAuth client ID (the same one as the server)
   ```

## Running the app

Run the server and the client in two terminals.

```bash
# Terminal 1: API server on http://localhost:3000
npm run start --prefix server
```

```bash
# Terminal 2: React client on http://localhost:5173
npm run dev --prefix client
```

Then open http://localhost:5173 and sign in.

The SQLite database (`server/database/booklook.db`) is created automatically the first time the server starts.

## Running tests

**Unit tests (Vitest).** The `generateReport` tests call the server's own endpoints, so start the server first:

```bash
npm run start --prefix server   # in another terminal
npm run test:run
```

**End-to-end tests (Playwright).** These start the server and client automatically:

```bash
npx playwright install chromium   # first time only
npm run test:e2e
```


## Main API routes

| Method | Route | What it does |
|---|---|---|
| POST | `/login` | Verify the Google credential and start a session |
| GET | `/session` | Return the current user if signed in |
| POST | `/logout` | End the session |
| GET | `/api/owned/:isbn` | Check whether the library owns the ISBN |
| GET | `/api/prices?isbn=&title=&author=&condition=` | Cheapest eBay listings |
| GET | `/api/report?isbn=` | 5 least-loaned items in the book's call number section |
| GET / POST | `/api/reports` | List or save the user's reports |
| DELETE | `/api/reports/:id` | Delete one of the user's saved reports |
