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
    cloud: { aspect: 0.73, safe: { w: 0.66, h: 0.46, dy: 0.04 } }
  };
  var SHAPE_IDS = Object.keys(SHAPES);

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
      default: {
        var R = w / 2;
        return 'M' + f(cx - R) + ',' + f(cy) + 'A' + f(R) + ',' + f(R) + ' 0 1 1 ' + f(cx + R) + ',' + f(cy) +
          'A' + f(R) + ',' + f(R) + ' 0 1 1 ' + f(cx - R) + ',' + f(cy) + 'Z';
      }
    }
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

  return {
    PAPER: PAPER, MARGIN: MARGIN, OVERLAP: OVERLAP, SHAPES: SHAPES, SHAPE_IDS: SHAPE_IDS,
    outlineSize: outlineSize, safeBox: safeBox, shapePath: shapePath,
    split1D: split1D, tileLayout: tileLayout, registrationMarks: registrationMarks, printable: printable,
    cookieGrid: cookieGrid, lambethStrip: lambethStrip, stripPieces: stripPieces, arcPath: arcPath, fmt: f
  };
});
