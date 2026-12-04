// The shared standards smoke suite. The same file runs in every repo (vendored from test-core);
// the only per-repo input is tests/e2e/site.config.ts. It checks what every site promises: a clean head,
// icons and manifest, a cookie bar that sends nothing before a choice, a real 404 page, no
// horizontal scrolling on a phone, and accessibility (axe, WCAG 2.2 AA) in light and dark.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import site from '../site.config.ts';
import { expect, settle, test } from './fixtures.ts';
import { builtPages } from './pages.ts';

// The checks below are independent of each other, so they run side by side.
test.describe.configure({ mode: 'parallel' });

const analytics = site.analytics !== false;
const EM_DASH = String.fromCharCode(0x2014);
const MISSING = 'no/such/page/';
const FRESH = { storageState: { cookies: [], origins: [] } };

/** "#rrggbb", "#rgb" or "rgb(r, g, b)" as "r,g,b", so a runtime-set meta can be compared with the manifest. */
function rgb(color: string): string {
  const c = color.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(c);
  if (hex?.[1]) {
    const h = hex[1].length === 3 ? [...hex[1]].map((x) => x + x).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
  }
  const m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(c);
  return m ? `${m[1]},${m[2]},${m[3]}` : c;
}

/**
 * A check the owner knows fails today (`knownIssues` in site.config.ts, with the reason). It is
 * expected to fail, so a fix shows up as a failure that asks for the line to be deleted.
 */
function knownIssue(id: string) {
  const reason = site.knownIssues?.[id];
  test.fail(reason !== undefined, reason);
}

const bar = (page: Page) => page.locator('[data-consent]');
const choice = (page: Page, value: 'granted' | 'denied') =>
  bar(page).locator(`[data-consent-choice="${value}"]`);
const stored = async (page: Page) =>
  JSON.parse((await page.evaluate(() => localStorage.getItem('kfa-consent'))) ?? 'null');

