/** What one repo tells the shared e2e setup about its built site (see tests/e2e/site.config.ts). */
export interface Site {
  /** Display name. Also picks the preview port, so two repos never share one. */
  name: string;
  /** Built site folder, relative to the package root (`dist`, `apps/web/dist`, `public`). */
  dir: string;
  /** URL path the site is served under, with leading and trailing slash ('/' for a root site). */
  base: string;
  /** The site has the shared cookie bar and GA4 (default true). */
  analytics?: boolean;
  /** Third-party hosts pages may load without consent (regular expressions on the URL). */
  allowExternal?: RegExp[];
  /**
   * Problem lines to leave out of the "no console errors" checks (regular expressions on lines like
   * "console: ..." or "exception: ..."). Each entry needs a comment: a known bug to fix, or noise
   * that is not the site's.
   */
  ignore?: RegExp[];
  /** Pages to open: paths relative to the base. Default: every page in the build, up to maxPages. */
  pages?: string[];
  /** Most built pages to open (default 24, spread evenly, the home page always included). */
  maxPages?: number;
  /**
   * axe-core on the home page and the 404 page (default true). `known` lists violations that exist
   * today as "rule: selector" lines, copied from a failing run; anything new fails. Each one is a
   * to-do for the owner, not a rule.
   */
  axe?: boolean | { known: string[] };
  /**
   * Checks that fail today, each with the reason: 'head', 'icons', 'cookie-bar', 'not-found',
   * 'phone-home', 'phone-404'. They are expected to fail; when one is fixed the suite asks for
   * the line to be removed. Each one is a to-do for the owner.
   */
  knownIssues?: Record<string, string>;
}

/** Fixes the base to have a leading and a trailing slash (a Pages variable may have neither). */
export const defineSite = (site: Site): Site => ({
  ...site,
  base: `/${site.base.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/'),
});
