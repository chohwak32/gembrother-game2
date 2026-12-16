/** Path based routing for the public information pages (crawlable, one URL per page). */
import type { MouseEvent } from 'react';

export type StaticDocPage = 'about' | 'privacy' | 'terms' | 'contact' | 'guide';

export type SitePage = 'home' | StaticDocPage | 'forgot-password' | 'change-password';

export const STATIC_DOC_PATHS: Record<StaticDocPage, string> = {
  about: '/about',
  privacy: '/privacy',
  terms: '/terms',
  contact: '/contact',
  guide: '/guide',
};

export const STATIC_DOC_ORDER: StaticDocPage[] = ['about', 'guide', 'privacy', 'terms', 'contact'];

const PATH_TO_PAGE: Record<string, StaticDocPage> = {
  '/about': 'about',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/contact': 'contact',
  '/guide': 'guide',
  // Common alternates so an old link still lands on a real page.
  '/privacy-policy': 'privacy',
  '/privacy_policy': 'privacy',
  '/terms-of-use': 'terms',
  '/tos': 'terms',
  '/contact-us': 'contact',
};

/** `/about/`, `/About` and `/about?x=1` all normalise to `/about`. */
export function normalizePath(pathname: string): string {
  const raw = (pathname || '/').split('?')[0].split('#')[0].toLowerCase();
  const stripped = raw.replace(/\/+$/, '');
  return stripped === '' ? '/' : stripped;
}

export function pageFromPath(pathname: string): SitePage {
  return PATH_TO_PAGE[normalizePath(pathname)] ?? 'home';
}

export function pageFromLocation(): SitePage {
  const hash = (window.location.hash || '').replace(/^#/, '');
  if (hash === 'forgot-password') return 'forgot-password';
  if (hash === 'change-password') return 'change-password';
  return pageFromPath(window.location.pathname);
}

export function isStaticDocPage(page: SitePage): page is StaticDocPage {
  return page === 'about' || page === 'privacy' || page === 'terms' || page === 'contact' || page === 'guide';
}

export function pathForPage(page: SitePage): string {
  if (isStaticDocPage(page)) return STATIC_DOC_PATHS[page];
  return '/';
}

/** Push a clean URL and let the app re-read the location. */
export function navigateToPath(path: string): void {
  const target = path.startsWith('/') ? path : `/${path}`;
  if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== target) {
    window.history.pushState(null, '', target);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Jump to a section of the home page from any route.
 * From a static page it first moves back to `/` and then scrolls once the section exists.
 */
export function navigateToSection(sectionId: string): void {
  const onHome = normalizePath(window.location.pathname) === '/';
  if (!onHome) {
    window.history.pushState(null, '', sectionId ? `/#${sectionId}` : '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
  } else if (sectionId && window.location.hash !== `#${sectionId}`) {
    window.history.replaceState(null, '', `#${sectionId}`);
  } else if (!sectionId && (window.location.hash || window.location.pathname !== '/')) {
    window.history.replaceState(null, '', '/');
  }

  if (!sectionId) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  let attempts = 0;
  const scrollToTarget = () => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    attempts += 1;
    if (attempts < 20) window.setTimeout(scrollToTarget, 60);
  };
  scrollToTarget();
}

/** Anchor props that keep the section links crawlable but navigate without a full reload. */
export function sectionLinkProps(sectionId: string) {
  return {
    href: sectionId ? `/#${sectionId}` : '/',
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      navigateToSection(sectionId);
    },
  };
}

/** Anchor props for the information pages: real href for crawlers, SPA navigation for people. */
export function pageLinkProps(page: StaticDocPage) {
  return {
    href: STATIC_DOC_PATHS[page],
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      navigateToPath(STATIC_DOC_PATHS[page]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  };
}