test.describe('head, icons and manifest', () => {
  test('the home page has the standard head', async ({ page }) => {
    knownIssue('head');
    await page.goto('./');
    const title = await page.title();
    expect(title.trim()).not.toBe('');
    expect(title).not.toContain(EM_DASH);
    await expect(page.locator('html')).toHaveAttribute('lang', /.+/);
    await expect(page.locator('meta[name="viewport"]')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\S/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /\S/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
    await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', /\S/);
  });

  test('icons and the manifest resolve and agree with the page', async ({ page }) => {
    knownIssue('icons');
    // The manifest colours are the default dark ground; some pages switch the meta with the theme.
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('./');
    const get = async (href: string) => {
      const res = await page.request.get(new URL(href, page.url()).href);
      expect(res.ok(), `${href} answers ${res.status()}`).toBe(true);
      expect((await res.body()).length, `${href} is empty`).toBeGreaterThan(0);
      return res;
    };
    const hrefs = await page
      .locator('link[rel~="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs.filter((h) => !h.startsWith('data:'))) await get(href);

    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(manifestHref).toBeTruthy();
    const res = await get(manifestHref ?? '');
    const manifest = (await res.json()) as {
      name?: string;
      theme_color?: string;
      icons?: { src: string }[];
    };
    expect(manifest.name).toBeTruthy();
    expect(manifest.icons?.length).toBeGreaterThan(0);
    for (const icon of manifest.icons ?? [])
      await get(new URL(icon.src, new URL(manifestHref ?? '', page.url())).href);
    const metas = await page
      .locator('meta[name="theme-color"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('content') ?? ''));
    expect(metas.map(rgb)).toContain(rgb(manifest.theme_color ?? ''));
  });
});

test.describe('pages stay clean', () => {
  for (const path of builtPages(site)) {
    test(`${path} loads with no console errors, failed requests or third-party calls`, async ({
      page,
      problems,
      external,
      gaRequests,
    }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await settle(page);
      expect(problems).toEqual([]);
      expect(external).toEqual([]);
      expect(gaRequests).toEqual([]);
    });
  }
});

if (analytics) {
  test.describe('cookie bar', () => {
    test.use(FRESH);

    test('shows on a first visit and sends nothing before a choice', async ({
      page,
      gaRequests,
    }) => {
      knownIssue('cookie-bar');
      await page.addInitScript(() => localStorage.setItem('kfa-consent-debug', '1'));
      await page.goto('./');
      await expect(bar(page)).toBeVisible();
      await settle(page);
      expect(gaRequests).toEqual([]);
      expect(await stored(page)).toBeNull();
    });

    test('Reject is remembered and nothing is sent, now or after a reload', async ({
      page,
      gaRequests,
    }) => {
      knownIssue('cookie-bar');
      await page.addInitScript(() => localStorage.setItem('kfa-consent-debug', '1'));
      await page.goto('./');
      await choice(page, 'denied').click();
      await expect(bar(page)).toBeHidden();
      expect(await stored(page)).toMatchObject({ v: 1, analytics: 'denied' });
      await page.reload();
      await settle(page);
      await expect(bar(page)).toBeHidden();
      expect(gaRequests).toEqual([]);
      const cookies = await page.context().cookies();
      expect(cookies.filter((c) => c.name.startsWith('_ga'))).toEqual([]);
    });

    test('Accept is remembered; Google is reached only when local reporting is switched on', async ({
      page,
      gaRequests,
    }) => {
      knownIssue('cookie-bar');
      await page.goto('./');
      await choice(page, 'granted').click();
      await expect(bar(page)).toBeHidden();
      expect(await stored(page)).toMatchObject({ v: 1, analytics: 'granted' });
      await settle(page);
      // Localhost never reports, so a local run stays silent.
      expect(gaRequests).toEqual([]);
    });

    test('Accept with the debug flag loads Google analytics', async ({ page, gaRequests }) => {
      knownIssue('cookie-bar');
      await page.addInitScript(() => localStorage.setItem('kfa-consent-debug', '1'));
      await page.goto('./');
      await choice(page, 'granted').click();
      await expect.poll(() => gaRequests.length).toBeGreaterThan(0);
    });
  });
}

test.describe('404 page', () => {
  test('a missing address answers 404 with the standard page', async ({ page, problems }) => {
    knownIssue('not-found');
    const res = await page.goto(MISSING);
    expect(res?.status()).toBe(404);
    await settle(page);
    await expect(page).toHaveTitle(/^Not found · /);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);
    // A way back: a link that resolves to the home page (with or without the final slash), wherever the 404 was served from.
    await expect
      .poll(() =>
        page.evaluate(
          (home) =>
            [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].some(
              (a) => new URL(a.href).pathname.replace(/\/$/, '') === home.replace(/\/$/, ''),
            ),
          site.base,
        ),
      )
      .toBe(true);
    // The browser logs the 404 answer of the page itself; anything else is a problem.
    expect(problems.filter((p) => !p.endsWith(`${MISSING})`))).toEqual([]);
  });
});

test.describe('phone width', () => {
  for (const [name, path] of [
    ['home page', './'],
    ['404 page', MISSING],
  ] as const) {
    test(`the ${name} does not scroll sideways at 375 px`, async ({ page }) => {
      knownIssue(path === './' ? 'phone-home' : 'phone-404');
      await page.setViewportSize({ width: 375, height: 740 });
      await page.goto(path);
      await settle(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
});

if (site.axe !== false) {
  const known = typeof site.axe === 'object' ? site.axe.known : [];
  /** Violations as "rule: selector", one per element, minus the ones the repo lists as known. */
  const audit = async (page: Page) => {
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    return result.violations
      .flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`))
      .filter((line) => !known.includes(line));
  };

  test.describe('accessibility (axe, WCAG 2.2 AA)', () => {
    for (const scheme of ['light', 'dark'] as const) {
      for (const [name, path] of [
        ['home page', './'],
        ['404 page', MISSING],
      ] as const) {
        test(`${name}, ${scheme}`, async ({ page }) => {
          await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
          await page.goto(path);
          await settle(page);
          expect(await audit(page)).toEqual([]);
        });
      }
    }

    if (analytics) {
      test.describe('with the cookie bar open', () => {
        test.use(FRESH);
        for (const scheme of ['light', 'dark'] as const) {
          test(`home page, ${scheme}`, async ({ page }) => {
            await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
            await page.goto('./');
            await expect(bar(page)).toBeVisible();
            await settle(page);
            expect(await audit(page)).toEqual([]);
          });
        }
      });
    }
  });
}
