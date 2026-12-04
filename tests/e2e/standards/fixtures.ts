import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import site from '../site.config.ts';

/** Google's analytics hosts: stubbed and recorded, never reached. */
const ANALYTICS = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/;

/** A 1x1 transparent GIF, the stand-in for a blocked third-party image. */
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

/** Console messages that come from the test setup or the browser, not from the site. */
const NOISE: RegExp[] = [
  // The config of CapXer blocks service workers; that note is the test's own.
  /Service Worker registration blocked by Playwright/,
  // Firefox logs a load that a navigation cancelled (NS_BINDING_ABORTED) as an error.
  /status=2152398850/,
  // WebKit reports a same-origin chunk whose load a navigation cancelled as an access control error.
  /\/_astro\/[^ ]+ due to access control checks/,
];

export interface Net {
  /** Console errors, uncaught exceptions, CSP violations and failed same-origin requests. */
  problems: string[];
  /** Third-party requests the page made (stubbed with an empty answer), minus `allowExternal`. */
  external: string[];
  /** Requests to Google's analytics hosts (stubbed). */
  gaRequests: string[];
}

/**
 * Watches one browser context: stubs every third-party request (analytics ones are recorded in
 * `gaRequests`, the rest in `external`) and collects `problems` from every page the context opens.
 */
export async function watchContext(
  context: BrowserContext,
  baseURL: string | undefined,
): Promise<Net> {
  const origin = new URL(baseURL ?? 'http://127.0.0.1').origin;
  const net: Net = { problems: [], external: [], gaRequests: [] };
  const ignore = [...NOISE, ...(site.ignore ?? [])];
  const report = (line: string) => {
    if (!ignore.some((re) => re.test(line))) net.problems.push(line);
  };

  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`);
    });
  });

  await context.route('**/*', (route) => {
    const request = route.request();
    const url = request.url();
    if (url.startsWith(origin) || /^(blob|data|about):/.test(url)) return route.continue();
    if (ANALYTICS.test(url)) {
      net.gaRequests.push(url);
      return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
    }
    if (!(site.allowExternal ?? []).some((re) => re.test(url))) net.external.push(url);
    const kind = request.resourceType();
    if (kind === 'image')
      return route.fulfill({ status: 200, contentType: 'image/gif', body: PIXEL });
    const contentType = kind === 'stylesheet' ? 'text/css' : 'text/javascript';
    return route.fulfill({ status: 200, contentType, body: '' });
  });

  const watch = (page: Page) => {
    page.on('pageerror', (e) => {
      const at = (e.stack ?? '')
        .split(String.fromCharCode(10))
        .find((l) => /^\s+at /.test(l))
        ?.trim();
      report(`exception: ${e.message}${at ? ` (${at})` : ''}`);
    });
    page.on('console', (m) => {
      if (m.type() !== 'error') return;
      const text = m.text();
      const where = m.location().url;
      report(`console: ${text}${where && !text.includes(where) ? ` (${where})` : ''}`);
    });
    page.on('requestfailed', (r) => {
      const failure = r.failure()?.errorText ?? '';
      if (!r.url().startsWith(origin) || /ERR_ABORTED|NS_BINDING_ABORTED|cancelled/i.test(failure))
        return;
      report(`request failed: ${r.url()} (${failure})`);
    });
  };
  context.pages().forEach(watch);
  context.on('page', watch);
  return net;
}

/** What a second browser (another device, another visitor) is: its own context, page and watch. */
export interface Visitor extends Net {
  context: BrowserContext;
  page: Page;
}

/** Context options a second browser takes from the project, so it behaves like the first one. */
const INHERITED = [
  'baseURL',
  'viewport',
  'storageState',
  'userAgent',
  'isMobile',
  'hasTouch',
  'deviceScaleFactor',
  'locale',
  'colorScheme',
  'serviceWorkers',
] as const;

export const test = base.extend<Net & { net: Net; newVisitor: () => Promise<Visitor> }>({
  net: [
    async ({ context, baseURL }, use) => {
      await use(await watchContext(context, baseURL));
    },
    { auto: true },
  ],
  problems: async ({ net }, use) => use(net.problems),
  external: async ({ net }, use) => use(net.external),
  gaRequests: async ({ net }, use) => use(net.gaRequests),
  newVisitor: async ({ browser, baseURL }, use) => {
    const opened: BrowserContext[] = [];
    const use_ = test.info().project.use as Record<string, unknown>;
    await use(async () => {
      const options = Object.fromEntries(
        INHERITED.map((k) => [k, use_[k]]).filter(([, v]) => v !== undefined),
      );
      const context = await browser.newContext(options);
      opened.push(context);
      const net = await watchContext(context, baseURL);
      return { ...net, context, page: await context.newPage() };
    });
    await Promise.all(opened.map((c) => c.close()));
  },
});

export { expect };

/** Lets late scripts finish: waits for the load event, fonts and a quiet network (at most 5 s). */
export async function settle(page: Page) {
  // A page may navigate on its own (a redirect stub): wait again when the context is replaced.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.waitForLoadState('load');
      await page.evaluate(() => document.fonts.ready);
      break;
    } catch (error) {
      if (!/context was destroyed|navigat/i.test(String(error))) throw error;
    }
  }
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
}
