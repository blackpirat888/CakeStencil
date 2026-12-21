#!/usr/bin/env node
/**
 * CakeStencil · automated tests.  Run:  node ops/test.cjs
 * Built-in Node 22+ modules only (node:test, node:assert, zlib, crypto, fs, os, child_process). No npm install.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const rel = p => path.join(ROOT, p);
const CFG = require('./site.config.cjs');
const M = require('../js/core/math.js');
const N = require('../js/core/names.js');
const G = require('../js/core/geometry.js');
const SHA = require('../js/core/sha256.js');
const DFL = require('../js/core/deflate.js');
const PROOF = require('../js/core/proof-codec.js');
const SHEETS = require('../js/core/sheets.js');
const SITE = require('../js/core/site.js');
const I18N = require('../js/core/i18n.js');
const CONTOUR = require('../js/core/contour.js');
const GUIDE = require('./gen-guide.cjs');

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= (eps || 1e-9), `${msg || ''} expected ${b}, got ${a}`);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, out); else out.push(full);
  }
  return out;
}
const ALL = walk(ROOT).map(f => path.relative(ROOT, f).split(path.sep).join('/'));
const TEXT = ALL.filter(f => /\.(html|css|js|cjs|xml|txt|md|svg|json)$/.test(f) && !f.startsWith('assets/fonts/OFL'));
const HTML = ALL.filter(f => f.endsWith('.html'));
const read = f => fs.readFileSync(rel(f), 'utf8');

/* =====================================================================
   1. Batch math: K_vol and K_surf
   ===================================================================== */
test('math · K_vol for 20 cm → 24 + 16 + 4×10 cm (equal height)', () => {
  const src = { shape: 'round', a: 20, h: 6, n: 1 };
  const tg = [{ shape: 'round', a: 24, h: 6, n: 1 }, { shape: 'round', a: 16, h: 6, n: 1 }, { shape: 'round', a: 10, h: 6, n: 4 }];
  const F = M.batchFactor(src, tg, 'volume');
  near(F.k, (576 + 256 + 4 * 100) / 400, 1e-12, 'K_vol');
  near(F.k, 3.08, 1e-12);
  near(F.rows[0].share, 576 / 1232, 1e-12);
  near(F.rows[2].share, 400 / 1232, 1e-12);
});

test('math · K_surf (top + side, no bottom) for the same batch', () => {
  const src = { shape: 'round', a: 20, h: 6, n: 1 };
  const tg = [{ shape: 'round', a: 24, h: 6, n: 1 }, { shape: 'round', a: 16, h: 6, n: 1 }, { shape: 'round', a: 10, h: 6, n: 4 }];
  // S(d) = πd²/4 + πd·H → in units of π: 20→220, 24→288, 16→160, 10→85 (×4 = 340)
  const F = M.batchFactor(src, tg, 'surface');
  near(F.k, 788 / 220, 1e-12, 'K_surf');
  near(M.surface({ shape: 'round', a: 20, h: 6 }), 220 * Math.PI, 1e-9);
});

test('math · grams per pan for the demo batch (3080 g → 1440 / 640 / 4 × 250)', () => {
  const src = { shape: 'round', a: 20, h: 6, n: 1 };
  const tg = [{ shape: 'round', a: 24, h: 6, n: 1 }, { shape: 'round', a: 16, h: 6, n: 1 }, { shape: 'round', a: 10, h: 6, n: 4 }];
  const F = M.batchFactor(src, tg, 'volume');
  const R = M.scaleRecipe([{ name: 'batter', amount: 1000, unit: 'g' }], F.k, 50);
  near(R.totalGrams, 3080, 1e-9);
  const s = M.splitGrams(R.totalGrams, F);
  near(s[0].perPan, 1440, 1e-9); near(s[1].perPan, 640, 1e-9); near(s[2].perPan, 250, 1e-9); near(s[2].rowTotal, 1000, 1e-9);
  const rounded = M.roundKeepTotal([1440.4, 639.7, 999.9], 3080);
  assert.equal(rounded.reduce((a, b) => a + b, 0), 3080);
});

test('math · units: inches, ounces, eggs, square & rectangle', () => {
  const cm = M.batchFactor({ shape: 'round', a: 20, h: 6, n: 1 }, [{ shape: 'square', a: 18, h: 6, n: 2 }], 'volume').k;
  const inch = M.batchFactor({ shape: 'round', a: 20 / 2.54, h: 6 / 2.54, n: 1, unit: 'in' }, [{ shape: 'square', a: 18 / 2.54, h: 6 / 2.54, n: 2, unit: 'in' }], 'volume').k;
  near(cm, inch, 1e-9, 'cm vs in');
  near(M.area({ shape: 'rect', a: 30, b: 20 }), 600); near(M.perimeter({ shape: 'rect', a: 30, b: 20 }), 100);
  near(M.area({ shape: 'square', a: 18 }), 324); near(M.perimeter({ shape: 'square', a: 18 }), 72);
  near(M.toGrams(1, 'oz'), 28.349523125); near(M.toGrams(2, 'egg', 55), 110);
  const R = M.scaleRecipe([{ name: 'Яйца', amount: 4, unit: 'egg' }], 3.08, 50);
  near(R.lines[0].scaledAmount, 12.32, 1e-9); assert.equal(R.lines[0].eggsWhole, 12); near(R.lines[0].eggsExtraGrams, 16, 1e-9);
  near(M.coatingGrams({ shape: 'round', a: 20, h: 10 }, 4, 1), (100 * Math.PI + 200 * Math.PI) * 0.4, 1e-9);
});

/* =====================================================================
   2. Guest list parser + Widest Name Guard
   ===================================================================== */
