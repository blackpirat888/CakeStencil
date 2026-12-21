/*! CakeStencil · guest-list parser & Widest Name Guard · MIT · Colibri Labs */
(function (root, factory) {
  var geo = (typeof module === 'object' && module.exports) ? require('./geometry.js') : root.CSGeo;
  var api = factory(geo);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSNames = api;
})(typeof self !== 'undefined' ? self : this, function (GEO) {
  'use strict';

  var MAX_ITEMS = 60;
  var MIN_FONT_MM = 4.5;
  var LINE_HEIGHT = 1.18;

  // "1.", "2)", "(3)", "4:", "5 -", "№6", bullets • - – — * · ▪ ● ◦ ► ✓ ✔
  var NUM_RE = /^\s*(?:№\s*\d{1,3}\s*[.)\]:\-–—]?\s*|\(?\d{1,3}\s*[.)\]:\-–—]\s*)/;
  var BULLET_RE = /^\s*[-–—•*·▪●◦►▶✓✔☐☑]+\s*/;

  function cleanLine(line) {
    var s = String(line).replace(/\t/g, ' ');
    var prev;
    do { prev = s; s = s.replace(NUM_RE, '').replace(BULLET_RE, ''); } while (s !== prev);
    return s.replace(/\s+/g, ' ').trim();
  }

  /**
   * Parse a pasted guest list.
   *  - one name per line; a single line with commas/semicolons is split on them
   *  - numbering and list bullets are stripped
   *  - "Line 1 | Line 2" makes a two-line cookie
   *  - pairMode joins every two names into one two-line cookie
   */
  function parseGuestList(text, opts) {
    opts = opts || {};
    var max = opts.max || MAX_ITEMS;
    var raw = String(text || '').replace(/\r\n?/g, '\n');
    var lines = raw.split('\n');
    var nonEmpty = lines.filter(function (l) { return l.trim(); });
    var entries = [];
    if (nonEmpty.length === 1 && /[,;]/.test(nonEmpty[0]) && nonEmpty[0].indexOf('|') < 0) {
      var srcIdx = lines.indexOf(nonEmpty[0]);
      nonEmpty[0].split(/[,;]/).forEach(function (part) { entries.push({ text: part, line: srcIdx }); });
    } else {
      lines.forEach(function (l, idx) { entries.push({ text: l, line: idx }); });
    }
    var items = [];
    entries.forEach(function (e) {
      var parts = e.text.split('|').map(cleanLine).filter(Boolean);
      if (!parts.length) return;
      items.push({ l1: parts[0], l2: parts.length > 1 ? parts.slice(1).join(' ') : '', line: e.line });
    });
    if (opts.pairMode) {
      var paired = [];
      for (var i = 0; i < items.length; i++) {
        var a = items[i];
        if (!a.l2 && i + 1 < items.length && !items[i + 1].l2) {
          paired.push({ l1: a.l1, l2: items[i + 1].l1, line: a.line });
          i++;
        } else paired.push(a);
      }
      items = paired;
    }
    var total = items.length;
    return { items: items.slice(0, max), total: total, truncated: Math.max(0, total - max) };
  }

  /**
   * Widest Name Guard.
   * measure(text) → text width at font size 1 (same unit as the font size, i.e. em-relative).
   * For each cookie: fit = min(safeW / widestLineWidth, safeH / (lines × lineHeight)).
   * One uniform font size for the whole box = min(fit); items whose own fit < minMm are flagged.
   */
  function guard(items, o) {
    var minMm = o.minMm == null ? MIN_FONT_MM : o.minMm;
    var lh = o.lineHeight || LINE_HEIGHT;
    var rawBox = GEO.safeBox(o.shape, o.sizeMm, o.marginMm);
    var reserve = o.stampFrac && o.stampFrac > 0 ? Math.min(0.62, Math.max(0.15, +o.stampFrac)) : 0;
    var box = reserve > 0
      ? { w: rawBox.w, h: Math.max(0, rawBox.h * (1 - reserve - 0.06)), dy: rawBox.dy + rawBox.h * (reserve * 0.5 + 0.03), rawH: rawBox.h, rawDy: rawBox.dy }
      : rawBox;
    var per = items.map(function (it, i) {
      var w1 = o.measure(it.l1), w2 = it.l2 ? o.measure(it.l2) : 0;
      var widest = Math.max(w1, w2), lines = it.l2 ? 2 : 1;
      var fitW = widest > 0 ? box.w / widest : Infinity;
      var fitH = box.h / (lines * lh);
      var fit = Math.max(0, Math.min(fitW, fitH));
      return { index: i, fit: fit, lines: lines, widthEm: widest, widestLine: w2 > w1 ? it.l2 : it.l1, low: fit < minMm, limitedBy: fitW < fitH ? 'width' : 'height' };
    });
    var fontMm = 0, widestIndex = -1;
    per.forEach(function (p) {
      if (widestIndex < 0 || p.fit < fontMm) { fontMm = p.fit; widestIndex = p.index; }
    });
    if (o.maxFontMm) fontMm = Math.min(fontMm, o.maxFontMm);
    var lows = per.filter(function (p) { return p.low; }).map(function (p) { return p.index; });
    return {
      fontMm: per.length ? fontMm : 0, widestIndex: widestIndex, lowIndices: lows,
      ok: per.length > 0 && fontMm >= minMm, minMm: minMm, safe: box, perItem: per, lineHeight: lh
    };
  }

  /** Approximate measurer (Node tests / before fonts load): average advance ≈ 0.56 em, narrow/wide letters adjusted. */
  function approxMeasure(text) {
    var w = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (' .,:;!|\'’'.indexOf(ch) >= 0) w += 0.28;
      else if ('iIlj1fіїtr'.indexOf(ch) >= 0) w += 0.32;
      else if (ch.charCodeAt(0) >= 0x2E80) w += 1.0;
      else if ('mwMWшщжмюЖШЩМЮ'.indexOf(ch) >= 0) w += 0.86;
      else if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) w += 0.68;
      else w += 0.56;
    }
    return w;
  }

  var DEMO = {
    wedding: ['Анна', 'Иван', 'Мария', 'Александр', 'Екатерина', 'Дмитрий', 'Ольга', 'Сергей', 'Татьяна', 'Николай',
      'Елизавета', 'Михаил', 'Ксения', 'Артём', 'Виктория', 'Константин', 'Полина', 'Владислав', 'Софья', 'Максим',
      'Анастасия-Мария', 'Глеб', 'Вера', 'Тимофей', 'Ульяна'],
    kids: ['1. Миша', '2. Соня', '3. Тёма', '4) Лиза', '5) Ваня', '• Алиса', '• Матвей', '- Варвара', '- Егор', 'Маша | 7 лет'],
    weddingEn: ['Olivia', 'Liam', 'Emma', 'Noah', 'Charlotte', 'Oliver', 'Amelia', 'Elijah', 'Sophia', 'James',
      'Isabella', 'Benjamin', 'Mia', 'Lucas', 'Evelyn', 'Alexander', 'Harper', 'Sebastian', 'Penelope', 'Theodore',
      'Anna-Victoria', 'Leo', 'Ava', 'Henry', 'Grace'],
    weddingByLang: {
      de: ['Emilia', 'Noah', 'Mia', 'Matteo', 'Sophia', 'Leon', 'Hannah', 'Paul', 'Emma', 'Elias', 'Lina', 'Luca', 'Clara', 'Felix', 'Marie', 'Jonas'],
      es: ['Sofía', 'Mateo', 'Valentina', 'Santiago', 'Isabella', 'Sebastián', 'Camila', 'Leonardo', 'Lucía', 'Diego', 'Elena', ' Alejandro', 'Martina', 'Daniel'],
      zh: ['林小雨', '陈宇轩', '苏婉清', '周子墨', '陆星辰', '沈知夏', '顾言希', '许清欢', '江屿森', '温以宁', '宋嘉禾', '叶知秋'],
      ja: ['佐藤さくら', '高橋蓮', '鈴木陽菜', '田中湊', '伊藤結衣', '渡辺蒼', '山本凛', '中村朝陽', '小林美咲', '加藤樹'],
      ko: ['김서연', '이도윤', '박지우', '최하준', '정서윤', '강시우', '조하은', '윤주원', '장민서', '임지호']
    },
    kidsByLang: {
      en: ['1. Mia', '2. Leo', '3. Ava', '4) Jack', '5) Ella', '• Max', '• Ruby', '- Theo', '- Isla', 'Emma | 7 years'],
      de: ['1. Mia', '2. Leon', '3. Emma', '4) Ben', '5) Lina', '• Finn', '• Ella', '- Noah', '- Ida', 'Emilia | 7 Jahre'],
      es: ['1. Leo', '2. Mía', '3. Hugo', '4) Emma', '5) Lucas', '• Zoe', '• Gael', '- Sara', '- Nico', 'Sofía | 7 años'],
      zh: ['1. 乐乐', '2. 朵朵', '3. 轩轩', '4) 糖糖', '5) 果果', '• 佑佑', '• 诺诺', '- 沐沐', '- 安安', '小雨 | 7 岁'],
      ja: ['1. はると', '2. ひまり', '3. みなと', '4) つむぎ', '5) あおい', '• りん', '• そら', '- ゆい', '- れん', 'さくら | 7さい'],
      ko: ['1. 서연', '2. 도윤', '3. 하은', '4) 시우', '5) 지우', '• 하준', '• 민서', '- 서준', '- 유나', '지아 | 7살']
    }
  };

  return {
    MAX_ITEMS: MAX_ITEMS, MIN_FONT_MM: MIN_FONT_MM, LINE_HEIGHT: LINE_HEIGHT,
    cleanLine: cleanLine, parseGuestList: parseGuestList, guard: guard, approxMeasure: approxMeasure, DEMO: DEMO
  };
});
