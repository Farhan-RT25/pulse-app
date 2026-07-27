/* Small DOM + formatting helpers. Everything hangs off the global `Pulse`. */
window.Pulse = window.Pulse || {};

(function (P) {
  'use strict';

  /* HTML-escape anything user-supplied before it goes near innerHTML. */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Escape a string for use inside an href/hash fragment. */
  function escAttr(value) {
    return encodeURIComponent(String(value == null ? '' : value));
  }

  function el(id) { return document.getElementById(id); }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* Delegated listener — pages re-render wholesale, so this keeps wiring cheap. */
  function on(root, event, selector, handler) {
    root.addEventListener(event, function (e) {
      var target = e.target.closest(selector);
      if (target && root.contains(target)) handler(e, target);
    });
  }

  function fmtInt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* Deterministic PRNG — fixtures must be stable across reloads. */
  function seeded(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function pick(rand, list) { return list[Math.floor(rand() * list.length)]; }

  function slug(text) {
    return String(text).toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'item';
  }

  P.esc = esc;
  P.escAttr = escAttr;
  P.el = el;
  P.qs = qs;
  P.qsa = qsa;
  P.on = on;
  P.fmtInt = fmtInt;
  P.pad = pad;
  P.seeded = seeded;
  P.pick = pick;
  P.slug = slug;
})(window.Pulse);
