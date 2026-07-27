/* Analytics — conventional BI view. Filter selects re-derive the KPIs and every
   chart from the base fixture via deterministic shares, so the wiring is real
   even though the underlying numbers are mocked. */
(function (P) {
  'use strict';

  function derive() {
    var a = P.data.analytics;
    var f = P.state.filters.analytics;
    var region = a.regionShare[f.region] != null ? a.regionShare[f.region] : 1;
    var range = a.rangeShare[f.dateRange] != null ? a.rangeShare[f.dateRange] : 1;
    var plate = a.plateShare[f.plateType] != null ? a.plateShare[f.plateType] : 1;
    var b = a.base;

    var plateSplit = f.plateType === 'All plate types'
      ? b.plateSplit
      : b.plateSplit.map(function (s) {
        return { label: s.label, color: s.color, value: s.label === f.plateType ? 100 : 0 };
      }).filter(function (s) { return s.value > 0; });

    var accidents = (f.region === 'All regions'
      ? b.accidents
      : b.accidents.filter(function (r) {
        return r.region === f.region || r.region === 'Unknown';
      })
    ).map(function (r) {
      return { region: r.region, value: Math.round(r.value * range) };
    });

    return {
      vehicles: Math.round(b.vehicles * region * plate),
      dataPoints: (b.dataPoints * region * range).toFixed(2),
      permitsIssued: Math.round(b.permitsIssued * region * range * plate),
      permitsActive: Math.round(b.permitsActive * region * plate),
      plateSplit: plateSplit,
      plateTotal: Math.round(55666797 * region * plate),
      weightClasses: {
        labels: b.weightClasses.labels,
        values: b.weightClasses.values.map(function (v) { return Math.round(v * region * plate); })
      },
      accidents: accidents
    };
  }

  function chartsHtml(d) {
    var legend = d.plateSplit.map(function (s) {
      var pct = Math.round(s.value);
      return '<div class="legend-row"><span class="legend-dot" style="background:' +
        P.charts.color(s.color) + '"></span>' + P.esc(s.label) +
        '<span class="legend-val">' + pct + '%</span></div>';
    }).join('');

    var maxAcc = Math.max.apply(null, d.accidents.map(function (r) { return r.value; })) || 1;
    var rows = d.accidents.map(function (r) {
      var pct = Math.max(2, Math.round((r.value / maxAcc) * 100));
      var fill = r.region === 'Unknown' ? 'var(--chart-gray)'
        : (pct > 85 ? 'var(--chart-red)' : 'var(--chart-teal)');
      return '<div class="region-row"><span class="region-name">' + P.esc(r.region) + '</span>' +
        '<div class="region-bar-track"><div class="region-bar-fill" style="width:' + pct +
        '%;background:' + fill + ';"></div></div>' +
        '<span class="region-val">' + P.fmtInt(r.value) + '</span></div>';
    }).join('');

    return '<div class="chart-row">' +
      '<div class="chart-card">' +
        '<div class="chart-head"><span class="chart-title">Vehicles by plate type</span>' +
          '<span class="chart-meta">' + P.fmtInt(d.plateTotal) + ' TOTAL</span></div>' +
        '<div class="donut-body">' + P.charts.donut({ segments: d.plateSplit, size: 120, thickness: 18 }) +
          '<div class="legend">' + legend + '</div></div>' +
      '</div>' +
      '<div class="chart-card">' +
        '<div class="chart-head"><span class="chart-title">Permits by weight class</span>' +
          '<span class="chart-meta">ACTIVE PERMITS</span></div>' +
        P.charts.bar({
          values: d.weightClasses.values, labels: d.weightClasses.labels,
          height: 150, color: 'teal'
        }) +
      '</div>' +
    '</div>' +

    '<div class="region-chart">' +
      '<div class="chart-head"><span class="chart-title">Accidents by region</span>' +
        '<span class="chart-meta">' + d.accidents.length + ' REGION' +
        (d.accidents.length === 1 ? '' : 'S') + ' · ' +
        P.esc(P.state.filters.analytics.dateRange.toUpperCase()) + '</span></div>' +
      rows +
    '</div>';
  }

  function statsHtml(d) {
    return '<div class="stat-tile teal"><div class="stat-label">Total vehicles</div>' +
        '<div class="stat-value">' + P.fmtInt(d.vehicles) + '</div></div>' +
      '<div class="stat-tile gray"><div class="stat-label">Data points</div>' +
        '<div class="stat-value">' + d.dataPoints + 'B</div></div>' +
      '<div class="stat-tile purple"><div class="stat-label">Permits issued</div>' +
        '<div class="stat-value">' + P.fmtInt(d.permitsIssued) + '</div></div>' +
      '<div class="stat-tile amber"><div class="stat-label">Active permits</div>' +
        '<div class="stat-value">' + P.fmtInt(d.permitsActive) + '</div></div>';
  }

  function repaint(root) {
    var d = derive();
    P.qs('#an-stats', root).innerHTML = statsHtml(d);
    P.qs('#an-charts', root).innerHTML = chartsHtml(d);
  }

  function render(outlet) {
    var a = P.data.analytics;
    var f = P.state.filters.analytics;

    function select(id, options, current) {
      return '<div class="select-wrap" style="width:auto;max-width:none;">' +
        '<select class="select-field" id="' + id + '" style="padding-right:30px;">' +
        options.map(function (v) {
          return '<option' + (v === current ? ' selected' : '') + '>' + P.esc(v) + '</option>';
        }).join('') + '</select><span class="select-chev">' + P.icon('chevronDown', 12) + '</span></div>';
    }

    outlet.innerHTML =
      '<div class="page pg-analytics"><main class="main"><div class="content">' +
      '<div class="top-row"><div>' +
        '<div class="eyebrow">Foundation · fleet analytics</div>' +
        '<h1>Analytics</h1>' +
        '<p class="subtext">Fleet-wide statistics across every tracked vehicle, permit, and region.</p>' +
      '</div>' +
      '<div class="top-actions">' +
        '<button class="action-btn" id="an-ask">' + P.icon('search', 13) + 'Ask Pulse about this data</button>' +
        '<button class="action-btn" id="an-save">' + P.icon('bars', 13) + 'Save as dashboard</button>' +
      '</div></div>' +

      '<div class="filter-row">' +
        select('an-region', a.regions, f.region) +
        select('an-range', a.dateRanges, f.dateRange) +
        select('an-plate', a.plateTypes, f.plateType) +
      '</div>' +

      '<div class="stat-grid" id="an-stats"></div>' +
      '<div id="an-charts"></div>' +
      '</div></main></div>';

    var root = P.qs('.page', outlet);
    repaint(root);

    P.qs('#an-region', root).addEventListener('change', function () { f.region = this.value; repaint(root); });
    P.qs('#an-range', root).addEventListener('change', function () { f.dateRange = this.value; repaint(root); });
    P.qs('#an-plate', root).addEventListener('change', function () { f.plateType = this.value; repaint(root); });

    P.qs('#an-ask', root).addEventListener('click', function () {
      P.state.pendingChatSeed = 'Explain the permit trend for ' + f.region + ' over the ' +
        f.dateRange.toLowerCase();
      P.navigate('/chat');
    });

    P.qs('#an-save', root).addEventListener('click', function () {
      var entry = P.saveDashboard('permits-monthly-trend', 'Fleet analytics — ' + f.region);
      P.toast('Saved “' + entry.title + '” to Dashboards.');
    });
  }

  P.route('/analytics', render, function () { return 'Analytics'; });
})(window.Pulse);
