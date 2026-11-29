import React from 'react';
import { Link } from './router.jsx';
import { COURSE, REPO_URL, SITE_NAME, TEAM } from './siteInfo.js';

// Content for the pages linked from the footer, keyed by URL path.
// To add a page: add an entry here and a link in Footer.jsx.

const ISSUES_URL = `${REPO_URL}/issues`;

export const PAGES = {
  '/about': {
    title: 'About',
    body: (
      <>
        <p>
          {SITE_NAME} is a tool for library staff deciding whether to buy a book. Search
          by ISBN, title, or author and it brings together three answers in one place:
        </p>
        <ul>
          <li><strong>Do we already own it?</strong> The ISBN is checked against the library catalog.</li>
          <li><strong>What does it cost?</strong> Current eBay listings, sorted cheapest first, with shipping when it's known.</li>
          <li><strong>What's on the shelf next to it?</strong> A report of the five least-borrowed books in the same Library of Congress class, so low-use titles are easy to spot.</li>
        </ul>
        <p>
          Reports can be saved to your account to look back on later.
        </p>
        <h2>Data sources</h2>
        <p>
          Catalog and loan data come from Alma (Ex Libris). Call numbers come from the
          Library of Congress, ISBN lookups from Open Library, and prices from the eBay
          Browse API.
        </p>
        <p>
          {SITE_NAME} was built as a {COURSE} project. Meet the people behind it on
          the <Link to="/team">team page</Link>.
        </p>
      </>
    ),
  },

  '/team': {
    title: 'Our Team',
    body: (
      <>
        <p>{SITE_NAME} was designed and built by a {COURSE} student team:</p>
        <ul className="team-list">
          {TEAM.map((name) => (
            <li className="team-member" key={name}>
              <span className="team-avatar" aria-hidden="true">
                {name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
              </span>
              <span className="team-name">{name}</span>
            </li>
          ))}
        </ul>
        <p>
          The source code is on <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>.
        </p>
      </>
    ),
  },

  '/faq': {
    title: 'Frequently Asked Questions',
    body: (
      <>
        <h2>Why do I have to sign in with Google?</h2>
        <p>
          Signing in lets {SITE_NAME} save reports to your account. We only use your name
          and email from Google. See the <Link to="/privacy">privacy policy</Link>.
        </p>
        <h2>Which ISBN formats work?</h2>
        <p>
          Both ISBN-10 and ISBN-13. Hyphens and spaces are fine, they're removed
          automatically.
        </p>
        <h2>Why are some prices "Unknown"?</h2>
        <p>
          Some eBay listings don't include a price or shipping cost. Those listings are
          shown at the bottom of the results instead of being counted as free.
        </p>
        <h2>How is the least-used report made?</h2>
        <p>
          We look up the book's Library of Congress call number, find books in the
          library's catalog with the same classification, and rank them by how many
          times they've been checked out.
        </p>
        <h2>A search failed. What should I do?</h2>
        <p>
          The catalog or eBay may be slow or temporarily unavailable. Wait a moment and try
          again. If it keeps happening, <Link to="/contact">let us know</Link>.
        </p>
      </>
    ),
  },

  '/contact': {
    title: 'Contact',
    body: (
      <>
        <p>
          Found a bug, have a question, or want to suggest a feature? The best way to
          reach the team is to open an issue on our GitHub repository.
        </p>
        <p>
          <a className="page-button" href={ISSUES_URL} target="_blank" rel="noreferrer">
            Open an issue on GitHub
          </a>
        </p>
        <p>
          When reporting a problem, include the ISBN or search you used and what you
          expected to happen. It helps us track it down faster.
        </p>
      </>
    ),
  },

  '/privacy': {
    title: 'Privacy Policy',
    body: (
      <>
        <p className="page-meta">This policy describes how {SITE_NAME} handles your information.</p>
        <h2>What we collect</h2>
        <ul>
          <li><strong>Account details:</strong> when you sign in with Google we store your name, email address, and Google account ID.</li>
          <li><strong>Saved reports:</strong> the ISBN you searched and the report contents, when you choose to save one.</li>
          <li><strong>Session cookie:</strong> a cookie that keeps you signed in until you sign out.</li>
        </ul>
        <h2>How it's used</h2>
        <p>
          Your information is used only to sign you in and show you your saved reports.
          We don't sell it, share it with advertisers, or use it for tracking.
        </p>
        <h2>Third-party services</h2>
        <p>
          Searches are sent to Alma, the Library of Congress, Open Library, and eBay to
          get results. Only the search terms are sent, not your account details. Signing
          in is handled by Google under Google's own privacy policy.
        </p>
        <h2>Questions</h2>
        <p>
          Reach us through the <Link to="/contact">contact page</Link>.
        </p>
      </>
    ),
  },

  '/terms': {
    title: 'Terms of Use',
    body: (
      <>
        <p>
          {SITE_NAME} is a student project built for {COURSE}. By using it you agree to
          the following:
        </p>
        <ul>
          <li>Use it for its intended purpose: researching book purchases for the library.</li>
          <li>Don't try to overload the service or access other people's accounts or data.</li>
          <li>
            Prices, availability, and loan data come from third parties and may be out of
            date or incomplete. Check details with the seller before buying.
          </li>
          <li>
            The service is provided as-is, without guarantees of uptime or accuracy, and
            may change or go offline at any time.
          </li>
        </ul>
        <p>
          Listings link to eBay, which has its own terms. {SITE_NAME} isn't affiliated
          with eBay, Google, Ex Libris, or the Library of Congress.
        </p>
      </>
    ),
  },

  '/accessibility': {
    title: 'Accessibility',
    body: (
      <>
        <p>
          We want {SITE_NAME} to be usable by everyone. The site aims to follow the Web
          Content Accessibility Guidelines (WCAG) 2.1 at level AA.
        </p>
        <h2>What we've done</h2>
        <ul>
          <li>Every form field has a visible label.</li>
          <li>The whole site can be used with a keyboard, with a visible focus outline.</li>
          <li>Text and controls meet color-contrast guidelines.</li>
          <li>Errors and loading states are announced to screen readers.</li>
          <li>Tables scroll on small screens instead of breaking the page layout.</li>
        </ul>
        <h2>Report a problem</h2>
        <p>
          If something is hard to use with your setup, please <Link to="/contact">tell us</Link> and
          we'll work on a fix.
        </p>
      </>
    ),
  },
};
