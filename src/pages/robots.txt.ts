// robots.txt: crawl everything and announce the sitemap at its real address, base path included.
// Nothing is disallowed on purpose: a blocked page is never fetched, so a noindex on it would
// never be read. Pages that must stay out of the index say so in their own head and are left
// out of the sitemap instead.
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const sitemap = new URL(`${base}sitemap-index.xml`, site);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
