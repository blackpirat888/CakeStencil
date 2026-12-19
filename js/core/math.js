/*! CakeStencil · pan batch math (volume & coating surface) · MIT · Colibri Labs */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSMath = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CM_PER_IN = 2.54;
  var MM_PER_IN = 25.4;
  var G_PER_OZ = 28.349523125;

  function toCm(v, unit) { return unit === 'in' ? v * CM_PER_IN : v; }

  /** Normalized pan: { shape:'round'|'square'|'rect', a, b?, h, n, unit:'cm'|'in' } → numbers in cm. */
  function norm(p) {
    var u = p.unit || 'cm';
    var a = Math.max(0, +p.a || 0), b = Math.max(0, +(p.b == null ? p.a : p.b) || 0);
    return {
      shape: p.shape || 'round',
      a: toCm(a, u), b: toCm(b, u),
      h: toCm(Math.max(0, +p.h || 0), u),
      n: Math.max(0, Math.round(+p.n || 0))
    };
  }

  /** Base area A in cm² (round: a = diameter; square: a = side; rect: a × b). */
  function area(p) {
    var q = norm(p);
    if (q.shape === 'round') return Math.PI * q.a * q.a / 4;
    if (q.shape === 'square') return q.a * q.a;
    return q.a * q.b;
  }

  /** Perimeter P in cm. */
  function perimeter(p) {
    var q = norm(p);
    if (q.shape === 'round') return Math.PI * q.a;
    if (q.shape === 'square') return 4 * q.a;
    return 2 * (q.a + q.b);
  }

  /** V = A·H (cm³) */
  function volume(p) { return area(p) * norm(p).h; }

  /** S = A + P·H (cm²): top + side wall, bottom is not coated. */
  function surface(p) { return area(p) + perimeter(p) * norm(p).h; }

  function metric(p, mode) { return mode === 'surface' ? surface(p) : volume(p); }

  /**
   * Batch factor.
   *  K_vol  = Σ N2·A2·H2 / (N1·A1·H1)
   *  K_surf = Σ N2·(A2 + P2·H2) / (N1·(A1 + P1·H1))
   * Returns k plus each target row's share of the total (for gram splitting).
   */
  function batchFactor(source, targets, mode) {
    var s = norm(source);
    var base = s.n * metric(source, mode);
    var rows = (targets || []).map(function (t, i) {
      var each = metric(t, mode), n = norm(t).n;
      return { index: i, each: each, n: n, total: each * n };
    });
    var sum = rows.reduce(function (acc, r) { return acc + r.total; }, 0);
    rows.forEach(function (r) {
      r.share = sum > 0 ? r.total / sum : 0;
      r.shareEach = sum > 0 ? r.each / sum : 0;
    });
    return { mode: mode === 'surface' ? 'surface' : 'volume', k: base > 0 ? sum / base : 0, base: base, sum: sum, rows: rows };
  }

  /** Grams of an ingredient line { amount, unit:'g'|'oz'|'egg' }. */
  function toGrams(amount, unit, eggG) {
    var a = +amount || 0;
    if (unit === 'oz') return a * G_PER_OZ;
    if (unit === 'egg') return a * (+eggG > 0 ? +eggG : 50);
    return a;
  }
  function fromGrams(g, unit, eggG) {
    if (unit === 'oz') return g / G_PER_OZ;
    if (unit === 'egg') return g / (+eggG > 0 ? +eggG : 50);
    return g;
  }

  /** Scale a recipe by k → lines with original and scaled grams (+ eggs rounding helper). */
  function scaleRecipe(lines, k, eggG) {
    var egg = +eggG > 0 ? +eggG : 50;
    var out = (lines || []).map(function (l) {
      var g = toGrams(l.amount, l.unit, egg), sg = g * k;
      var r = { name: l.name, unit: l.unit || 'g', grams: g, scaledGrams: sg, scaledAmount: fromGrams(sg, l.unit, egg) };
      if (l.unit === 'egg') {
        var whole = Math.floor(r.scaledAmount + 1e-9);
        r.eggsWhole = whole;
        r.eggsExtraGrams = Math.max(0, sg - whole * egg);
      }
      return r;
    });
    var total = out.reduce(function (a, l) { return a + l.scaledGrams; }, 0);
    return { lines: out, totalGrams: total, baseGrams: out.reduce(function (a, l) { return a + l.grams; }, 0) };
  }

  /** Round values to integers keeping the exact total (largest remainder method). */
  function roundKeepTotal(values, total) {
    var floors = values.map(Math.floor);
    var rest = Math.round(total) - floors.reduce(function (a, b) { return a + b; }, 0);
    var order = values.map(function (v, i) { return { i: i, f: v - Math.floor(v) }; })
      .sort(function (x, y) { return y.f - x.f; });
    for (var j = 0; j < order.length && rest > 0; j++, rest--) floors[order[j].i]++;
    return floors;
  }

  /** How many grams go into each pan of each target row. */
  function splitGrams(totalGrams, factor) {
    return factor.rows.map(function (r) {
      var rowTotal = totalGrams * r.share;
      return { index: r.index, n: r.n, perPan: r.n > 0 ? rowTotal / r.n : 0, rowTotal: rowTotal };
    });
  }

  /** Coating mass for leveling (g) = S (cm²) × thickness (cm) × density (g/cm³). */
  function coatingGrams(p, thicknessMm, density) {
    return surface(p) * (thicknessMm / 10) * density;
  }

  function round(v, d) { var m = Math.pow(10, d || 0); return Math.round(v * m) / m; }

  return {
    CM_PER_IN: CM_PER_IN, MM_PER_IN: MM_PER_IN, G_PER_OZ: G_PER_OZ,
    norm: norm, area: area, perimeter: perimeter, volume: volume, surface: surface,
    batchFactor: batchFactor, toGrams: toGrams, fromGrams: fromGrams, scaleRecipe: scaleRecipe,
    roundKeepTotal: roundKeepTotal, splitGrams: splitGrams, coatingGrams: coatingGrams, round: round
  };
});
