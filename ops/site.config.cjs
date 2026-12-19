/**
 * CakeStencil · single source of truth for the public base URL.
 *
 * Moving to your own domain (e.g. https://cakestencil.com):
 *   1. change BASE_URL below (no trailing slash)
 *   2. run:  node ops/sync-meta.cjs
 *      → rewrites canonical / og:url / hreflang / JSON-LD / sitemap.xml / robots.txt / llms.txt /
 *        js/core/site.js / README.md, and writes a CNAME file for GitHub Pages custom domains.
 *   3. run:  node ops/test.cjs
 */
module.exports = {
  BASE_URL: 'https://blackpirat888.github.io/CakeStencil',
  PORTAL_URL: 'https://blackpirat888.github.io/',
  PAN_SIZE_URL: 'https://blackpirat888.github.io/pan-size/',
  SUPPORT_EMAIL: 'blackpirat888@gmail.com',
  APP_ID: 'app.colibrilabs.cakestencil',
  /** Pages listed in sitemap.xml (paths relative to BASE_URL). proof/ is private (noindex). */
  SITEMAP: [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/pan-batch-guide/', changefreq: 'monthly', priority: '0.8' },
    { path: '/legal/', changefreq: 'yearly', priority: '0.4' }
  ],
  LASTMOD: '2026-12-19'
};
