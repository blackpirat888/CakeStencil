/*! CakeStencil · site & font configuration (BASE_URL is synced from ops/site.config.cjs by `node ops/sync-meta.cjs`) */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CSSite = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var BASE_URL = 'https://blackpirat888.github.io/CakeStencil';

  return {
    BASE_URL: BASE_URL,
    DISPLAY_URL: BASE_URL.replace(/^https?:\/\//, '') + '/',
    PORTAL_URL: 'https://blackpirat888.github.io/',
    PAN_SIZE_URL: 'https://blackpirat888.github.io/pan-size/',
    SUPPORT_EMAIL: 'blackpirat888@gmail.com',
    VERSION: '2027.1.0',
    APP: {
      name: 'Cake & Cookie Stencil Pro',
      id: 'app.colibrilabs.cakestencil',
      googlePlay: 'https://play.google.com/store/apps/details?id=app.colibrilabs.cakestencil',
      appStore: '' // paste the App Store URL (https://apps.apple.com/app/id…) once the iOS listing is live
    },
    /** Local SIL OFL fonts (assets/fonts). Add a family here + @font-face in assets/fonts/fonts.css. */
    FONTS: [
      { id: 'script', family: 'CS Caveat', stack: "'CS Caveat', 'Caveat', Georgia, cursive", weight: 700, style: 'normal',
        label: { ru: 'Каллиграфия айсингом · Caveat', en: 'Piping calligraphy · Caveat' } },
      { id: 'hand', family: 'CS Nunito', stack: "'CS Nunito', 'Nunito', 'Segoe UI', sans-serif", weight: 700, style: 'normal',
        label: { ru: 'Мягкий бенто · Nunito Bold', en: 'Soft rounded bento · Nunito Bold' } },
      { id: 'serif', family: 'CS Playfair', stack: "'CS Playfair', 'Playfair Display', Georgia, serif", weight: 700, style: 'normal',
        label: { ru: 'Свадебная антиква · Playfair Display', en: 'Wedding serif · Playfair Display' } },
      { id: 'round', family: 'CS Montserrat', stack: "'CS Montserrat', 'Montserrat', 'Segoe UI', sans-serif", weight: 700, style: 'normal',
        label: { ru: 'Чистый гротеск · Montserrat', en: 'Modern geometric · Montserrat' } },
      { id: 'block', family: 'CS AtelierStencil', stack: "'CS AtelierStencil', 'CS Montserrat', sans-serif", weight: 700, style: 'normal',
        label: { ru: 'Трафарет с перемычками · Atelier Stencil', en: 'Bridged cut-out stencil · Atelier Stencil' } }
    ],
    font: function (id) {
      for (var i = 0; i < this.FONTS.length; i++) if (this.FONTS[i].id === id) return this.FONTS[i];
      return this.FONTS[0];
    },
    /** CSS font shorthand for canvas measuring. */
    canvasFont: function (id, px) {
      var fo = this.font(id);
      return (fo.style === 'italic' ? 'italic ' : '') + fo.weight + ' ' + px + 'px ' + fo.stack;
    }
  };
});
