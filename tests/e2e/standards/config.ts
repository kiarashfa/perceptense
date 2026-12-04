import path from 'node:path';
import { defineConfig, devices, type PlaywrightTestConfig, type Project } from '@playwright/test';
import type { Site } from './site.ts';

export interface E2EOptions {
  /** Add a phone project (Pixel 7 in Chrome) that runs the repo's own specs. */
  mobile?: boolean;
  /** Parallel workers on a developer machine (CI uses Playwright's default). */
  workers?: number;
  /** Extra Playwright `use` options for every project (for example `serviceWorkers: 'block'`). */
  use?: PlaywrightTestConfig['use'];
  /** Extra `use` options for the Chrome projects only (for example the fake camera flags). */
  chromeUse?: PlaywrightTestConfig['use'];
  /** Retries of a failed test (default: 1 on CI, 0 locally). */
  retries?: number;
  /** Extra expect timeout in ms (default 10 s). */
  expectTimeout?: number;
  /** Test timeout in ms (default 30 s). */
  timeout?: number;
  /** Also run the repo's own specs in these engines when E2E_BROWSERS names them (webkit, firefox). */
  engines?: ('webkit' | 'mobile-webkit' | 'firefox')[];
  /** Run the tests of one file in parallel too (default false: files run in parallel, tests in a file in order). */
  fullyParallel?: boolean;
  /** On CI run only the shared standards (the repo's own specs need a local build or data). */
  ciStandardsOnly?: boolean;
  /** Spec files the base projects skip because an extra project owns them (globs relative to e2e/). */
  ignore?: string[];
  /** Projects added as they are (for example local-only screenshot tests). */
  extraProjects?: Project[];
}

/**
 * The one Playwright configuration every repo uses (tests/e2e/playwright.config.ts calls this).
 * Runs against the built site, served like GitHub Pages, in the installed Google Chrome:
 * nothing is downloaded. Other engines are opt-in: E2E_BROWSERS=webkit,mobile-webkit,firefox
 * (needs `npx playwright install` once).
 */
export function defineE2E(site: Site, options: E2EOptions = {}): PlaywrightTestConfig {
  // No import.meta here: repos without "type": "module" load this file as CommonJS. Run the e2e
  // tests from the package root (the npm script does).
  const root = process.cwd();
  const e2eDir = path.join(root, 'tests', 'e2e');
  const port = 4400 + ([...site.name].reduce((n, c) => n + c.charCodeAt(0), 0) % 500);
  const origin = `http://127.0.0.1:${port}`;
  const baseURL = origin + site.base;
  const CI = !!process.env['CI'];
  const asked = (process.env['E2E_BROWSERS'] ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const workers = options.workers ?? (CI ? undefined : 4);
  const engines = (options.engines ?? []).filter((e) => asked.includes(e));

  // The shared standards run once, in desktop Chrome.
  const ownSpecsOnly = /standards[\\/]/;
  const skipped = options.ignore ?? [];

  const projects: Project[] = [
    {
      name: 'desktop',
      testIgnore: skipped,
      use: { ...devices['Desktop Chrome'], channel: 'chrome', ...options.chromeUse },
    },
  ];
  if (options.mobile) {
    projects.push({
      name: 'mobile',
      testIgnore: [ownSpecsOnly, ...skipped],
      use: { ...devices['Pixel 7'], channel: 'chrome', ...options.chromeUse },
    });
  }
  if (engines.includes('webkit')) {
    projects.push({
      name: 'webkit',
      testIgnore: [ownSpecsOnly, ...skipped],
      use: { ...devices['Desktop Safari'] },
    });
  }
  if (engines.includes('mobile-webkit')) {
    projects.push({
      name: 'mobile-webkit',
      testIgnore: [ownSpecsOnly, ...skipped],
      use: { ...devices['iPhone 15'] },
    });
  }
  if (engines.includes('firefox')) {
    projects.push({
      name: 'firefox',
      testIgnore: [ownSpecsOnly, ...skipped],
      use: { ...devices['Desktop Firefox'] },
    });
  }

  projects.push(...(options.extraProjects ?? []));

  return defineConfig({
    testDir: e2eDir,
    testMatch: CI && options.ciStandardsOnly ? 'standards/*.spec.ts' : '**/*.spec.{ts,js,mjs}',
    outputDir: path.join(e2eDir, '.results'),
    fullyParallel: options.fullyParallel ?? false,
    forbidOnly: CI,
    retries: options.retries ?? (CI ? 1 : 0),
    ...(workers === undefined ? {} : { workers }),
    timeout: options.timeout ?? 30_000,
    expect: { timeout: options.expectTimeout ?? 10_000 },
    reporter: CI
      ? [['github'], ['html', { open: 'never', outputFolder: path.join(e2eDir, '.report') }]]
      : 'list',
    use: {
      baseURL,
      trace: 'retain-on-failure',
      // A returning visitor who already declined analytics. The cookie bar tests start fresh with
      // test.use({ storageState: { cookies: [], origins: [] } }).
      storageState: {
        cookies: [],
        origins: [
          {
            origin,
            localStorage: [
              { name: 'kfa-consent', value: JSON.stringify({ v: 1, analytics: 'denied' }) },
            ],
          },
        ],
      },
      ...options.use,
    },
    projects,
    webServer: {
      command: `node tests/e2e/standards/serve.mjs ${site.dir} ${site.base} ${port}`,
      cwd: root,
      url: baseURL,
      reuseExistingServer: false,
      timeout: 30_000,
    },
  });
}
