/* Dashboard detail — widget grid plus the "+ Add widget" configurator.
   Widget type → (conditionally) chart type → data source drives a live preview,
   and "Add to dashboard" appends a real tile to the grid. */
(function (P) {
  'use strict';

  var WIDGET_TYPES = ['KPI card', 'Chart', 'Comparison'];
  var CHART_TYPES = ['Bar', 'Pie', 'Line'];
  var ACCENTS = ['teal', 'purple', 'amber', 'red', 'gray'];

  var config = null;   /* null when the configurator is closed */

  function defaultConfig() {
    return { type: 'Chart', chartType: 'Bar', sourceId: P.data.widgetSources[0].id };
  }

  function source() {
    var id = config.sourceId;
    return P.data.widgetSources.filter(function (s) { return s.id === id; })[0] || P.data.widgetSources[0];
  }

  /* Turn the current configurator selection into a widget object. */
  function buildWidget(dashboard) {
    var s = source();
    var accent = ACCENTS[dashboard.widgets.length % ACCENTS.length];

    if (config.type === 'KPI card') {
      return {
        kind: 'kpi', title: s.label, value: s.kpi.value, delta: s.kpi.delta,
        deltaTone: 'flat', accent: accent, span: 1
      };
    }
    if (config.type === 'Comparison') {
      return {
        kind: 'comparison', title: s.label + ' — comparison', accent: accent, span: 4,
        left: s.comparison.left, right: s.comparison.right
      };
    }
    if (config.chartType === 'Pie') {
      return { kind: 'donut', title: s.label, accent: accent, span: 2, segments: s.segments };
    }
    if (config.chartType === 'Line') {
      return { kind: 'line', title: s.label, accent: accent, span: 2, values: s.values, area: true };
    }
    return { kind: 'bar', title: s.label, accent: accent, span: 2, values: s.values, labels: s.labels };
  }

  /* ── Configurator markup ────────────────────────────────────────────────── */
  function seg(name, options, current) {
    return '<div class="seg-control">' + options.map(function (o) {
      return '<button type="button" class="seg-opt' + (o === current ? ' selected' : '') +
        '" data-' + name + '="' + P.esc(o) + '">' + P.esc(o) + '</button>';
    }).join('') + '</div>';
  }

  function configuratorHtml(dashboard) {
    var step = 2;
    var chartStep = '';
    if (config.type === 'Chart') {
      chartStep = '<div class="config-step"><div class="config-label">2 · Chart type</div>' +
        seg('chart', CHART_TYPES, config.chartType) + '</div>';
      step = 3;
    }

    var options = P.data.widgetSources.map(function (s) {
      return '<option value="' + P.esc(s.id) + '"' + (s.id === config.sourceId ? ' selected' : '') +
        '>' + P.esc(s.label) + '</option>';
    }).join('');

    return '<div class="configurator" id="configurator">' +
      '<div class="config-head"><span class="config-title">New widget</span>' +
        '<button class="close-btn" id="config-close" aria-label="Close">' + P.icon('close', 16) + '</button></div>' +
      '<div class="config-body">' +
        '<div class="config-controls">' +
          '<div class="config-step"><div class="config-label">1 · Widget type</div>' +
            seg('type', WIDGET_TYPES, config.type) + '</div>' +
          chartStep +
          '<div class="config-step"><div class="config-label">' + step + ' · Data source</div>' +
            '<div class="select-wrap"><select class="select-field" id="config-source">' + options +
            '</select><span class="select-chev">' + P.icon('chevronDown', 14) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="config-preview">' +
          '<div class="preview-label">Live preview</div>' +
          '<div class="preview-tile" id="config-preview-tile">' + previewHtml(dashboard) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="config-foot">' +
        '<button class="btn btn-ghost" id="config-cancel">Cancel</button>' +
        '<button class="btn btn-primary" id="config-add">Add to dashboard</button>' +
      '</div>' +
    '</div>';
  }

  function previewHtml(dashboard) {
    var w = buildWidget(dashboard);
    return '<div class="widget-title">' + P.esc(w.title) + '</div>' + P.widgetBody(w, 'full');
  }

  /* ── Page ───────────────────────────────────────────────────────────────── */
  function render(outlet, params) {
    var dashboard = P.findDashboard(params.id);

    if (!dashboard) {
      outlet.innerHTML = '<div class="page pg-placeholder"><main class="main"><div class="ph-card">' +
        '<h1>Dashboard not found</h1>' +
        '<p class="ph-text">No dashboard is stored under <code>' + P.esc(params.id) + '</code>.</p>' +
        '<a class="btn btn-primary" href="#/dashboards">Back to Dashboards</a>' +
        '</div></main></div>';
      return;
    }

    /* the configurator is per-visit — arriving from chat's "+ Add widget"
       opens it, otherwise it starts closed */
    config = P.state.openConfigurator ? defaultConfig() : null;
    P.state.openConfigurator = false;

    paint(outlet, dashboard);
  }

  function paint(outlet, dashboard) {
    var tiles = dashboard.widgets.map(function (w) {
      return P.renderWidget(w, 'full');
    }).join('');

    var chips = dashboard.sources.map(function (s) {
      return '<span class="chip">' + P.esc(s) + '</span>';
    }).join('');

    outlet.innerHTML =
      '<div class="page pg-dashdetail"><main class="main"><div class="content">' +
      '<div class="db-top"><div>' +
        '<div class="db-title-row"><h1>' + P.esc(dashboard.title) + '</h1>' +
          '<button class="edit-pencil" data-stub="Renaming is stubbed in this prototype." aria-label="Rename">' +
          P.icon('pencil', 15) + '</button></div>' +
        '<div class="db-badges">' +
          '<span class="cadence-badge' + (dashboard.snapshot ? ' snapshot' : '') + '">' +
            P.esc(dashboard.cadence) + '</span>' +
          '<span class="db-time">' + P.esc(dashboard.lastRun) + '</span>' +
          '<span class="chips-inline">' + chips + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="top-actions">' +
        '<button class="btn btn-ghost" id="db-refine">Ask Pulse to refine</button>' +
        '<button class="btn btn-primary" id="db-refresh">Refresh now</button>' +
        '<button class="more-btn" data-stub="Dashboard settings are stubbed in this prototype." aria-label="More">' +
          P.icon('dots', 15) + '</button>' +
      '</div></div>' +

      '<div class="dash-grid" id="dash-grid">' + tiles +
        '<button class="add-widget-tile span-4" id="add-widget">' + P.icon('plus', 20) + 'Add widget</button>' +
      '</div>' +

      (config ? configuratorHtml(dashboard) : '') +
      '</div></main></div>';

    var root = P.qs('.page', outlet);

    P.qs('#add-widget', root).addEventListener('click', function () {
      config = config || defaultConfig();
      paint(outlet, dashboard);
      var node = P.qs('#configurator', outlet);
      if (node && node.scrollIntoView) node.scrollIntoView({ block: 'nearest' });
    });

    P.qs('#db-refine', root).addEventListener('click', function () {
      P.state.pendingChatSeed = 'Refine the "' + dashboard.title + '" dashboard';
      P.navigate('/chat');
    });

    P.qs('#db-refresh', root).addEventListener('click', function () {
      P.toast('“' + dashboard.title + '” refreshed against current data.');
    });

    P.on(root, 'click', '[data-stub]', function (e, node) {
      P.toast(node.getAttribute('data-stub'));
    });

    if (!config) return;

    function repaintPreview() {
      var tile = P.qs('#config-preview-tile', root);
      if (tile) tile.innerHTML = previewHtml(dashboard);
    }

    P.on(root, 'click', '[data-type]', function (e, node) {
      config.type = node.getAttribute('data-type');
      paint(outlet, dashboard);   /* the chart-type step appears/disappears */
    });

    P.on(root, 'click', '[data-chart]', function (e, node) {
      config.chartType = node.getAttribute('data-chart');
      P.qsa('[data-chart]', root).forEach(function (b) {
        b.classList.toggle('selected', b === node);
      });
      repaintPreview();
    });

    P.qs('#config-source', root).addEventListener('change', function () {
      config.sourceId = this.value;
      repaintPreview();
    });

    function close() {
      config = null;
      paint(outlet, dashboard);
    }

    P.qs('#config-close', root).addEventListener('click', close);
    P.qs('#config-cancel', root).addEventListener('click', close);

    P.qs('#config-add', root).addEventListener('click', function () {
      var widget = buildWidget(dashboard);
      dashboard.widgets.push(widget);
      config = null;
      paint(outlet, dashboard);
      P.toast('Added “' + widget.title + '” to ' + dashboard.title + '.');
    });
  }

  P.route('/dashboards/:id', render, function (params) {
    var d = P.findDashboard(params.id);
    return '<a href="#/dashboards">Dashboards</a> / ' + P.esc(d ? d.title : params.id);
  });
})(window.Pulse);