test('names · parser strips numbering & bullets, supports "|" and comma lists', () => {
  const r = N.parseGuestList('1. Анна\n2) Маша\n(3) Петя\n• Оля | 7 лет\n- Ира\n№6 Глеб\n7: Вера\n\n  *   Тимофей  ');
  assert.deepEqual(r.items.map(i => [i.l1, i.l2]), [['Анна', ''], ['Маша', ''], ['Петя', ''], ['Оля', '7 лет'], ['Ира', ''], ['Глеб', ''], ['Вера', ''], ['Тимофей', '']]);
  assert.equal(r.items[3].line, 3);
  assert.deepEqual(N.parseGuestList('Анна, Маша; Петя').items.map(i => i.l1), ['Анна', 'Маша', 'Петя']);
  assert.deepEqual(N.parseGuestList('Анна\nИван\nМария\nПётр\nСоня', { pairMode: true }).items.map(i => [i.l1, i.l2]), [['Анна', 'Иван'], ['Мария', 'Пётр'], ['Соня', '']]);
  const many = Array.from({ length: 70 }, (_, i) => 'Guest ' + (i + 1)).join('\n');
  const big = N.parseGuestList(many);
  assert.equal(big.items.length, 60); assert.equal(big.truncated, 10); assert.equal(big.items[59].l1, 'Guest 60');
});

test('names · Widest Name Guard: uniform size = min fit, widest name found, < 4.5 mm flagged', () => {
  const items = N.parseGuestList('Ян\nАнна\nАлександра-Виктория\nОля').items;
  const box = G.safeBox('circle', 70, 2);
  const g = N.guard(items, { shape: 'circle', sizeMm: 70, marginMm: 2, measure: N.approxMeasure });
  assert.equal(g.widestIndex, 2);
  near(g.fontMm, box.w / N.approxMeasure('Александра-Виктория'), 1e-9, 'uniform size');
  assert.ok(g.fontMm >= N.MIN_FONT_MM && g.ok);
  const small = N.guard(items, { shape: 'circle', sizeMm: 40, marginMm: 6, measure: N.approxMeasure });
  assert.deepEqual(small.lowIndices, [2]);
  assert.equal(small.ok, false);
  // two-line cookie is height-limited
  const two = N.guard([{ l1: 'Ая', l2: 'Яя' }], { shape: 'plaque', sizeMm: 80, marginMm: 2, measure: N.approxMeasure });
  assert.equal(two.perItem[0].limitedBy, 'height');
  near(two.fontMm, G.safeBox('plaque', 80, 2).h / (2 * N.LINE_HEIGHT), 1e-9);
});

/* =====================================================================
   3. Geometry: 10 mm tile overlap for a 320 mm cake, Lambeth π·D
   ===================================================================== */
test('geometry · 320 mm cake on A4 → 2×2 tiles of 165 mm with exactly 10 mm overlap', () => {
  const P = G.printable('a4');
  const L = G.tileLayout(320, 320, P.w, P.h - 6, 10);
  assert.equal(L.nx, 2); assert.equal(L.ny, 2); assert.equal(L.sheets, 4);
  near(L.tileW, 165); near(L.tileH, 165);
  const [a1, a2, b1] = L.tiles;
  near(a1.x + a1.w - a2.x, 10, 1e-9, 'horizontal overlap');
  near(a1.y + a1.h - b1.y, 10, 1e-9, 'vertical overlap');
  near(L.tiles[3].x + L.tiles[3].w, 320); near(L.tiles[3].y + L.tiles[3].h, 320);
  assert.ok(L.tileW <= P.w && L.tileH <= P.h - 6);
  const marks = G.registrationMarks(L, 320, 320);
  assert.ok(marks.length >= 6);
  marks.filter(m => Math.abs(m.x - 160) < 1e-9).forEach(m => assert.ok(m.x >= a2.x && m.x <= a1.x + a1.w));
});

test('geometry · 22–36 cm cakes need 2–4 sheets, ≤ 20 cm fits one A4 sheet', () => {
  const P = G.printable('a4');
  const sheets = d => (d <= P.w && d <= P.h - 6) ? 1 : G.tileLayout(d, d, P.w, P.h - 6, 10).sheets;
  assert.equal(sheets(200), 1);
  assert.equal(sheets(220), 2);
  assert.equal(sheets(360), 4);
  for (let d = 220; d <= 360; d += 10) assert.ok(sheets(d) >= 2 && sheets(d) <= 4, 'd=' + d);
  const PL = G.printable('letter');
  assert.equal(G.tileLayout(320, 320, PL.w, PL.h - 6, 10).sheets, 4);
});

test('geometry · Lambeth strip length = π·D, swags, pieces with 10 mm overlap', () => {
  const s = G.lambethStrip({ diameterMm: 200, heightMm: 100, waves: 12, dropMm: 20, topOffsetMm: 10, glueMm: 15 });
  near(s.length, Math.PI * 200, 1e-9); near(s.totalLength, Math.PI * 200 + 15, 1e-9);
  near(s.swagWidth, Math.PI * 200 / 12, 1e-9);
  assert.equal(s.attach.length, 13); assert.equal(s.swags.length, 12);
  near(s.swags[0].cy, 10 + 40, 1e-9, 'quadratic control point gives 20 mm sag');
  const P = G.printable('a4');
  const pcs = G.stripPieces(s.totalLength, P.h - 8, 10);
  assert.equal(pcs.count, 3);
  for (let i = 1; i < pcs.count; i++) near(pcs.pieces[i - 1].end - pcs.pieces[i].start, 10, 1e-9);
  near(pcs.pieces[pcs.count - 1].end, s.totalLength, 1e-9);
  assert.ok(pcs.size <= P.h - 8);
  assert.equal(G.lambethStrip({ diameterMm: 200, heightMm: 30, waves: 3, dropMm: 40, topOffsetMm: 0 }).fits, false);
  assert.equal(G.lambethStrip({ waves: 3 }).waves, 4);
  assert.equal(G.lambethStrip({ waves: 99 }).waves, 36);
});

