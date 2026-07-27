/* Boot. All page modules have registered their routes by the time this runs. */
(function (P) {
  'use strict';

  function start() {
    P.initShell();
    P.initPalette();

    if (!window.location.hash) window.location.hash = '#/';
    P.renderRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window.Pulse);
