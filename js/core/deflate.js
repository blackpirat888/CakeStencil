/*! CakeStencil · deflate-raw / inflate-raw (pure JS fallback for CompressionStream) · MIT · Colibri Labs
 *  inflateRaw: full RFC 1951 decoder (stored, fixed and dynamic Huffman blocks).
 *  deflateRaw: LZ77 (hash chains, 32 KiB window) + fixed Huffman — output is valid deflate-raw,
 *  readable by DecompressionStream('deflate-raw'), zlib.inflateRawSync and this inflater. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSDeflate = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  var LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  var DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  var DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  var CLORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

  function buildHuff(lengths) {
    var counts = new Uint16Array(16), offs = new Uint16Array(17), i;
    for (i = 0; i < lengths.length; i++) counts[lengths[i]]++;
    counts[0] = 0;
    for (i = 1; i < 16; i++) offs[i + 1] = offs[i] + counts[i];
    var symbols = new Uint16Array(lengths.length);
    for (i = 0; i < lengths.length; i++) if (lengths[i]) symbols[offs[lengths[i]]++] = i;
    return { counts: counts, symbols: symbols };
  }

  var FIXED_LIT, FIXED_DIST;
  function fixedTables() {
    if (FIXED_LIT) return;
    var l = new Uint8Array(288), i;
    for (i = 0; i < 144; i++) l[i] = 8;
    for (; i < 256; i++) l[i] = 9;
    for (; i < 280; i++) l[i] = 7;
    for (; i < 288; i++) l[i] = 8;
    FIXED_LIT = buildHuff(l);
    var d = new Uint8Array(30);
    for (i = 0; i < 30; i++) d[i] = 5;
    FIXED_DIST = buildHuff(d);
  }

  /** Decode a raw deflate stream (Uint8Array) → Uint8Array. Throws on corrupt input. */
  function inflateRaw(data) {
    if (!(data instanceof Uint8Array)) data = new Uint8Array(data);
    fixedTables();
    var out = new Uint8Array(Math.max(1024, data.length * 4)), outLen = 0;
    var pos = 0, bitBuf = 0, bitCnt = 0;

    function ensure(n) {
      if (outLen + n <= out.length) return;
      var nb = new Uint8Array(Math.max(out.length * 2, outLen + n));
      nb.set(out.subarray(0, outLen));
      out = nb;
    }
    function bits(n) {
      while (bitCnt < n) {
        if (pos >= data.length) throw new Error('inflate: unexpected end of data');
        bitBuf |= data[pos++] << bitCnt;
        bitCnt += 8;
      }
      var v = bitBuf & ((1 << n) - 1);
      bitBuf >>>= n;
      bitCnt -= n;
      return v;
    }
    function decode(h) {
      var code = 0, first = 0, index = 0;
      for (var len = 1; len < 16; len++) {
        code |= bits(1);
        var count = h.counts[len];
        if (code - count < first) return h.symbols[index + (code - first)];
        index += count;
        first += count;
        first <<= 1;
        code <<= 1;
      }
      throw new Error('inflate: invalid Huffman code');
    }
    function codes(lit, dist) {
      for (;;) {
        var sym = decode(lit);
        if (sym < 256) { ensure(1); out[outLen++] = sym; }
        else if (sym === 256) return;
        else {
          sym -= 257;
          if (sym >= 29) throw new Error('inflate: bad length symbol');
          var len = LBASE[sym] + bits(LEXT[sym]);
          var ds = decode(dist);
          if (ds >= 30) throw new Error('inflate: bad distance symbol');
          var d = DBASE[ds] + bits(DEXT[ds]);
          if (d > outLen) throw new Error('inflate: distance too far back');
          ensure(len);
          for (var k = 0; k < len; k++) { out[outLen] = out[outLen - d]; outLen++; }
        }
      }
    }

    var last;
    do {
      last = bits(1);
      var type = bits(2);
      if (type === 0) {
        bitBuf = 0; bitCnt = 0;
        if (pos + 4 > data.length) throw new Error('inflate: truncated stored block');
        var len = data[pos] | (data[pos + 1] << 8);
        var nlen = data[pos + 2] | (data[pos + 3] << 8);
        if ((len ^ 0xffff) !== nlen) throw new Error('inflate: stored length mismatch');
        pos += 4;
        if (pos + len > data.length) throw new Error('inflate: truncated stored data');
        ensure(len);
        out.set(data.subarray(pos, pos + len), outLen);
        outLen += len; pos += len;
      } else if (type === 1) {
        codes(FIXED_LIT, FIXED_DIST);
      } else if (type === 2) {
        var hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
        var cl = new Uint8Array(19), i;
        for (i = 0; i < hclen; i++) cl[CLORDER[i]] = bits(3);
        var clh = buildHuff(cl);
        var lens = new Uint8Array(hlit + hdist);
        i = 0;
        while (i < hlit + hdist) {
          var s = decode(clh);
          if (s < 16) lens[i++] = s;
          else {
            var rep = 0, val = 0;
            if (s === 16) { if (i === 0) throw new Error('inflate: repeat without previous'); val = lens[i - 1]; rep = 3 + bits(2); }
            else if (s === 17) rep = 3 + bits(3);
            else rep = 11 + bits(7);
            if (i + rep > hlit + hdist) throw new Error('inflate: too many code lengths');
            while (rep--) lens[i++] = val;
          }
        }
        if (lens[256] === 0) throw new Error('inflate: missing end-of-block code');
        codes(buildHuff(lens.subarray(0, hlit)), buildHuff(lens.subarray(hlit)));
      } else {
        throw new Error('inflate: invalid block type');
      }
    } while (!last);
    return out.slice(0, outLen);
  }

  /* ---------- compressor: LZ77 + fixed Huffman ---------- */
  function reverseBits(code, len) {
    var r = 0;
    for (var i = 0; i < len; i++) { r = (r << 1) | (code & 1); code >>= 1; }
    return r;
  }

  function deflateRaw(input) {
    if (!(input instanceof Uint8Array)) input = new Uint8Array(input);
    var out = new Uint8Array(Math.max(64, input.length + (input.length >> 2) + 16)), o = 0;
    var bitBuf = 0, bitCnt = 0;
    function put(val, n) {
      bitBuf |= val << bitCnt;
      bitCnt += n;
      while (bitCnt >= 8) {
        if (o >= out.length) { var nb = new Uint8Array(out.length * 2); nb.set(out); out = nb; }
        out[o++] = bitBuf & 255;
        bitBuf >>>= 8;
        bitCnt -= 8;
      }
    }
    function lit(sym) {
      if (sym < 144) put(reverseBits(0x30 + sym, 8), 8);
      else if (sym < 256) put(reverseBits(0x190 + sym - 144, 9), 9);
      else if (sym < 280) put(reverseBits(sym - 256, 7), 7);
      else put(reverseBits(0xc0 + sym - 280, 8), 8);
    }
    function match(len, dist) {
      var i = 28;
      while (LBASE[i] > len) i--;
      lit(257 + i);
      if (LEXT[i]) put(len - LBASE[i], LEXT[i]);
      var j = 29;
      while (DBASE[j] > dist) j--;
      put(reverseBits(j, 5), 5);
      if (DEXT[j]) put(dist - DBASE[j], DEXT[j]);
    }

    put(1, 1); // BFINAL
    put(1, 2); // BTYPE = 01 (fixed Huffman)
    var n = input.length, WMASK = 32767, HSIZE = 1 << 15;
    var head = new Int32Array(HSIZE).fill(-1), prev = new Int32Array(32768);
    function hash(p) { return ((input[p] << 10) ^ (input[p + 1] << 5) ^ input[p + 2]) & (HSIZE - 1); }
    function insert(p) {
      if (p + 2 >= n) return;
      var h = hash(p);
      prev[p & WMASK] = head[h];
      head[h] = p;
    }
    var p = 0;
    while (p < n) {
      var bestLen = 0, bestDist = 0;
      if (p + 2 < n) {
        var cand = head[hash(p)], chain = 64, maxLen = Math.min(258, n - p);
        while (cand >= 0 && p - cand <= 32768 && chain-- > 0) {
          if (input[cand + bestLen] === input[p + bestLen] && input[cand] === input[p]) {
            var l = 0;
            while (l < maxLen && input[cand + l] === input[p + l]) l++;
            if (l > bestLen) { bestLen = l; bestDist = p - cand; if (l === maxLen) break; }
          }
          var nx = prev[cand & WMASK];
          if (nx >= cand) break;
          cand = nx;
        }
      }
      if (bestLen >= 3) {
        match(bestLen, bestDist);
        for (var k = 0; k < bestLen; k++) insert(p + k);
        p += bestLen;
      } else {
        lit(input[p]);
        insert(p);
        p++;
      }
    }
    lit(256);
    if (bitCnt > 0) put(0, 8 - bitCnt);
    return out.slice(0, o);
  }

  /* ---------- async helpers with native streams + fallback ---------- */
  function readAll(readable) {
    var reader = readable.getReader(), chunks = [], total = 0;
    function pump() {
      return reader.read().then(function (r) {
        if (r.done) {
          var res = new Uint8Array(total), off = 0;
          chunks.forEach(function (c) { res.set(c, off); off += c.length; });
          return res;
        }
        chunks.push(r.value); total += r.value.length;
        return pump();
      });
    }
    return pump();
  }
  function viaStream(Ctor, bytes) {
    var ts = new Ctor('deflate-raw');
    var writer = ts.writable.getWriter();
    writer.write(bytes).catch(function () {});
    writer.close().catch(function () {});
    return readAll(ts.readable);
  }
  function g() { return typeof globalThis !== 'undefined' ? globalThis : self; }

  /** Compress bytes: CompressionStream('deflate-raw') when available, pure JS otherwise. */
  function compress(bytes, opts) {
    var C = g().CompressionStream;
    if (!(opts && opts.forceFallback) && typeof C === 'function') {
      try {
        return viaStream(C, bytes).catch(function () { return deflateRaw(bytes); });
      } catch (e) { /* format unsupported (older engines) */ }
    }
    return Promise.resolve(deflateRaw(bytes));
  }

  /** Decompress bytes: DecompressionStream('deflate-raw') when available, pure JS otherwise. */
  function decompress(bytes, opts) {
    var D = g().DecompressionStream;
    if (!(opts && opts.forceFallback) && typeof D === 'function') {
      try {
        return viaStream(D, bytes).catch(function () { return inflateRaw(bytes); });
      } catch (e) { /* fall through */ }
    }
    return Promise.resolve().then(function () { return inflateRaw(bytes); });
  }

  return { inflateRaw: inflateRaw, deflateRaw: deflateRaw, compress: compress, decompress: decompress };
});
