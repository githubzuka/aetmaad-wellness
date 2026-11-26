import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Global scroll manager.
 *
 * Every route change starts the new page at the very top (hero / banner first)
 * instead of keeping the previous page's scroll offset. The only exception is
 * an in-page anchor such as `/#products` or `/contact#contact-form`, which is
 * handled by the smooth scroller below once the target element exists.
 */

const HEADER_OFFSET = 84;

const scrollWindowTo = (top) => {
  // Some layouts scroll a container instead of the window; handle both.
  const doc = document.scrollingElement || document.documentElement;
  doc.scrollTop = top;
  document.body.scrollTop = top;
  window.scrollTo({ top, left: 0, behavior: 'auto' });
};

const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    // No hash (or a plain page link): land on the top section of the page.
    if (!hash) {
      scrollWindowTo(0);
      return;
    }

    const id = decodeURIComponent(hash.replace('#', ''));
    let cancelled = false;

    const revealTarget = (attempt = 0) => {
      if (cancelled) return;
      const el = document.getElementById(id);

      if (!el) {
        // Page content may still be mounting (API data, images, etc.)
        if (attempt < 12) {
          window.setTimeout(() => revealTarget(attempt + 1), 60);
        } else {
          scrollWindowTo(0);
        }
        return;
      }

      const top = el.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
      window.scrollTo({ top: Math.max(top, 0), left: 0, behavior: 'smooth' });
    };

    // Give the route a frame to render before measuring.
    const raf = window.requestAnimationFrame(() => revealTarget(0));

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [pathname, hash, key]);

  return null;
};

export default ScrollToTop;
