#!/usr/bin/env node
/**
 * Generates the reference tables of pan-batch-guide/index.html from js/core/math.js,
 * so the SEO page and the calculator can never disagree.  Run: node ops/gen-guide.cjs
 * (ops/test.cjs re-computes every row and fails if the page drifts.)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const M = require('../js/core/math.js');

const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'pan-batch-guide', 'index.html');
const H_BATTER = 6;      // cm, batter height used for volume comparisons
const H_CAKE = 10;       // cm, finished cake height used for coating area
const COAT_MM = 4;       // leveling coat thickness, mm
const RHO_CREAM = 1.0;   // g/cm³, cream-cheese frosting (approx.)
const RHO_GANACHE = 1.25; // g/cm³, dark ganache 2:1 (approx.)
const BASE = { shape: 'round', a: 20, h: H_BATTER, n: 1 };

function round(d) {
  const p = { shape: 'round', a: d, h: H_BATTER, n: 1 }, c = { shape: 'round', a: d, h: H_CAKE, n: 1 };
  return {
    d, area: M.area(p), vol: M.volume(p), kvol: M.batchFactor(BASE, [p], 'volume').k,
    surf: M.surface(c), cream: M.coatingGrams(c, COAT_MM, RHO_CREAM), ganache: M.coatingGrams(c, COAT_MM, RHO_GANACHE)
  };
}
function sq(shape, a, b) {
  const p = { shape, a, b, h: H_BATTER, n: 1 }, area = M.area(p);
  return { shape, a, b, area, kvol: M.batchFactor(BASE, [p], 'volume').k, eqd: Math.sqrt(4 * area / Math.PI) };
}
function bento(d, h) {
  const p = { shape: 'round', a: d, h, n: 1 };
  return {
    d, h, vol: M.volume(p), perRecipe: M.volume(BASE) / M.volume(p), surf: M.surface(p),
    cream: M.coatingGrams(p, COAT_MM, RHO_CREAM), ganache: M.coatingGrams(p, COAT_MM, RHO_GANACHE)
  };
}

function tables() {
  return {
    round: [16, 18, 20, 22, 24, 26].map(round),
    square: [['square', 16, 16], ['square', 18, 18], ['square', 20, 20], ['square', 22, 22], ['square', 24, 24], ['rect', 30, 20], ['rect', 40, 30]].map(r => sq(r[0], r[1], r[2])),
    bento: [[10, 6], [10, 8], [12, 6]].map(r => bento(r[0], r[1])),
    params: { H_BATTER, H_CAKE, COAT_MM, RHO_CREAM, RHO_GANACHE }
  };
}

function fmt(lang, v, d) {
  return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d }).format(v);
}
const r2 = v => Math.round(v * 100) / 100;

function render(lang) {
  const T = tables(), cm = lang === 'ru' ? 'см' : 'cm', g = lang === 'ru' ? 'г' : 'g';
  const out = {};
  out.round = T.round.map(r =>
    `<tr data-d="${r.d}" data-area="${r2(r.area)}" data-kvol="${r2(r.kvol)}" data-surf="${r2(r.surf)}" data-cream="${Math.round(r.cream)}" data-ganache="${Math.round(r.ganache)}">` +
    `<td>Ø ${r.d} ${cm}</td><td class="num">${fmt(lang, r.area, 0)}</td><td class="num">${fmt(lang, r.vol, 0)}</td><td class="num"><b>×${fmt(lang, r.kvol, 2)}</b></td>` +
    `<td class="num">${fmt(lang, r.surf, 0)}</td><td class="num">${fmt(lang, r.cream, 0)} ${g}</td><td class="num">${fmt(lang, r.ganache, 0)} ${g}</td></tr>`).join('\n');
  out.square = T.square.map(r =>
    `<tr data-shape="${r.shape}" data-a="${r.a}" data-b="${r.b}" data-area="${r2(r.area)}" data-kvol="${r2(r.kvol)}">` +
    `<td>${r.shape === 'square' ? '□ ' + r.a : r.a + ' × ' + r.b} ${cm}</td><td class="num">${fmt(lang, r.area, 0)}</td><td class="num"><b>×${fmt(lang, r.kvol, 2)}</b></td><td class="num">≈ Ø ${fmt(lang, r.eqd, 1)} ${cm}</td></tr>`).join('\n');
  out.bento = T.bento.map(r =>
    `<tr data-d="${r.d}" data-h="${r.h}" data-per="${r2(r.perRecipe)}" data-cream="${Math.round(r.cream)}">` +
    `<td>Ø ${r.d} × H ${r.h} ${cm}</td><td class="num">${fmt(lang, r.vol, 0)}</td><td class="num"><b>${fmt(lang, r.perRecipe, 1)}</b></td>` +
    `<td class="num">${fmt(lang, r.surf, 0)}</td><td class="num">${fmt(lang, r.cream, 0)} ${g}</td><td class="num">${fmt(lang, r.ganache, 0)} ${g}</td></tr>`).join('\n');
  return out;
}

function inject(html) {
  ['ru', 'en'].forEach(lang => {
    const rows = render(lang);
    Object.keys(rows).forEach(key => {
      const re = new RegExp(`(<!-- GEN:${key}:${lang}:start -->)[\\s\\S]*?(<!-- GEN:${key}:${lang}:end -->)`);
      if (!re.test(html)) throw new Error('marker missing: ' + key + ':' + lang);
      html = html.replace(re, `$1\n${rows[key]}\n$2`);
    });
  });
  return html;
}

if (require.main === module) {
  const html = fs.readFileSync(FILE, 'utf8');
  const next = inject(html);
  fs.writeFileSync(FILE, next);
  console.log('pan-batch-guide tables regenerated');
}

module.exports = { tables, render, inject };
