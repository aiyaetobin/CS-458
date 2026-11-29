import React, { useEffect, useState } from 'react';

// Tiny client-side router: pages live at real paths (/about, /privacy, ...)
// and switch without a full reload. Vite's dev server serves index.html for
// any path, so refreshing on /about works too.

const NAVIGATE_EVENT = 'app:navigate';

export function navigate(path)
{
  if (path === window.location.pathname)
  {
    return;
  }
  window.history.pushState({}, '', path);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
  window.scrollTo(0, 0);
}

// returns the current path and re-renders when it changes (links or back/forward)
export function usePath()
{
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() =>
  {
    const update = () => setPath(window.location.pathname);
    window.addEventListener('popstate', update);
    window.addEventListener(NAVIGATE_EVENT, update);
    return () =>
    {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAVIGATE_EVENT, update);
    };
  }, []);

  return path;
}

// a normal <a href> so it works with middle-click / open in new tab,
// but a plain left click navigates in-app instead of reloading
export function Link({ to, children, ...props })
{
  const handleClick = (event) =>
  {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
