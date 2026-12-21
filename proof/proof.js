/*! CakeStencil · client approval page (#proof) · MIT · Colibri Labs
 *  Conservative ES2015 for old mobile WebViews; pure-JS inflate + SHA-256 fallbacks come from js/core. */
(function () {
  'use strict';
  var I18N = window.CSI18n, PROOF = window.CSProof, SHEETS = window.CSSheets, GEO = window.CSGeo, SITE = window.CSSite;
  var t = function (k, v) { return I18N.t(k, v); };
  var $ = function (s) { return document.querySelector(s); };
  var esc = SHEETS.esc;

  function sGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  var theme = sGet('cakestencil.theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  $('#theme-toggle').addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    sSet('cakestencil.theme', theme);
  });

  I18N.set(I18N.detect(), false);
  I18N.apply();
  Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (b) {
    b.addEventListener('click', function () { I18N.set(b.getAttribute('data-lang-btn')); if (model) render(); });
  });

  function toast(msg, kind) {
    var el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(function () { el.parentNode && el.parentNode.removeChild(el); }, 3600);
  }

  var model = null; // { p, rev, items:[{id,label,text,kind}], marks:{id:{ok,fix}} }

  function show(id) {
    ['#proof-loading', '#proof-empty', '#proof-error', '#proof-main'].forEach(function (s) { $(s).hidden = s !== id; });
  }

  function buildItems(p) {
    var items = [];
    if (p.c) {
      if (p.c.tx) items.push({ id: 'c-tx', kind: 'cake', label: t('pr.center'), text: String(p.c.tx).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).join(' / ') });
      if (p.c.ta) items.push({ id: 'c-ta', kind: 'cake', label: t('pr.top'), text: p.c.ta });
      if (p.c.ba) items.push({ id: 'c-ba', kind: 'cake', label: t('pr.bottom'), text: p.c.ba });
    }
    (p.i || []).forEach(function (it, i) {
      var l1 = Array.isArray(it) ? it[0] : it, l2 = Array.isArray(it) ? (it[1] || '') : '';
      items.push({ id: 'i-' + i, kind: 'cookie', n: i + 1, label: '№' + (i + 1), text: l2 ? l1 + ' / ' + l2 : l1, l1: l1, l2: l2 });
    });
    return items;
  }

  function storeKey() { return 'cakestencil.proof.' + model.rev; }
  function persist() { sSet(storeKey(), JSON.stringify(model.marks)); }

  function cookieSvg(it, p) {
    var size = p.z || 70, shape = p.s || 'circle', os = GEO.outlineSize(shape, size), pad = 3;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (os.w + pad * 2) + ' ' + (os.h + pad * 2) + '" role="img" aria-label="' + esc(it.text) + '">' +
      SHEETS.cookie({ l1: it.l1, l2: it.l2 }, { shape: shape, sizeMm: size, marginMm: 0, fontId: p.f, fontMm: p.fm || 6, lineHeight: 1.18, stamp: p.st, stampScale: p.ss || 34, cx: pad + os.w / 2, cy: pad + os.h / 2 }) + '</svg>';
  }

  function itemCard(it, inner) {
    var mk = model.marks[it.id] || {};
    var cls = 'proof-item' + (mk.ok ? ' is-ok' : '') + (mk.fix ? ' is-fix' : '');
    var label = it.kind === 'cookie' ? t('pr.fix', { n: it.n }) : t('pr.fix', { n: it.label }).replace('#', '').replace('№', '');
    return '<article class="' + cls + '" data-id="' + it.id + '">' +
      '<h3><span>' + esc(it.label) + '</span></h3>' +
      (inner || '<p style="margin:0;font-size:1.05rem"><b>«' + esc(it.text) + '»</b></p>') +
      '<label class="check"><input type="checkbox" data-ok="' + it.id + '"' + (mk.ok ? ' checked' : '') + '><span>' + esc(t('pr.checked')) + '</span></label>' +
      '<label class="sr" for="fix-' + it.id + '">' + esc(label) + '</label>' +
      '<input type="text" id="fix-' + it.id + '" data-fix="' + it.id + '" value="' + esc(mk.fix || '') + '" placeholder="' + esc(t('pr.fixPh')) + '">' +
      '</article>';
  }

  function render() {
    var p = model.p;
    model.items = buildItems(p);
    I18N.apply();
    var from = [];
    if (p.m) from.push(t('pr.from') + ': ' + p.m);
    if (p.o) from.push(t('pr.order') + ': ' + p.o);
    $('#proof-from').textContent = from.join(' · ') || 'CakeStencil';
    $('#proof-rev').textContent = model.rev;

    var cakeItems = model.items.filter(function (i) { return i.kind === 'cake'; });
    $('#proof-cake').hidden = !cakeItems.length;
    if (cakeItems.length) {
      var D = p.c.d || 200, S = D + 12;
      var g = Array.isArray(p.c.g) && p.c.g.length === 10 ? p.c.g : [Math.max(6, D * 0.08), 0, Math.max(4, D * 0.055), 90, 0.6, 0, Math.max(3.5, D * 0.04), 92, 0.8, 0];
      var cake = {
        diameterMm: D, fontId: p.c.f || 'script', slices: p.c.sl || 0, guides: true,
        center: { text: p.c.tx || '', size: g[0], offset: g[1] },
        top: { text: p.c.ta || '', size: g[2], radius: g[3], spacing: g[4], rotation: g[5] },
        bottom: { text: p.c.ba || '', size: g[6], radius: g[7], spacing: g[8], rotation: g[9] },
        stamp: p.c.st ? { id: p.c.st, sizeMm: +p.c.sz || 34, offsetY: +p.c.so || 0 } : null
      };
      $('#proof-cake-svg').innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + S + ' ' + S + '">' + SHEETS.cakeTop(cake, S / 2, S / 2, 'prc') + '</svg>';
      $('#proof-cake-items').innerHTML = cakeItems.map(function (it) { return itemCard(it); }).join('');
    }
    var cookies = model.items.filter(function (i) { return i.kind === 'cookie'; });
    $('#proof-cookies').hidden = !cookies.length;
    $('#proof-cards').innerHTML = cookies.map(function (it) {
      return itemCard(it, '<div class="paper">' + cookieSvg(it, p) + '</div><p style="margin:0"><b>' + esc(it.text) + '</b></p>');
    }).join('');
    progress();
  }

  function progress() {
    var total = model.items.length, ok = 0, fix = 0;
    model.items.forEach(function (it) { var m = model.marks[it.id] || {}; if (m.fix) fix++; else if (m.ok) ok++; });
    $('#proof-progress-text').textContent = t('pr.progress', { a: ok + fix, b: total });
    $('#proof-progress').style.width = (total ? Math.round((ok + fix) / total * 100) : 0) + '%';
  }

  function report() {
    var p = model.p, lines = [t('pr.reportHead')];
    if (p.o) lines.push(t('pr.order') + ': ' + p.o);
    if (p.m) lines.push(t('pr.from') + ': ' + p.m);
    lines.push(t('pr.rev') + ': ' + model.rev);
    var ok = 0, fix = 0;
    model.items.forEach(function (it) { var m = model.marks[it.id] || {}; if (m.fix) fix++; else if (m.ok) ok++; });
    lines.push(t('pr.reportTotal', { n: model.items.length, a: ok, b: fix }));
    lines.push('');
    model.items.forEach(function (it) {
      var m = model.marks[it.id] || {}, head = it.kind === 'cake' ? t('pr.cake') + ' · ' + it.label : it.n + '.';
      if (m.fix) lines.push('✎ ' + head + ' ' + it.text + ' → «' + m.fix + '»');
      else if (m.ok) lines.push('✓ ' + head + ' ' + it.text);
      else lines.push('○ ' + head + ' ' + it.text + ' (' + t('pr.unchecked') + ')');
    });
    if (ok === model.items.length) { lines.push(''); lines.push(t('pr.reportOk')); }
    lines.push('');
    lines.push('CakeStencil · ' + SITE.DISPLAY_URL);
    return lines.join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  var main = $('#proof-main');
  main.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-ok');
    if (!id) return;
    var m = model.marks[id] || (model.marks[id] = {});
    m.ok = e.target.checked;
    var card = e.target.closest('.proof-item');
    if (card) card.classList.toggle('is-ok', m.ok);
    persist(); progress();
  });
  main.addEventListener('input', function (e) {
    var id = e.target.getAttribute('data-fix');
    if (!id) return;
    var m = model.marks[id] || (model.marks[id] = {});
    m.fix = e.target.value.trim();
    var card = e.target.closest('.proof-item');
    if (card) card.classList.toggle('is-fix', !!m.fix);
    persist(); progress();
  });
  $('#proof-all').addEventListener('click', function () {
    model.items.forEach(function (it) { (model.marks[it.id] || (model.marks[it.id] = {})).ok = true; });
    persist(); render();
  });
  $('#proof-copy').addEventListener('click', function () {
    var text = report(), area = $('#proof-report');
    area.value = text;
    copyText(text).then(function (ok) {
      if (ok) toast(t('pr.copied'));
      else { area.hidden = false; area.focus(); area.select(); toast(t('t.copyFail'), 'gold'); }
    });
  });

  function load() {
    var hash = window.location.hash;
    if (!hash || hash.length < 5) { show('#proof-empty'); return; }
    show('#proof-loading');
    PROOF.decode(hash).then(function (p) {
      if (p && p.l && !(window.location.search && window.location.search.indexOf('lang=') >= 0)) { I18N.set(p.l, false); }
      return PROOF.revisionCode(p).then(function (rev) {
        var saved = null;
        try { saved = JSON.parse(sGet('cakestencil.proof.' + rev) || 'null'); } catch (e) { saved = null; }
        model = { p: p, rev: rev, items: [], marks: saved || {} };
        show('#proof-main');
        render();
      });
    }).catch(function (err) {
      $('#proof-error-detail').textContent = String(err && err.message || err);
      show('#proof-error');
    });
  }
  window.addEventListener('hashchange', load);
  load();
})();
