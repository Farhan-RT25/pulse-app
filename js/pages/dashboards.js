/* Dashboards — AI- or user-composed multi-widget canvases. */
(function (P) {
  'use strict';

  /* Mini 2x2 thumbnail built from the dashboard's own first four widgets. */
  function thumbCell(w) {
    if (!w) return '<div class="thumb-cell"></div>';
    if (w.kind === 'kpi') {
      return '<div class="thumb-cell">' +
        '<div class="thumb-kpi-label">' + P.esc(w.title) + '</div>' +
        '<div class="thumb-kpi-value">' + P.esc(w.value) + '</div></div>';
    }
    if (w.kind === 'donut') {
      return '<div class="thumb-cell" style="align-items:flex-start;">' +
        P.charts.donut({ segments: w.segments, size: 36, thickness: 6 }) + '</div>';
    }
    if (w.kind === 'line') {
      return '<div class="thumb-cell">' +
        P.charts.spark({ values: w.values, width: 100, height: 34, color: w.color || 'teal', cls: 'thumb-spark' }) +
        '</div>';
    }
    if (w.kind === 'comparison') {
      return '<div class="thumb-cell" style="flex-direction:row;gap:6px;">' +
        P.charts.spark({ values: w.left.values, width: 46, height: 30, color: w.left.color, cls: 'thumb-spark' }) +
        P.charts.spark({ values: w.right.values, width: 46, height: 30, color: w.right.color, cls: 'thumb-spark' }) +
        '</div>';
    }
    return '<div class="thumb-cell">' +
      P.charts.bar({ values: w.values, colors: w.colors, color: w.color, height: 36 }) + '</div>';
  }

  /* Show a KPI/chart mix rather than the first four widgets, which on most
     dashboards are all KPI cards and make every thumbnail look the same. */
  function thumbWidgets(d) {
    var kpis = d.widgets.filter(function (w) { return w.kind === 'kpi'; });
    var charts = d.widgets.filter(function (w) { return w.kind !== 'kpi'; });
    var picked = kpis.slice(0, 2).concat(charts.slice(0, 2));
    while (picked.length < 4) picked.push(kpis[picked.length] || charts[picked.length] || null);
    return picked.slice(0, 4);
  }

  function card(d) {
    var cells = thumbWidgets(d).map(thumbCell).join('');
    return '<a class="db-card" href="#/dashboards/' + P.esc(d.id) + '">' +
      '<div class="db-thumb">' + cells + '</div>' +
      '<div class="db-body">' +
        '<div class="db-title">' + P.esc(d.title) + '</div>' +
        '<div class="db-meta-row">' +
          '<span class="widget-count">' + d.widgets.length + ' WIDGETS</span>' +
          '<span class="cadence-badge' + (d.snapshot ? ' snapshot' : '') + '">' + P.esc(d.cadenceShort) + '</span>' +
          '<span class="db-time">' + P.esc(d.lastRun) + '</span>' +
        '</div>' +
        '<div class="db-actions"><span class="open-link">Open →</span>' +
          '<span class="more-btn" aria-hidden="true">' + P.icon('dots', 15) + '</span></div>' +
      '</div></a>';
  }

  function visible() {
    var f = P.state.filters.dashboards;
    var q = f.query.trim().toLowerCase();
    return P.state.dashboards.filter(function (d) {
      if (f.category !== 'All' && d.category !== f.category) return false;
      if (q && d.title.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function paintGrid(root) {
    var list = visible();
    P.qs('.grid', root).innerHTML = list.length
      ? list.map(card).join('')
      : '<div class="empty-state">No dashboards match those filters.</div>';
  }

  function paintPills(root) {
    var f = P.state.filters.dashboards;
    P.qsa('[data-cat]', root).forEach(function (pill) {
      pill.classList.toggle('active', pill.getAttribute('data-cat') === f.category);
    });
  }

  function render(outlet) {
    var f = P.state.filters.dashboards;

    var pills = P.data.dashboardCategories.map(function (c) {
      var count = c === 'All'
        ? P.state.dashboards.length
        : P.state.dashboards.filter(function (d) { return d.category === c; }).length;
      return '<button class="filter-pill' + (c === f.category ? ' active' : '') +
        '" data-cat="' + P.esc(c) + '">' + P.esc(c) + ' (' + count + ')</button>';
    }).join('');

    outlet.innerHTML =
      '<div class="page pg-dashboards"><main class="main"><div class="content">' +
      '<div class="top-row"><div>' +
        '<div class="eyebrow">Yours to revisit</div>' +
        '<h1>Dashboards</h1>' +
        '<p class="subtext">Multi-widget dashboards Pulse built for you in conversation. Keep one and it becomes recurrent — every widget re-runs and stays grounded in current data.</p>' +
      '</div>' +
      '<button class="ask-cta" id="db-ask">' + P.icon('search', 14) + 'Ask Pulse to build one</button>' +
      '</div>' +

      '<div class="filter-row">' +
        '<div class="search-box">' + P.icon('search', 13) +
          '<input type="text" id="db-search" placeholder="Search dashboards…" value="' + P.esc(f.query) + '"></div>' +
        pills +
      '</div>' +

      '<div class="grid"></div>' +
      '</div></main></div>';

    var root = P.qs('.page', outlet);
    paintGrid(root);

    P.qs('#db-ask', root).addEventListener('click', function () {
      P.navigate('/chat');
    });

    P.qs('#db-search', root).addEventListener('input', function () {
      f.query = this.value;
      paintGrid(root);
    });

    P.on(root, 'click', '[data-cat]', function (e, node) {
      f.category = node.getAttribute('data-cat');
      paintPills(root);
      paintGrid(root);
    });
  }

  P.route('/dashboards', render, function () { return 'Dashboards'; });
})(window.Pulse);
