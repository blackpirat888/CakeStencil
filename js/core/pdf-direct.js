/*! CakeStencil · Direct 1:1 Actual-Size Vector PDF 1.4 Generator (Zero Dependencies, Offline/file:// Safe) */
(function (root, factory) {
  var geo = (typeof module === 'object' && module.exports) ? require('./geometry.js') : root.CSGeo;
  var api = factory(geo);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSPdfDirect = api;
})(typeof self !== 'undefined' ? self : this, function (GEO) {
  'use strict';

  var PT_PER_MM = 72 / 25.4;

  function asciiLabel(str) {
    var map = {
      'А':'A','Б':'B','В':'V','Г':'G','Д':'D','Е':'E','Ё':'Yo','Ж':'Zh','З':'Z','И':'I','Й':'Y',
      'К':'K','Л':'L','М':'M','Н':'N','О':'O','П':'P','Р':'R','С':'S','Т':'T','У':'U','Ф':'F',
      'Х':'Kh','Ц':'Ts','Ч':'Ch','Ш':'Sh','Щ':'Sch','Ъ':'','Ы':'Y','Ь':'','Э':'E','Ю':'Yu','Я':'Ya',
      'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh','з':'z','и':'i','й':'y',
      'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f',
      'х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya',
      '×':'x','·':'-','«':'"','»':'"','—':'-','–':'-','№':'No.','₸':'KZT','π':'pi','♥':'<3','❤':'<3','ä':'ae','ö':'oe','ü':'ue','Ä':'Ae','Ö':'Oe','Ü':'Ue','ß':'ss','á':'a','é':'e','í':'i','ó':'o','ú':'u','ñ':'n','Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U','Ñ':'N','¿':'','¡':''
    };
    return String(str || '').split('').map(function (c) {
      if (map[c] !== undefined) return map[c];
      var code = c.charCodeAt(0);
      return (code >= 32 && code <= 126) ? c : '?';
    }).join('').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    var out = [];
    for (var i = 0; i < str.length; i++) out.push(str.charCodeAt(i) & 0xff);
    return new Uint8Array(out);
  }

  /**
   * Generates a multi-page 1:1 Vector PDF 1.4 binary Uint8Array directly from studio print parameters.
   * Exact millimeter coordinates (1 mm = 72 / 25.4 pt).
   */
  function generatePdfBytes(doc) {
    var paper = doc.paper === 'letter' ? 'letter' : 'a4';
    var pageWmm = paper === 'letter' ? 215.9 : 210.0;
    var pageHmm = paper === 'letter' ? 279.4 : 297.0;
    var W = (pageWmm * PT_PER_MM).toFixed(2);
    var H = (pageHmm * PT_PER_MM).toFixed(2);
    var streams = [];

    function mx(x) { return (x * PT_PER_MM).toFixed(2); }
    function my(yTop) { return ((pageHmm - yTop) * PT_PER_MM).toFixed(2); }

    function circleCmd(cx, cyTop, r) {
      var k = 0.55228475 * r;
      return [
        mx(cx + r) + ' ' + my(cyTop) + ' m',
        mx(cx + r) + ' ' + my(cyTop + k) + ' ' + mx(cx + k) + ' ' + my(cyTop + r) + ' ' + mx(cx) + ' ' + my(cyTop + r) + ' c',
        mx(cx - k) + ' ' + my(cyTop + r) + ' ' + mx(cx - r) + ' ' + my(cyTop + k) + ' ' + mx(cx - r) + ' ' + my(cyTop) + ' c',
        mx(cx - r) + ' ' + my(cyTop - k) + ' ' + mx(cx - k) + ' ' + my(cyTop - r) + ' ' + mx(cx) + ' ' + my(cyTop - r) + ' c',
        mx(cx + k) + ' ' + my(cyTop - r) + ' ' + mx(cx + r) + ' ' + my(cyTop - k) + ' ' + mx(cx + r) + ' ' + my(cyTop) + ' c',
        'S'
      ].join('\n');
    }

    function ellipseCmd(cx, cyTop, rx, ry) {
      var kx = 0.55228475 * rx, ky = 0.55228475 * ry;
      return [
        mx(cx + rx) + ' ' + my(cyTop) + ' m',
        mx(cx + rx) + ' ' + my(cyTop + ky) + ' ' + mx(cx + kx) + ' ' + my(cyTop + ry) + ' ' + mx(cx) + ' ' + my(cyTop + ry) + ' c',
        mx(cx - kx) + ' ' + my(cyTop + ry) + ' ' + mx(cx - rx) + ' ' + my(cyTop + ky) + ' ' + mx(cx - rx) + ' ' + my(cyTop) + ' c',
        mx(cx - rx) + ' ' + my(cyTop - ky) + ' ' + mx(cx - kx) + ' ' + my(cyTop - ry) + ' ' + mx(cx) + ' ' + my(cyTop - ry) + ' c',
        mx(cx + kx) + ' ' + my(cyTop - ry) + ' ' + mx(cx + rx) + ' ' + my(cyTop - ky) + ' ' + mx(cx + rx) + ' ' + my(cyTop) + ' c',
        'S'
      ].join('\n');
    }

    function shapeOutlineCmd(shape, cx, cyTop, wMm) {
      if (!shape || shape === 'circle') return circleCmd(cx, cyTop, wMm / 2);
      var os = GEO.outlineSize ? GEO.outlineSize(shape, wMm) : { w: wMm, h: wMm };
      var w = os.w, h = os.h, x0 = cx - w / 2, y0 = cyTop - h / 2;
      if (shape === 'oval') return ellipseCmd(cx, cyTop, w / 2, h / 2);
      if (shape === 'square' || shape === 'rect' || shape === 'plaque') {
        var r = shape === 'plaque' ? Math.min(8, h * 0.18) : Math.min(4, Math.min(w, h) * 0.06);
        var k = 0.55228475 * r;
        return [
          mx(x0 + r) + ' ' + my(y0) + ' m',
          mx(x0 + w - r) + ' ' + my(y0) + ' l',
          mx(x0 + w - r + k) + ' ' + my(y0) + ' ' + mx(x0 + w) + ' ' + my(y0 + r - k) + ' ' + mx(x0 + w) + ' ' + my(y0 + r) + ' c',
          mx(x0 + w) + ' ' + my(y0 + h - r) + ' l',
          mx(x0 + w) + ' ' + my(y0 + h - r + k) + ' ' + mx(x0 + w - r + k) + ' ' + my(y0 + h) + ' ' + mx(x0 + w - r) + ' ' + my(y0 + h) + ' c',
          mx(x0 + r) + ' ' + my(y0 + h) + ' l',
          mx(x0 + r - k) + ' ' + my(y0 + h) + ' ' + mx(x0) + ' ' + my(y0 + h - r + k) + ' ' + mx(x0) + ' ' + my(y0 + h - r) + ' c',
          mx(x0) + ' ' + my(y0 + r) + ' l',
          mx(x0) + ' ' + my(y0 + r - k) + ' ' + mx(x0 + r - k) + ' ' + my(y0) + ' ' + mx(x0 + r) + ' ' + my(y0) + ' c',
          'S'
        ].join('\n');
      }
      if (shape === 'hexagon') {
        var q = w / 4;
        return [
          mx(x0) + ' ' + my(cyTop) + ' m',
          mx(x0 + q) + ' ' + my(y0) + ' l',
          mx(x0 + 3 * q) + ' ' + my(y0) + ' l',
          mx(x0 + w) + ' ' + my(cyTop) + ' l',
          mx(x0 + 3 * q) + ' ' + my(y0 + h) + ' l',
          mx(x0 + q) + ' ' + my(y0 + h) + ' l',
          'h S'
        ].join(' ');
      }
      if (shape === 'heart') {
        var sx = w / 100, sy = h / 92;
        var P = function (px, py) { return mx(x0 + px * sx) + ' ' + my(y0 + py * sy); };
        return [
          P(50, 92) + ' m',
          P(20, 70) + ' ' + P(0, 50) + ' ' + P(0, 28) + ' c',
          P(0, 12) + ' ' + P(12, 0) + ' ' + P(27, 0) + ' c',
          P(38, 0) + ' ' + P(46, 6) + ' ' + P(50, 16) + ' c',
          P(54, 6) + ' ' + P(62, 0) + ' ' + P(73, 0) + ' c',
          P(88, 0) + ' ' + P(100, 12) + ' ' + P(100, 28) + ' c',
          P(100, 50) + ' ' + P(80, 70) + ' ' + P(50, 92) + ' c',
          'S'
        ].join('\n');
      }
      return circleCmd(cx, cyTop, wMm / 2);
    }

    function bullseyeCross(x, yTop) {
      return [
        mx(x - 3) + ' ' + my(yTop) + ' m ' + mx(x + 3) + ' ' + my(yTop) + ' l S',
        mx(x) + ' ' + my(yTop - 3) + ' m ' + mx(x) + ' ' + my(yTop + 3) + ' l S',
        circleCmd(x, yTop, 1.3)
      ].join('\n');
    }

    function stampCmd(id, cxMm, cyTopMm, sizeMm) {
      if (!id || id === 'none' || !GEO.stampShapes || !(sizeMm > 0)) return '';
      var shapes = GEO.stampShapes(id), sc = sizeMm / 22, out = ['0.10 0.14 0.12 RG 0.75 w'];
      for (var i = 0; i < shapes.length; i++) {
        var el = shapes[i];
        if (Array.isArray(el) && el.length > 1) {
          var p = [mx(cxMm + el[0][0] * sc) + ' ' + my(cyTopMm + el[0][1] * sc) + ' m'];
          for (var j = 1; j < el.length; j++) p.push(mx(cxMm + el[j][0] * sc) + ' ' + my(cyTopMm + el[j][1] * sc) + ' l');
          p.push('S');
          out.push(p.join(' '));
        } else if (el && el.c) {
          out.push(circleCmd(cxMm + el.c[0] * sc, cyTopMm + el.c[1] * sc, el.c[2] * sc));
        }
      }
      return out.join('\n');
    }

    function textCmd(xMm, yTopMm, sizePt, txt) {
      return 'BT /F1 ' + sizePt.toFixed(1) + ' Tf ' + mx(xMm) + ' ' + my(yTopMm) + ' Td (' + asciiLabel(txt) + ') Tj ET';
    }

    var footerLine = 'CakeStencil Studio - blackpirat888.github.io/CakeStencil/';

    // 1. Calibration Sheet (100.0 x 100.0 mm exact reference square)
    if (doc.includeCalib !== false) {
      var sqLeft = (pageWmm - 100.0) / 2;
      var sqTop = 55.0;
      streams.push([
        '0.05 0.48 0.35 RG',
        '0.85 w',
        textCmd(14, 16, 13, 'CakeStencil Web Studio - True 1:1 Vector PDF (' + (paper === 'letter' ? 'US Letter' : 'A4') + ')'),
        textCmd(14, 24, 9.5, 'Print at 100% / Actual Size (Disable Fit-to-Page). Measure both sides of the 100.0 x 100.0 mm square:'),
        mx(sqLeft) + ' ' + my(sqTop + 100.0) + ' ' + mx(100.0) + ' ' + mx(100.0) + ' re S',
        textCmd(pageWmm / 2 - 21, sqTop + 51, 12, '100.0 x 100.0 mm'),
        textCmd(14, 172, 10, 'Order: ' + (doc.order || 'Pastry Stencil') + (doc.customer ? ' | Client: ' + doc.customer : '')),
        textCmd(14, pageHmm - 10, 8, footerLine)
      ].join('\n'));
    }

    // 2. 1:1 Cookie Cutter Stencil Pages
    if (doc.includeCookies && doc.cookies && doc.cookies.items && doc.cookies.items.length) {
      var wMm = Math.max(40, Math.min(140, Number(doc.cookies.sizeMm) || 75));
      var marginMm = Math.max(0, Math.min(15, Number(doc.cookies.marginMm) || 4));
      var cols = Math.max(1, Math.floor((pageWmm - 24) / (wMm + 5)));
      var rows = Math.max(1, Math.floor((pageHmm - 38) / (wMm + 5)));
      var cap = Math.max(1, cols * rows);
      var cItems = doc.cookies.items;

      for (var off = 0; off < cItems.length; off += cap) {
        var chunk = cItems.slice(off, off + cap);
        var cmds = [
          '0.08 0.12 0.10 RG 0.8 w',
          textCmd(13, 13, 10, '1:1 Cookie Stencils (' + wMm.toFixed(0) + ' mm) | #' + (off + 1) + '-' + (off + chunk.length) + ' of ' + cItems.length)
        ];
        for (var idx = 0; idx < chunk.length; idx++) {
          var it = chunk[idx];
          var col = idx % cols, row = Math.floor(idx / cols);
          var cx = 13 + wMm / 2 + col * (wMm + 5);
          var cy = 22 + wMm / 2 + row * (wMm + 5);
          var ckShape = doc.cookies.shape || 'circle';
          cmds.push('0.05 0.48 0.35 RG 0.9 w');
          cmds.push(shapeOutlineCmd(ckShape, cx, cy, wMm));
          if (marginMm > 0 && wMm - 2 * marginMm > 10) {
            cmds.push('[2 2] 0 d 0.55 0.62 0.59 RG 0.5 w');
            cmds.push(shapeOutlineCmd(ckShape, cx, cy, wMm - 2 * marginMm));
            cmds.push('[] 0 d');
          }
          var hasCookieTxt = !!((it.l1 && String(it.l1).trim()) || (it.l2 && String(it.l2).trim()));
          var cStamp = doc.cookies.stamp;
          if (cStamp && cStamp !== 'none') {
            var cStSz = wMm * ((Number(doc.cookies.stampScale) || 34) / 100) * (hasCookieTxt ? 0.62 : 0.95);
            cmds.push(stampCmd(cStamp, cx, hasCookieTxt ? cy - wMm * 0.16 : cy, cStSz));
          }
          if (hasCookieTxt) {
            var tyOff = (cStamp && cStamp !== 'none') ? wMm * 0.14 : 0;
            var labelStr = (doc.numbering !== false ? '#' + (off + idx + 1) + ' ' : '') + (it.l1 || '');
            cmds.push(textCmd(cx - wMm * 0.30, (it.l2 ? cy - 2 : cy + 1) + tyOff, 10.5, labelStr));
            if (it.l2) cmds.push(textCmd(cx - wMm * 0.24, cy + 4.5 + tyOff, 9, it.l2));
          } else if (doc.numbering !== false) {
            cmds.push(textCmd(cx - wMm * 0.42, cy - wMm * 0.38, 8, '#' + (off + idx + 1)));
          }
        }
        cmds.push(textCmd(13, pageHmm - 9, 8, footerLine));
        streams.push(cmds.join('\n'));
      }
    }

    // 3. 1:1 Tiled Cake Top Pages (with 10 mm overlap & bullseye registration crosshairs)
    if (doc.includeCake && doc.cake) {
      var cakeShape = doc.cake.shape || 'circle';
      var diamMm = Math.max(100, Math.min(360, (Number(doc.cake.d) || 20) * 10));
      var cakeBox = GEO.outlineSize ? GEO.outlineSize(cakeShape, diamMm) : { w: diamMm, h: diamMm };
      var printW = pageWmm - 26.0, printH = pageHmm - 40.0, ov = 10.0;
      var stepX = printW - ov, stepY = printH - ov;
      var nx = cakeBox.w <= printW ? 1 : Math.max(1, Math.ceil((cakeBox.w - ov) / stepX));
      var ny = cakeBox.h <= printH ? 1 : Math.max(1, Math.ceil((cakeBox.h - ov) / stepY));
      var rCake = diamMm / 2;

      for (var ty = 0; ty < ny; ty++) {
        for (var tx = 0; tx < nx; tx++) {
          var tcx = 13 + printW / 2 + ((nx - 1) / 2 - tx) * stepX;
          var tcy = 19 + printH / 2 + ((ny - 1) / 2 - ty) * stepY;
          var tCmds = [
            textCmd(13, 13, 10, '1:1 Cake Top (' + cakeShape + ') ' + diamMm.toFixed(0) + ' mm | Tile ' + (tx + 1) + 'x' + (ty + 1) + ' (' + nx + 'x' + ny + ', 10 mm overlap)'),
            'q',
            mx(13) + ' ' + my(19 + printH) + ' ' + mx(printW) + ' ' + mx(printH) + ' re W n',
            '0.05 0.48 0.35 RG 1.1 w',
            shapeOutlineCmd(cakeShape, tcx, tcy, diamMm)
          ];
          var isHeart = cakeShape === 'heart';
          var arcTcy = isHeart ? tcy + cakeBox.h * 0.04 : tcy;
          var topRad = Math.min(cakeBox.w, cakeBox.h) / 2 * (isHeart ? 0.68 : 1) * ((Number(doc.cake.topR) || 85) / 100);
          tCmds.push('[3 2] 0 d 0.60 0.47 0.15 RG 0.55 w');
          tCmds.push(shapeOutlineCmd(cakeShape, tcx, tcy, diamMm * ((Number(doc.cake.topR) || 85) / 100)));
          tCmds.push('[] 0 d');

          var slices = Number(doc.cake.slices) || 0;
          if (slices >= 2) {
            tCmds.push('0.45 0.52 0.49 RG 0.45 w');
            var rotRad = ((Number(doc.cake.sliceRot) || 0) - 90) * Math.PI / 180;
            for (var s = 0; s < slices; s++) {
              var ang = rotRad + (Math.PI * 2 * s) / slices;
              var rayR = GEO.shapeRayRadius ? GEO.shapeRayRadius(cakeShape, diamMm, ang) : rCake;
              tCmds.push(mx(tcx) + ' ' + my(tcy) + ' m ' + mx(tcx + rayR * Math.cos(ang)) + ' ' + my(tcy + rayR * Math.sin(ang)) + ' l S');
            }
          }
          if (doc.cake.stamp && doc.cake.stamp !== 'none') {
            tCmds.push(stampCmd(doc.cake.stamp, tcx, tcy + (Number(doc.cake.stampOff) || 0), Number(doc.cake.stampSize) || 34));
          }
          if (doc.cake.top) tCmds.push(textCmd(tcx - 22, arcTcy - topRad * 0.85, 11, doc.cake.top));
          if (doc.cake.center) tCmds.push(textCmd(tcx - 18, isHeart ? tcy - cakeBox.h * 0.03 : tcy, 14, String(doc.cake.center).replace(/\n/g, ' / ')));
          if (doc.cake.bot) tCmds.push(textCmd(tcx - 22, arcTcy + topRad * 0.88, 10, doc.cake.bot));
          tCmds.push('Q');
          tCmds.push('0 0 0 RG 0.55 w');
          tCmds.push(bullseyeCross(18, 24));
          tCmds.push(bullseyeCross(13 + printW - 5, 24));
          tCmds.push(bullseyeCross(18, 19 + printH - 5));
          tCmds.push(bullseyeCross(13 + printW - 5, 19 + printH - 5));
          tCmds.push(textCmd(13, pageHmm - 9, 8, footerLine));
          streams.push(tCmds.join('\n'));
        }
      }
    }

    // 4. 1:1 Lambeth Side-Tier Paper Wrap Strips (length = pi * D)
    if (doc.includeLambeth && doc.lambeth) {
      var dL = Math.max(80, Math.min(360, (Number(doc.lambeth.d) || 20) * 10));
      var hL = Math.max(40, Math.min(220, (Number(doc.lambeth.h) || 10) * 10));
      var nW = Math.max(4, Math.min(36, Math.round(Number(doc.lambeth.waves) || 12)));
      var glueMm = Math.max(8, Math.min(25, Number(doc.lambeth.glue) || 15));
      var circum = Math.PI * dL;
      var usableW = pageWmm - 26.0;
      var stepS = usableW - glueMm;
      var segCount = circum <= usableW ? 1 : 1 + Math.ceil((circum - usableW) / stepS);
      var pitch = circum / nW;
      var bandH = Math.min(hL, pageHmm - 48);

      for (var seg = 0; seg < segCount; seg++) {
        var startMm = seg * stepS;
        var lenMm = Math.min(usableW, circum - startMm);
        var lCmds = [
          '0.05 0.48 0.35 RG 0.9 w',
          textCmd(13, 14, 10, '1:1 Lambeth Side Strip | Segment ' + (seg + 1) + '/' + segCount + ' (pi*D = ' + circum.toFixed(1) + ' mm, ' + glueMm + ' mm glue tab)'),
          mx(13) + ' ' + my(26 + bandH) + ' ' + mx(lenMm) + ' ' + mx(bandH) + ' re S',
          'q',
          mx(13) + ' ' + my(26 + bandH) + ' ' + mx(lenMm) + ' ' + mx(bandH) + ' re W n',
          '0.60 0.47 0.15 RG 1.0 w'
        ];
        var topOff = Math.min(bandH * 0.4, Number(doc.lambeth.top) || 12);
        var dropMm = Math.min(bandH * 0.5, Number(doc.lambeth.drop) || 18);
        var firstW = Math.floor(startMm / pitch), lastW = Math.ceil((startMm + lenMm) / pitch);
        var rowsL = doc.lambeth.layers ? 2 : 1;
        for (var rl = 0; rl < rowsL; rl++) {
          var yBase = 26 + topOff + rl * (dropMm * 1.15);
          for (var wi = firstW; wi < lastW; wi++) {
            var x0 = 13 + (wi * pitch - startMm), x1 = x0 + pitch, xm = (x0 + x1) / 2;
            lCmds.push(mx(x0) + ' ' + my(yBase) + ' m ' + mx(xm) + ' ' + my(yBase + dropMm) + ' ' + mx(xm) + ' ' + my(yBase + dropMm) + ' ' + mx(x1) + ' ' + my(yBase) + ' c S');
          }
        }
        lCmds.push('Q');
        lCmds.push(textCmd(13, pageHmm - 9, 8, footerLine));
        streams.push(lCmds.join('\n'));
      }
    }

    if (!streams.length) {
      streams.push(textCmd(14, 24, 12, 'CakeStencil Web Studio - Select at least one sheet to export.'));
    }

    var objs = [];
    objs.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    var kids = streams.map(function (_, i) { return (4 + i * 2) + ' 0 R'; }).join(' ');
    objs.push('2 0 obj\n<< /Type /Pages /Kids [' + kids + '] /Count ' + streams.length + ' >>\nendobj\n');
    objs.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

    for (var si = 0; si < streams.length; si++) {
      var st = streams[si];
      var pid = 4 + si * 2, cid = pid + 1;
      objs.push(pid + ' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 3 0 R >> >> /Contents ' + cid + ' 0 R >>\nendobj\n');
      objs.push(cid + ' 0 obj\n<< /Length ' + st.length + ' >>\nstream\n' + st + '\nendstream\nendobj\n');
    }

    var pdf = '%PDF-1.4\n';
    var offsets = [0];
    for (var oi = 0; oi < objs.length; oi++) {
      offsets.push(pdf.length);
      pdf += objs[oi];
    }
    var xref = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    for (var xi = 1; xi < offsets.length; xi++) {
      pdf += String(offsets[xi]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    return toUtf8Bytes(pdf);
  }

  return {
    PT_PER_MM: PT_PER_MM,
    generatePdfBytes: generatePdfBytes
  };
});
