/*! CakeStencil · site & font configuration (BASE_URL is synced from ops/site.config.cjs by `node ops/sync-meta.cjs`) */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSSite = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var BASE_URL = 'https://blackpirat888.github.io/CakeStencil';
  var CJK_FALLBACK = ", 'PingFang SC', 'Hiragino Sans', 'Microsoft YaHei', 'Malgun Gothic', 'Noto Sans CJK SC', 'Noto Sans CJK JP', 'Noto Sans CJK KR', sans-serif";

  return {
    BASE_URL: BASE_URL,
    DISPLAY_URL: BASE_URL.replace(/^https?:\/\//, '') + '/',
    PORTAL_URL: 'https://blackpirat888.github.io/',
    PAN_SIZE_URL: 'https://blackpirat888.github.io/pan-size/',
    SUPPORT_EMAIL: 'blackpirat888@gmail.com',
    VERSION: '2027.1.3',
    APP: {
      name: 'Cake & Cookie Stencil Pro',
      id: 'app.colibrilabs.cakestencil',
      googlePlay: 'https://play.google.com/store/apps/details?id=app.colibrilabs.cakestencil',
      appStore: 'https://apps.apple.com/app/cake-cookie-stencil-pro/id6849786236'
    },
    FONTS: [
      { id: 'script', family: 'CS Caveat', stack: "'CS Caveat', 'Caveat', Georgia, cursive" + CJK_FALLBACK, weight: 700, style: 'normal',
        label: {
          en: 'Piping calligraphy · Caveat', ru: 'Каллиграфия айсингом · Caveat',
          de: 'Spritz-Kalligrafie · Caveat', es: 'Caligrafía de glaseado · Caveat',
          zh: '手写裱花书法 · Caveat', ja: 'アイシング筆記体 · Caveat', ko: '아이싱 캘리그라피 · Caveat'
        } },
      { id: 'hand', family: 'CS Nunito', stack: "'CS Nunito', 'Nunito', 'Segoe UI'" + CJK_FALLBACK, weight: 700, style: 'normal',
        label: {
          en: 'Soft rounded bento · Nunito Bold', ru: 'Мягкий бенто · Nunito Bold',
          de: 'Weiche Bento-Schrift · Nunito Bold', es: 'Redondeada bento · Nunito Bold',
          zh: '柔和圆润便当体 · Nunito Bold', ja: 'やわらかベントー丸ゴシック · Nunito Bold', ko: '부드러운 벤토 라운드체 · Nunito Bold'
        } },
      { id: 'serif', family: 'CS Playfair', stack: "'CS Playfair', 'Playfair Display', Georgia, serif" + CJK_FALLBACK, weight: 700, style: 'normal',
        label: {
          en: 'Wedding serif · Playfair Display', ru: 'Свадебная антиква · Playfair Display',
          de: 'Hochzeits-Antiqua · Playfair Display', es: 'Serif de boda · Playfair Display',
          zh: '典雅婚礼衬线体 · Playfair Display', ja: 'ウェディング明朝セリフ · Playfair Display', ko: '웨딩 세리프 · Playfair Display'
        } },
      { id: 'round', family: 'CS Montserrat', stack: "'CS Montserrat', 'Montserrat', 'Segoe UI'" + CJK_FALLBACK, weight: 700, style: 'normal',
        label: {
          en: 'Modern geometric · Montserrat', ru: 'Чистый гротеск · Montserrat',
          de: 'Moderner Grotesk · Montserrat', es: 'Geométrica limpia · Montserrat',
          zh: '现代几何无衬线 · Montserrat', ja: 'モダンジオメトリック · Montserrat', ko: '모던 지오메트릭 고딕 · Montserrat'
        } },
      { id: 'block', family: 'CS AtelierStencil', stack: "'CS AtelierStencil', 'CS Montserrat'" + CJK_FALLBACK, weight: 700, style: 'normal',
        label: {
          en: 'Bridged cut-out stencil · Atelier Stencil', ru: 'Трафарет с перемычками · Atelier Stencil',
          de: 'Schneideschablone mit Stegen · Atelier Stencil', es: 'Plantilla con puentes de corte · Atelier Stencil',
          zh: '带连接桥镂空雕刻体 · Atelier Stencil', ja: 'ブリッジ付き切り抜きステンシル · Atelier Stencil', ko: '브리지 커팅 스텐실체 · Atelier Stencil'
        } }
    ],
    font: function (id) {
      for (var i = 0; i < this.FONTS.length; i++) if (this.FONTS[i].id === id) return this.FONTS[i];
      return this.FONTS[0];
    },
    canvasFont: function (id, px) {
      var fo = this.font(id);
      return (fo.style === 'italic' ? 'italic ' : '') + fo.weight + ' ' + px + 'px ' + fo.stack;
    }
  };
});
