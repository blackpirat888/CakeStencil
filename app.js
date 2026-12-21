/*! CakeStencil Web Studio · UI controller · MIT · Colibri Labs
 *  Vanilla ES2022, classic script (works from file:// as well as https://). */
(function () {
  'use strict';

  const SITE = window.CSSite, I18N = window.CSI18n, GEO = window.CSGeo, NAMES = window.CSNames,
    MATH = window.CSMath, SHEETS = window.CSSheets, PROOF = window.CSProof, CONTOUR = window.CSContour;
  const t = (k, v) => I18N.t(k, v);
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const STORE = 'cakestencil.project.v2', THEME = 'cakestencil.theme';

  /* ---------------- storage (wrapped: file:// / private mode may throw) ---------------- */
  let storageOk = true;
  function sGet(k) { try { return window.localStorage.getItem(k); } catch (e) { storageOk = false; return null; } }
  function sSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { storageOk = false; return false; } }

  /* ---------------- presets ---------------- */
  const PRESET_NAMES = {
    sponge: {
      ru: ['Яйца', 'Сахар', 'Мука пшеничная', 'Сливочное масло, растопленное'],
      en: ['Eggs', 'Sugar', 'Plain flour', 'Melted butter'],
      de: ['Eier', 'Zucker', 'Weizenmehl', 'Geschmolzene Butter'],
      es: ['Huevos', 'Azúcar', 'Harina de trigo', 'Mantequilla derretida'],
      zh: ['鸡蛋', '细砂糖', '低筋面粉', '融化黄油'],
      ja: ['全卵', 'グラニュー糖', '薄力粉', '溶かしバター'],
      ko: ['계란', '설탕', '박력분', '녹인 버터']
    },
    creamcheese: {
      ru: ['Сливочный сыр', 'Сливочное масло', 'Сахарная пудра'],
      en: ['Cream cheese', 'Unsalted butter', 'Powdered sugar'],
      de: ['Frischkäse', 'Ungesalzene Butter', 'Puderzucker'],
      es: ['Queso crema', 'Mantequilla sin sal', 'Azúcar glas'],
      zh: ['奶油奶酪', '无盐黄油', '糖粉'],
      ja: ['クリームチーズ', '無염バター'.replace('염','塩'), '粉糖'],
      ko: ['크림치즈', '무염 버터', '슈가파우더']
    },
    ganache: {
      ru: ['Тёмный шоколад', 'Сливки 33%'],
      en: ['Dark chocolate', 'Heavy cream 33%'],
      de: ['Zartbitterschokolade', 'Schlagsahne 33%'],
      es: ['Chocolate negro', 'Nata para montar 33%'],
      zh: ['黑巧克力', '淡奶油 33%'],
      ja: ['ダークチョコレート', '生クリーム 35%'],
      ko: ['다크 초콜릿', '생크림 35%']
    },
    ginger: {
      ru: ['Мука пшеничная', 'Мёд', 'Сливочное масло', 'Сахар', 'Яйца', 'Пряные специи', 'Сода'],
      en: ['Plain flour', 'Honey', 'Butter', 'Sugar', 'Eggs', 'Gingerbread spice', 'Baking soda'],
      de: ['Weizenmehl', 'Honig', 'Butter', 'Zucker', 'Eier', 'Lebkuchengewürz', 'Natron'],
      es: ['Harina de trigo', 'Miel', 'Mantequilla', 'Azúcar', 'Huevos', 'Especias de jengibre', 'Bicarbonato'],
      zh: ['中筋面粉', '蜂蜜', '黄油', '细砂糖', '鸡蛋', '姜饼香料粉', '小苏打'],
      ja: ['薄力粉', 'はちみつ', 'バター', '砂糖', '卵', 'ジンジャースパイス', '重曹'],
      ko: ['박력분', '꿀', '버터', '설탕', '계란', '진저브레드 스파이스', '베이킹소다']
    }
  };
  const PRESETS = {
    sponge: { mode: 'volume', amounts: [[4, 'egg'], [120, 'g'], [120, 'g'], [30, 'g']] },
    creamcheese: { mode: 'surface', amounts: [[340, 'g'], [100, 'g'], [90, 'g']] },
    ganache: { mode: 'surface', amounts: [[300, 'g'], [150, 'g']] },
    ginger: { mode: 'volume', amounts: [[400, 'g'], [150, 'g'], [100, 'g'], [100, 'g'], [1, 'egg'], [10, 'g'], [5, 'g']] }
  };
  function presetLines(id, lang) {
    const p = PRESETS[id], nm = PRESET_NAMES[id] && (PRESET_NAMES[id][lang] || PRESET_NAMES[id].en);
    return (p && nm) ? p.amounts.map((a, idx) => ({ name: nm[idx], amount: a[0], unit: a[1] })) : [];
  }

  function cakeDemoText(l) {
    const map = {
      en: { center: 'Happy\nBirthday!', top: 'Olivia', bot: '02 · 14 · 2027' },
      ru: { center: 'С днём\nрождения!', top: 'Анна', bot: '14 · 02 · 2027' },
      de: { center: 'Alles Gute\nzum Geburtstag!', top: 'Emilia', bot: '14 · 02 · 2027' },
      es: { center: '¡Feliz\nCumpleaños!', top: 'Sofía', bot: '14 · 02 · 2027' },
      zh: { center: '生日快乐！', top: '林小雨', bot: '2027 · 02 · 14' },
      ja: { center: 'お誕生日\nおめでとう！', top: 'さくら', bot: '2027 · 02 · 14' },
      ko: { center: '생일\n축하해요!', top: '서연', bot: '2027 · 02 · 14' }
    };
    return map[l] || map.en;
  }
  function weddingDemo(l) {
    if (l === 'ru') return NAMES.DEMO.wedding;
    if (NAMES.DEMO.weddingByLang && NAMES.DEMO.weddingByLang[l]) return NAMES.DEMO.weddingByLang[l];
    return NAMES.DEMO.weddingEn;
  }
  function kidsDemo(l) {
    if (l === 'ru') return NAMES.DEMO.kids;
    if (NAMES.DEMO.kidsByLang && NAMES.DEMO.kidsByLang[l]) return NAMES.DEMO.kidsByLang[l];
    return NAMES.DEMO.kidsByLang ? NAMES.DEMO.kidsByLang.en : NAMES.DEMO.kids;
  }

  function defaults(lang) {
    return {
      v: 1, tab: 'cookies',
      cookies: { text: '', pair: false, shape: 'circle', sizeMm: 70, unit: 'mm', marginMm: 3, font: 'script', guides: false, stamp: 'none', stampScale: 34, qty: 6, img: null },
      cake: {
        shape: 'circle', d: 20, font: 'script', center: '', centerSize: 16, centerOff: 0,
        top: '', topSize: 11, topR: 90, topSp: 0.8, topRot: 0,
        bot: '', botSize: 7, botR: 92, botSp: 1, botRot: 0,
        slices: 0, sliceRot: 0, rings: 0, markers: 0, markerR: 82,
        stamp: 'none', stampSize: 34, stampOff: -26,
        img: null
      },
      lambeth: { d: 20, h: 10, sync: true, waves: 12, drop: 18, top: 12, pricks: 5, glue: 15, layers: false },
      batch: {
        mode: 'volume', unit: 'cm', preset: 'sponge', egg: 50,
        source: { shape: 'round', a: 20, b: 20, h: 6, n: 1 },
        targets: [{ shape: 'round', a: 24, b: 24, h: 6, n: 1 }],
        ings: presetLines('sponge', lang)
      },
      print: { paper: 'a4', calib: true, cookies: true, cake: false, lambeth: false, mini: false, mirror: false, numbering: true, order: '', customer: '' },
      proof: { kind: 'cookies', maker: '' }
    };
  }

  function merge(base, over) {
    if (!over || typeof over !== 'object') return base;
    Object.keys(base).forEach(k => {
      if (!(k in over)) return;
      const b = base[k], o = over[k];
      if (b && typeof b === 'object' && !Array.isArray(b) && o && typeof o === 'object' && !Array.isArray(o)) base[k] = merge(b, o);
      else if (o !== undefined) base[k] = o;
    });
    return base;
  }

  /* ---------------- state ---------------- */
  let lang = I18N.detect();
  I18N.set(lang, false);
  let state = defaults(lang);
  try {
    const raw = sGet(STORE);
    if (raw) state = merge(defaults(lang), JSON.parse(raw));
  } catch (e) { /* corrupt save → defaults */ }

  let saveTimer = 0, warnedStorage = false;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      let ok = sSet(STORE, JSON.stringify(state));
      if (!ok && state.cake.img) {
        const copy = JSON.parse(JSON.stringify(state)); copy.cake.img.src = null;
        ok = sSet(STORE, JSON.stringify(copy));
      }
      if (!ok && !warnedStorage) { warnedStorage = true; toast(t('t.noStorage'), 'gold', 5000); }
    }, 350);
  }

  /* ---------------- toast & modal (no alert/confirm) ---------------- */
  function toast(msg, kind, ms) {
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), ms || 3200);
  }
  function modal(opts) {
    return new Promise(resolve => {
      const m = $('#modal'), ok = $('#modal-ok'), cancel = $('#modal-cancel'), prev = document.activeElement;
      $('#modal-title').textContent = opts.title; $('#modal-text').textContent = opts.text;
      ok.textContent = opts.ok || t('m.ok'); cancel.textContent = opts.cancel || t('m.cancel');
      cancel.hidden = opts.cancel === false;
      m.hidden = false; ok.focus();
      const done = v => { m.hidden = true; ok.onclick = cancel.onclick = null; document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); resolve(v); };
      const onKey = e => { if (e.key === 'Escape') done(false); };
      document.addEventListener('keydown', onKey);
      ok.onclick = () => done(true); cancel.onclick = () => done(false);
      m.onclick = e => { if (e.target === m) done(false); };
    });
  }

  /* ---------------- number formatting ---------------- */
  function nf(v, d) {
    try { return new Intl.NumberFormat(({ en: 'en-US', ru: 'ru-RU', de: 'de-DE', es: 'es-ES', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' }[lang] || 'en-US'), { maximumFractionDigits: d == null ? 1 : d, minimumFractionDigits: 0 }).format(v); }
    catch (e) { return String(Math.round(v * Math.pow(10, d || 1)) / Math.pow(10, d || 1)); }
  }
  const mmLabel = () => t('u.mm');
  const cmLabel = () => t('u.cm');

  /* ---------------- text measuring (canvas, real local fonts) ---------------- */
  const ctx = $('#measure-canvas').getContext('2d');
  const mcache = new Map();
  function measurer(fontId) {
    const font = SITE.canvasFont(fontId, 100);
    return function (text) {
      const key = font + '|' + text;
      if (mcache.has(key)) return mcache.get(key);
      ctx.font = font;
      const w = ctx.measureText(text).width / 100;
      mcache.set(key, w);
      return w;
    };
  }

  /* ---------------- theme & language ---------------- */
  function applyTheme(th) {
    document.documentElement.setAttribute('data-theme', th);
    const btn = $('#theme-toggle');
    if (btn) btn.setAttribute('aria-label', th === 'dark' ? t('ui.themeLight') : t('ui.themeDark'));
  }
  let theme = sGet(THEME) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(theme);
  $('#theme-toggle').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; sSet(THEME, theme); applyTheme(theme); });

  $$('[data-lang-btn]').forEach(b => b.addEventListener('click', (ev) => {
    if (b.tagName === 'A' && document.documentElement.hasAttribute('data-static-lang')) return;
    if (b.tagName === 'A') ev.preventDefault();
    const prevLang = lang, nextLang = b.getAttribute('data-lang-btn') || 'en';
    if (nextLang === prevLang) return;
    try {
      const prevWed = weddingDemo(prevLang).join('\n'), nextWed = weddingDemo(nextLang).join('\n');
      const prevKids = kidsDemo(prevLang).join('\n'), nextKids = kidsDemo(nextLang).join('\n');
      if (state.cookies.text === prevWed) { state.cookies.text = nextWed; $('#c-list').value = nextWed; }
      else if (state.cookies.text === prevKids) { state.cookies.text = nextKids; $('#c-list').value = nextKids; }
      const pCk = cakeDemoText(prevLang), nCk = cakeDemoText(nextLang);
      if (state.cake.center === pCk.center) state.cake.center = nCk.center;
      if (state.cake.top === pCk.top) state.cake.top = nCk.top;
      if (state.cake.bot === pCk.bot) state.cake.bot = nCk.bot;
      if (state.batch.preset !== 'custom') state.batch.ings = presetLines(state.batch.preset, nextLang);
    } catch (e) { /* keep user text */ }
    lang = I18N.set(nextLang);
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.has('lang')) { u.searchParams.set('lang', lang); history.replaceState(null, '', u.toString()); }
    } catch (e) { /* file:// on old engines */ }
    $('#k-center').value = state.cake.center; $('#k-top').value = state.cake.top; $('#k-bot').value = state.cake.bot;
    fillFontSelects(); buildShapeButtons(); buildCakeShapeButtons(); buildStampButtons(); applyTheme(theme); renderAll(); save();
  }));

  /* ---------------- tabs ---------------- */
  const TABS = ['cookies', 'cake', 'batch', 'print'];
  function showTab(id, focus) {
    if (!TABS.includes(id)) id = 'cookies';
    state.tab = id;
    TABS.forEach(k => {
      const tab = $('#tab-' + k), panel = $('#panel-' + k), on = k === id;
      tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
    });
    if (focus) $('#tab-' + id).focus();
    if (id === 'print') { renderPrint(); scheduleProof(); }
    if (id === 'cake') { renderCake(); renderLambeth(); }
    if (id === 'batch') renderBatch();
    save();
  }
  TABS.forEach((k, i) => {
    const tab = $('#tab-' + k);
    tab.addEventListener('click', () => showTab(k));
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        showTab(TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length], true);
      }
    });
  });

  /* ---------------- shared widgets ---------------- */
  function fillFontSelects() {
    $$('.font-select').forEach(sel => {
      const cur = sel.value;
      sel.innerHTML = SITE.FONTS.map(f => `<option value="${f.id}">${SHEETS.esc(f.label[lang] || f.label.en)}</option>`).join('');
      if (cur) sel.value = cur;
    });
    $('#c-font').value = state.cookies.font;
    $('#k-font').value = state.cake.font;
  }

  function buildShapeButtons() {
    const host = $('#c-shape');
    host.innerHTML = GEO.SHAPE_IDS.map(id => {
      const d = GEO.shapePath(id, 20, 20, 34);
      return `<button type="button" role="radio" data-shape="${id}" aria-checked="${state.cookies.shape === id}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d}"/></svg><span>${SHEETS.esc(t('shape.' + id))}</span></button>`;
    }).join('');
  }
  $('#c-shape').addEventListener('click', e => {
    const b = e.target.closest('[data-shape]');
    if (!b) return;
    state.cookies.shape = b.getAttribute('data-shape');
    $$('#c-shape [data-shape]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
    renderCookies(); save();
  });

  function buildCakeShapeButtons() {
    const host = $('#k-shape');
    if (!host) return;
    const cur = state.cake.shape || 'circle';
    host.innerHTML = (GEO.CAKE_SHAPE_IDS || ['circle', 'heart', 'square', 'rect']).map(id => {
      const d = GEO.shapePath(id, 20, 20, 32);
      return `<button type="button" role="radio" data-cake-shape="${id}" aria-checked="${cur === id}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d}"/></svg><span>${SHEETS.esc(t('shape.' + id))}</span></button>`;
    }).join('');
  }
  const kShapeHost = $('#k-shape');
  if (kShapeHost) {
    kShapeHost.addEventListener('click', e => {
      const b = e.target.closest('[data-cake-shape]');
      if (!b) return;
      state.cake.shape = b.getAttribute('data-cake-shape');
      $$('#k-shape [data-cake-shape]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
      renderCake();
      if (state.tab === 'print') renderPrint();
      save();
    });
  }

  function stampTileSvg(id) {
    if (id === 'none') {
      return '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="9"/><line x1="8" y1="20" x2="20" y2="8"/></svg>';
    }
    return '<svg viewBox="0 0 28 28" aria-hidden="true">' + GEO.stampSvg(id, 14, 14, 22, 'currentColor', 1.7) + '</svg>';
  }
  function buildStampButtons() {
    [['#c-stamp', state.cookies.stamp], ['#k-stamp', state.cake.stamp]].forEach(([sel, cur]) => {
      const host = $(sel);
      if (!host) return;
      host.innerHTML = GEO.STAMP_IDS.map(id =>
        `<button type="button" role="radio" data-stamp-id="${id}" aria-checked="${(cur || 'none') === id}">${stampTileSvg(id)}<span>${SHEETS.esc(t('stamp.' + id))}</span></button>`
      ).join('');
    });
  }

  /** Bind a range/number/checkbox/text control to a state path; outputs get a formatted value. */
  function bind(id, obj, key, opts) {
    const el = $('#' + id);
    if (!el) return;
    opts = opts || {};
    const out = $('#' + id + '-v');
    const fmt = () => { const o = obj(); if (out && o) out.textContent = opts.fmt ? opts.fmt(o[key]) : nf(o[key], 1); };
    const o0 = obj();
    if (o0) { if (el.type === 'checkbox') el.checked = !!o0[key]; else el.value = o0[key]; }
    fmt();
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      const o = obj();
      if (!o) return;
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.type === 'range' || el.type === 'number' || opts.num) {
        v = parseFloat(String(v).replace(',', '.'));
        if (!isFinite(v)) return;
      }
      o[key] = v;
      fmt();
      if (opts.after) opts.after();
      save();
    });
    return el;
  }

  /* ======================================================================
     MODULE 1 · COOKIES
     ====================================================================== */
  let cookieModel = { items: [], guard: null, parsed: null, picOnly: false };
  let processedCookieImg = null, cookieImgTimer = 0, cookieImgBound = false;

  function cookieHasPic() {
    const c = state.cookies;
    return !!((processedCookieImg && c.img) || (c.stamp && c.stamp !== 'none'));
  }

  function computeCookies() {
    const c = state.cookies;
    const parsed = NAMES.parseGuestList(c.text, { pairMode: c.pair, max: NAMES.MAX_ITEMS });
    const hasPic = cookieHasPic();
    let items = parsed.items, picOnly = false;
    if (!items.length && hasPic) {
      const n = Math.min(60, Math.max(1, Math.round(+c.qty || 6)));
      items = Array.from({ length: n }, (_, i) => ({ l1: '', l2: '', line: i }));
      picOnly = true;
    }
    const stampFrac = (hasPic && !picOnly) ? ((+c.stampScale || 34) / 100) : 0;
    const guard = NAMES.guard(parsed.items, { shape: c.shape, sizeMm: c.sizeMm, marginMm: c.marginMm, stampFrac: stampFrac, measure: measurer(c.font) });
    cookieModel = { items: items, textItems: parsed.items, guard: guard, parsed: parsed, picOnly: picOnly };
    return cookieModel;
  }

  function syncSizeInputs() {
    const c = state.cookies, num = $('#c-size');
    if (c.unit === 'in') { num.min = 1.57; num.max = 5.51; num.step = 0.05; num.value = (c.sizeMm / 25.4).toFixed(2); }
    else { num.min = 40; num.max = 140; num.step = 0.5; num.value = String(Math.round(c.sizeMm * 10) / 10); }
    $('#c-size-range').value = c.sizeMm;
    $('#c-unit').value = c.unit;
    $('#c-unit').options[0].textContent = mmLabel();
  }

  function syncCookieStampUI() {
    const c = state.cookies, hasPic = cookieHasPic(), hasNames = NAMES.parseGuestList(c.text, { pairMode: c.pair }).items.length > 0;
    const optsEl = $('#c-stamp-opts'), qtyWrap = $('#c-qty-wrap');
    if (optsEl) optsEl.hidden = !hasPic;
    if (qtyWrap) qtyWrap.hidden = !(hasPic && !hasNames);
    const clearBtn = $('#c-img-clear'), imgCtrl = $('#c-img-controls');
    if (clearBtn) clearBtn.hidden = !c.img;
    if (imgCtrl) imgCtrl.hidden = !c.img;
    if (c.img) $$('[data-cimg-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-cimg-mode') === c.img.mode)));
    $$('#c-stamp [data-stamp-id]').forEach(b => b.setAttribute('aria-checked', String(b.getAttribute('data-stamp-id') === (c.stamp || 'none'))));
  }

  function processCookieImage() {
    const im = state.cookies.img;
    if (!im || !im.src) { processedCookieImg = null; syncCookieStampUI(); renderCookies(); return; }
    const img = new Image();
    img.onload = () => {
      try {
        const nw = img.naturalWidth || 600, nh = img.naturalHeight || 600;
        const isSvg = /^data:image\/svg/i.test(im.src);
        const sz = isSvg ? { w: Math.round(nw * 800 / Math.max(nw, nh)), h: Math.round(nh * 800 / Math.max(nw, nh)) } : CONTOUR.fit(nw, nh, 800);
        const cv = document.createElement('canvas'); cv.width = sz.w; cv.height = sz.h;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#FFFFFF'; cx.fillRect(0, 0, sz.w, sz.h);
        cx.drawImage(img, 0, 0, sz.w, sz.h);
        const data = cx.getImageData(0, 0, sz.w, sz.h);
        const out = CONTOUR.process(data.data, sz.w, sz.h, { mode: im.mode, threshold: im.thr, invert: im.inv, mirror: im.mir });
        const od = cx.createImageData(sz.w, sz.h); od.data.set(out);
        cx.clearRect(0, 0, sz.w, sz.h); cx.putImageData(od, 0, 0);
        processedCookieImg = { href: cv.toDataURL('image/png'), aspect: sz.h / sz.w };
        syncCookieStampUI(); renderCookies();
        if (state.tab === 'print') renderPrint();
      } catch (e) {
        processedCookieImg = null; toast(t('t.imgFail'), 'bad'); renderCookies();
      }
    };
    img.onerror = () => toast(t('t.imgFail'), 'bad');
    img.src = im.src;
  }
  function scheduleCookieImage() { clearTimeout(cookieImgTimer); cookieImgTimer = setTimeout(processCookieImage, 90); }

  function renderCookies() {
    syncCookieStampUI();
    const c = state.cookies, m = computeCookies(), g = m.guard;
    $('#c-count').textContent = t('c.count', { n: m.items.length });
    const tr = $('#c-trunc');
    tr.hidden = !m.parsed.truncated;
    if (m.parsed.truncated) tr.textContent = t('c.truncated', { n: m.parsed.truncated });
    $('#c-margin-val').textContent = nf(c.marginMm, 1) + ' ' + mmLabel();

    const guardEl = $('#c-guard'), issues = $('#c-issues'), prev = $('#c-preview');
    if (!m.items.length) {
      const sampleItem = { l1: cakeDemoText(lang).top, l2: '' };
      const sg = NAMES.guard([sampleItem], { shape: c.shape, sizeMm: c.sizeMm, marginMm: c.marginMm, stampFrac: 0, measure: measurer(c.font) });
      const os0 = GEO.outlineSize(c.shape, c.sizeMm), pad0 = 6;
      const W0 = os0.w + pad0 * 2, H0 = os0.h + pad0 * 2;
      guardEl.innerHTML = `<div class="guard-meta"><span class="hint">${SHEETS.esc(t('c.sampleHint'))} · <b>${SHEETS.esc(t('shape.' + c.shape))}</b> (${nf(c.sizeMm, 0)} ${mmLabel()})</span></div>`;
      issues.innerHTML = '';
      prev.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${GEO.fmt(W0)} ${GEO.fmt(H0)}" style="max-width:280px;margin:0 auto;display:block" role="img" aria-label="${SHEETS.esc(t('shape.' + c.shape))}">` +
        SHEETS.cookie(sampleItem, { shape: c.shape, sizeMm: c.sizeMm, marginMm: c.marginMm, fontId: c.font, fontMm: sg.fontMm || 7, lineHeight: sg.lineHeight, cx: W0 / 2, cy: H0 / 2, guides: c.guides, ghost: true }) +
        `</svg>`;
      return;
    }
    if (m.picOnly) {
      guardEl.innerHTML = `<div class="guard-meta"><span class="status-chip ok">✓ ${SHEETS.esc(t('c.stampTitle'))} · ${m.items.length} × ${nf(c.sizeMm, 0)} ${mmLabel()}</span></div>`;
      issues.innerHTML = '';
    } else {
      const bad = !g.ok, w = g.perItem[g.widestIndex];
      guardEl.innerHTML =
        `<div class="guard-big${bad ? ' bad' : ''}">${nf(g.fontMm, 1)}<small>${mmLabel()}</small></div>` +
        `<div class="guard-meta"><span>${SHEETS.esc(t('c.uniform'))}</span>` +
        `<span>${SHEETS.esc(t('c.widest'))}: <b>№${g.widestIndex + 1} «${SHEETS.esc(w.widestLine)}»</b> · ${SHEETS.esc(w.limitedBy === 'width' ? t('c.limitW') : t('c.limitH'))}</span>` +
        (g.lowIndices.length
          ? `<span class="status-chip bad">${SHEETS.esc(t('c.low', { min: nf(NAMES.MIN_FONT_MM, 1), n: g.lowIndices.length }))}</span>`
          : `<span class="status-chip ok">✓ ${SHEETS.esc(t('c.ok', { min: nf(NAMES.MIN_FONT_MM, 1) }))}</span>`) + '</div>';
      issues.innerHTML = g.lowIndices.map(i => {
        const it = m.items[i];
        return `<button type="button" class="issue" data-jump="${i}">№${i + 1} ${SHEETS.esc(it.l1 + (it.l2 ? ' / ' + it.l2 : ''))} · ${nf(g.perItem[i].fit, 1)} ${mmLabel()}</button>`;
      }).join('') + (g.lowIndices.length ? `<p class="hint">${SHEETS.esc(t('c.tipLow'))}</p>` : '');
    }

    const os = GEO.outlineSize(c.shape, c.sizeMm), gap = 5, numH = 5.5;
    const cols = Math.max(1, Math.min(m.items.length, Math.round(Math.sqrt(m.items.length * 1.7)), 8));
    const rows = Math.ceil(m.items.length / cols);
    const W = cols * os.w + (cols + 1) * gap, H = rows * (os.h + numH) + (rows + 1) * gap;
    const cImgObj = (processedCookieImg && c.img) ? { href: processedCookieImg.href, aspect: processedCookieImg.aspect } : null;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${GEO.fmt(W)} ${GEO.fmt(H)}" role="img" aria-label="${SHEETS.esc(t('tab.cookies'))}">`;
    m.items.forEach((it, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const cx = gap + col * (os.w + gap) + os.w / 2, cy = gap + row * (os.h + numH + gap) + numH + os.h / 2;
      const isLow = !m.picOnly && g.perItem[i] && g.perItem[i].low;
      svg += SHEETS.cookie(it, { shape: c.shape, sizeMm: c.sizeMm, marginMm: c.marginMm, fontId: c.font, fontMm: g.fontMm || 5, lineHeight: g.lineHeight, stamp: c.stamp, stampScale: c.stampScale, image: cImgObj, cx, cy, number: i + 1, numberSize: 4, flag: isLow, guides: c.guides, idx: i });
    });
    prev.innerHTML = svg + '</svg>';
  }

  function jumpToItem(i) {
    const item = cookieModel.items[i];
    if (!item) return;
    const ta = $('#c-list'), lines = ta.value.split('\n');
    let start = 0;
    for (let k = 0; k < item.line && k < lines.length; k++) start += lines[k].length + 1;
    const end = start + (lines[item.line] || '').length;
    try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
    ta.setSelectionRange(start, end);
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 20;
    ta.scrollTop = Math.max(0, item.line * lh - ta.clientHeight / 2);
    const node = $(`#c-preview .cs-cookie[data-idx="${i}"]`);
    if (node) {
      $$('#c-preview .cs-cookie.pulse').forEach(n => n.classList.remove('pulse', 'is-focus'));
      node.classList.add('pulse', 'is-focus');
      node.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
  }
  $('#c-issues').addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) jumpToItem(+b.getAttribute('data-jump')); });
  $('#c-preview').addEventListener('click', e => { const g = e.target.closest('.cs-cookie'); if (g) jumpToItem(+g.getAttribute('data-idx')); });

  function initCookies() {
    const c = () => state.cookies;
    const ta = $('#c-list');
    ta.value = state.cookies.text;
    ta.addEventListener('input', () => { state.cookies.text = ta.value; renderCookies(); save(); });
    $('#c-demo-wedding').addEventListener('click', () => { ta.value = state.cookies.text = weddingDemo(lang).join('\n'); renderCookies(); save(); });
    $('#c-demo-kids').addEventListener('click', () => {
      ta.value = state.cookies.text = kidsDemo(lang).join('\n');
      renderCookies(); save();
    });
    $('#c-clear').addEventListener('click', () => { ta.value = state.cookies.text = ''; renderCookies(); save(); ta.focus(); });
    bind('c-pair', c, 'pair', { after: renderCookies });
    bind('c-guides', c, 'guides', { after: renderCookies });
    bind('c-margin', c, 'marginMm', { after: renderCookies });
    $('#c-font').addEventListener('change', e => { state.cookies.font = e.target.value; renderCookies(); save(); });
    $('#c-size-range').addEventListener('input', e => { state.cookies.sizeMm = +e.target.value; syncSizeInputs(); renderCookies(); save(); });
    $('#c-size').addEventListener('change', e => {
      let v = parseFloat(String(e.target.value).replace(',', '.'));
      if (!isFinite(v)) return syncSizeInputs();
      if (state.cookies.unit === 'in') v *= 25.4;
      state.cookies.sizeMm = Math.min(140, Math.max(40, v));
      syncSizeInputs(); renderCookies(); save();
    });
    $('#c-unit').addEventListener('change', e => { state.cookies.unit = e.target.value; syncSizeInputs(); save(); });
    $('#c-to-print').addEventListener('click', () => { state.print.cookies = true; syncPrintInputs(); showTab('print'); window.scrollTo({ top: $('#panel-print').offsetTop - 140, behavior: 'smooth' }); });
    $('#c-stamp').addEventListener('click', e => {
      const b = e.target.closest('[data-stamp-id]');
      if (!b) return;
      state.cookies.stamp = b.getAttribute('data-stamp-id');
      syncCookieStampUI(); renderCookies(); save();
    });
    bind('c-stamp-scale', c, 'stampScale', { fmt: v => Math.round(v) + '%', after: renderCookies });
    bind('c-qty', c, 'qty', { num: true, after: renderCookies });
    $('#c-img-file').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        const prev = state.cookies.img || {};
        state.cookies.img = { src: fr.result, mode: prev.mode || 'edges', thr: prev.thr || 115, inv: !!prev.inv, mir: !!prev.mir };
        initCookieImgBindings(); syncCookieStampUI(); processCookieImage(); save();
      };
      fr.onerror = () => toast(t('t.imgFail'), 'bad');
      fr.readAsDataURL(file);
      e.target.value = '';
    });
    $$('[data-cimg-mode]').forEach(b => b.addEventListener('click', () => {
      if (!state.cookies.img) return;
      state.cookies.img.mode = b.getAttribute('data-cimg-mode'); syncCookieStampUI(); scheduleCookieImage(); save();
    }));
    $('#c-img-clear').addEventListener('click', () => { state.cookies.img = null; processedCookieImg = null; syncCookieStampUI(); renderCookies(); save(); });
    initCookieImgBindings(); syncCookieStampUI();
    $('#c-to-proof').addEventListener('click', () => { setProofKind(state.cake && state.proof.kind === 'cake' ? 'both' : 'cookies'); showTab('print'); $('#proof-maker').scrollIntoView({ behavior: 'smooth' }); });
    syncSizeInputs();
  }
  function initCookieImgBindings() {
    if (!state.cookies.img) return;
    const im = () => state.cookies.img;
    if (cookieImgBound) {
      $('#c-img-thr').value = state.cookies.img.thr;
      $('#c-img-inv').checked = !!state.cookies.img.inv;
      $('#c-img-mir').checked = !!state.cookies.img.mir;
      return;
    }
    cookieImgBound = true;
    bind('c-img-thr', im, 'thr', { fmt: v => String(Math.round(v)), after: scheduleCookieImage });
    bind('c-img-inv', im, 'inv', { after: scheduleCookieImage });
    bind('c-img-mir', im, 'mir', { after: scheduleCookieImage });
  }

  /* ======================================================================
     MODULE 2 · CAKE TOP + IMAGE OUTLINE + LAMBETH
     ====================================================================== */
  let processedImg = null; // { href, aspect }
  let imgTimer = 0;

  function cakeModel(forPreview) {
    const k = state.cake;
    const hasAnyReal = !!(
      (k.center && k.center.trim()) ||
      (k.top && k.top.trim()) ||
      (k.bot && k.bot.trim()) ||
      (k.stamp && k.stamp !== 'none') ||
      (processedImg && k.img)
    );
    const useGhost = !!(forPreview && !hasAnyReal);
    const demo = useGhost ? cakeDemoText(lang) : null;
    return {
      shape: k.shape || 'circle', diameterMm: k.d * 10, fontId: k.font,
      ghost: useGhost,
      center: { text: useGhost ? demo.center : k.center, size: k.centerSize, offset: k.centerOff },
      top: { text: useGhost ? demo.top : k.top, size: k.topSize, radius: k.topR, spacing: k.topSp, rotation: k.topRot },
      bottom: { text: useGhost ? demo.bot : k.bot, size: k.botSize, radius: k.botR, spacing: k.botSp, rotation: k.botRot },
      slices: +k.slices, sliceRotation: k.sliceRot, rings: k.rings,
      markers: { count: k.markers, radius: k.markerR, size: Math.max(2, Math.min(5, k.d * 0.18)) },
      stamp: (k.stamp && k.stamp !== 'none') ? { id: k.stamp, sizeMm: +k.stampSize || 34, offsetY: +k.stampOff || 0 } : null,
      image: processedImg && k.img ? { href: processedImg.href, aspect: processedImg.aspect, sizeMm: k.d * 10 * k.img.scale / 100, offsetY: k.img.off } : null
    };
  }

  function cakeSheetsCount(dMm, shape) {
    const P = GEO.printable(state.print.paper);
    const os = GEO.outlineSize(shape || 'circle', dMm);
    if (os.w <= P.w && os.h <= P.h - 6) return 1;
    return GEO.tileLayout(os.w, os.h, P.w, P.h - 6, GEO.OVERLAP).sheets;
  }

  function renderCake() {
    const k = state.cake, D = k.d * 10, pad = 6;
    $('#k-d').value = k.d; $('#k-d-num').value = k.d;
    $$('#k-presets [data-d]').forEach(b => b.setAttribute('aria-pressed', String(+b.getAttribute('data-d') === +k.d)));
    $$('#k-shape [data-cake-shape]').forEach(b => b.setAttribute('aria-checked', String(b.getAttribute('data-cake-shape') === (k.shape || 'circle'))));
    const n = cakeSheetsCount(D, k.shape), paperLabel = state.print.paper === 'letter' ? 'US Letter' : 'A4';
    $('#k-sheets').textContent = n === 1 ? t('k.oneSheet') + ' (' + paperLabel + ')' : t('k.sheets', { paper: paperLabel, n: n }) + ' · ' + t('sheet.overlap') + ' 10 ' + mmLabel();
    const os = GEO.outlineSize(k.shape || 'circle', D);
    const W = os.w + pad * 2, H = os.h + pad * 2;
    $('#k-preview').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${GEO.fmt(W)} ${GEO.fmt(H)}" role="img" aria-label="${SHEETS.esc(t('k.title'))}">${SHEETS.cakeTop(cakeModel(true), W / 2, H / 2, 'kpv')}</svg>`;
  }

  function processImage() {
    const im = state.cake.img;
    if (!im || !im.src) { processedImg = null; renderCake(); return; }
    const img = new Image();
    img.onload = () => {
      try {
        const nw = img.naturalWidth || 800, nh = img.naturalHeight || 800;
        const isSvg = /^data:image\/svg/i.test(im.src);
        // vector files are rasterised large (crisp outline); bitmaps are only ever scaled down
        const sz = isSvg ? { w: Math.round(nw * 1000 / Math.max(nw, nh)), h: Math.round(nh * 1000 / Math.max(nw, nh)) } : CONTOUR.fit(nw, nh, 1000);
        const cv = document.createElement('canvas'); cv.width = sz.w; cv.height = sz.h;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#FFFFFF'; cx.fillRect(0, 0, sz.w, sz.h);
        cx.drawImage(img, 0, 0, sz.w, sz.h);
        const data = cx.getImageData(0, 0, sz.w, sz.h);
        const out = CONTOUR.process(data.data, sz.w, sz.h, { mode: im.mode, threshold: im.thr, invert: im.inv, mirror: im.mir });
        const od = cx.createImageData(sz.w, sz.h); od.data.set(out);
        cx.clearRect(0, 0, sz.w, sz.h); cx.putImageData(od, 0, 0);
        processedImg = { href: cv.toDataURL('image/png'), aspect: sz.h / sz.w };
        renderCake();
        if (state.tab === 'print') renderPrint();
      } catch (e) {
        processedImg = null; toast(t('t.imgFail'), 'bad'); renderCake();
      }
    };
    img.onerror = () => { toast(t('t.imgFail'), 'bad'); };
    img.src = im.src;
  }
  function scheduleImage() { clearTimeout(imgTimer); imgTimer = setTimeout(processImage, 90); }

  function syncImgControls() {
    const im = state.cake.img;
    $('#k-img-controls').hidden = !im;
    if (!im) return;
    $$('[data-img-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-img-mode') === im.mode)));
  }

  function initCake() {
    const k = () => state.cake;
    const r = () => { renderCake(); };
    $('#k-d').addEventListener('input', e => { setCakeD(+e.target.value); });
    $('#k-d-num').addEventListener('change', e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (isFinite(v)) setCakeD(Math.min(36, Math.max(10, v))); else renderCake(); });
    $('#k-presets').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) setCakeD(+b.getAttribute('data-d')); });
    $('#k-font').addEventListener('change', e => { state.cake.font = e.target.value; renderCake(); save(); });
    const mm = v => nf(v, 1) + ' ' + mmLabel(), pct = v => Math.round(v) + '%', deg = v => Math.round(v) + '°';
    const center = $('#k-center'); center.value = state.cake.center;
    center.addEventListener('input', () => { state.cake.center = center.value; r(); save(); });
    const top = $('#k-top'); top.value = state.cake.top;
    top.addEventListener('input', () => { state.cake.top = top.value; r(); save(); });
    const bot = $('#k-bot'); bot.value = state.cake.bot;
    bot.addEventListener('input', () => { state.cake.bot = bot.value; r(); save(); });
    bind('k-center-size', k, 'centerSize', { fmt: mm, after: r });
    bind('k-center-off', k, 'centerOff', { fmt: mm, after: r });
    bind('k-top-size', k, 'topSize', { fmt: mm, after: r });
    bind('k-top-r', k, 'topR', { fmt: pct, after: r });
    bind('k-top-sp', k, 'topSp', { fmt: mm, after: r });
    bind('k-top-rot', k, 'topRot', { fmt: deg, after: r });
    bind('k-bot-size', k, 'botSize', { fmt: mm, after: r });
    bind('k-bot-r', k, 'botR', { fmt: pct, after: r });
    bind('k-bot-sp', k, 'botSp', { fmt: mm, after: r });
    bind('k-bot-rot', k, 'botRot', { fmt: deg, after: r });
    bind('k-slices', k, 'slices', { num: true, after: r });
    bind('k-slice-rot', k, 'sliceRot', { fmt: deg, after: r });
    bind('k-rings', k, 'rings', { fmt: v => String(v), after: r });
    bind('k-markers', k, 'markers', { fmt: v => String(v), after: r });
    bind('k-marker-r', k, 'markerR', { fmt: pct, after: r });

    // image
    $('#k-img-file').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        const prev = state.cake.img || {};
        state.cake.img = { src: fr.result, mode: prev.mode || 'edges', thr: prev.thr || 110, scale: prev.scale || 45, off: prev.off || 0, inv: !!prev.inv, mir: !!prev.mir };
        initImgBindings(); syncImgControls(); processImage(); save();
      };
      fr.onerror = () => toast(t('t.imgFail'), 'bad');
      fr.readAsDataURL(file);
      e.target.value = '';
    });
    $$('[data-img-mode]').forEach(b => b.addEventListener('click', () => {
      if (!state.cake.img) return;
      state.cake.img.mode = b.getAttribute('data-img-mode'); syncImgControls(); scheduleImage(); save();
    }));
    $('#k-img-clear').addEventListener('click', () => { state.cake.img = null; processedImg = null; syncImgControls(); renderCake(); save(); });
    $('#k-demo').addEventListener('click', () => {
      const dm = cakeDemoText(lang);
      state.cake.center = center.value = dm.center;
      state.cake.top = top.value = dm.top;
      state.cake.bot = bot.value = dm.bot;
      renderCake(); save();
    });
    $('#k-clear-text').addEventListener('click', () => {
      state.cake.center = center.value = '';
      state.cake.top = top.value = '';
      state.cake.bot = bot.value = '';
      renderCake(); save();
    });
    const syncCakeStampUI = () => {
      const hasSt = !!(state.cake.stamp && state.cake.stamp !== 'none');
      $('#k-stamp-opts').hidden = !hasSt;
      $$('#k-stamp [data-stamp-id]').forEach(b => b.setAttribute('aria-checked', String(b.getAttribute('data-stamp-id') === (state.cake.stamp || 'none'))));
    };
    $('#k-stamp').addEventListener('click', e => {
      const b = e.target.closest('[data-stamp-id]');
      if (!b) return;
      state.cake.stamp = b.getAttribute('data-stamp-id');
      syncCakeStampUI(); renderCake(); save();
    });
    bind('k-stamp-size', k, 'stampSize', { fmt: mm, after: r });
    bind('k-stamp-off', k, 'stampOff', { fmt: mm, after: r });
    syncCakeStampUI();
    initImgBindings(); syncImgControls();
    $('#k-to-print').addEventListener('click', () => { state.print.cake = true; syncPrintInputs(); showTab('print'); });
    $('#k-to-proof').addEventListener('click', () => { setProofKind(cookieModel.items.length ? 'both' : 'cake'); showTab('print'); $('#proof-maker').scrollIntoView({ behavior: 'smooth' }); });
  }
  let imgBound = false;
  function initImgBindings() {
    if (!state.cake.img) return;
    const im = () => state.cake.img;
    if (imgBound) {
      ['thr', 'scale', 'off'].forEach(key => {
        const id = { thr: 'k-img-thr', scale: 'k-img-scale', off: 'k-img-off' }[key];
        $('#' + id).value = state.cake.img[key];
        $('#' + id).dispatchEvent(new Event('sync'));
      });
      $('#k-img-inv').checked = state.cake.img.inv; $('#k-img-mir').checked = state.cake.img.mir;
      refreshImgOutputs();
      return;
    }
    imgBound = true;
    bind('k-img-thr', im, 'thr', { fmt: v => String(Math.round(v)), after: scheduleImage });
    bind('k-img-scale', im, 'scale', { fmt: v => Math.round(v) + '%', after: renderCake });
    bind('k-img-off', im, 'off', { fmt: v => nf(v, 0) + ' ' + mmLabel(), after: renderCake });
    bind('k-img-inv', im, 'inv', { after: scheduleImage });
    bind('k-img-mir', im, 'mir', { after: scheduleImage });
  }
  function refreshImgOutputs() {
    const im = state.cake.img; if (!im) return;
    $('#k-img-thr-v').textContent = String(Math.round(im.thr));
    $('#k-img-scale-v').textContent = Math.round(im.scale) + '%';
    $('#k-img-off-v').textContent = nf(im.off, 0) + ' ' + mmLabel();
  }

  function setCakeD(d) {
    state.cake.d = Math.round(d * 2) / 2;
    if (state.lambeth.sync) { state.lambeth.d = state.cake.d; $('#l-d').value = state.lambeth.d; renderLambeth(); }
    renderCake(); save();
  }

  function lambethOpts() {
    const l = state.lambeth;
    return { diameterMm: (l.sync ? state.cake.d : l.d) * 10, heightMm: l.h * 10, waves: l.waves, dropMm: l.drop, topOffsetMm: l.top, pricksPerSwag: l.pricks, glueMm: l.glue, layers: l.layers ? 2 : 1 };
  }

  function renderLambeth() {
    const l = state.lambeth, o = lambethOpts(), s = GEO.lambethStrip(o);
    $('#l-d').disabled = !!l.sync;
    if (l.sync) $('#l-d').value = state.cake.d;
    const P = GEO.printable(state.print.paper), pcs = GEO.stripPieces(s.totalLength, P.h - 8, GEO.OVERLAP);
    const paperLabel = state.print.paper === 'letter' ? 'US Letter' : 'A4';
    $('#l-info').innerHTML =
      `<div><dt>${SHEETS.esc(t('l.length'))}</dt><dd>${nf(s.length, 1)} ${mmLabel()}</dd></div>` +
      `<div><dt>${SHEETS.esc(t('l.swag'))}</dt><dd>${nf(s.swagWidth, 1)} ${mmLabel()}</dd></div>` +
      `<div><dt>${SHEETS.esc(t('l.pieces', { paper: paperLabel }))}</dt><dd>${pcs.count}</dd></div>`;
    $('#l-warn').hidden = s.fits;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -6 ${GEO.fmt(s.totalLength + 4)} ${GEO.fmt(s.heightMm + 8)}" role="img" aria-label="Lambeth">`;
    svg += SHEETS.lambethPiece(s, 0, s.totalLength, 'lpv', { glue: t('sheet.glue') });
    pcs.pieces.forEach((p, i) => {
      if (i > 0) svg += `<rect x="${GEO.fmt(p.start)}" y="0" width="${GEO.OVERLAP}" height="${GEO.fmt(s.heightMm)}" fill="#0D7A58" fill-opacity="0.12"/>`;
      svg += `<text x="${GEO.fmt(p.start + 2)}" y="-1.5" font-size="3.4" font-family="'CS Montserrat', sans-serif" font-weight="700" fill="#0D7A58">#${i + 1}</text>`;
    });
    $('#l-preview').innerHTML = svg + '</svg>';
  }

  function initLambeth() {
    const l = () => state.lambeth, r = () => { renderLambeth(); if (state.tab === 'print') renderPrint(); };
    const mm = v => nf(v, 0) + ' ' + mmLabel();
    bind('l-d', l, 'd', { after: r });
    bind('l-h', l, 'h', { after: r });
    bind('l-sync', l, 'sync', { after: r });
    bind('l-waves', l, 'waves', { fmt: v => String(v), after: r });
    bind('l-drop', l, 'drop', { fmt: mm, after: r });
    bind('l-top', l, 'top', { fmt: mm, after: r });
    bind('l-pricks', l, 'pricks', { fmt: v => String(v), after: r });
    bind('l-glue', l, 'glue', { fmt: mm, after: r });
    bind('l-layers', l, 'layers', { after: r });
  }

  /* ======================================================================
     MODULE 3 · BATCH CALCULATOR
     ====================================================================== */
  function panRowHtml(p, idx, kind) {
    const opt = (v, k) => `<option value="${v}"${p.shape === v ? ' selected' : ''}>${SHEETS.esc(t(k))}</option>`;
    const num = (f, v, dis) => `<td><input type="number" inputmode="decimal" step="0.1" min="0" data-kind="${kind}" data-row="${idx}" data-f="${f}" value="${v}"${dis ? ' disabled' : ''} aria-label="${f}"></td>`;
    return `<tr><td><select data-kind="${kind}" data-row="${idx}" data-f="shape" aria-label="${SHEETS.esc(t('b.shape'))}">${opt('round', 'b.round')}${opt('square', 'b.square')}${opt('rect', 'b.rect')}</select></td>` +
      num('a', p.a) + num('b', p.shape === 'rect' ? p.b : '', p.shape !== 'rect') + num('h', p.h) +
      `<td><input type="number" inputmode="numeric" step="1" min="1" max="99" data-kind="${kind}" data-row="${idx}" data-f="n" value="${p.n}" aria-label="N"></td>` +
      `<td>${kind === 't' ? `<button type="button" class="row-del" data-del-target="${idx}" aria-label="${SHEETS.esc(t('b.remove'))}">×</button>` : ''}</td></tr>`;
  }

  function panLabel(p) {
    const u = state.batch.unit === 'in' ? 'in' : cmLabel();
    const dims = p.shape === 'round' ? 'Ø ' + nf(p.a, 2) : p.shape === 'square' ? '□ ' + nf(p.a, 2) : nf(p.a, 2) + '×' + nf(p.b, 2);
    return dims + ' ' + u + ' · H ' + nf(p.h, 2);
  }
  function panUnit(p) { return Object.assign({}, p, { unit: state.batch.unit }); }

  function renderBatchTables() {
    const b = state.batch;
    $('#b-source').innerHTML = panRowHtml(b.source, 0, 's');
    $('#b-targets').innerHTML = b.targets.map((p, i) => panRowHtml(p, i, 't')).join('');
    $$('[data-bmode]').forEach(x => x.setAttribute('aria-pressed', String(x.getAttribute('data-bmode') === b.mode)));
    $$('[data-bunit]').forEach(x => x.setAttribute('aria-pressed', String(x.getAttribute('data-bunit') === b.unit)));
    $('#b-add').disabled = b.targets.length >= 6;
    $('#b-preset').value = b.preset;
    $('#b-egg').value = b.egg;
    $('#b-ings').innerHTML = b.ings.map((l, i) =>
      `<tr><td><input type="text" data-ing="${i}" data-f="name" value="${SHEETS.esc(l.name)}" aria-label="${SHEETS.esc(t('b.ing'))}"></td>` +
      `<td><input type="number" inputmode="decimal" step="0.1" min="0" data-ing="${i}" data-f="amount" value="${l.amount}" aria-label="${SHEETS.esc(t('b.amount'))}"></td>` +
      `<td><select data-ing="${i}" data-f="unit" aria-label="${SHEETS.esc(t('b.unit'))}">` +
      ['g', 'oz', 'egg'].map(u => `<option value="${u}"${l.unit === u ? ' selected' : ''}>${SHEETS.esc(t(u === 'g' ? 'b.unitG' : u === 'oz' ? 'b.unitOz' : 'b.unitEgg'))}</option>`).join('') +
      `</select></td><td><button type="button" class="row-del" data-del-ing="${i}" aria-label="${SHEETS.esc(t('b.remove'))}">×</button></td></tr>`).join('');
  }

  function renderBatchResults() {
    const b = state.batch, surf = b.mode === 'surface';
    const src = panUnit(b.source), tg = b.targets.map(panUnit);
    const F = MATH.batchFactor(src, tg, b.mode);
    const metricUnit = surf ? 'cm²' : 'cm³';
    $('#b-k').textContent = '×' + nf(F.k, 3);
    $('#b-formula').innerHTML = surf
      ? `K<sub>surf</sub> = Σ N<sub>2</sub>·(A<sub>2</sub> + P<sub>2</sub>·H<sub>2</sub>) / N<sub>1</sub>·(A<sub>1</sub> + P<sub>1</sub>·H<sub>1</sub>) = ${nf(F.sum, 1)} / ${nf(F.base, 1)} ${metricUnit} = <b>${nf(F.k, 3)}</b>`
      : `K<sub>vol</sub> = Σ N<sub>2</sub>·A<sub>2</sub>·H<sub>2</sub> / N<sub>1</sub>·A<sub>1</sub>·H<sub>1</sub> = ${nf(F.sum, 1)} / ${nf(F.base, 1)} ${metricUnit} = <b>${nf(F.k, 3)}</b>`;
    const metricName = surf ? t('b.metricSurf') : t('b.metricVol');
    $('#b-rows').innerHTML = `<thead><tr><th>${SHEETS.esc(t('b.shape'))}</th><th class="num">${SHEETS.esc(metricName)}, ${metricUnit}</th><th class="num">N</th><th class="num">${SHEETS.esc(t('b.share'))}</th></tr></thead><tbody>` +
      `<tr><td>${SHEETS.esc(panLabel(b.source))} <span class="hint">(${SHEETS.esc(t('b.source').split(' (')[0])})</span></td><td class="num">${nf(MATH[surf ? 'surface' : 'volume'](src), 1)}</td><td class="num">${b.source.n}</td><td class="num">—</td></tr>` +
      F.rows.map((r, i) => `<tr><td>${SHEETS.esc(panLabel(b.targets[i]))}</td><td class="num">${nf(r.each, 1)}</td><td class="num">${r.n}</td><td class="num">${nf(r.share * 100, 1)}%</td></tr>`).join('') +
      `<tr class="total"><td>K</td><td class="num">${nf(F.sum, 1)}</td><td></td><td class="num"><b>×${nf(F.k, 3)}</b></td></tr></tbody>`;

    const R = MATH.scaleRecipe(b.ings, F.k, b.egg);
    const unitName = u => t(u === 'g' ? 'b.unitG' : u === 'oz' ? 'b.unitOz' : 'b.unitEgg');
    $('#b-out').innerHTML = `<thead><tr><th>${SHEETS.esc(t('b.ing'))}</th><th class="num">1×</th><th class="num">×${nf(F.k, 2)}</th><th class="num">${SHEETS.esc(t('b.unitG'))}</th></tr></thead><tbody>` +
      R.lines.map((l, i) => {
        const orig = b.ings[i];
        let scaled = nf(l.scaledAmount, l.unit === 'g' ? 0 : 2) + ' ' + unitName(l.unit);
        if (l.unit === 'egg') scaled = nf(l.scaledAmount, 2) + ' ' + unitName('egg') + ' <span class="hint">(' + SHEETS.esc(t('b.eggsWhole', { n: l.eggsWhole, g: nf(l.eggsExtraGrams, 0) })) + ')</span>';
        return `<tr><td>${SHEETS.esc(l.name || '—')}</td><td class="num">${nf(+orig.amount || 0, 2)} ${SHEETS.esc(unitName(l.unit))}</td><td class="num">${scaled}</td><td class="num">${nf(l.scaledGrams, 0)}</td></tr>`;
      }).join('') +
      `<tr class="total"><td>${SHEETS.esc(t('b.total'))}</td><td class="num">${nf(R.baseGrams, 0)} ${SHEETS.esc(t('b.unitG'))}</td><td></td><td class="num"><b>${nf(R.totalGrams, 0)}</b></td></tr></tbody>`;

    const split = MATH.splitGrams(R.totalGrams, F);
    const perPanRounded = MATH.roundKeepTotal(split.map(s => s.rowTotal), R.totalGrams);
    $('#b-per-pan').innerHTML = `<thead><tr><th>${SHEETS.esc(t('b.shape'))}</th><th class="num">N</th><th class="num">${SHEETS.esc(t('b.each'))}, ${SHEETS.esc(t('b.unitG'))}</th><th class="num">${SHEETS.esc(t('b.rowTotal'))}, ${SHEETS.esc(t('b.unitG'))}</th></tr></thead><tbody>` +
      split.map((s, i) => `<tr><td>${SHEETS.esc(panLabel(b.targets[i]))}</td><td class="num">${s.n}</td><td class="num"><b>${nf(s.perPan, 0)}</b></td><td class="num">${nf(perPanRounded[i], 0)}</td></tr>`).join('') +
      `<tr class="total"><td>${SHEETS.esc(t('b.total'))}</td><td></td><td></td><td class="num">${nf(R.totalGrams, 0)}</td></tr></tbody>`;
  }

  function renderBatch() { renderBatchTables(); renderBatchResults(); }

  function initBatch() {
    const host = $('#panel-batch');
    host.addEventListener('input', e => {
      const el = e.target;
      if (el.dataset.kind) {
        const p = el.dataset.kind === 's' ? state.batch.source : state.batch.targets[+el.dataset.row];
        if (!p) return;
        const f = el.dataset.f;
        if (f === 'shape') return;
        const v = parseFloat(String(el.value).replace(',', '.'));
        if (!isFinite(v)) return;
        p[f] = f === 'n' ? Math.max(0, Math.round(v)) : Math.max(0, v);
        if (f === 'a' && p.shape !== 'rect') p.b = p[f];
        renderBatchResults(); save();
      } else if (el.dataset.ing != null) {
        const l = state.batch.ings[+el.dataset.ing];
        if (!l) return;
        if (el.dataset.f === 'name') l.name = el.value;
        else if (el.dataset.f === 'amount') { const v = parseFloat(String(el.value).replace(',', '.')); if (!isFinite(v)) return; l.amount = v; }
        state.batch.preset = 'custom'; $('#b-preset').value = 'custom';
        renderBatchResults(); save();
      }
    });
    host.addEventListener('change', e => {
      const el = e.target;
      if (el.dataset.kind && el.dataset.f === 'shape') {
        const p = el.dataset.kind === 's' ? state.batch.source : state.batch.targets[+el.dataset.row];
        p.shape = el.value;
        if (p.shape === 'rect' && (!p.b || p.b === p.a)) p.b = Math.round(p.a * 0.75 * 10) / 10;
        if (p.shape !== 'rect') p.b = p.a;
        renderBatch(); save();
      } else if (el.dataset.ing != null && el.dataset.f === 'unit') {
        state.batch.ings[+el.dataset.ing].unit = el.value;
        state.batch.preset = 'custom'; $('#b-preset').value = 'custom';
        renderBatchResults(); save();
      }
    });
    host.addEventListener('click', e => {
      const dt = e.target.closest('[data-del-target]'), di = e.target.closest('[data-del-ing]');
      if (dt) {
        if (state.batch.targets.length > 1) state.batch.targets.splice(+dt.dataset.delTarget, 1);
        renderBatch(); save();
      } else if (di) {
        state.batch.ings.splice(+di.dataset.delIng, 1); state.batch.preset = 'custom';
        renderBatch(); save();
      }
    });
    $$('[data-bmode]').forEach(b => b.addEventListener('click', () => { state.batch.mode = b.dataset.bmode; renderBatch(); save(); }));
    $$('[data-bunit]').forEach(b => b.addEventListener('click', () => {
      const u = b.dataset.bunit, bt = state.batch;
      if (u === bt.unit) return;
      const k = u === 'in' ? 1 / 2.54 : 2.54, conv = p => { ['a', 'b', 'h'].forEach(f => { p[f] = Math.round(p[f] * k * 100) / 100; }); };
      conv(bt.source); bt.targets.forEach(conv); bt.unit = u;
      renderBatch(); save();
    }));
    $('#b-add').addEventListener('click', () => {
      if (state.batch.targets.length >= 6) { toast(t('b.maxRows'), 'gold'); return; }
      const last = state.batch.targets[state.batch.targets.length - 1] || state.batch.source;
      state.batch.targets.push(Object.assign({}, last));
      renderBatch(); save();
    });
    $('#b-demo').addEventListener('click', () => {
      const bt = state.batch, inch = bt.unit === 'in', cv = v => inch ? Math.round(v / 2.54 * 100) / 100 : v;
      bt.source = { shape: 'round', a: cv(20), b: cv(20), h: cv(6), n: 1 };
      bt.targets = [
        { shape: 'round', a: cv(24), b: cv(24), h: cv(6), n: 1 },
        { shape: 'round', a: cv(16), b: cv(16), h: cv(6), n: 1 },
        { shape: 'round', a: cv(10), b: cv(10), h: cv(6), n: 4 }
      ];
      renderBatch(); save();
    });
    $('#b-preset').addEventListener('change', e => {
      const id = e.target.value;
      state.batch.preset = id;
      if (PRESETS[id]) { state.batch.ings = presetLines(id, lang); state.batch.mode = PRESETS[id].mode; }
      renderBatch(); save();
    });
    $('#b-egg').addEventListener('input', e => { const v = parseFloat(e.target.value); if (isFinite(v) && v > 0) { state.batch.egg = v; renderBatchResults(); save(); } });
    $('#b-add-ing').addEventListener('click', () => { state.batch.ings.push({ name: '', amount: 0, unit: 'g' }); state.batch.preset = 'custom'; renderBatch(); save(); const inputs = $$('#b-ings input[data-f="name"]'); if (inputs.length) inputs[inputs.length - 1].focus(); });
  }

  /* ======================================================================
     MODULE 4 · PRINT SHEETS + #PROOF LINK
     ====================================================================== */
  let lastPages = [];

  function syncPrintInputs() {
    const p = state.print;
    ['calib', 'cookies', 'cake', 'lambeth', 'mini', 'mirror', 'numbering'].forEach(k => { $('#p-' + k).checked = !!p[k]; });
    $('#p-order').value = p.order; $('#p-customer').value = p.customer;
    $$('[data-paper]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.paper === p.paper)));
  }

  function printDoc(idPrefix) {
    const p = state.print, c = state.cookies;
    if (!cookieModel.guard) computeCookies();
    return {
      paper: p.paper, mirror: p.mirror, numbering: p.numbering, lang: lang, idPrefix: idPrefix || 'pv',
      include: { calib: p.calib, cookies: p.cookies, cake: p.cake, lambeth: p.lambeth, mini: p.mini },
      order: { title: p.order, customer: p.customer, date: new Date().toLocaleDateString(({ en: 'en-US', ru: 'ru-RU', de: 'de-DE', es: 'es-ES', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' }[lang] || 'en-US')), rev: currentRevSync() },
      cookies: { items: cookieModel.items, shape: c.shape, sizeMm: c.sizeMm, marginMm: c.marginMm, fontId: c.font, fontMm: cookieModel.guard ? cookieModel.guard.fontMm : 5, lineHeight: NAMES.LINE_HEIGHT, stamp: c.stamp, stampScale: c.stampScale, image: (processedCookieImg && c.img) ? { href: processedCookieImg.href, aspect: processedCookieImg.aspect } : null },
      cake: cakeModel(),
      lambeth: lambethOpts()
    };
  }

  function renderPrint() {
    const pages = SHEETS.buildSheets(printDoc(), t);
    lastPages = pages;
    $('#p-count').textContent = t('p.sheets', { n: pages.length });
    const host = $('#p-sheets');
    if (!pages.length) { host.innerHTML = `<p class="empty">${SHEETS.esc(t('p.nothing'))}</p>`; return; }
    host.innerHTML = pages.map((pg, i) =>
      `<figure class="sheet-thumb"><div class="paper">${pg.svg}</div><figcaption><span>${i + 1}. ${SHEETS.esc(pg.title)}</span><button type="button" class="btn btn-ghost" data-svg="${i}">${SHEETS.esc(t('p.svg'))}</button></figcaption></figure>`).join('');
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type: type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  function preparePrintRoot() {
    const pages = SHEETS.buildSheets(printDoc('pr'), t);
    const root = $('#print-root');
    const pw = pages.length ? pages[0].pageW : 210, ph = pages.length ? pages[0].pageH : 297;
    root.innerHTML = pages.map(pg => `<section class="sheet" style="width:${pw}mm;height:${ph}mm">${pg.svg}</section>`).join('');
    let st = $('#page-size');
    if (!st) { st = document.createElement('style'); st.id = 'page-size'; document.head.appendChild(st); }
    st.textContent = `@page { size: ${pw}mm ${ph}mm; margin: 0; }`;
  }

  function initPrint() {
    syncPrintInputs();
    const p = () => state.print, r = () => { renderPrint(); renderCake(); renderLambeth(); };
    ['calib', 'cookies', 'cake', 'lambeth', 'mini', 'mirror', 'numbering'].forEach(k => bind('p-' + k, p, k, { after: renderPrint }));
    bind('p-order', p, 'order', { after: () => { renderPrint(); scheduleProof(); } });
    bind('p-customer', p, 'customer', { after: renderPrint });
    $$('[data-paper]').forEach(b => b.addEventListener('click', () => { state.print.paper = b.dataset.paper; syncPrintInputs(); r(); save(); }));
    $('#p-sheets').addEventListener('click', e => {
      const b = e.target.closest('[data-svg]');
      if (!b) return;
      const pg = lastPages[+b.dataset.svg];
      download('cakestencil-sheet-' + (+b.dataset.svg + 1) + '.svg', '<?xml version="1.0" encoding="UTF-8"?>\n' + pg.svg, 'image/svg+xml');
    });
    $('#p-print').addEventListener('click', () => {
      renderPrint();
      if (!lastPages.length) { toast(t('p.nothing'), 'gold'); return; }
      preparePrintRoot();
      setTimeout(() => window.print(), 60);
    });
    const btnPdfDirect = $('#p-pdf-direct');
    if (btnPdfDirect && window.CSPdfDirect) {
      btnPdfDirect.addEventListener('click', () => {
        renderPrint();
        if (!lastPages.length) { toast(t('p.nothing'), 'gold'); return; }
        const fname = 'CakeStencil-1to1-' + state.print.paper.toUpperCase() + '.pdf';
        if (window.CSPdfDirect && window.CSPdfDirect.generateHighResPdfFromPagesAsync) {
          window.CSPdfDirect.generateHighResPdfFromPagesAsync(lastPages, state.print.paper).then(bytes => {
            download(fname, bytes, 'application/pdf');
          }).catch(() => {
            const bytes = window.CSPdfDirect.generatePdfBytes({
              paper: state.print.paper, includeCalib: state.print.calib, includeCookies: state.print.cookies,
              includeCake: state.print.cake, includeLambeth: state.print.lambeth, order: state.print.order,
              customer: state.print.customer,
              cookies: { shape: state.cookies.shape, sizeMm: state.cookies.sizeMm, marginMm: state.cookies.marginMm, stamp: state.cookies.stamp, stampScale: state.cookies.stampScale, items: cookieModel.items },
              cake: Object.assign({}, state.cake), lambeth: Object.assign({}, state.lambeth)
            });
            download(fname, bytes, 'application/pdf');
          });
          return;
        }
        const bytes = window.CSPdfDirect.generatePdfBytes({
          paper: state.print.paper, includeCalib: state.print.calib, includeCookies: state.print.cookies,
          includeCake: state.print.cake, includeLambeth: state.print.lambeth, order: state.print.order,
          customer: state.print.customer,
          cookies: { shape: state.cookies.shape, sizeMm: state.cookies.sizeMm, marginMm: state.cookies.marginMm, stamp: state.cookies.stamp, stampScale: state.cookies.stampScale, items: cookieModel.items },
          cake: Object.assign({}, state.cake), lambeth: Object.assign({}, state.lambeth)
        });
        download(fname, bytes, 'application/pdf');
      });
    }
    window.addEventListener('beforeprint', () => { if (!$('#print-root').children.length) preparePrintRoot(); });
    window.addEventListener('afterprint', () => { $('#print-root').innerHTML = ''; });
  }

  /* ---------- proof ---------- */
  let proofState = { url: '', rev: '', fragment: '' }, proofTimer = 0, proofSeq = 0;

  function proofPayload() {
    if (!cookieModel.guard) computeCookies();
    const kind = state.proof.kind, c = state.cookies, k = state.cake;
    const p = { o: state.print.order || '', m: state.proof.maker || '', l: lang };
    if (kind !== 'cake' && cookieModel.textItems && cookieModel.textItems.length) {
      p.f = c.font; p.s = c.shape; p.z = c.sizeMm; p.fm = cookieModel.guard.fontMm;
      if (c.stamp && c.stamp !== 'none') { p.st = c.stamp; p.ss = c.stampScale; }
      p.i = cookieModel.textItems.map(it => it.l2 ? [it.l1, it.l2] : it.l1);
    }
    if (kind !== 'cookies' && (k.center || k.top || k.bot)) {
      p.c = { d: k.d * 10, tx: k.center, ta: k.top, ba: k.bot, f: k.font, sl: +k.slices || 0, st: (k.stamp && k.stamp !== 'none') ? k.stamp : '', sz: k.stampSize, so: k.stampOff, g: [k.centerSize, k.centerOff, k.topSize, k.topR, k.topSp, k.topRot, k.botSize, k.botR, k.botSp, k.botRot] };
    }
    return PROOF.normalize(p);
  }
  function hasProofContent(p) { return !!((p.i && p.i.length) || p.c); }
  function currentRevSync() {
    const p = proofPayload();
    return hasProofContent(p) ? PROOF.revisionCodeSync(p) : '';
  }

  function setProofKind(kind) {
    state.proof.kind = kind;
    $$('[data-qkind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.qkind === kind)));
    scheduleProof(); save();
  }

  function scheduleProof() { clearTimeout(proofTimer); proofTimer = setTimeout(updateProof, 220); }

  async function updateProof() {
    const seq = ++proofSeq, p = proofPayload();
    const status = $('#q-status');
    if (!hasProofContent(p)) {
      proofState = { url: '', rev: '', fragment: '' };
      $('#q-url').value = ''; $('#q-rev').textContent = '——————'; $('#q-len').textContent = t('q.none');
      status.hidden = true; $('#q-open').setAttribute('href', SITE.BASE_URL + '/proof/');
      return;
    }
    const [frag, rev] = await Promise.all([PROOF.encode(p), PROOF.revisionCode(p)]);
    if (seq !== proofSeq) return;
    const url = PROOF.buildUrl(window.location.href, frag);
    proofState = { url, rev, fragment: frag };
    $('#q-url').value = url;
    $('#q-rev').textContent = rev;
    $('#q-open').setAttribute('href', url);
    const n = url.length;
    const lvl = n <= 2000 ? 'ok' : n <= 6000 ? 'warn' : 'bad';
    $('#q-len').textContent = t('q.len', { n: nf(n, 0) });
    status.hidden = false;
    status.className = 'status-chip ' + lvl;
    status.textContent = t(lvl === 'ok' ? 'q.lenOk' : lvl === 'warn' ? 'q.lenWarn' : 'q.lenBad');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* fall back */ }
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  async function checkProof() {
    await updateProof();
    const status = $('#q-status');
    if (!proofState.url) { toast(t('q.none'), 'gold'); return; }
    try {
      const frag = proofState.url.split('#')[1];
      const [nativeObj, fallbackObj] = await Promise.all([PROOF.decode(frag), PROOF.decode(frag, { forceFallback: true })]);
      const [r1, r2] = await Promise.all([PROOF.revisionCode(nativeObj), PROOF.revisionCode(fallbackObj)]);
      const r3 = PROOF.revisionCodeSync(fallbackObj);
      if (r1 === proofState.rev && r2 === proofState.rev && r3 === proofState.rev) {
        status.hidden = false; status.className = 'status-chip ok'; status.textContent = '✓ ' + t('q.checkOk', { rev: r1 });
        toast(t('q.checkOk', { rev: r1 }));
      } else throw new Error('rev mismatch');
    } catch (e) {
      status.hidden = false; status.className = 'status-chip bad'; status.textContent = t('q.checkFail');
      toast(t('q.checkFail'), 'bad');
    }
  }

  function initProof() {
    $$('[data-qkind]').forEach(b => b.addEventListener('click', () => setProofKind(b.dataset.qkind)));
    setProofKind(state.proof.kind);
    const maker = $('#q-maker'); maker.value = state.proof.maker;
    maker.addEventListener('input', () => { state.proof.maker = maker.value; scheduleProof(); save(); });
    $('#q-copy').addEventListener('click', async () => {
      await updateProof();
      if (!proofState.url) { toast(t('q.none'), 'gold'); return; }
      const ok = await copyText(proofState.url);
      if (ok) toast(t('q.copied'));
      else { const u = $('#q-url'); u.focus(); u.select(); toast(t('t.copyFail'), 'gold', 5000); }
    });
    $('#q-check').addEventListener('click', checkProof);
    $('#q-url').addEventListener('focus', e => e.target.select());
  }

  /* ---------------- footer: export / import / reset ---------------- */
  function initFooter() {
    $('#f-version').textContent = '· v' + SITE.VERSION;
    $('#f-export').addEventListener('click', () => download('cakestencil-project.json', JSON.stringify(state, null, 2), 'application/json'));
    $('#f-import').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const obj = JSON.parse(fr.result);
          if (!obj || obj.v !== 1) throw new Error('bad');
          state = merge(defaults(lang), obj);
          reloadInputs(); toast(t('t.imported')); save();
        } catch (err) { toast(t('t.importFail'), 'bad'); }
      };
      fr.readAsText(file);
      e.target.value = '';
    });
    $('#f-reset').addEventListener('click', async () => {
      const yes = await modal({ title: t('m.resetTitle'), text: t('m.resetText'), ok: t('m.confirm'), cancel: t('m.cancel') });
      if (!yes) return;
      state = defaults(lang); processedImg = null; processedCookieImg = null;
      reloadInputs(); save(); toast(t('t.reset'));
    });
  }

  function reloadInputs() {
    // re-sync every bound input from state
    $('#c-list').value = state.cookies.text;
    $('#c-pair').checked = state.cookies.pair; $('#c-guides').checked = state.cookies.guides; $('#c-margin').value = state.cookies.marginMm;
    syncSizeInputs(); buildShapeButtons(); buildCakeShapeButtons(); buildStampButtons(); fillFontSelects();
    $('#c-stamp-scale').value = state.cookies.stampScale; $('#c-qty').value = state.cookies.qty;
    const k = state.cake;
    $('#k-center').value = k.center; $('#k-top').value = k.top; $('#k-bot').value = k.bot;
    ['stamp-size:stampSize', 'stamp-off:stampOff', 'center-size:centerSize', 'center-off:centerOff', 'top-size:topSize', 'top-r:topR', 'top-sp:topSp', 'top-rot:topRot', 'bot-size:botSize', 'bot-r:botR', 'bot-sp:botSp', 'bot-rot:botRot', 'slices:slices', 'slice-rot:sliceRot', 'rings:rings', 'markers:markers', 'marker-r:markerR']
      .forEach(pair => { const [id, key] = pair.split(':'); $('#k-' + id).value = k[key]; });
    const l = state.lambeth;
    ['d', 'h', 'waves', 'drop', 'top', 'pricks', 'glue'].forEach(key => { $('#l-' + key).value = l[key]; });
    $('#l-sync').checked = l.sync; $('#l-layers').checked = l.layers;
    syncPrintInputs();
    $('#q-maker').value = state.proof.maker; setProofKind(state.proof.kind);
    syncImgControls(); initImgBindings();
    if (state.cake.img) processImage();
    if (state.cookies.img) processCookieImage();
    refreshOutputs();
    renderAll();
    showTab(state.tab);
  }

  function refreshOutputs() {
    $$('input[type="range"]').forEach(el => el.dispatchEvent(new Event('input')));
  }

  /* ---------------- render all ---------------- */
  function renderAll() {
    renderCookies(); renderCake(); renderLambeth(); renderBatch();
    if (state.tab === 'print') renderPrint();
    scheduleProof();
    $('#c-unit').options[0].textContent = mmLabel();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    I18N.apply();
    fillFontSelects(); buildShapeButtons(); buildCakeShapeButtons(); buildStampButtons();
    initCookies(); initCake(); initLambeth(); initBatch(); initPrint(); initProof(); initFooter();
    // App Store link appears only when configured in js/core/site.js
    if (SITE.APP.appStore) {
      const ios = $('#store-ios'), a = document.createElement('a');
      a.className = 'store-btn'; a.href = SITE.APP.appStore; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = ios.innerHTML.replace('data-i18n="app.iosSoon"', 'data-i18n="app.ios"');
      ios.replaceWith(a); I18N.apply(a);
    }
    if (state.cake.img && state.cake.img.src) processImage();
    if (state.cookies.img && state.cookies.img.src) processCookieImage();
    try {
      const qt = new URLSearchParams(window.location.search).get('tab');
      if (qt && TABS.includes(qt)) state.tab = qt;
    } catch (e) { /* old engines */ }
    renderAll();
    showTab(state.tab);
    // re-measure once local fonts are ready (canvas needs loaded faces)
    if (document.fonts && document.fonts.load) {
      Promise.all(SITE.FONTS.map(f => document.fonts.load(SITE.canvasFont(f.id, 40), 'АаZz'))).catch(() => null).then(() => {
        mcache.clear(); renderCookies(); if (state.tab === 'print') renderPrint(); scheduleProof();
      });
    }
    if (!storageOk) toast(t('t.noStorage'), 'gold', 5000);
  }

  boot();
})();
