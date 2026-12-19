/*! CakeStencil · offline image → stencil outline (Sobel / threshold, invert, mirror) · MIT · Colibri Labs */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSContour = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** RGBA → grayscale (alpha composited over white paper). */
  function gray(rgba, w, h) {
    var g = new Float32Array(w * h);
    for (var i = 0, p = 0; i < g.length; i++, p += 4) {
      var a = rgba[p + 3] / 255;
      g[i] = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) * a + 255 * (1 - a);
    }
    return g;
  }

  function blur3(src, w, h) {
    var out = new Float32Array(w * h);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var s = 0, n = 0;
        for (var dy = -1; dy <= 1; dy++) {
          var yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (var dx = -1; dx <= 1; dx++) {
            var xx = x + dx;
            if (xx < 0 || xx >= w) continue;
            s += src[yy * w + xx]; n++;
          }
        }
        out[y * w + x] = s / n;
      }
    }
    return out;
  }

  /** Sobel gradient magnitude (0 … ~1443). */
  function sobel(g, w, h) {
    var mag = new Float32Array(w * h);
    for (var y = 1; y < h - 1; y++) {
      for (var x = 1; x < w - 1; x++) {
        var i = y * w + x;
        var tl = g[i - w - 1], t = g[i - w], tr = g[i - w + 1], l = g[i - 1], r = g[i + 1], bl = g[i + w - 1], b = g[i + w], br = g[i + w + 1];
        var gx = -tl - 2 * l - bl + tr + 2 * r + br;
        var gy = -tl - 2 * t - tr + bl + 2 * b + br;
        mag[i] = Math.sqrt(gx * gx + gy * gy);
      }
    }
    return mag;
  }

  /**
   * opts: { mode:'edges'|'fill', threshold:5…250, invert:boolean, mirror:boolean, ink:[r,g,b] }
   * Returns a new RGBA Uint8ClampedArray: ink pixels opaque, paper transparent.
   */
  function process(rgba, w, h, opts) {
    opts = opts || {};
    var thr = Math.max(1, Math.min(254, +opts.threshold || 128));
    var ink = opts.ink || [22, 32, 28];
    var g = gray(rgba, w, h), mask = new Uint8Array(w * h), i;
    if (opts.mode === 'fill') {
      for (i = 0; i < mask.length; i++) mask[i] = g[i] < thr ? 1 : 0;
    } else {
      var mag = sobel(blur3(g, w, h), w, h), cut = thr * 2.4;
      for (i = 0; i < mask.length; i++) mask[i] = mag[i] > cut ? 1 : 0;
    }
    var out = new Uint8ClampedArray(w * h * 4);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var src = y * w + (opts.mirror ? (w - 1 - x) : x);
        var on = mask[src] ^ (opts.invert ? 1 : 0);
        if (on) {
          var p = (y * w + x) * 4;
          out[p] = ink[0]; out[p + 1] = ink[1]; out[p + 2] = ink[2]; out[p + 3] = 255;
        }
      }
    }
    return out;
  }

  /** Fit an image into maxSide keeping aspect ratio. */
  function fit(w, h, maxSide) {
    var k = Math.min(1, maxSide / Math.max(w, h));
    return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
  }

  return { gray: gray, blur3: blur3, sobel: sobel, process: process, fit: fit };
});