test('geometry · every cookie shape yields a closed path and a positive text box', () => {
  G.SHAPE_IDS.forEach(id => {
    const d = G.shapePath(id, 50, 50, 70);
    assert.match(d, /^M[\d.]+,[\d.]+/); assert.match(d, /Z$/);
    const b = G.safeBox(id, 70, 3);
    assert.ok(b.w > 0 && b.h > 0, id);
  });
});

/* =====================================================================
   4. SHA-256, deflate and the #proof link (file:// simulation)
   ===================================================================== */
test('sha256 · pure JS equals node:crypto (block boundaries, Unicode, emoji)', () => {
  const samples = ['', 'abc', 'Привет, мир! 🍰', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(63), 'x'.repeat(64), 'x'.repeat(65), 'ё'.repeat(1000)];
  for (let i = 0; i < 40; i++) samples.push(crypto.randomBytes(i * 13).toString('base64'));
  samples.forEach(s => assert.equal(SHA.hexSync(s), crypto.createHash('sha256').update(s, 'utf8').digest('hex'), 'len ' + s.length));
  assert.equal(SHA.hexSync('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('deflate · pure JS codec interoperates with zlib (stored, fixed, dynamic blocks)', () => {
  const inputs = [Buffer.alloc(0), Buffer.from('a'), Buffer.from(JSON.stringify(N.DEMO).repeat(30)), crypto.randomBytes(70000), Buffer.from('Анна Иван '.repeat(5000))];
  for (const buf of inputs) {
    assert.ok(zlib.inflateRawSync(DFL.deflateRaw(buf)).equals(buf), 'JS deflate → zlib inflate, len ' + buf.length);
    for (const level of [0, 1, 6, 9]) {
      assert.ok(Buffer.from(DFL.inflateRaw(zlib.deflateRawSync(buf, { level }))).equals(buf), 'zlib level ' + level + ' → JS inflate');
    }
  }
  assert.throws(() => DFL.inflateRaw(new Uint8Array([0xff, 0xff, 0xff])));
});

test('proof · b64url round trip and URL building for https:// and file://', () => {
  for (let n = 0; n < 50; n++) {
    const b = new Uint8Array(crypto.randomBytes(n));
    assert.deepEqual(Array.from(PROOF.b64urlDecode(PROOF.b64urlEncode(b))), Array.from(b));
  }
  assert.equal(PROOF.buildUrl('https://blackpirat888.github.io/CakeStencil/?lang=ru#x', 'p1.AB'), 'https://blackpirat888.github.io/CakeStencil/proof/#p1.AB');
  assert.equal(PROOF.buildUrl('https://cakestencil.com/index.html', 'p1.AB'), 'https://cakestencil.com/proof/#p1.AB');
  assert.equal(PROOF.buildUrl('file:///C:/Users/me/Desktop/CakeStencil/index.html', 'p1.AB'), 'file:///C:/Users/me/Desktop/CakeStencil/proof/index.html#p1.AB');
});

function samplePayload() {
  return PROOF.normalize({
    o: 'Свадьба Анны и Ивана', m: 'Пряничная Ольги', f: 'script', s: 'heart', z: 72, fm: 6.234,
    i: N.DEMO.wedding.concat(['Маша | 7 лет']).map(x => x.indexOf('|') > 0 ? x.split('|').map(s => s.trim()) : x),
    c: { d: 240, tx: 'С днём\nрождения!', ta: 'Анна', ba: '14 · 02 · 2027', f: 'serif', sl: 8, g: [16, 0, 11, 90, 0.8, 0, 7, 92, 1, 0] }
  });
}

test('proof · round trip with crypto.subtle = undefined and no CompressionStream (file:// / old WebView)', async () => {
  const savedCrypto = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  const savedCS = globalThis.CompressionStream, savedDS = globalThis.DecompressionStream;
  const payload = samplePayload();
  const expected = crypto.createHash('sha256').update(PROOF.canonicalJSON(payload), 'utf8').digest('hex').slice(0, 8).toUpperCase();
  let nativeFrag, nativeRev;
  try {
    // native path first (Node 22 has WebCrypto + CompressionStream)
    nativeFrag = await PROOF.encode(payload);
    nativeRev = await PROOF.revisionCode(payload);
    assert.equal(nativeRev, expected);

    Object.defineProperty(globalThis, 'crypto', { value: { subtle: undefined, getRandomValues: a => a }, configurable: true, writable: true });
    delete globalThis.CompressionStream; delete globalThis.DecompressionStream;
    assert.equal(globalThis.crypto.subtle, undefined);
    assert.equal(typeof globalThis.CompressionStream, 'undefined');
    assert.equal(SHA.hasSubtle(), false);

    const frag = await PROOF.encode(payload);
    assert.ok(frag.startsWith('p1.'));
    const back = await PROOF.decode('#' + frag);
    assert.deepEqual(back, payload);
    const rev = await PROOF.revisionCode(back);
    assert.match(rev, /^[0-9A-F]{8}$/);
    assert.equal(rev, expected, 'fallback SHA-256 revision must equal WebCrypto revision');
    assert.equal(PROOF.revisionCodeSync(back), expected);
    // a link made by a modern browser (CompressionStream) opens in an old WebView (pure JS inflate)
    assert.deepEqual(await PROOF.decode(nativeFrag), payload);
  } finally {
    if (savedCrypto) Object.defineProperty(globalThis, 'crypto', savedCrypto);
    if (savedCS) globalThis.CompressionStream = savedCS;
    if (savedDS) globalThis.DecompressionStream = savedDS;
  }
  // and the reverse: a fallback-encoded link opens with native DecompressionStream
  const fbFrag = await PROOF.encode(payload, { forceFallback: true });
  assert.deepEqual(await PROOF.decode(fbFrag), payload);
  assert.equal(await PROOF.revisionCode(await PROOF.decode(fbFrag)), expected);
});

test('proof · 60 names stay messenger-friendly, corrupted links are rejected', async () => {
  const names = Array.from({ length: 70 }, (_, i) => 'Анастасия-' + (i + 1));
  const p = PROOF.normalize({ i: names, f: 'script', s: 'circle', z: 70, fm: 5 });
  assert.equal(p.i.length, 60);
  const url = PROOF.buildUrl('https://blackpirat888.github.io/CakeStencil/', await PROOF.encode(p));
  assert.ok(url.length < 2000, 'length ' + url.length);
  const frag = await PROOF.encode(samplePayload());
  await assert.rejects(PROOF.decode(frag.slice(0, Math.floor(frag.length / 2))));
  await assert.rejects(PROOF.decode('#hello'));
  const changed = PROOF.normalize(Object.assign({}, samplePayload(), { o: 'Другой заказ' }));
  assert.notEqual(PROOF.revisionCodeSync(changed), PROOF.revisionCodeSync(samplePayload()));
});

/* =====================================================================
   5. Print sheets (1:1 SVG)
   ===================================================================== */
test('sheets · 1:1 pages: A4 size, 100 mm square, tiles, Lambeth, mirror, footer, unique ids', () => {
  const t = k => I18N.t(k);
  const items = N.parseGuestList(N.DEMO.wedding.join('\n')).items;
  const doc = {
    paper: 'a4', mirror: false, numbering: true, lang: 'ru', idPrefix: 'x',
    include: { calib: true, cookies: true, cake: true, lambeth: true, mini: true },
    order: { title: 'Тест', rev: 'ABCD1234', date: '19.12.2026' },
    cookies: { items, shape: 'circle', sizeMm: 70, marginMm: 3, fontId: 'script', fontMm: 6, lineHeight: 1.18 },
    cake: { diameterMm: 320, fontId: 'serif', center: { text: 'С днём\nрождения', size: 18 }, top: { text: 'Анна', size: 10, radius: 90 }, bottom: { text: '2027', size: 7, radius: 92 } },
    lambeth: { diameterMm: 320, heightMm: 100, waves: 12, dropMm: 18, topOffsetMm: 12, glueMm: 15 }
  };
  const pages = SHEETS.buildSheets(doc, t);
  const kinds = pages.map(p => p.kind);
  assert.equal(kinds[0], 'calib');
  assert.equal(kinds.filter(k => k === 'cookies').length, Math.ceil(25 / 6));
  assert.equal(kinds.filter(k => k === 'cake').length, 4);
  assert.equal(kinds.filter(k => k === 'mini').length, 1);
  assert.ok(kinds.filter(k => k === 'lambeth').length >= 3);
  pages.forEach(p => {
    assert.match(p.svg, /width="210mm" height="297mm" viewBox="0 0 210 297"/);
    assert.ok(p.svg.includes(SITE.DISPLAY_URL), 'footer');
  });
  assert.match(pages[0].svg, /width="100" height="100"/);
  assert.ok(pages[0].svg.includes('100.0 × 100.0 mm'));
  const ids = pages.map(p => p.svg).join('').match(/ id="[^"]+"/g);
  assert.equal(new Set(ids).size, ids.length, 'ids unique across the print job');
  const mirrored = SHEETS.buildSheets(Object.assign({}, doc, { mirror: true }), t);
  assert.ok(mirrored.filter(p => p.kind === 'cookies')[0].svg.includes('scale(-1,1)'));
  const letter = SHEETS.buildSheets(Object.assign({}, doc, { paper: 'letter' }), t);
  assert.match(letter[0].svg, /width="215.9mm" height="279.4mm"/);
});

test('contour · Sobel outline, threshold silhouette, invert and mirror', () => {
  const w = 20, h = 10, rgba = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 0; y < h; y++) for (let x = 0; x < 6; x++) { const p = (y * w + x) * 4; rgba[p] = rgba[p + 1] = rgba[p + 2] = 0; }
  const fill = CONTOUR.process(rgba, w, h, { mode: 'fill', threshold: 128 });
  assert.equal(fill[(5 * w + 2) * 4 + 3], 255); assert.equal(fill[(5 * w + 15) * 4 + 3], 0);
  const mir = CONTOUR.process(rgba, w, h, { mode: 'fill', threshold: 128, mirror: true });
  assert.equal(mir[(5 * w + 17) * 4 + 3], 255); assert.equal(mir[(5 * w + 2) * 4 + 3], 0);
  const inv = CONTOUR.process(rgba, w, h, { mode: 'fill', threshold: 128, invert: true });
  assert.equal(inv[(5 * w + 2) * 4 + 3], 0);
  const edges = CONTOUR.process(rgba, w, h, { mode: 'edges', threshold: 100 });
  assert.equal(edges[(5 * w + 6) * 4 + 3], 255, 'edge at the boundary');
  assert.equal(edges[(5 * w + 15) * 4 + 3], 0, 'no edge on flat paper');
});

/* =====================================================================
   6. Static audit: colours, domains, dialogs, CDN, JSON-LD, sitemap, robots, llms, .nojekyll
   ===================================================================== */
test('audit · no forbidden warm signal colours anywhere', () => {
  const hex = new RegExp('#(' + ['F59E0B', 'F97316', 'EAB308'].join('|') + ')\\b', 'i');
  const words = new RegExp('\\b(' + ['yel' + 'low', 'oran' + 'ge', 'am' + 'ber'].join('|') + ')\\b', 'i');
  TEXT.filter(f => f !== 'ops/test.cjs').forEach(f => {
    const s = read(f);
    assert.ok(!hex.test(s), 'forbidden hex in ' + f);
    if (/\.(css|svg|html|js|cjs)$/.test(f)) assert.ok(!words.test(s), 'forbidden colour keyword in ' + f + ': ' + (s.match(words) || [])[0]);
  });
});

test('audit · no unpurchased domain, no alert/confirm/prompt, no external CDN or Google Fonts', () => {
  const badDomain = 'colibrilabs' + '.app';
  const dialogs = new RegExp('\\b(' + ['al' + 'ert', 'con' + 'firm', 'pro' + 'mpt'].join('|') + ')\\s*\\(');
  TEXT.filter(f => f !== 'ops/test.cjs').forEach(f => {
    const s = read(f);
    assert.ok(!s.includes(badDomain), 'forbidden domain in ' + f);
    if (/\.(html|js)$/.test(f)) assert.ok(!dialogs.test(s), 'system dialog in ' + f);
    assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(s), 'Google Fonts in ' + f);
  });
  HTML.forEach(f => {
    const s = read(f);
    assert.ok(!/<script[^>]+src=["']https?:/i.test(s), 'external script in ' + f);
    assert.ok(!/<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:/i.test(s), 'external stylesheet in ' + f);
    assert.ok(!/\son[a-z]+=["']/i.test(s), 'inline event handler in ' + f);
  });
  ALL.filter(f => f.endsWith('.css')).forEach(f => assert.ok(!/url\(\s*["']?https?:/i.test(read(f)), 'remote url() in ' + f));
});

test('audit · every relative link and asset in HTML/CSS resolves to a real file', () => {
  const check = (from, ref) => {
    if (/^(https?:|mailto:|tel:|data:|#|javascript:)/i.test(ref)) return;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) return;
    assert.ok(!clean.startsWith('/'), 'root-absolute path in ' + from + ': ' + ref);
    let target = path.join(path.dirname(rel(from)), clean);
    if (clean.endsWith('/')) target = path.join(target, 'index.html');
    assert.ok(fs.existsSync(target), from + ' → missing ' + ref);
  };
  HTML.forEach(f => {
    const s = read(f);
    for (const m of s.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) check(f, m[1]);
  });
  ALL.filter(f => f.endsWith('.css')).forEach(f => {
    for (const m of read(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) check(f, m[1]);
  });
});

test('audit · JSON-LD is valid (WebApplication, FAQPage), canonical URLs use BASE_URL', () => {
  const types = {};
  HTML.forEach(f => {
    const s = read(f);
    const blocks = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(blocks.length >= 1, 'JSON-LD missing in ' + f);
    types[f] = [];
    blocks.forEach(b => {
      const obj = JSON.parse(b[1]);
      assert.equal(obj['@context'], 'https://schema.org');
      (obj['@graph'] || [obj]).forEach(n => types[f].push(n['@type']));
    });
    const canon = s.match(/<link rel="canonical" href="([^"]+)"/);
    assert.ok(canon && canon[1].startsWith(CFG.BASE_URL + '/'), 'canonical in ' + f);
    assert.match(s, /<html lang="(en|ru|de|es|zh-Hans|ja|ko)"/); assert.match(s, /<meta name="viewport"/); assert.match(s, /<title>[^<]{10,}<\/title>/);
  });
  assert.ok(types['index.html'].includes('WebApplication'));
  assert.ok(types['pan-batch-guide/index.html'].includes('FAQPage'));
  assert.ok(types['pan-batch-guide/index.html'].includes('WebApplication'));
  const faq = JSON.parse(read('pan-batch-guide/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(n => n['@type'] === 'FAQPage');
  assert.ok(faq.mainEntity.length >= 5);
  faq.mainEntity.forEach(q => { assert.equal(q['@type'], 'Question'); assert.ok(q.acceptedAnswer.text.length > 20); });
  assert.match(read('proof/index.html'), /<meta name="robots" content="noindex, nofollow">/);
});

test('audit · sitemap.xml, robots.txt, llms.txt, .nojekyll and one BASE_URL', () => {
  const xml = read('sitemap.xml');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  // tag balance (well-formedness of element structure)
  const stack = [];
  for (const m of xml.replace(/<\?xml[^>]*\?>/, '').matchAll(/<(\/?)([a-zA-Z:]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) assert.equal(stack.pop(), m[2], 'unbalanced </' + m[2] + '>'); else stack.push(m[2]);
  }
  assert.equal(stack.length, 0);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(locs.length, CFG.SITEMAP.length);
  locs.forEach(l => {
    assert.ok(l.startsWith(CFG.BASE_URL + '/'), l);
    const local = l.slice(CFG.BASE_URL.length + 1);
    assert.ok(fs.existsSync(rel(path.join(local, 'index.html'))), 'sitemap page exists: ' + l);
  });
  assert.ok(!locs.some(l => l.includes('/proof/')), 'proof page must not be in the sitemap');
  const robots = read('robots.txt');
  assert.match(robots, /^User-agent: \*/m);
  assert.ok(robots.includes('Sitemap: ' + CFG.BASE_URL + '/sitemap.xml'));
  const llms = read('llms.txt');
  assert.match(llms, /^# CakeStencil/); assert.match(llms, /^> /m); assert.ok(llms.includes(CFG.BASE_URL + '/'));
  assert.ok(fs.existsSync(rel('.nojekyll')), '.nojekyll exists');
  assert.equal(fs.statSync(rel('.nojekyll')).size, 0, '.nojekyll is empty');
  assert.equal(SITE.BASE_URL, CFG.BASE_URL, 'js/core/site.js synced with ops/site.config.cjs');
});

/** Minimal TrueType cmap reader (format 4 / 12) to prove each font really covers Latin + Cyrillic. */
function ttfHas(buf, cps) {
  const numTables = buf.readUInt16BE(4);
  let cmap = -1;
  for (let i = 0; i < numTables; i++) if (buf.toString('latin1', 12 + i * 16, 16 + i * 16) === 'cmap') cmap = buf.readUInt32BE(12 + i * 16 + 8);
  if (cmap < 0) return false;
  const n = buf.readUInt16BE(cmap + 2), maps = [];
  for (let i = 0; i < n; i++) {
    const off = cmap + buf.readUInt32BE(cmap + 4 + i * 8 + 4), fmt = buf.readUInt16BE(off);
    if (fmt === 4) {
      const seg = buf.readUInt16BE(off + 6) / 2, ends = off + 14, starts = ends + seg * 2 + 2;
      maps.push(cp => { for (let s = 0; s < seg; s++) if (cp <= buf.readUInt16BE(ends + s * 2)) return cp >= buf.readUInt16BE(starts + s * 2); return false; });
    } else if (fmt === 12) {
      const groups = buf.readUInt32BE(off + 12);
      maps.push(cp => { for (let g = 0; g < groups; g++) { const o = off + 16 + g * 12; if (cp >= buf.readUInt32BE(o) && cp <= buf.readUInt32BE(o + 4)) return true; } return false; });
    }
  }
  return cps.every(cp => maps.some(m => m(cp)));
}

test('audit · 4–5 local SIL OFL fonts with Cyrillic + Latin, licences included, fonts.css resolves', () => {
  const fontFiles = ALL.filter(f => /^assets\/fonts\/.+\.(ttf|woff2|otf)$/.test(f));
  assert.ok(fontFiles.length >= 4, 'font files: ' + fontFiles.length);
  const families = new Set();
  fontFiles.forEach(f => {
    const buf = fs.readFileSync(rel(f));
    if (f.endsWith('.ttf')) assert.ok(ttfHas(buf, [0x41, 0x7A, 0x0416, 0x044F, 0x0451]), 'Latin+Cyrillic+yo in ' + f);
    families.add(path.basename(f).split('-')[0]);
  });
  assert.ok(families.size >= 4 && families.size <= 6, 'families: ' + [...families]);
  const licences = ALL.filter(f => /^assets\/fonts\/OFL.*\.txt$/.test(f));
  [...families].forEach(fam => assert.ok(licences.some(l => l.toLowerCase().includes(fam.toLowerCase())), 'OFL licence for ' + fam));
  licences.forEach(l => assert.match(fs.readFileSync(rel(l), 'utf8'), /SIL Open Font License, Version 1\.1/));
  const css = read('assets/fonts/fonts.css');
  SITE.FONTS.forEach(fo => assert.ok(css.includes('font-family: "' + fo.family + '"'), 'fonts.css declares ' + fo.family));
});

test('audit · RU/EN dictionaries match and every data-i18n key exists', () => {
  const en = Object.keys(I18N.D.en).sort();
  ['ru', 'de', 'es', 'zh', 'ja', 'ko'].forEach(lc => assert.deepEqual(Object.keys(I18N.D[lc]).sort(), en, 'key parity ' + lc));
  HTML.forEach(f => {
    const s = read(f);
    for (const m of s.matchAll(/data-i18n="([^"]+)"/g)) assert.ok(I18N.D.ru[m[1]], f + ': missing key ' + m[1]);
    for (const m of s.matchAll(/data-i18n-attr="([^"]+)"/g)) m[1].split(';').forEach(p => { const k = p.split(':')[1]; assert.ok(I18N.D.ru[k], f + ': missing attr key ' + k); });
  });
});

test('audit · pan-batch-guide tables match js/core/math.js', () => {
  const html = read('pan-batch-guide/index.html'), T = GUIDE.tables();
  const r2 = v => Math.round(v * 100) / 100;
  T.round.forEach(r => {
    const re = new RegExp(`data-d="${r.d}" data-area="${r2(r.area)}" data-kvol="${r2(r.kvol)}" data-surf="${r2(r.surf)}" data-cream="${Math.round(r.cream)}" data-ganache="${Math.round(r.ganache)}"`, 'g');
    assert.equal((html.match(re) || []).length, 2, 'round ' + r.d + ' (RU + EN)');
  });
  T.square.forEach(r => assert.equal((html.match(new RegExp(`data-a="${r.a}" data-b="${r.b}" data-area="${r2(r.area)}" data-kvol="${r2(r.kvol)}"`, 'g')) || []).length, 2));
  T.bento.forEach(r => assert.equal((html.match(new RegExp(`data-d="${r.d}" data-h="${r.h}" data-per="${r2(r.perRecipe)}"`, 'g')) || []).length, 2));
  near(T.round.find(r => r.d === 24).kvol, 1.44, 1e-12);
  near(T.bento[0].perRecipe, 4, 1e-12);
  assert.equal(html, GUIDE.inject(html), 'guide is up to date (run node ops/gen-guide.cjs)');
});

test('ops · domain move is one command (sync-meta on a temporary copy)', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cakestencil-'));
  fs.cpSync(ROOT, tmp, { recursive: true, filter: src => !/[\\/](\.git|node_modules)([\\/]|$)/.test(src) });
  execFileSync(process.execPath, [path.join(tmp, 'ops', 'sync-meta.cjs'), 'https://cakestencil.com'], { stdio: 'pipe' });
  const idx = fs.readFileSync(path.join(tmp, 'index.html'), 'utf8');
  assert.match(idx, /<link rel="canonical" href="https:\/\/cakestencil\.com\/">/);
  assert.ok(idx.includes('https://blackpirat888.github.io/pan-size/'), 'portal tool links stay');
  assert.ok(fs.readFileSync(path.join(tmp, 'sitemap.xml'), 'utf8').includes('<loc>https://cakestencil.com/pan-batch-guide/</loc>'));
  assert.equal(fs.readFileSync(path.join(tmp, 'CNAME'), 'utf8').trim(), 'cakestencil.com');
  assert.match(fs.readFileSync(path.join(tmp, 'robots.txt'), 'utf8'), /Disallow: \/proof\//);
  assert.ok(fs.readFileSync(path.join(tmp, 'js/core/site.js'), 'utf8').includes("var BASE_URL = 'https://cakestencil.com'"));
  const leftovers = walk(tmp).filter(f => /\.(html|js|xml|txt|md)$/.test(f) && !/ops[\\/](site\.config|test|sync-meta)\.cjs$/.test(f))
    .filter(f => fs.readFileSync(f, 'utf8').includes('blackpirat888.github.io/CakeStencil'));
  assert.deepEqual(leftovers.map(f => path.relative(tmp, f)), []);
  fs.rmSync(tmp, { recursive: true, force: true });
});

const PDF_DIRECT = require('../js/core/pdf-direct.js');

test('hybrid · authentic pastry Caveat, Playfair, Nunito, Montserrat & bridged AtelierStencil fonts bundled', () => {
  const ids = SITE.FONTS.map(f => f.family);
  assert.deepEqual(ids, ['CS Caveat', 'CS Nunito', 'CS Playfair', 'CS Montserrat', 'CS AtelierStencil']);
  assert.ok(fs.existsSync(rel('assets/fonts/Caveat-Regular.ttf')));
  assert.ok(fs.existsSync(rel('assets/fonts/PlayfairDisplay-Bold.ttf')));
  assert.ok(fs.existsSync(rel('assets/fonts/AtelierStencil-Regular.ttf')));
});

test('hybrid · direct 1:1 vector PDF 1.4 generator exports A4 & US Letter calibration, cookies, tiled cake & Lambeth strip', () => {
  const bytesA4 = PDF_DIRECT.generatePdfBytes({
    paper: 'a4',
    includeCalib: true,
    includeCookies: true,
    includeCake: true,
    includeLambeth: true,
    order: 'Wedding #12',
    customer: 'Анастасия',
    cookies: { sizeMm: 80, marginMm: 6, items: [{ l1: 'Анастасия', l2: '' }, { l1: 'Дмитрий', l2: 'Стол 2' }] },
    cake: { d: 32, top: 'С ДНЁМ РОЖДЕНИЯ', center: 'Анна', bot: '2027', topR: 82, slices: 8 },
    lambeth: { d: 20, h: 10, waves: 12, glue: 15, top: 12, drop: 18, layers: true }
  });
  const pdfStr = Buffer.from(bytesA4).toString('latin1');
  assert.ok(pdfStr.startsWith('%PDF-1.4\n'));
  assert.ok(pdfStr.trimEnd().endsWith('%%EOF'));
  assert.ok(pdfStr.includes('/MediaBox [0 0 595.28 841.89]'), 'Exact A4 MediaBox in points');
  assert.ok(pdfStr.includes('283.46 283.46 re S'), 'Exact 100.0 x 100.0 mm calibration square (283.46 pt)');
  assert.ok(pdfStr.includes('/Count 10'), '1 calib + 1 cookie + 4 (2x2 320mm cake tiles) + 4 Lambeth strip segments = 10 pages');

  const bytesLetter = PDF_DIRECT.generatePdfBytes({ paper: 'letter', includeCalib: true });
  assert.ok(Buffer.from(bytesLetter).toString('latin1').includes('/MediaBox [0 0 612.00 792.00]'), 'Exact US Letter MediaBox');
});

test('hybrid · GEO & AI-Search crawler directives present in robots.txt', () => {
  const r = read('robots.txt');
  for (const bot of ['Googlebot', 'Google-Extended', 'Bingbot', 'Yandex', 'OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'PerplexityBot']) {
    assert.ok(r.includes('User-agent: ' + bot), 'robots.txt includes ' + bot);
  }
});

test('hybrid · mobile app companion bundle ID & privacy coverage verified', () => {
  assert.equal(SITE.APP.id, 'app.colibrilabs.cakestencil');
  assert.ok(read('legal/index.html').includes('app.colibrilabs.cakestencil'));
});

test('hybrid · EN-first global priority: <html lang="en">, EN|RU toggle, en_US OpenGraph, English FAQPage & detect() fallback', () => {
  assert.equal(I18N.get(), 'en', 'Default SSR / headless language must be English');
  assert.equal(I18N.detect(), 'en', 'Fallback without navigator.language must be English');
  HTML.forEach(f => {
    const s = read(f);
    const mLoc = f.match(/^(ru|de|es|zh|ja|ko)\/index\.html$/);
    const expLang = mLoc ? ({ zh: 'zh-Hans' }[mLoc[1]] || mLoc[1]) : 'en';
    assert.match(s, new RegExp('^<!DOCTYPE html>\\s*<html lang="' + expLang + '"'), f + ' starts with <html lang="' + expLang + '">');
    const enPos = s.indexOf('data-lang-btn="en"'), ruPos = s.indexOf('data-lang-btn="ru"'), koPos = s.indexOf('data-lang-btn="ko"');
    assert.ok(enPos > 0 && ruPos > enPos && koPos > ruPos, f + ' places 7 language buttons in EN..KO order');
  });
  assert.ok(!/[А-Яа-яЁё]/.test(read('index.html')), 'index.html static SSR contains zero Cyrillic');
  assert.ok(!/[А-Яа-яЁё]/.test(read('proof/index.html')), 'proof/index.html static SSR contains zero Cyrillic');
  assert.match(read('index.html'), /<meta property="og:locale" content="en_US">/);
  const faq = JSON.parse(read('pan-batch-guide/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(n => n['@type'] === 'FAQPage');
  assert.equal(faq.inLanguage, 'en', 'pan-batch-guide JSON-LD FAQPage is in English');
});

test('hybrid · localized semi-transparent placeholders & 12 vector pastry pictures on cookies, cakes & 1:1 PDF', () => {
  // 1. All 12 pastry stamps exist & render crisp vector SVG
  assert.equal(G.STAMP_IDS.length, 12);
  assert.equal(G.stampSvg('none', 50, 50, 20), '');
  G.STAMP_IDS.filter(id => id !== 'none').forEach(id => {
    const svg = G.stampSvg(id, 35, 35, 24, '#16201C', 0.4);
    assert.ok(svg.includes('data-stamp="' + id + '"'), 'stamp ' + id);
    assert.ok(svg.includes('<path ') || svg.includes('<circle '), 'vector primitives in ' + id);
  });
  // 2. Widest Name Guard reserves vertical height when a cookie picture is active (never colliding with text)
  const twoLine = [{ l1: 'Olivia', l2: 'Bride' }];
  const gNoPic = N.guard(twoLine, { shape: 'circle', sizeMm: 60, marginMm: 4, measure: N.approxMeasure });
  const gWithPic = N.guard(twoLine, { shape: 'circle', sizeMm: 60, marginMm: 4, stampFrac: 0.35, measure: N.approxMeasure });
  assert.ok(gWithPic.fontMm < gNoPic.fontMm, 'Stamp reserves vertical space so name sits cleanly below picture');
  // 3. Cookie SVG & Cake Top SVG & Direct PDF include stamps
  const cSvg = SHEETS.cookie({ l1: 'Olivia', l2: '' }, { shape: 'circle', sizeMm: 70, marginMm: 3, fontId: 'script', fontMm: 6, stamp: 'crown', stampScale: 34, cx: 40, cy: 40 });
  assert.ok(cSvg.includes('data-stamp="crown"') && cSvg.includes('Olivia'));
  const picOnlySvg = SHEETS.cookie({ l1: '', l2: '' }, { shape: 'heart', sizeMm: 70, marginMm: 3, fontId: 'script', fontMm: 6, stamp: 'bear', stampScale: 38, cx: 40, cy: 40 });
  assert.ok(picOnlySvg.includes('data-stamp="bear"') && !picOnlySvg.includes('<text '));
  const kSvg = SHEETS.cakeTop({ diameterMm: 200, fontId: 'script', ghost: true, center: { text: 'Happy\nBirthday!', size: 16, offset: 0 }, stamp: { id: 'bow', sizeMm: 36, offsetY: -26 } }, 106, 106, 't');
  assert.ok(kSvg.includes('data-stamp="bow"') && kSvg.includes('fill-opacity="0.28"'));
  const pdfBytes = PDF_DIRECT.generatePdfBytes({
    paper: 'a4', includeCalib: false, includeCookies: true, includeCake: true,
    cookies: { sizeMm: 75, marginMm: 4, stamp: 'crown', stampScale: 34, items: [{ l1: 'Olivia', l2: '' }] },
    cake: { d: 18, stamp: 'rings', stampSize: 36, stampOff: -24, top: 'Olivia & Liam', center: 'With Love', bot: '2027' }
  });
  const pdfStr = Buffer.from(pdfBytes).toString('latin1');
  assert.ok(pdfStr.includes('/Count 2') && pdfStr.includes('0.10 0.14 0.12 RG'));
  // 4. HTML inputs carry localized placeholder bindings
  const idxHtml = read('index.html');
  ['placeholder:c.listPh', 'placeholder:k.centerPh', 'placeholder:k.topPh', 'placeholder:k.botPh'].forEach(attr => {
    assert.ok(idxHtml.includes(attr), 'index.html has ' + attr);
  });
});

test('hybrid · live ghost cookie shape preview renders semi-transparent sample SVG for all 6 cutter shapes', () => {
  G.SHAPE_IDS.forEach(shape => {
    const svg = SHEETS.cookie({ l1: 'Olivia', l2: '' }, {
      shape, sizeMm: 75, marginMm: 3, fontId: 'script', fontMm: 7, cx: 45, cy: 45, guides: true, ghost: true
    });
    assert.ok(svg.includes('<path d="M'), 'outline path rendered for ' + shape);
    assert.ok(svg.includes('fill-opacity="0.28"'), 'ghost sample opacity rendered for ' + shape);
    assert.ok(svg.includes('Olivia'));
  });
  assert.ok(read('app.js').includes("t('c.sampleHint')"), 'app.js renders live ghost cookie SVG when list is empty');
});

test('hybrid · 4 cake & pie shapes (circle, heart, square, rect) & 4..16 slice rays clip to exact boundary in SVG & 1:1 PDF', () => {
  assert.deepEqual(G.CAKE_SHAPE_IDS, ['circle', 'heart', 'square', 'rect']);
  near(G.shapeRayRadius('square', 200, 0), 100, 1e-6);
  near(G.shapeRayRadius('square', 200, Math.PI / 4), 100 * Math.SQRT2, 1e-6);
  near(G.shapeRayRadius('rect', 200, Math.PI / 2), 72, 1e-6);
  const cleftR = G.shapeRayRadius('heart', 200, -Math.PI / 2);
  assert.ok(cleftR > 45 && cleftR < 70, 'Heart top cleft ray terminates at cleft, got ' + cleftR);

  for (const flatShp of ['square', 'rect']) {
    const flatSvg = SHEETS.cakeTop({
      shape: flatShp, diameterMm: 240, fontId: 'script',
      top: { text: 'Olivia', size: 9, radius: 85 },
      bottom: { text: '02.14.2027', size: 9, radius: 85 },
      center: { text: 'Happy Birthday', size: 14, offset: 0 }
    }, 130, 130, 'flat_' + flatShp);
    assert.ok(!flatSvg.includes('<textPath'), flatShp + ' uses straight horizontal lines instead of curved <textPath>');
    assert.ok(flatSvg.includes('Olivia') && flatSvg.includes('02.14.2027'), flatShp + ' renders straight top & bottom lines');
  }
  for (const shp of G.CAKE_SHAPE_IDS) {
    const svg = SHEETS.cakeTop({
      shape: shp, diameterMm: 240, fontId: 'serif', slices: 12, rings: 2,
      center: { text: 'Happy Pie', size: 14, offset: 0 }
    }, 130, 130, 'sh_' + shp);
    assert.ok(svg.includes('data-cake-shape="' + shp + '"'), 'cakeTop renders ' + shp);
    assert.equal((svg.match(/<line /g) || []).length, 12, '12 slice lines for ' + shp);

    const pdfBytes = PDF_DIRECT.generatePdfBytes({
      paper: 'a4', includeCalib: false, includeCake: true,
      cake: { shape: shp, d: 24, slices: 8, center: 'Test ' + shp }
    });
    const pdfStr = Buffer.from(pdfBytes).toString('latin1');
    assert.ok(pdfStr.startsWith('%PDF-1.4') && pdfStr.includes('\\(' + shp + '\\)'), 'PDF supports ' + shp);
  }
});
