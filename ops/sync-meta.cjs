#!/usr/bin/env node
/**
 * CakeStencil · metadata sync (Node 22+, no dependencies).
 *
 *   node ops/sync-meta.cjs                       → apply BASE_URL from ops/site.config.cjs
 *   node ops/sync-meta.cjs https://cakestencil.com → set a new BASE_URL in the config and apply it
 *
 * What it does:
 *   • finds the base URL currently baked into the site (js/core/site.js) and replaces it everywhere
 *     (canonical, og:url, hreflang, JSON-LD, README, js/core/site.js …)
 *   • regenerates sitemap.xml, robots.txt and llms.txt from the config
 *   • writes CNAME for a custom domain served from the root, removes it for *.github.io
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CONFIG = path.join(__dirname, 'site.config.cjs');
const TEXT_EXT = new Set(['.html', '.js', '.css', '.xml', '.txt', '.md', '.json', '.svg', '.webmanifest']);
const SKIP = new Set(['ops/site.config.cjs', 'ops/test.cjs', 'ops/sync-meta.cjs']);

function walk(dir, out) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const full = path.join(dir, name), st = fs.statSync(full);
    if (st.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function setConfigBase(url) {
  const src = fs.readFileSync(CONFIG, 'utf8');
  const next = src.replace(/BASE_URL:\s*'[^']*'/, `BASE_URL: '${url}'`);
  fs.writeFileSync(CONFIG, next);
}

function currentBase() {
  const s = fs.readFileSync(path.join(ROOT, 'js/core/site.js'), 'utf8');
  const m = s.match(/var BASE_URL = '([^']+)'/);
  if (!m) throw new Error('BASE_URL not found in js/core/site.js');
  return m[1];
}

function sitemap(cfg) {
  const studioLangs = [
    ['en', '/'], ['ru', '/ru/'], ['de', '/de/'], ['es', '/es/'],
    ['zh-Hans', '/zh/'], ['ja', '/ja/'], ['ko', '/ko/']
  ];
  const studioAlts = studioLangs.map(([hl, p]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${cfg.BASE_URL}${p}"/>`).join('\n')
    + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${cfg.BASE_URL}/"/>`;
  const urls = cfg.SITEMAP.map(p => {
    const alts = p.studioCluster
      ? studioAlts
      : studioLangs.map(([hl]) => {
          const q = hl === 'zh-Hans' ? 'zh' : hl;
          return `    <xhtml:link rel="alternate" hreflang="${hl}" href="${cfg.BASE_URL}${p.path}?lang=${q}"/>`;
        }).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${cfg.BASE_URL}${p.path}"/>`;
    return `  <url>\n    <loc>${cfg.BASE_URL}${p.path}</loc>\n    <lastmod>${cfg.LASTMOD}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n${alts}\n  </url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

function robots(cfg) {
  const bp = new URL(cfg.BASE_URL + '/').pathname.replace(/\/$/, '');
  const bots = ['*', 'Googlebot', 'Google-Extended', 'Bingbot', 'Yandex', 'OAI-SearchBot', 'GPTBot', 'ChatGPT-User', 'Claude-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Applebot'];
  const rules = bots.map(b => `User-agent: ${b}\nAllow: /\nDisallow: ${bp}/proof/\nDisallow: ${bp}/ops/`).join('\n\n');
  return `# CakeStencil Web Studio — Colibri Labs GEO & Search Policy\n${rules}\n\nSitemap: ${cfg.BASE_URL}/sitemap.xml\n`;
}

function llms(cfg) {
  const B = cfg.BASE_URL;
  return `# CakeStencil Web Studio

> Free 7-language browser studio (EN / RU / DE / ES / ZH / JA / KO) for home bakers and cookie decorators by Colibri Labs. It lays out named cookie batches (1–60 names) with a Widest Name Guard, designs cake and bento tops (10–36 cm) with curved arc lettering, converts logos to outlines offline, builds a Lambeth side-tier paper wrap strip (length π·D), scales recipes for 1–6 pans by batter volume or frosting coating area, prints true 1:1 stencils on A4 / US Letter and creates a serverless client approval link with a SHA-256 revision code. No sign-up, no server, works offline.

## Pages

- [Web studio (EN)](${B}/) · [RU](${B}/ru/) · [DE](${B}/de/) · [ES](${B}/es/) · [中文](${B}/zh/) · [日本語](${B}/ja/) · [한국어](${B}/ko/): four tools in one page — cookie batch, cake top & Lambeth strip, batch calculator, 1:1 print & #proof approval link.
- [Pan batch guide](${B}/pan-batch-guide/): reference tables for round pans 16/18/20/22/24/26 cm, square and sheet pans, bento 10 cm; cream cheese and ganache for a leveling coat; FAQ.
- [Privacy policy & terms](${B}/legal/): covers the web studio and the mobile app Cake & Cookie Stencil Pro (${cfg.APP_ID}).

## Key formulas

- Volume factor: K_vol = Σ N2·A2·H2 / (N1·A1·H1)
- Coating factor: K_surf = Σ N2·(A2 + P2·H2) / (N1·(A1 + P1·H1)); round A = π·d²/4, P = π·d
- Example: 20 cm → 24 cm + 16 cm + 4 × 10 cm at equal height gives K_vol = 3.08
- Lambeth strip length = π·D; large cake tops (22–36 cm) are tiled on 2–4 sheets with 10 mm overlap and registration crosses

## Facts

- Price: free (Stage 1), no account, no payments
- Privacy: all processing in the browser; approval content travels in the URL fragment (#), never sent to a server
- Fonts: 5 authentic local SIL OFL fonts (Caveat, Playfair Display, Nunito, Montserrat, bridged Atelier Stencil), no external font CDN
- Mobile companion: Cake & Cookie Stencil Pro (Android / iOS) — AR piping projector and light-table mode
- Related tools: [Pan size calculator](${cfg.PAN_SIZE_URL}) · [Colibri Labs portal](${cfg.PORTAL_URL})
- Contact: ${cfg.SUPPORT_EMAIL}
`;
}

function main() {
  const arg = process.argv[2];
  if (arg) {
    if (!/^https?:\/\/[^\s]+$/.test(arg)) { console.error('Usage: node ops/sync-meta.cjs [https://new-domain.tld[/path]]'); process.exit(1); }
    setConfigBase(arg.replace(/\/+$/, ''));
  }
  delete require.cache[require.resolve(CONFIG)];
  const cfg = require(CONFIG);
  const NEW = cfg.BASE_URL.replace(/\/+$/, ''), OLD = currentBase();
  let changed = 0;
  if (NEW !== OLD) {
    const oldBare = OLD.replace(/^https?:\/\//, ''), newBare = NEW.replace(/^https?:\/\//, '');
    for (const file of walk(ROOT, [])) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      if (SKIP.has(rel) || !TEXT_EXT.has(path.extname(file))) continue;
      const src = fs.readFileSync(file, 'utf8');
      const next = src.split(OLD).join(NEW).split(oldBare).join(newBare);
      if (next !== src) { fs.writeFileSync(file, next); changed++; }
    }
  }
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap(cfg));
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots(cfg));
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), llms(cfg));
  if (!fs.existsSync(path.join(ROOT, '.nojekyll'))) fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');

  const u = new URL(NEW + '/');
  const cname = path.join(ROOT, 'CNAME');
  if (!/\.github\.io$/i.test(u.hostname) && u.pathname === '/') fs.writeFileSync(cname, u.hostname + '\n');
  else if (fs.existsSync(cname)) fs.unlinkSync(cname);

  console.log(`BASE_URL: ${NEW}${NEW !== OLD ? `  (was ${OLD}; ${changed} files updated)` : '  (unchanged)'}`);
  console.log('sitemap.xml, robots.txt, llms.txt regenerated');
}

main();
