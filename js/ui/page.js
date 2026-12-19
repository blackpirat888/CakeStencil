/*! CakeStencil · content pages (guide, legal): theme + RU/EN switch · MIT · Colibri Labs */
(function () {
  'use strict';
  var I18N = window.CSI18n;
  function sGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }

  var theme = sGet('cakestencil.theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', theme);
  var tb = document.getElementById('theme-toggle');
  if (tb) tb.addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    sSet('cakestencil.theme', theme);
  });

  I18N.set(I18N.detect(), false);
  I18N.apply();
  /* Anchors such as #app exist once per language block (#app in RU, #app-en in EN). */
  function jumpToHash() {
    var h = (window.location.hash || '').replace(/^#/, '');
    if (!h) return;
    var base = h.replace(/-en$/, ''), id = I18N.get() === 'en' ? base + '-en' : base;
    var el = document.getElementById(id) || document.getElementById(h);
    if (el && el.offsetParent !== null) el.scrollIntoView();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (b) {
    b.addEventListener('click', function () { I18N.set(b.getAttribute('data-lang-btn')); jumpToHash(); });
  });
  window.addEventListener('hashchange', jumpToHash);
  setTimeout(jumpToHash, 0);
})();
