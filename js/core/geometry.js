/*! CakeStencil · stencil geometry: cookie outlines, tiling, Lambeth strip · MIT · Colibri Labs */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSGeo = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PAPER = {
    a4: { id: 'a4', w: 210, h: 297, label: 'A4 · 210 × 297 mm' },
    letter: { id: 'letter', w: 215.9, h: 279.4, label: 'US Letter · 8.5 × 11 in' }
  };
  var MARGIN = 5;          // safe printable margin, mm
  var OVERLAP = 10;        // tile / strip overlap, mm

  function f(v) { return (Math.round(v * 100) / 100).toString(); }

  /** Height/width ratio and text-safe box (fractions of outline w/h, dy = vertical offset of the box centre, fraction of h). */
  var SHAPES = {
    circle: { aspect: 1, safe: { w: 0.86, h: 0.5, dy: 0 } },
    heart: { aspect: 0.92, safe: { w: 0.6, h: 0.36, dy: -0.087 } },
    hexagon: { aspect: 0.866, safe: { w: 0.74, h: 0.52, dy: 0 } },
    plaque: { aspect: 0.62, safe: { w: 0.84, h: 0.66, dy: 0 } },
    oval: { aspect: 0.72, safe: { w: 0.84, h: 0.52, dy: 0 } },
    cloud: { aspect: 0.73, safe: { w: 0.66, h: 0.46, dy: 0.04 } },
    square: { aspect: 1, safe: { w: 0.86, h: 0.58, dy: 0 } },
    rect: { aspect: 0.72, safe: { w: 0.88, h: 0.62, dy: 0 } }
  };
  var SHAPE_IDS = ['circle', 'heart', 'hexagon', 'plaque', 'oval', 'cloud'];
  var CAKE_SHAPE_IDS = ['circle', 'heart', 'square', 'rect'];

  function shapeInfo(shape) { return SHAPES[shape] || SHAPES.circle; }

  /** Outline size for a nominal size (= outline width) in mm. */
  function outlineSize(shape, sizeMm) {
    var s = shapeInfo(shape);
    return { w: sizeMm, h: sizeMm * s.aspect };
  }

  /** Text-safe box inside the outline after subtracting the piping margin. */
  function safeBox(shape, sizeMm, marginMm) {
    var s = shapeInfo(shape), o = outlineSize(shape, sizeMm), m = Math.max(0, +marginMm || 0);
    return {
      w: Math.max(0, s.safe.w * o.w - 2 * m),
      h: Math.max(0, s.safe.h * o.h - 2 * m),
      dy: s.safe.dy * o.h
    };
  }

  /** SVG path data for an outline centred at (cx, cy) with width w (mm). */
  function shapePath(shape, cx, cy, w) {
    var h = w * shapeInfo(shape).aspect, x0 = cx - w / 2, y0 = cy - h / 2;
    switch (shape) {
      case 'heart': {
        var sx = w / 100, sy = h / 92;
        var P = function (x, y) { return f(x0 + x * sx) + ',' + f(y0 + y * sy); };
        return 'M' + P(50, 92) + 'C' + P(20, 70) + ' ' + P(0, 50) + ' ' + P(0, 28) +
          'C' + P(0, 12) + ' ' + P(12, 0) + ' ' + P(27, 0) +
          'C' + P(38, 0) + ' ' + P(46, 6) + ' ' + P(50, 16) +
          'C' + P(54, 6) + ' ' + P(62, 0) + ' ' + P(73, 0) +
          'C' + P(88, 0) + ' ' + P(100, 12) + ' ' + P(100, 28) +
          'C' + P(100, 50) + ' ' + P(80, 70) + ' ' + P(50, 92) + 'Z';
      }
      case 'hexagon': {
        var q = w / 4;
        return 'M' + f(x0) + ',' + f(cy) + 'L' + f(x0 + q) + ',' + f(y0) + 'L' + f(x0 + 3 * q) + ',' + f(y0) +
          'L' + f(x0 + w) + ',' + f(cy) + 'L' + f(x0 + 3 * q) + ',' + f(y0 + h) + 'L' + f(x0 + q) + ',' + f(y0 + h) + 'Z';
      }
      case 'plaque': {
        var r = h * 0.2;
        return 'M' + f(x0 + r) + ',' + f(y0) + 'H' + f(x0 + w - r) +
          'A' + f(r) + ',' + f(r) + ' 0 0 0 ' + f(x0 + w) + ',' + f(y0 + r) + 'V' + f(y0 + h - r) +
          'A' + f(r) + ',' + f(r) + ' 0 0 0 ' + f(x0 + w - r) + ',' + f(y0 + h) + 'H' + f(x0 + r) +
          'A' + f(r) + ',' + f(r) + ' 0 0 0 ' + f(x0) + ',' + f(y0 + h - r) + 'V' + f(y0 + r) +
          'A' + f(r) + ',' + f(r) + ' 0 0 0 ' + f(x0 + r) + ',' + f(y0) + 'Z';
      }
      case 'oval': {
        var rx = w / 2, ry = h / 2;
        return 'M' + f(cx - rx) + ',' + f(cy) + 'A' + f(rx) + ',' + f(ry) + ' 0 1 1 ' + f(cx + rx) + ',' + f(cy) +
          'A' + f(rx) + ',' + f(ry) + ' 0 1 1 ' + f(cx - rx) + ',' + f(cy) + 'Z';
      }
      case 'cloud': {
        var erx = w * 0.405, ery = h * 0.37, n = 9, pts = [], i;
        for (i = 0; i < n; i++) {
          var t = -Math.PI / 2 + (i / n) * Math.PI * 2 + 0.17;
          pts.push([cx + erx * Math.cos(t), cy + ery * Math.sin(t)]);
        }
        var d = 'M' + f(pts[0][0]) + ',' + f(pts[0][1]);
        for (i = 0; i < n; i++) {
          var a = pts[i], b = pts[(i + 1) % n];
          var chord = Math.hypot(b[0] - a[0], b[1] - a[1]), rr = chord * 0.6;
          d += 'A' + f(rr) + ',' + f(rr) + ' 0 0 1 ' + f(b[0]) + ',' + f(b[1]);
        }
        return d + 'Z';
      }
      case 'square':
      case 'rect': {
        var cr = Math.min(4, Math.min(w, h) * 0.06);
        return 'M' + f(x0 + cr) + ',' + f(y0) + 'H' + f(x0 + w - cr) +
          'A' + f(cr) + ',' + f(cr) + ' 0 0 1 ' + f(x0 + w) + ',' + f(y0 + cr) + 'V' + f(y0 + h - cr) +
          'A' + f(cr) + ',' + f(cr) + ' 0 0 1 ' + f(x0 + w - cr) + ',' + f(y0 + h) + 'H' + f(x0 + cr) +
          'A' + f(cr) + ',' + f(cr) + ' 0 0 1 ' + f(x0) + ',' + f(y0 + h - cr) + 'V' + f(y0 + cr) +
          'A' + f(cr) + ',' + f(cr) + ' 0 0 1 ' + f(x0 + cr) + ',' + f(y0) + 'Z';
      }
      default: {
        var R = w / 2;
        return 'M' + f(cx - R) + ',' + f(cy) + 'A' + f(R) + ',' + f(R) + ' 0 1 1 ' + f(cx + R) + ',' + f(cy) +
          'A' + f(R) + ',' + f(R) + ' 0 1 1 ' + f(cx - R) + ',' + f(cy) + 'Z';
      }
    }
  }

  var HEART_UNIT_POLY = (function () {
    var segs = [
      [[50, 92], [20, 70], [0, 50], [0, 28]],
      [[0, 28], [0, 12], [12, 0], [27, 0]],
      [[27, 0], [38, 0], [46, 6], [50, 16]],
      [[50, 16], [54, 6], [62, 0], [73, 0]],
      [[73, 0], [88, 0], [100, 12], [100, 28]],
      [[100, 28], [100, 50], [80, 70], [50, 92]]
    ];
    var pts = [];
    segs.forEach(function (c) {
      for (var i = 0; i < 24; i++) {
        var t = i / 24, u = 1 - t;
        var x = u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0];
        var y = u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1];
        pts.push([(x - 50) / 100, (y - 46) / 100]);
      }
    });
    return pts;
  })();

  /** Exact distance from centre (0,0) to shape perimeter along ray angleRad. */
  function shapeRayRadius(shape, w, angleRad) {
    var h = w * shapeInfo(shape).aspect, a = w / 2, b = h / 2;
    var dx = Math.cos(angleRad), dy = Math.sin(angleRad);
    if (shape === 'square' || shape === 'rect') {
      var tx = Math.abs(dx) > 1e-7 ? a / Math.abs(dx) : 1e9;
      var ty = Math.abs(dy) > 1e-7 ? b / Math.abs(dy) : 1e9;
      return Math.min(tx, ty);
    }
    if (shape === 'oval') {
      return (a * b) / Math.sqrt(b * b * dx * dx + a * a * dy * dy);
    }
    if (shape === 'heart') {
      var best = a * 0.6;
      for (var i = 0; i < HEART_UNIT_POLY.length; i++) {
        var p = HEART_UNIT_POLY[i], q = HEART_UNIT_POLY[(i + 1) % HEART_UNIT_POLY.length];
        var px = p[0] * w, py = p[1] * w, vx = (q[0] - p[0]) * w, vy = (q[1] - p[1]) * w;
        var det = dy * vx - dx * vy;
        if (Math.abs(det) < 1e-9) continue;
        var u = (dx * py - dy * px) / det;
        var r = (py * vx - px * vy) / det;
        if (u >= -1e-6 && u <= 1 + 1e-6 && r > 0) { best = r; break; }
      }
      return best;
    }
    return a;
  }

  /** 1-D split with fixed overlap and equal pieces: returns [{start,end}] covering [0,total]. */
  function split1D(total, usable, overlap) {
    overlap = overlap == null ? OVERLAP : overlap;
    if (total <= usable + 1e-9) return { count: 1, size: total, pieces: [{ start: 0, end: total }] };
    var count = Math.ceil((total - overlap) / (usable - overlap) - 1e-9);
    var size = (total + (count - 1) * overlap) / count;
    var pieces = [];
    for (var i = 0; i < count; i++) {
      var s = i * (size - overlap);
      pieces.push({ start: s, end: s + size });
    }
    return { count: count, size: size, pieces: pieces };
  }

  /** Tile a content box (mm) over pages with a printable area pw × ph and fixed overlap. */
  function tileLayout(contentW, contentH, pw, ph, overlap) {
    overlap = overlap == null ? OVERLAP : overlap;
    var X = split1D(contentW, pw, overlap), Y = split1D(contentH, ph, overlap), tiles = [];
    for (var r = 0; r < Y.count; r++) {
      for (var c = 0; c < X.count; c++) {
        tiles.push({
          col: c, row: r, label: String.fromCharCode(65 + r) + (c + 1),
          x: X.pieces[c].start, y: Y.pieces[r].start, w: X.size, h: Y.size
        });
      }
    }
    return { nx: X.count, ny: Y.count, tileW: X.size, tileH: Y.size, overlap: overlap, tiles: tiles, sheets: tiles.length };
  }

  /** Registration crosses placed in the overlap bands (content coordinates). */
  function registrationMarks(layout, contentW, contentH) {
    var marks = [], o = layout.overlap;
    if (layout.nx > 1) {
      for (var c = 1; c < layout.nx; c++) {
        var x = c * (layout.tileW - o) + o / 2;
        [0.2, 0.5, 0.8].forEach(function (k) { marks.push({ x: x, y: contentH * k }); });
      }
    }
    if (layout.ny > 1) {
      for (var r = 1; r < layout.ny; r++) {
        var y = r * (layout.tileH - o) + o / 2;
        [0.2, 0.5, 0.8].forEach(function (k) { marks.push({ x: contentW * k, y: y }); });
      }
    }
    return marks;
  }

  function printable(paperId) {
    var p = PAPER[paperId] || PAPER.a4;
    return { w: p.w - 2 * MARGIN, h: p.h - 2 * MARGIN, pageW: p.w, pageH: p.h, margin: MARGIN };
  }

  /** Grid capacity of cookie outlines per page. */
  function cookieGrid(cellW, cellH, pw, ph, gap) {
    gap = gap == null ? 4 : gap;
    var cols = Math.max(1, Math.floor((pw + gap) / (cellW + gap) + 1e-9));
    var rows = Math.max(1, Math.floor((ph + gap) / (cellH + gap) + 1e-9));
    return { cols: cols, rows: rows, perPage: cols * rows, gap: gap, fits: cellW <= pw + 1e-9 && cellH <= ph + 1e-9 };
  }

  /**
   * Lambeth side-wrap strip. Length = π·D (+ glue tab). N swags hang from attachment points.
   * Swag = quadratic Bézier whose midpoint sags exactly `dropMm` below the attachment line.
   */
  function lambethStrip(o) {
    var D = Math.max(1, +o.diameterMm || 200), H = Math.max(1, +o.heightMm || 100);
    var N = Math.min(36, Math.max(4, Math.round(+o.waves || 12)));
    var drop = Math.max(0, +o.dropMm || 0), top = Math.max(0, +o.topOffsetMm || 0);
    var glue = o.glueMm == null ? 15 : Math.max(0, +o.glueMm);
    var layers = o.layers === 2 ? 2 : 1, layerGap = o.layerGapMm == null ? 8 : +o.layerGapMm;
    var L = Math.PI * D, sw = L / N, swags = [], attach = [], pricks = [];
    var perSwag = Math.max(3, Math.round(+o.pricksPerSwag || 5));
    for (var layer = 0; layer < layers; layer++) {
      var ty = top + layer * layerGap, dd = layer === 0 ? drop : drop * 0.72;
      for (var i = 0; i < N; i++) {
        var x0 = i * sw, x1 = (i + 1) * sw, cxp = (x0 + x1) / 2, cyp = ty + 2 * dd;
        swags.push({ layer: layer, x0: x0, x1: x1, y: ty, cx: cxp, cy: cyp });
        for (var k = 1; k < perSwag; k++) {
          var t = k / perSwag, u = 1 - t;
          pricks.push({ x: u * u * x0 + 2 * u * t * cxp + t * t * x1, y: u * u * ty + 2 * u * t * cyp + t * t * ty, layer: layer });
        }
      }
      for (var j = 0; j <= N; j++) attach.push({ x: j * sw, y: ty, layer: layer });
    }
    return {
      diameterMm: D, heightMm: H, waves: N, dropMm: drop, topOffsetMm: top, glueMm: glue,
      length: L, totalLength: L + glue, swagWidth: sw, swags: swags, attach: attach, pricks: pricks,
      fits: top + drop + (layers - 1) * layerGap <= H
    };
  }

  /** Split strip into printable pieces (length runs along the page height). */
  function stripPieces(totalLength, usableLength, overlap) { return split1D(totalLength, usableLength, overlap); }

  /** Arc text paths: top reads left→right over the top, bottom reads left→right under the bottom. */
  function arcPath(cx, cy, r, side) {
    return 'M' + f(cx - r) + ',' + f(cy) + 'A' + f(r) + ',' + f(r) + ' 0 0 ' + (side === 'bottom' ? 0 : 1) + ' ' + f(cx + r) + ',' + f(cy);
  }


  /**
   * 12 Built-in Vector Pastry Clipart Stamps (coordinate space -12..+12 centred at 0,0).
   * Each stamp is defined as an array of polylines [[x0,y0], [x1,y1], ...] (closed if first==last)
   * or circles {c:[cx,cy,r]} so BOTH SVG sheets and direct %PDF-1.4 vector export render identical 1:1 geometry!
   */
  function arcPts(cx, cy, rx, ry, a0Deg, a1Deg, steps) {
    var pts = [], n = steps || 18;
    for (var i = 0; i <= n; i++) {
      var a = (a0Deg + (a1Deg - a0Deg) * (i / n)) * Math.PI / 180;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return pts;
  }

  var STAMPS = {
    none: [],
    heart: (function () {
      var pts = [];
      for (var i = 0; i <= 48; i++) {
        var t = (i / 48) * Math.PI * 2;
        var x = 16 * Math.pow(Math.sin(t), 3) * 0.62;
        var y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.60 - 0.8;
        pts.push([x, y]);
      }
      return [pts];
    })(),
    crown: [
      [[-9.5, 6.5], [-10.5, -3.5], [-4.8, 1.5], [0, -6.8], [4.8, 1.5], [10.5, -3.5], [9.5, 6.5], [-9.5, 6.5]],
      [[-9.3, 4.0], [9.3, 4.0]],
      { c: [-10.5, -4.8, 1.1] }, { c: [0, -8.2, 1.25] }, { c: [10.5, -4.8, 1.1] },
      { c: [0, 1.5, 1.0] }
    ],
    rings: [
      { c: [-3.6, 1.6, 5.8] }, { c: [-3.6, 1.6, 4.4] },
      { c: [3.6, 1.6, 5.8] }, { c: [3.6, 1.6, 4.4] },
      [[1.6, -4.2], [3.6, -7.8], [5.6, -4.2], [3.6, -2.8], [1.6, -4.2]],
      [[2.2, -5.8], [5.0, -5.8]]
    ],
    bow: [
      { c: [0, -1.2, 2.1] },
      [[-2.0, -1.8], [-6.8, -6.5], [-10.6, -4.2], [-10.2, 0.8], [-5.8, 2.2], [-2.0, -0.4]],
      [[2.0, -1.8], [6.8, -6.5], [10.6, -4.2], [10.2, 0.8], [5.8, 2.2], [2.0, -0.4]],
      [[-4.8, -2.2], [-7.8, -1.6]],
      [[4.8, -2.2], [7.8, -1.6]],
      [[-1.2, 0.8], [-4.5, 9.2], [-7.6, 7.6], [-2.2, 0.4]],
      [[1.2, 0.8], [4.5, 9.2], [7.6, 7.6], [2.2, 0.4]]
    ],
    bear: [
      { c: [0, 1.2, 7.6] },
      arcPts(-6.2, -4.8, 3.2, 3.2, 130, 355, 14),
      arcPts(6.2, -4.8, 3.2, 3.2, 185, 410, 14),
      arcPts(-6.0, -4.6, 1.6, 1.6, 140, 345, 10),
      arcPts(6.0, -4.6, 1.6, 1.6, 195, 400, 10),
      arcPts(0, 3.1, 3.4, 2.6, 0, 360, 20),
      { c: [-2.8, -0.8, 0.75] }, { c: [2.8, -0.8, 0.75] },
      [[-1.2, 1.8], [1.2, 1.8], [0, 3.0], [-1.2, 1.8]],
      [[0, 3.0], [0, 4.3]],
      arcPts(-1.1, 4.1, 1.1, 0.9, 10, 170, 8),
      arcPts(1.1, 4.1, 1.1, 0.9, 10, 170, 8)
    ],
    star: (function () {
      var pts = [];
      for (var i = 0; i <= 10; i++) {
        var r = i % 2 === 0 ? 10.2 : 4.3;
        var a = (-90 + i * 36) * Math.PI / 180;
        pts.push([r * Math.cos(a), r * Math.sin(a) + 0.5]);
      }
      return [pts];
    })(),
    flower: (function () {
      var out = [{ c: [0, 0, 2.6] }];
      for (var i = 0; i < 6; i++) {
        var a = (i * 60) * Math.PI / 180;
        var px = 5.6 * Math.cos(a), py = 5.6 * Math.sin(a);
        out.push({ c: [px, py, 3.3] });
      }
      return out;
    })(),
    butterfly: [
      [[0, -6.5], [0, 7.5]],
      arcPts(-1.8, -8.0, 1.8, 1.8, -90, 20, 8),
      arcPts(1.8, -8.0, 1.8, 1.8, 160, 270, 8),
      [[0, -3.2], [-6.5, -8.8], [-10.6, -5.2], [-9.2, 0.2], [-1.0, 0.5]],
      [[0, -3.2], [6.5, -8.8], [10.6, -5.2], [9.2, 0.2], [1.0, 0.5]],
      [[-0.8, 0.8], [-7.8, 2.6], [-8.2, 7.8], [-3.2, 8.8], [0, 4.5]],
      [[0.8, 0.8], [7.8, 2.6], [8.2, 7.8], [3.2, 8.8], [0, 4.5]]
    ],
    candle: [
      [[-2.8, -1.5], [2.8, -1.5], [2.8, 9.5], [-2.8, 9.5], [-2.8, -1.5]],
      [[-5.5, 9.5], [5.5, 9.5]],
      [[0, -1.5], [0, -3.4]],
      [[0, -9.8], [2.3, -6.2], [1.8, -4.0], [0, -3.3], [-1.8, -4.0], [-2.3, -6.2], [0, -9.8]],
      [[-2.8, 1.5], [2.8, -0.5]],
      [[-2.8, 5.2], [2.8, 3.2]],
      [[-2.8, 8.8], [2.8, 6.8]]
    ],
    cupcake: [
      [[-6.8, 2.2], [-4.8, 9.6], [4.8, 9.6], [6.8, 2.2], [-6.8, 2.2]],
      [[-2.4, 2.2], [-1.7, 9.6]], [[0, 2.2], [0, 9.6]], [[2.4, 2.2], [1.7, 9.6]],
      arcPts(-5.2, 0.8, 2.8, 2.2, 110, 285, 10),
      arcPts(5.2, 0.8, 2.8, 2.2, -105, 70, 10),
      [[-5.2, -1.4], [5.2, -1.4]],
      arcPts(0, -1.4, 5.2, 3.2, 180, 360, 14),
      arcPts(0, -4.4, 3.4, 2.3, 180, 360, 12),
      { c: [0, -7.8, 1.5] }
    ],
    snowflake: (function () {
      var out = [];
      for (var i = 0; i < 6; i++) {
        var a = (i * 60 - 90) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
        var pa = a + Math.PI / 2, cpa = Math.cos(pa), spa = Math.sin(pa);
        out.push([[0, 0], [9.8 * ca, 9.8 * sa]]);
        var bx = 6.0 * ca, by = 6.0 * sa, tx = 8.3 * ca, ty = 8.3 * sa;
        out.push([[tx + 2.3 * cpa, ty + 2.3 * spa], [bx, by], [tx - 2.3 * cpa, ty - 2.3 * spa]]);
        var b2x = 3.2 * ca, b2y = 3.2 * sa, t2x = 4.7 * ca, t2y = 4.7 * sa;
        out.push([[t2x + 1.5 * cpa, t2y + 1.5 * spa], [b2x, b2y], [t2x - 1.5 * cpa, t2y - 1.5 * spa]]);
      }
      return out;
    })()
  };
  var STAMP_IDS = Object.keys(STAMPS);

  function stampShapes(id) { return STAMPS[id] || []; }

  /** SVG markup for a built-in pastry stamp centred at (cx, cy) with nominal box sizeMm. */
  function stampSvg(id, cx, cy, sizeMm, stroke, sw) {
    var list = stampShapes(id);
    if (!list.length || !(sizeMm > 0)) return '';
    var sc = sizeMm / 22, col = stroke || '#1E2A25', w = sw || Math.max(0.28, Math.min(0.65, sizeMm * 0.022));
    var out = '<g class="cs-stamp" data-stamp="' + id + '" fill="none" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linecap="round" stroke-linejoin="round">';
    list.forEach(function (el) {
      if (Array.isArray(el) && el.length > 1) {
        var d = el.map(function (pt, idx) { return (idx ? 'L' : 'M') + f(cx + pt[0] * sc) + ',' + f(cy + pt[1] * sc); }).join('');
        out += '<path d="' + d + '"/>';
      } else if (el && el.c) {
        out += '<circle cx="' + f(cx + el.c[0] * sc) + '" cy="' + f(cy + el.c[1] * sc) + '" r="' + f(el.c[2] * sc) + '"/>';
      }
    });
    return out + '</g>';
  }

  return {
    PAPER: PAPER, STAMPS: STAMPS, STAMP_IDS: STAMP_IDS, stampShapes: stampShapes, stampSvg: stampSvg, MARGIN: MARGIN, OVERLAP: OVERLAP, SHAPES: SHAPES, SHAPE_IDS: SHAPE_IDS, CAKE_SHAPE_IDS: CAKE_SHAPE_IDS, shapeRayRadius: shapeRayRadius,
    outlineSize: outlineSize, safeBox: safeBox, shapePath: shapePath,
    split1D: split1D, tileLayout: tileLayout, registrationMarks: registrationMarks, printable: printable,
    cookieGrid: cookieGrid, lambethStrip: lambethStrip, stripPieces: stripPieces, arcPath: arcPath, fmt: f
  };
});
