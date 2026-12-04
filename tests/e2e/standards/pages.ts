import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import type { Site } from './site.ts';

const SKIP_DIRS = new Set(['_astro', 'assets', 'fonts', 'vendor', 'node_modules', 'icons']);

/**
 * Every HTML page in the built site, as a path relative to the base URL ('./', 'about/', 'x.html').
 * Read from the build, so a new page is tested without editing a list. The 404 page is left out
 * (it has its own test). More than `maxPages` pages are thinned out evenly; the home page stays.
 */
export function builtPages(site: Site): string[] {
  if (site.pages) return site.pages;
  const root = path.resolve(process.cwd(), site.dir);
  if (!existsSync(root))
    throw new Error(`No build in ${root}. Build the site before the e2e tests.`);
  const pages: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) {
        if (!SKIP_DIRS.has(name) && !name.startsWith('_')) walk(full);
        continue;
      }
      if (!name.endsWith('.html') || name === '404.html' || /^google[0-9a-f]+\.html$/.test(name))
        continue;
      const rel = path.relative(root, full).split(path.sep).join('/');
      if (name === 'index.html') {
        const folder = path.posix.dirname(rel);
        pages.push(folder === '.' ? './' : `${folder}/`);
      } else {
        pages.push(rel);
      }
    }
  };
  walk(root);
  pages.sort();
  const limit = site.maxPages ?? 24;
  if (pages.length <= limit) return pages;
  const rest = pages.filter((p) => p !== './');
  const step = rest.length / (limit - 1);
  const picked = Array.from({ length: limit - 1 }, (_, i) => rest[Math.floor(i * step)]);
  return ['./', ...picked].filter((p): p is string => !!p);
}
