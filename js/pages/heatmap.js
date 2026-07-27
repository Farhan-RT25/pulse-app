/* Geographic heatmap — mode toggle swaps which mock overlay is visible,
   draw tools toggle selected state. Real map rendering is out of scope. */
(function (P) {
  'use strict';

  var MODES = ['Heat map', 'Dot map', 'Routes'];
  var TOOLS = [
    { key: 'polygon', icon: 'polygon', size: 15, label: 'Draw region (polygon)' },
    { key: 'rect', icon: 'rect', size: 14, label: 'Draw region (rectangle)' },
    { key: 'edit', icon: 'pencil', size: 14, label: 'Edit drawn region' },
    { key: 'delete', icon: 'trash', size: 14, label: 'Delete drawn region', danger: true }
  ];

  function heatOverlay() {
    return '<div class="overlay-layer" data-mode="Heat map">' +
      '<div class="map-blur1"></div><div class="map-blur2"></div><div class="map-blur3"></div></div>';
  }

  function dotOverlay() {
    var dots = P.data.heatmap.dots.map(function (d) {
      return '<span style="position:absolute;top:' + d.top + ';left:' + d.left + ';width:' +
        (d.r * 2) + 'px;height:' + (d.r * 2) + 'px;border-radius:50%;background:' +
        P.charts.color(d.c) + ';opacity:0.65;"></span>';
    }).join('');
    return '<div class="overlay-layer" data-mode="Dot map" hidden>' + dots + '</div>';
  }

  function routeOverlay() {
    var paths = P.data.heatmap.routes.map(function (d, i) {
      return '<path d="' + d + '" fill="none" stroke="' +
        (i % 2 ? P.charts.palette.purple : P.charts.palette.teal) +
        '" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>';
    }).join('');
    return '<div class="overlay-layer" data-mode="Routes" hidden>' +
      '<svg width="100%" height="100%" style="position:absolute;top:0;left:0;">' + paths + '</svg></div>';
  }

  function render(outlet) {
    var f = P.state.filters.heatmap;

    var cities = P.data.heatmap.cities.map(function (c) {
      return '<div class="city-label" style="top:' + c.top + ';left:' + c.left + ';">' +
        '<span class="city-dot"></span>' + P.esc(c.name) + '</div>';
    }).join('');

    var modes = MODES.map(function (m) {
      return '<button class="mode-opt' + (m === f.mode ? ' selected' : '') +
        '" data-mode-btn="' + P.esc(m) + '">' + P.esc(m) + '</button>';
    }).join('');

    var tools = TOOLS.map(function (t) {
      return '<button class="draw-btn' + (t.danger ? ' danger' : '') +
        (f.tool === t.key ? ' selected' : '') + '" data-tool="' + t.key +
        '" aria-label="' + P.esc(t.label) + '" title="' + P.esc(t.label) + '" ' +
        'aria-pressed="' + (f.tool === t.key) + '">' + P.icon(t.icon, t.size) + '</button>';
    }).join('');

    var regionOptions = P.data.heatmap.regionOptions.map(function (r) {
      return '<option' + (r === f.region ? ' selected' : '') + '>' + P.esc(r) + '</option>';
    }).join('');

    outlet.innerHTML = '<div class="page pg-heatmap">' +
      '<aside class="filters-col">' +
        '<div class="filters-title">Filters</div>' +
        '<div class="filter-group"><div class="filter-label">Entity</div>' +
          '<div class="select-wrap"><select class="select-field" id="hm-entity">' +
          '<option>All assets</option><option>Vehicles</option><option>Trailers</option>' +
          '</select><span class="select-chev">' + P.icon('chevronDown', 13) + '</span></div></div>' +
        '<div class="filter-group"><div class="filter-label">Asset ID</div>' +
          '<input class="input-field" id="hm-asset" type="text" placeholder="e.g. VH-4471"></div>' +
        '<div class="filter-group"><div class="filter-label">Date range</div>' +
          '<div class="select-wrap"><select class="select-field" id="hm-range">' +
          '<option>Last 7 days</option><option>Last 24 hours</option><option>Last 30 days</option>' +
          '</select><span class="select-chev">' + P.icon('chevronDown', 13) + '</span></div></div>' +
        '<div class="filter-group"><div class="filter-label">Min data points per cluster</div>' +
          '<input class="input-field" id="hm-min" type="text" value="100"></div>' +
        '<div class="filter-actions">' +
          '<button class="btn btn-primary" id="hm-apply">Apply</button>' +
          '<button class="btn btn-ghost" id="hm-reset">Reset</button>' +
        '</div>' +
      '</aside>' +

      '<div class="map-col">' +
        '<div class="mapfilter-bar">' +
          '<div class="mapfilter-toggle">' + P.icon('chevronDown', 13) + 'Map filter</div>' +
          '<div class="mf-sp"></div>' +
          '<div class="region-pill"><span class="dot"></span>Regions</div>' +
          '<div class="select-wrap" style="width:auto;max-width:none;">' +
            '<select class="mf-select" id="hm-region" style="padding-right:28px;">' + regionOptions +
            '</select><span class="select-chev">' + P.icon('chevronDown', 12) + '</span></div>' +
          '<button class="action-btn" id="hm-ask">' + P.icon('search', 13) + 'Ask Pulse about this map</button>' +
        '</div>' +

        '<div class="map-area">' +
          heatOverlay() + dotOverlay() + routeOverlay() +
          '<svg width="100%" height="100%" style="position:absolute;top:0;left:0;">' +
            '<path class="map-line" d="M120,60 Q300,120 380,280 Q420,420 380,560"/>' +
            '<path class="map-line" d="M420,80 Q520,180 560,320 Q600,450 700,540"/>' +
            '<path class="map-line" d="M600,100 Q680,200 660,340"/>' +
          '</svg>' +
          cities +
          '<div class="map-controls-top">' + modes + '</div>' +
          '<div class="map-zoom"><button class="zoom-btn" data-zoom="1">+</button>' +
            '<button class="zoom-btn" data-zoom="-1">−</button></div>' +
          '<div class="zoom-readout" id="hm-zoom">Z ' + f.zoom + '</div>' +
          '<button class="map-layers" id="hm-layers" aria-label="Layers">' + P.icon('layers', 16) + '</button>' +
          '<div class="draw-tools">' + tools + '</div>' +
          '<div class="legend"><div class="legend-title">Intensity</div>' +
            '<div class="legend-bar"></div>' +
            '<div class="legend-labels"><span>Low</span><span>High</span></div></div>' +
          '<div class="attribution">Leaflet | © OpenStreetMap contributors © CARTO</div>' +
        '</div>' +
      '</div></div>';

    var root = P.qs('.page', outlet);

    function applyMode() {
      P.qsa('.overlay-layer', root).forEach(function (layer) {
        layer.hidden = layer.getAttribute('data-mode') !== f.mode;
      });
      P.qsa('[data-mode-btn]', root).forEach(function (b) {
        b.classList.toggle('selected', b.getAttribute('data-mode-btn') === f.mode);
      });
    }
    applyMode();

    P.on(root, 'click', '[data-mode-btn]', function (e, node) {
      f.mode = node.getAttribute('data-mode-btn');
      applyMode();
    });

    P.on(root, 'click', '[data-tool]', function (e, node) {
      var key = node.getAttribute('data-tool');
      f.tool = f.tool === key ? null : key;
      P.qsa('[data-tool]', root).forEach(function (b) {
        var on = b.getAttribute('data-tool') === f.tool;
        b.classList.toggle('selected', on);
        b.setAttribute('aria-pressed', String(on));
      });
    });

    P.on(root, 'click', '[data-zoom]', function (e, node) {
      f.zoom = Math.min(14, Math.max(3, f.zoom + Number(node.getAttribute('data-zoom'))));
      P.qs('#hm-zoom', root).textContent = 'Z ' + f.zoom;
    });

    P.qs('#hm-region', root).addEventListener('change', function () { f.region = this.value; });

    P.qs('#hm-apply', root).addEventListener('click', function () {
      P.toast('Filters applied — showing ' + f.region.toLowerCase() + ' in ' + f.mode.toLowerCase() + ' mode.');
    });

    P.qs('#hm-reset', root).addEventListener('click', function () {
      P.state.filters.heatmap = { mode: 'Heat map', tool: null, region: 'All regions', zoom: 6 };
      render(outlet);
    });

    P.qs('#hm-layers', root).addEventListener('click', function () {
      P.toast('Base-layer switching is stubbed in this prototype.');
    });

    P.qs('#hm-ask', root).addEventListener('click', function () {
      P.state.pendingChatSeed = 'What is driving the density on this map for ' + f.region + '?';
      P.navigate('/chat');
    });
  }

  P.route('/heatmap', render, function () { return 'Geographic heatmap'; });
})(window.Pulse);
