/*! CakeStencil · SVG renderers: cookies, cake top, Lambeth strip, 1:1 print sheets · MIT · Colibri Labs */
(function (root, factory) {
  var cjs = typeof module === 'object' && module.exports;
  var api = factory(cjs ? require('./geometry.js') : root.CSGeo, cjs ? require('./site.js') : root.CSSite);
  if (cjs) module.exports = api; else root.CSSheets = api;
})(typeof self !== 'undefined' ? self : this, function (GEO, SITE) {
  'use strict';

  var INK = '#16201C', CUT = '#1E2A25', GUIDE = '#7C918A', SOFT = '#9AABA4', RUBY = '#E11D48', EMERALD = '#0D7A58';
  var f = GEO.fmt;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fontAttrs(fontId) {
    var fo = SITE.font(fontId);
    return 'font-family="' + esc(fo.stack) + '" font-weight="' + fo.weight + '" font-style="' + fo.style + '"';
  }
  function uiText(x, y, size, txt, extra) {
    return '<text x="' + f(x) + '" y="' + f(y) + '" font-family="\'CS Montserrat\', \'Montserrat\', Arial, sans-serif" font-weight="600" font-size="' + f(size) + '" fill="' + INK + '"' + (extra || '') + '>' + esc(txt) + '</text>';
  }

  /* ---------------- cookie ---------------- */
  /**
   * One cookie outline + name(s) centred at (cx, cy).
   * o: { shape, sizeMm, marginMm, fontId, fontMm, lineHeight, number, flag, guides, idx }
   */
  function cookie(item, o) {
    var size = GEO.outlineSize(o.shape, o.sizeMm), box = GEO.safeBox(o.shape, o.sizeMm, o.marginMm);
    var stroke = o.flag ? RUBY : CUT, lh = o.lineHeight || 1.18, fs = Math.max(0.5, o.fontMm || 5);
    var baseCx = o.cx, baseCy = o.cy + box.dy;
    var hasText = !!(item && ((item.l1 && String(item.l1).trim()) || (item.l2 && String(item.l2).trim())));
    var hasCustomImg = !!(o.image && o.image.href);
    var hasStamp = !!(o.stamp && o.stamp !== 'none');
    var hasPic = hasCustomImg || hasStamp;
    var frac = Math.min(0.62, Math.max(0.18, (+o.stampScale || 34) / 100));
    var s = '<g class="cs-cookie"' + (o.idx != null ? ' data-idx="' + o.idx + '"' : '') + '>';
    s += '<path d="' + GEO.shapePath(o.shape, o.cx, o.cy, o.sizeMm) + '" fill="' + (o.fill || 'none') + '" stroke="' + stroke + '" stroke-width="' + (o.flag ? 0.6 : 0.35) + '"/>';
    if (o.guides) {
      s += '<rect x="' + f(baseCx - box.w / 2) + '" y="' + f(baseCy - box.h / 2) + '" width="' + f(box.w) + '" height="' + f(box.h) +
        '" fill="none" stroke="' + (o.flag ? RUBY : EMERALD) + '" stroke-width="0.2" stroke-dasharray="1.2 1"/>';
    }
    var tcy = baseCy;
    if (hasPic) {
      var picH = hasText ? Math.min(box.w * 0.72, box.h * frac) : Math.min(box.w * 0.84, box.h * Math.min(0.88, frac * 1.85));
      var picY = hasText ? (baseCy - box.h / 2 + picH / 2) : baseCy;
      if (hasText) tcy = baseCy + (picH + box.h * 0.05) / 2;
      if (hasCustomImg) {
        var asp = o.image.aspect || 1;
        var iw = asp >= 1 ? picH / asp : picH, ih = asp >= 1 ? picH : picH * asp;
        if (iw > box.w * 0.88) { iw = box.w * 0.88; ih = iw * asp; }
        s += '<image href="' + esc(o.image.href) + '" xlink:href="' + esc(o.image.href) + '" x="' + f(baseCx - iw / 2) + '" y="' + f(picY - ih / 2) + '" width="' + f(iw) + '" height="' + f(ih) + '" preserveAspectRatio="xMidYMid meet"/>';
      } else if (hasStamp && GEO.stampSvg) {
        s += GEO.stampSvg(o.stamp, baseCx, picY, picH, INK, Math.max(0.28, picH * 0.028));
      }
    }
    if (hasText) {
      var fa = fontAttrs(o.fontId) + (o.ghost ? ' fill-opacity="0.28"' : '');
      var lines = item.l2 ? [item.l1, item.l2] : [item.l1];
      lines.forEach(function (line, i) {
        var y = tcy + (i - (lines.length - 1) / 2) * fs * lh;
        s += '<text x="' + f(baseCx) + '" y="' + f(y) + '" ' + fa + ' font-size="' + f(fs) + '" text-anchor="middle" dominant-baseline="central" fill="' + (o.flag ? RUBY : INK) + '">' + esc(line) + '</text>';
      });
    }
    if (o.number != null) {
      var ns = o.numberSize || 2.2;
      s += uiText(o.cx - size.w / 2, o.cy - size.h / 2 - ns * 0.36, ns, '№' + o.number, ' fill-opacity="0.7"');
    }
    return s + '</g>';
  }

  /* ---------------- cake top ---------------- */
  /**
   * c: { diameterMm, fontId, center:{text,size,offset}, top:{text,size,radius,spacing,rotation},
   *      bottom:{…}, slices, sliceRotation, rings, markers:{count,radius,size}, image:{href,sizeMm,offsetY}, guides }
   * radius values are % of the cake radius (outer edge of letters).
   */
  function cakeTop(c, cx, cy, idp) {
    idp = idp || 'ck';
    var shp = c.shape || 'circle';
    var R = c.diameterMm / 2, s = '<g class="cs-cake" data-cake-shape="' + esc(shp) + '">';
    if (shp === 'circle') {
      s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(R) + '" fill="none" stroke="' + CUT + '" stroke-width="0.4"/>';
    } else {
      s += '<path d="' + GEO.shapePath(shp, cx, cy, c.diameterMm) + '" fill="none" stroke="' + CUT + '" stroke-width="0.4"/>';
    }
    if (c.guides !== false) {
      if (shp === 'circle') {
        s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(Math.max(0, R - 5)) + '" fill="none" stroke="' + GUIDE + '" stroke-width="0.2" stroke-dasharray="1.5 1.5"/>';
      } else if (c.diameterMm > 14) {
        s += '<path d="' + GEO.shapePath(shp, cx, cy, c.diameterMm - 10) + '" fill="none" stroke="' + GUIDE + '" stroke-width="0.2" stroke-dasharray="1.5 1.5"/>';
      }
      s += '<path d="M' + f(cx - 2) + ',' + f(cy) + 'H' + f(cx + 2) + 'M' + f(cx) + ',' + f(cy - 2) + 'V' + f(cy + 2) + '" stroke="' + GUIDE + '" stroke-width="0.25"/>';
    }
    var n = +c.slices || 0;
    if (n > 0) {
      var rot = ((+c.sliceRotation || 0) - 90) * Math.PI / 180, inner = Math.min(R * 0.12, 8);
      for (var i = 0; i < n; i++) {
        var a = rot + (i / n) * Math.PI * 2;
        var edgeR = GEO.shapeRayRadius ? GEO.shapeRayRadius(shp, c.diameterMm, a) : R;
        s += '<line x1="' + f(cx + inner * Math.cos(a)) + '" y1="' + f(cy + inner * Math.sin(a)) + '" x2="' + f(cx + edgeR * Math.cos(a)) + '" y2="' + f(cy + edgeR * Math.sin(a)) +
          '" stroke="' + GUIDE + '" stroke-width="0.3" stroke-dasharray="2 1.4"/>';
      }
    }
    var rings = +c.rings || 0;
    for (var k = 1; k <= rings; k++) {
      var frac = k / (rings + 1);
      if (shp === 'circle') {
        s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(R * frac) + '" fill="none" stroke="' + GUIDE + '" stroke-width="0.25" stroke-dasharray="0.8 1.2"/>';
      } else {
        s += '<path d="' + GEO.shapePath(shp, cx, cy, c.diameterMm * frac) + '" fill="none" stroke="' + GUIDE + '" stroke-width="0.25" stroke-dasharray="0.8 1.2"/>';
      }
    }
    var m = c.markers || {};
    if (+m.count > 0) {
      var ms = +m.size || 3;
      for (var j = 0; j < m.count; j++) {
        var b = -Math.PI / 2 + (j / m.count) * Math.PI * 2 + ((+c.sliceRotation || 0) * Math.PI / 180);
        var bEdge = GEO.shapeRayRadius ? GEO.shapeRayRadius(shp, c.diameterMm, b) : R;
        var mr = bEdge * (+m.radius || 80) / 100;
        var mx = cx + mr * Math.cos(b), my = cy + mr * Math.sin(b);
        s += '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + f(ms) + '" fill="none" stroke="' + CUT + '" stroke-width="0.3"/>' +
          '<path d="M' + f(mx - ms * 0.6) + ',' + f(my) + 'H' + f(mx + ms * 0.6) + 'M' + f(mx) + ',' + f(my - ms * 0.6) + 'V' + f(my + ms * 0.6) + '" stroke="' + CUT + '" stroke-width="0.25"/>';
      }
    }
    if (c.stamp && c.stamp.id && c.stamp.id !== 'none' && GEO.stampSvg) {
      var stSz = +c.stamp.sizeMm || 34, stOff = +c.stamp.offsetY || 0;
      s += GEO.stampSvg(c.stamp.id, cx, cy + stOff, stSz, INK, Math.max(0.35, stSz * 0.022));
    }
    var img = c.image;
    if (img && img.href) {
      var iw = img.sizeMm || R, ih = img.aspect ? iw * img.aspect : iw;
      s += '<image href="' + esc(img.href) + '" xlink:href="' + esc(img.href) + '" x="' + f(cx - iw / 2) + '" y="' + f(cy - ih / 2 + (+img.offsetY || 0)) + '" width="' + f(iw) + '" height="' + f(ih) + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    var textOp = c.ghost ? ' fill-opacity="0.28"' : '';
    var fa = fontAttrs(c.fontId) + textOp;
    var isHeart = shp === 'heart', isFlat = shp === 'square' || shp === 'rect', cakeH = GEO.outlineSize(shp, c.diameterMm).h;
    var centerBaseY = isHeart ? cy - cakeH * 0.02 : cy;
    var ct = c.center || {};
    if (ct.text) {
      var lines = String(ct.text).split('\n').filter(function (l) { return l.trim(); });
      var fs = (+ct.size || 12) * (isHeart ? 0.92 : 1), lh = 1.2;
      lines.forEach(function (line, i) {
        var y = centerBaseY + (+ct.offset || 0) + (i - (lines.length - 1) / 2) * fs * lh;
        s += '<text x="' + f(cx) + '" y="' + f(y) + '" ' + fa + ' font-size="' + f(fs) + '" text-anchor="middle" dominant-baseline="central" fill="' + INK + '">' + esc(line.trim()) + '</text>';
      });
    }
    var arcCy = isHeart ? cy + cakeH * 0.03 : cy;
    var arcBaseR = Math.min(R, cakeH / 2) * (isHeart ? 0.78 : 1);
    ['top', 'bottom'].forEach(function (side) {
      var t = c[side];
      if (!t || !t.text) return;
      var fs2 = (+t.size || 8) * (isHeart ? 0.92 : 1);
      if (isFlat) {
        var yOff = Math.max(4, (cakeH / 2) * ((+t.radius || 85) / 100) - 0.55 * fs2);
        var yLine = side === 'top' ? (cy - yOff) : (cy + yOff);
        s += '<g transform="rotate(' + f(+t.rotation || 0) + ' ' + f(cx) + ' ' + f(cy) + ')">' +
          '<text x="' + f(cx) + '" y="' + f(yLine) + '" ' + fa + ' font-size="' + f(fs2) + '" letter-spacing="' + f(+t.spacing || 0) + '" text-anchor="middle" dominant-baseline="central" fill="' + INK + '">' + esc(t.text) + '</text></g>';
        return;
      }
      var outer = arcBaseR * (+t.radius || 85) / 100;
      var r = side === 'top' ? Math.max(1, outer - 0.72 * fs2) : outer;
      var id = idp + '-' + side;
      s += '<g transform="rotate(' + f(+t.rotation || 0) + ' ' + f(cx) + ' ' + f(arcCy) + ')">' +
        '<path id="' + id + '" d="' + GEO.arcPath(cx, arcCy, r, side) + '" fill="none" stroke="none"/>' +
        '<text ' + fa + ' font-size="' + f(fs2) + '" letter-spacing="' + f(+t.spacing || 0) + '" fill="' + INK + '">' +
        '<textPath href="#' + id + '" xlink:href="#' + id + '" startOffset="50%" text-anchor="middle">' + esc(t.text) + '</textPath></text></g>';
    });
    return s + '</g>';
  }

  /* ---------------- Lambeth strip piece ---------------- */
  /** Draws strip segment [from,to] at local origin; length along +x, height along +y. */
  function lambethPiece(strip, from, to, idp, labels) {
    labels = labels || {};
    var H = strip.heightMm, len = to - from, L = strip.length, s = '';
    s += '<defs><clipPath id="' + idp + '"><rect x="0" y="0" width="' + f(len) + '" height="' + f(H) + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + idp + ')"><g transform="translate(' + f(-from) + ',0)">';
    // glue tab
    s += '<rect x="' + f(L) + '" y="0" width="' + f(strip.glueMm) + '" height="' + f(H) + '" fill="#EEF3F1" stroke="none"/>';
    for (var gx = L; gx < L + strip.glueMm; gx += 3) {
      s += '<line x1="' + f(gx) + '" y1="' + f(H) + '" x2="' + f(gx + 3) + '" y2="0" stroke="' + SOFT + '" stroke-width="0.2"/>';
    }
    if (strip.glueMm > 6) s += uiText(L + strip.glueMm / 2, H / 2, 2.4, labels.glue || 'glue', ' text-anchor="middle" transform="rotate(-90 ' + f(L + strip.glueMm / 2) + ' ' + f(H / 2) + ')"');
    // ruler (every 10 mm, label every 50 mm)
    for (var x = 0; x <= L + 0.01; x += 10) {
      var big = Math.round(x) % 50 === 0;
      s += '<line x1="' + f(x) + '" y1="' + f(H) + '" x2="' + f(x) + '" y2="' + f(H - (big ? 4 : 2)) + '" stroke="' + GUIDE + '" stroke-width="0.2"/>';
      if (big && x > 0 && x < L - 5) s += uiText(x + 0.6, H - 4.6, 1.9, Math.round(x / 10) + ' cm', ' fill-opacity="0.75"');
    }
    // swag boundaries + swags
    strip.attach.forEach(function (p) {
      if (p.layer === 0) s += '<line x1="' + f(p.x) + '" y1="0" x2="' + f(p.x) + '" y2="' + f(p.y) + '" stroke="' + GUIDE + '" stroke-width="0.2" stroke-dasharray="1 1"/>';
    });
    strip.swags.forEach(function (w) {
      s += '<path d="M' + f(w.x0) + ',' + f(w.y) + 'Q' + f(w.cx) + ',' + f(w.cy) + ' ' + f(w.x1) + ',' + f(w.y) + '" fill="none" stroke="' + CUT + '" stroke-width="' + (w.layer ? 0.3 : 0.4) + '"' + (w.layer ? ' stroke-dasharray="1.6 1"' : '') + '/>';
    });
    strip.pricks.forEach(function (p) { s += '<circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="0.55" fill="' + INK + '"/>'; });
    strip.attach.forEach(function (p) {
      s += '<circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="1.3" fill="none" stroke="' + INK + '" stroke-width="0.3"/><circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="0.4" fill="' + INK + '"/>';
    });
    // outline of the strip (cut line)
    s += '<rect x="0" y="0" width="' + f(L + strip.glueMm) + '" height="' + f(H) + '" fill="none" stroke="' + CUT + '" stroke-width="0.4"/>';
    s += '<line x1="' + f(L) + '" y1="0" x2="' + f(L) + '" y2="' + f(H) + '" stroke="' + CUT + '" stroke-width="0.3" stroke-dasharray="2 1"/>';
    s += '</g></g>';
    return s;
  }

  /* ---------------- pages ---------------- */
  function pageOpen(p, extra) {
    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + f(p.pageW) + 'mm" height="' + f(p.pageH) +
      'mm" viewBox="0 0 ' + f(p.pageW) + ' ' + f(p.pageH) + '"' + (extra || '') + '><rect width="100%" height="100%" fill="#FFFFFF"/>';
  }
  function footer(p, idx, total, t) {
    var y = p.pageH - 2;
    return uiText(p.pageW / 2, y, 2.1, 'CakeStencil Studio · ' + SITE.DISPLAY_URL, ' text-anchor="middle" fill="' + SOFT + '"') +
      uiText(p.pageW - p.margin, y, 2.1, t('sheet.page') + ' ' + idx + '/' + total, ' text-anchor="end" fill="' + SOFT + '"');
  }
  function cross(x, y, s) {
    s = s || 4;
    return '<g stroke="' + INK + '" stroke-width="0.25" fill="none"><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(s * 0.45) + '"/>' +
      '<path d="M' + f(x - s) + ',' + f(y) + 'H' + f(x + s) + 'M' + f(x) + ',' + f(y - s) + 'V' + f(y + s) + '"/></g>';
  }
  function mirrorWrap(inner, cx, on) {
    return on ? '<g transform="translate(' + f(2 * cx) + ',0) scale(-1,1)">' + inner + '</g>' : inner;
  }

  /**
   * Build all print sheets. doc: { paper, mirror, numbering, include:{calib,cookies,cake,lambeth,mini},
   *   order:{title,customer,date,rev}, cookies:{items,shape,sizeMm,marginMm,fontId,fontMm,lineHeight},
   *   cake:{…cakeTop props}, lambeth:{…lambethStrip opts} }
   * t(key) → localized label. Returns [{kind, title, svg}].
   */
  function buildSheets(doc, t) {
    var P = GEO.printable(doc.paper), pages = [], m = P.margin, inc = doc.include || {}, IDP = doc.idPrefix || 's';
    var ck = doc.cookies || { items: [] }, items = ck.items || [];

    // cookies: layout
    var cookiePages = [];
    if (inc.cookies && items.length) {
      var os = GEO.outlineSize(ck.shape, ck.sizeMm), numH = doc.numbering ? 3 : 0;
      var grid = GEO.cookieGrid(os.w, os.h + numH, P.w, P.h - 4, 4);
      for (var start = 0; start < items.length; start += grid.perPage) cookiePages.push(items.slice(start, start + grid.perPage).map(function (it, k) { return { it: it, n: start + k }; }));
      ck._grid = grid; ck._os = os; ck._numH = numH;
    }
    // cake layout
    var cake = doc.cake, cakeLayout = null, cakeOs = null;
    if (inc.cake && cake && cake.diameterMm) {
      cakeOs = GEO.outlineSize(cake.shape || 'circle', cake.diameterMm);
      cakeLayout = (cakeOs.w <= P.w && cakeOs.h <= P.h - 6) ? null : GEO.tileLayout(cakeOs.w, cakeOs.h, P.w, P.h - 6, GEO.OVERLAP);
    }
    // lambeth layout
    var strip = null, stripPieces = null, stripCols = 1;
    if (inc.lambeth && doc.lambeth) {
      strip = GEO.lambethStrip(doc.lambeth);
      stripPieces = GEO.stripPieces(strip.totalLength, P.h - 8, GEO.OVERLAP);
      stripCols = Math.max(1, Math.floor((P.w + 6) / (strip.heightMm + 6)));
    }

    // 1. calibration + summary
    if (inc.calib) {
      pages.push({ kind: 'calib', title: t('sheet.calib'), build: function (idx, total) {
        var s = pageOpen(P), x0 = (P.pageW - 100) / 2, y0 = 42;
        s += uiText(m + 2, 14, 5.2, 'CakeStencil · ' + t('sheet.title'));
        s += uiText(m + 2, 21, 3, t('sheet.calibHint'), ' fill="' + GUIDE + '"');
        s += '<rect x="' + f(x0) + '" y="' + f(y0) + '" width="100" height="100" fill="none" stroke="' + INK + '" stroke-width="0.35"/>';
        for (var i = 0; i <= 100; i += 5) {
          var len = i % 10 === 0 ? 4 : 2;
          s += '<line x1="' + f(x0 + i) + '" y1="' + f(y0) + '" x2="' + f(x0 + i) + '" y2="' + f(y0 + len) + '" stroke="' + INK + '" stroke-width="0.2"/>';
          s += '<line x1="' + f(x0) + '" y1="' + f(y0 + i) + '" x2="' + f(x0 + len) + '" y2="' + f(y0 + i) + '" stroke="' + INK + '" stroke-width="0.2"/>';
        }
        s += uiText(P.pageW / 2, y0 + 47, 7, '100.0 × 100.0 mm', ' text-anchor="middle" fill="' + EMERALD + '"');
        s += uiText(P.pageW / 2, y0 + 56, 3.2, 'Print at 100% / Actual Size', ' text-anchor="middle"');
        s += uiText(P.pageW / 2, y0 + 62, 2.8, t('sheet.calibCheck'), ' text-anchor="middle" fill="' + GUIDE + '"');
        // 1-inch reference
        s += '<rect x="' + f(x0) + '" y="' + f(y0 + 106) + '" width="25.4" height="4" fill="none" stroke="' + INK + '" stroke-width="0.25"/>';
        s += uiText(x0 + 28, y0 + 109.2, 2.6, '1 in = 25.4 mm');
        var o = doc.order || {}, rows = [];
        rows.push([t('sum.order'), o.title || '—']);
        if (o.customer) rows.push([t('sum.customer'), o.customer]);
        rows.push([t('sum.date'), o.date || '']);
        rows.push([t('sum.rev'), o.rev || '—']);
        rows.push([t('sum.paper'), (GEO.PAPER[doc.paper] || GEO.PAPER.a4).label + (doc.mirror ? ' · ' + t('sum.mirror') : '')]);
        if (inc.cookies && items.length) {
          rows.push([t('sum.cookies'), items.length + ' × ' + t('shape.' + ck.shape) + ' ' + f(ck.sizeMm) + ' mm']);
          rows.push([t('sum.font'), (SITE.font(ck.fontId).label[doc.lang || 'en'] || SITE.font(ck.fontId).label.en) + ' · ' + (Math.round(ck.fontMm * 10) / 10) + ' mm']);
        }
        if (inc.cake && cake) rows.push([t('sum.cake'), 'Ø ' + f(cake.diameterMm / 10) + ' cm' + (cakeLayout ? ' · ' + cakeLayout.sheets + ' ' + t('sum.sheets') : '')]);
        if (strip) rows.push([t('sum.lambeth'), 'π·D = ' + f(Math.round(strip.length * 10) / 10) + ' mm · ' + strip.waves + ' × ' + f(Math.round(strip.swagWidth * 10) / 10) + ' mm']);
        var ty = y0 + 124;
        rows.forEach(function (r, i) {
          s += uiText(m + 8, ty + i * 7, 3.2, r[0], ' fill="' + GUIDE + '"');
          s += uiText(m + 62, ty + i * 7, 3.4, r[1]);
        });
        return s + footer(P, idx, total, t) + '</svg>';
      } });
    }

    // 2. cookie sheets
    cookiePages.forEach(function (group, gi) {
      pages.push({ kind: 'cookies', title: t('sheet.cookies') + ' ' + (gi + 1) + '/' + cookiePages.length, build: function (idx, total) {
        var g = ck._grid, os = ck._os, cw = os.w, chh = os.h + ck._numH;
        var usedW = g.cols * cw + (g.cols - 1) * g.gap, usedRows = Math.ceil(group.length / g.cols);
        var usedH = usedRows * chh + (usedRows - 1) * g.gap;
        var ox = m + (P.w - usedW) / 2, oy = m + 2 + (P.h - 4 - usedH) / 2;
        var inner = '';
        group.forEach(function (e, k) {
          var c = k % g.cols, r = Math.floor(k / g.cols);
          var cx = ox + c * (cw + g.gap) + cw / 2, cy = oy + r * (chh + g.gap) + ck._numH + os.h / 2;
          inner += cookie(e.it, { shape: ck.shape, sizeMm: ck.sizeMm, marginMm: ck.marginMm, fontId: ck.fontId, fontMm: ck.fontMm, lineHeight: ck.lineHeight, stamp: ck.stamp, stampScale: ck.stampScale, image: ck.image, cx: cx, cy: cy, number: doc.numbering && !doc.mirror ? e.n + 1 : null });
        });
        return pageOpen(P) + mirrorWrap(inner, P.pageW / 2, doc.mirror) + footer(P, idx, total, t) + '</svg>';
      } });
    });

    // 3. cake sheets
    if (inc.cake && cake && cake.diameterMm) {
      var Dm = cake.diameterMm, cW = cakeOs.w, cH = cakeOs.h;
      if (!cakeLayout) {
        pages.push({ kind: 'cake', title: t('sheet.cake'), build: function (idx, total) {
          var cx = P.pageW / 2, cy = m + 4 + (P.h - 6) / 2;
          var inner = cakeTop(cake, cx, cy, IDP + 'ckp' + idx);
          return pageOpen(P) + uiText(m, m + 2, 2.6, t('sheet.cake') + ' · Ø ' + f(Dm / 10) + ' cm', ' fill="' + GUIDE + '"') + mirrorWrap(inner, cx, doc.mirror) + footer(P, idx, total, t) + '</svg>';
        } });
      } else {
        var marks = GEO.registrationMarks(cakeLayout, cW, cH);
        cakeLayout.tiles.forEach(function (tile, ti) {
          pages.push({ kind: 'cake', title: t('sheet.cake') + ' ' + tile.label, build: function (idx, total) {
            var id = IDP + 'tile' + idx, ox = m, oy = m + 4;
            var content = cakeTop(cake, cW / 2, cH / 2, IDP + 'ckt' + idx);
            content = mirrorWrap(content, cW / 2, doc.mirror);
            marks.forEach(function (mk) { content += cross(mk.x, mk.y, 4); });
            var s = pageOpen(P);
            s += '<defs><clipPath id="' + id + '"><rect x="' + f(tile.x) + '" y="' + f(tile.y) + '" width="' + f(tile.w) + '" height="' + f(tile.h) + '"/></clipPath></defs>';
            s += '<g transform="translate(' + f(ox - tile.x) + ',' + f(oy - tile.y) + ')"><g clip-path="url(#' + id + ')">' + content + '</g>';
            // overlap guides
            var o = cakeLayout.overlap;
            if (tile.col > 0) s += '<line x1="' + f(tile.x + o) + '" y1="' + f(tile.y) + '" x2="' + f(tile.x + o) + '" y2="' + f(tile.y + tile.h) + '" stroke="' + EMERALD + '" stroke-width="0.25" stroke-dasharray="3 2"/>';
            if (tile.col < cakeLayout.nx - 1) s += '<line x1="' + f(tile.x + tile.w - o) + '" y1="' + f(tile.y) + '" x2="' + f(tile.x + tile.w - o) + '" y2="' + f(tile.y + tile.h) + '" stroke="' + EMERALD + '" stroke-width="0.25" stroke-dasharray="3 2"/>';
            if (tile.row > 0) s += '<line x1="' + f(tile.x) + '" y1="' + f(tile.y + o) + '" x2="' + f(tile.x + tile.w) + '" y2="' + f(tile.y + o) + '" stroke="' + EMERALD + '" stroke-width="0.25" stroke-dasharray="3 2"/>';
            if (tile.row < cakeLayout.ny - 1) s += '<line x1="' + f(tile.x) + '" y1="' + f(tile.y + tile.h - o) + '" x2="' + f(tile.x + tile.w) + '" y2="' + f(tile.y + tile.h - o) + '" stroke="' + EMERALD + '" stroke-width="0.25" stroke-dasharray="3 2"/>';
            s += '<rect x="' + f(tile.x) + '" y="' + f(tile.y) + '" width="' + f(tile.w) + '" height="' + f(tile.h) + '" fill="none" stroke="' + SOFT + '" stroke-width="0.2"/>';
            s += '</g>';
            s += uiText(m, m + 2, 2.6, t('sheet.cake') + ' Ø ' + f(Dm / 10) + ' cm · ' + t('sheet.tile') + ' ' + tile.label + ' (' + (ti + 1) + '/' + cakeLayout.sheets + ') · ' + t('sheet.overlap') + ' ' + cakeLayout.overlap + ' mm', ' fill="' + GUIDE + '"');
            return s + footer(P, idx, total, t) + '</svg>';
          } });
        });
      }
    }

    // 4. Lambeth strip sheets (pieces rotated: strip length runs down the page)
    if (strip) {
      var pcs = stripPieces.pieces, perPage = stripCols;
      for (var ps = 0; ps < pcs.length; ps += perPage) {
        (function (chunk, base) {
          pages.push({ kind: 'lambeth', title: t('sheet.lambeth') + ' ' + (base + 1) + '–' + (base + chunk.length), build: function (idx, total) {
            var s = pageOpen(P), H = strip.heightMm;
            s += uiText(m, m + 2, 2.6, t('sheet.lambeth') + ' · π·D = ' + f(Math.round(strip.length * 10) / 10) + ' mm · H ' + f(H) + ' mm · ' + strip.waves + ' ' + t('sheet.waves'), ' fill="' + GUIDE + '"');
            chunk.forEach(function (pc, k) {
              var pi = base + k, x0 = m + k * (H + 6), y0 = m + 6;
              var inner = lambethPiece(strip, pc.start, pc.end, IDP + 'lp' + idx + '_' + k, { glue: t('sheet.glue') });
              s += '<g transform="translate(' + f(x0 + H) + ',' + f(y0) + ') rotate(90)">' + mirrorWrap(inner, (pc.end - pc.start) / 2, false) + '</g>';
              s += uiText(x0 + H / 2, y0 - 1.2, 2.4, '#' + (pi + 1) + '/' + pcs.length, ' text-anchor="middle"');
              if (pi > 0) s += uiText(x0 + H / 2, y0 + GEO.OVERLAP / 2 + 1, 1.9, '↑ ' + t('sheet.joinPrev') + ' #' + pi, ' text-anchor="middle" fill="' + EMERALD + '"');
              if (pi > 0) s += '<line x1="' + f(x0) + '" y1="' + f(y0 + GEO.OVERLAP) + '" x2="' + f(x0 + H) + '" y2="' + f(y0 + GEO.OVERLAP) + '" stroke="' + EMERALD + '" stroke-width="0.25" stroke-dasharray="2 1.5"/>';
            });
            return s + footer(P, idx, total, t) + '</svg>';
          } });
        })(pcs.slice(ps, ps + perPage), ps);
      }
    }

    // 5. mini approval sheet (all cookies on 1 page)
    if (inc.mini && items.length) {
      pages.push({ kind: 'mini', title: t('sheet.mini'), build: function (idx, total) {
        var os = GEO.outlineSize(ck.shape, ck.sizeMm), N = items.length, head = 18, labelH = 4.5;
        var best = { scale: 0, cols: 1 };
        for (var cols = 1; cols <= N; cols++) {
          var rows = Math.ceil(N / cols);
          var sc = Math.min((P.w - (cols - 1) * 3) / (cols * os.w), (P.h - head - rows * (labelH + 3)) / (rows * os.h));
          if (sc > best.scale) best = { scale: sc, cols: cols };
        }
        var sc2 = Math.min(1, best.scale), cw = os.w * sc2, chh = os.h * sc2;
        var s = pageOpen(P);
        s += uiText(m + 2, m + 6, 4.6, t('sheet.mini'));
        s += uiText(m + 2, m + 12, 2.8, (doc.order && doc.order.title ? doc.order.title + ' · ' : '') + t('sum.rev') + ' ' + ((doc.order && doc.order.rev) || '—') + ' · ' + N + ' ' + t('sheet.items') + ' · ' + t('sheet.scale') + ' ' + Math.round(sc2 * 100) + '%', ' fill="' + GUIDE + '"');
        items.forEach(function (it, i) {
          var c = i % best.cols, r = Math.floor(i / best.cols);
          var x = m + c * (cw + 3), y = m + head + r * (chh + labelH + 3);
          s += '<g transform="translate(' + f(x) + ',' + f(y) + ') scale(' + f(sc2) + ')">' +
            cookie(it, { shape: ck.shape, sizeMm: ck.sizeMm, marginMm: ck.marginMm, fontId: ck.fontId, fontMm: ck.fontMm, lineHeight: ck.lineHeight, stamp: ck.stamp, stampScale: ck.stampScale, image: ck.image, cx: os.w / 2, cy: os.h / 2 }) + '</g>';
          s += uiText(x + cw / 2, y + chh + 3.4, 2.4, '№' + (i + 1), ' text-anchor="middle"');
        });
        return s + footer(P, idx, total, t) + '</svg>';
      } });
    }

    var total = pages.length;
    return pages.map(function (pg, i) { return { kind: pg.kind, title: pg.title, svg: pg.build(i + 1, total), pageW: P.pageW, pageH: P.pageH }; });
  }

  return { esc: esc, fontAttrs: fontAttrs, cookie: cookie, cakeTop: cakeTop, lambethPiece: lambethPiece, buildSheets: buildSheets, COLORS: { INK: INK, CUT: CUT, GUIDE: GUIDE, RUBY: RUBY, EMERALD: EMERALD } };
});
