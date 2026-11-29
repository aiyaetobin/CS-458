import React from 'react';
import { Link } from './router.jsx';
import { COURSE, REPO_URL, SITE_NAME, TEAM } from './siteInfo.js';

const COLUMNS = [
  {
    heading: 'Project',
    links: [
      { to: '/', label: 'Home' },
      { to: '/about', label: 'About' },
      { to: '/team', label: 'Our Team' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { to: '/faq', label: 'FAQ' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Use' },
      { to: '/accessibility', label: 'Accessibility' },
    ],
  },
];

const YEAR = new Date().getFullYear();

function Footer()
{
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-block">
          <Link to="/" className="footer-brand">{SITE_NAME}</Link>
          <p className="footer-tagline">
            Helping the library compare prices and spot low-use titles before buying.
          </p>
          <a className="footer-repo" href={REPO_URL} target="_blank" rel="noreferrer">
            View on GitHub
          </a>
        </div>

        <nav className="footer-columns" aria-label="Footer">
          {COLUMNS.map((column) => (
            <div className="footer-column" key={column.heading}>
              <h2 className="footer-heading">{column.heading}</h2>
              <ul className="footer-links">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="footer-bottom">
        <p>© {YEAR} {SITE_NAME} · {COURSE} project</p>
        <p>
          Built by{' '}
          {TEAM.map((name, index) => (
            <React.Fragment key={name}>
              {index > 0 && (index === TEAM.length - 1 ? ', and ' : ', ')}
              <Link to="/team">{name}</Link>
            </React.Fragment>
          ))}
        </p>
      </div>
    </footer>
  );
}

export default Footer;
