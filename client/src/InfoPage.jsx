import React, { useEffect } from 'react';
import UserMenu from './UserMenu.jsx';
import { Link } from './router.jsx';
import { SITE_NAME } from './siteInfo.js';

// Layout for the footer-linked pages. They're readable whether or not
// you're signed in; the top bar shows your menu or a sign-in link.
function InfoPage({ page, user, onSignOut })
{
  useEffect(() =>
  {
    document.title = `${page.title} · ${SITE_NAME}`;
    return () =>
    {
      document.title = `CS458 - ${SITE_NAME}`;
    };
  }, [page.title]);

  return (
    <>
      <header className="topbar">
        <Link to="/" className="topbar-brand">{SITE_NAME}</Link>
        {user ? (
          <UserMenu user={user} onSignOut={onSignOut} />
        ) : (
          <Link to="/" className="topbar-signin">Sign in</Link>
        )}
      </header>

      <main className="dashboard-main">
        <Link to="/" className="back-link">← Back to {user ? 'search' : 'sign in'}</Link>
        <article className="card info-page">
          <h1 className="info-title">{page.title}</h1>
          {page.body}
        </article>
      </main>
    </>
  );
}

export default InfoPage;
