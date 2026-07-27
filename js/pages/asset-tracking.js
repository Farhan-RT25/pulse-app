/* Asset tracking is disabled in the nav; this covers direct navigation to it. */
(function (P) {
  'use strict';

  function render(outlet) {
    outlet.innerHTML =
      '<div class="page pg-placeholder"><main class="main"><div class="ph-card">' +
      '<div class="ph-icon">' + P.icon('asset', 32) + '</div>' +
      '<div class="ph-badge">NOT AVAILABLE</div>' +
      '<h1>Asset tracking</h1>' +
      '<p class="ph-text">This view is not part of the current release, so it is greyed out in the ' +
        'navigation. Live positions and route history are on the Geographic heatmap in the meantime.</p>' +
      '<a class="btn btn-primary" href="#/heatmap">Go to Geographic heatmap</a>' +
      '</div></main></div>';
  }

  P.route('/asset-tracking', render, function () { return 'Asset tracking'; });
})(window.Pulse);
