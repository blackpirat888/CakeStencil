/*! CakeStencil · #proof link codec (deflate-raw + base64url + SHA-256 revision) · MIT · Colibri Labs */
(function (root, factory) {
  var deps = (typeof module === 'object' && module.exports)
    ? { sha: require('./sha256.js'), dfl: require('./deflate.js') }
    : { sha: root.CSSha256, dfl: root.CSDeflate };
  var api = factory(deps.sha, deps.dfl);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSProof = api;
})(typeof self !== 'undefined' ? self : this, function (SHA, DFL) {
  'use strict';

  var PREFIX = 'p1.';
  var MAX_ITEMS = 60;
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

  function b64urlEncode(bytes) {
    var s = '', i;
    for (i = 0; i + 2 < bytes.length; i += 3) {
      var n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63];
    }
    var rem = bytes.length - i;
    if (rem === 1) {
      var a = bytes[i] << 16;
      s += B64[(a >> 18) & 63] + B64[(a >> 12) & 63];
    } else if (rem === 2) {
      var b = (bytes[i] << 16) | (bytes[i + 1] << 8);
      s += B64[(b >> 18) & 63] + B64[(b >> 12) & 63] + B64[(b >> 6) & 63];
    }
    return s;
  }

  function b64urlDecode(str) {
    str = String(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/[=\s]/g, '');
    var out = new Uint8Array(Math.floor(str.length * 3 / 4)), o = 0, buf = 0, bits = 0;
    for (var i = 0; i < str.length; i++) {
      var v = B64.indexOf(str[i]);
      if (v < 0) throw new Error('proof: invalid base64url character');
      buf = (buf << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; out[o++] = (buf >> bits) & 255; }
    }
    return out.subarray(0, o);
  }

  function utf8Decode(bytes) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8').decode(bytes);
    var s = '', i = 0;
    while (i < bytes.length) {
      var c = bytes[i++];
      if (c < 0x80) s += String.fromCharCode(c);
      else if (c < 0xe0) s += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
      else if (c < 0xf0) s += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
      else {
        var cp = ((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
        cp -= 0x10000;
        s += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 1023));
      }
    }
    return s;
  }

  /** Deterministic JSON: object keys sorted recursively (stable revision hashes). */
  function canonicalJSON(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
    if (Array.isArray(v)) return '[' + v.map(canonicalJSON).join(',') + ']';
    return '{' + Object.keys(v).filter(function (k) { return v[k] !== undefined; }).sort().map(function (k) {
      return JSON.stringify(k) + ':' + canonicalJSON(v[k]);
    }).join(',') + '}';
  }

  /** 8-char uppercase hex revision code = first 32 bits of SHA-256(canonical payload). */
  function revisionCode(payload) {
    return SHA.hex(canonicalJSON(payload)).then(function (h) { return h.slice(0, 8).toUpperCase(); });
  }
  function revisionCodeSync(payload) {
    return SHA.hexSync(canonicalJSON(payload)).slice(0, 8).toUpperCase();
  }

  /** Clamp & sanitize a payload before it goes into a URL. */
  function normalize(p) {
    var out = { v: 1 };
    ['o', 'm', 'l', 'f', 's', 'd', 'st'].forEach(function (k) { if (p[k] !== undefined && p[k] !== '') out[k] = p[k]; });
    if (typeof p.z === 'number') out.z = Math.round(p.z * 10) / 10;
    if (typeof p.fm === 'number') out.fm = Math.round(p.fm * 100) / 100;
    if (typeof p.ss === 'number') out.ss = Math.round(p.ss);
    if (Array.isArray(p.i) && p.i.length) {
      out.i = p.i.slice(0, MAX_ITEMS).map(function (it) {
        if (Array.isArray(it)) return it[1] ? [String(it[0]), String(it[1])] : String(it[0]);
        return String(it);
      });
    }
    if (p.c && typeof p.c === 'object') {
      var c = {};
      ['d', 'tx', 'ta', 'ba', 'f', 'sl', 'st', 'sz', 'so'].forEach(function (k) { if (p.c[k] !== undefined && p.c[k] !== '') c[k] = p.c[k]; });
      if (Array.isArray(p.c.g)) c.g = p.c.g.slice(0, 10).map(function (n) { return Math.round((+n || 0) * 10) / 10; });
      out.c = c;
    }
    return out;
  }

  /** payload → "p1.<base64url(deflate-raw(utf8(json)))>" */
  function encode(payload, opts) {
    var json = JSON.stringify(normalize(payload));
    return DFL.compress(SHA.utf8(json), opts).then(function (bytes) { return PREFIX + b64urlEncode(bytes); });
  }

  /** "#p1.…" or "p1.…" → payload object */
  function decode(hash, opts) {
    var s = String(hash || '').replace(/^#/, '');
    try { s = decodeURIComponent(s); } catch (e) { /* keep raw */ }
    if (s.indexOf(PREFIX) !== 0) return Promise.reject(new Error('proof: unknown link format'));
    var bytes;
    try { bytes = b64urlDecode(s.slice(PREFIX.length)); } catch (e) { return Promise.reject(e); }
    return DFL.decompress(bytes, opts).then(function (raw) {
      var obj = JSON.parse(utf8Decode(raw));
      if (!obj || obj.v !== 1) throw new Error('proof: unsupported payload version');
      return obj;
    });
  }

  /** Build the customer-facing URL relative to the studio page (works on https:// and file://). */
  function buildUrl(studioHref, fragment) {
    var base = String(studioHref).split('#')[0].split('?')[0];
    var isFile = /^file:/i.test(base);
    base = base.replace(/index\.html?$/i, '');
    if (!/\/$/.test(base)) base = base.replace(/[^/]*$/, '');
    base = base.replace(/\/(ru|de|es|zh|ja|ko)\/$/, '/');
    return base + (isFile ? 'proof/index.html' : 'proof/') + '#' + fragment;
  }

  return {
    PREFIX: PREFIX, MAX_ITEMS: MAX_ITEMS,
    b64urlEncode: b64urlEncode, b64urlDecode: b64urlDecode, utf8Decode: utf8Decode,
    canonicalJSON: canonicalJSON, revisionCode: revisionCode, revisionCodeSync: revisionCodeSync,
    normalize: normalize, encode: encode, decode: decode, buildUrl: buildUrl
  };
});
