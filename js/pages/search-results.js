/* Search results — conventional technical view over raw GPS events.
   Filters + Apply genuinely re-filter the 60 fixture rows; pagination is real. */
(function (P) {
  'use strict';

  var PAGE_SIZE = 8;
  var NEWEST = P.data.searchRows[0].tsMs;
  var RANGE_MS = { 'Last 24 hours': 864e5, 'Last 7 days': 7 * 864e5, 'Last 30 days': 30 * 864e5 };

  var draft = null;   /* staged filter edits, committed on Apply */

  /* "> 80 km/h" → {op:'>', value:80}. Returns null for empty, false if malformed. */
  function parseSpeed(text) {
    var raw = String(text || '').trim();
    if (!raw) return null;
    var m = /^(>=|<=|>|<)?\s*(\d+(?:\.\d+)?)\s*(?:km\/h)?$/i.exec(raw);
    if (!m) return false;
    return { op: m[1] || '>=', value: parseFloat(m[2]) };
  }

  function speedPasses(speed, rule) {
    if (!rule) return true;
    if (rule.op === '>') return speed > rule.value;
    if (rule.op === '<') return speed < rule.value;
    if (rule.op === '<=') return speed <= rule.value;
    return speed >= rule.value;
  }

  function filteredRows() {
    var f = P.state.filters.search;
    var rule = parseSpeed(f.speed);
    if (rule === false) rule = null;     /* malformed input is simply not applied */
    var cutoff = NEWEST - (RANGE_MS[f.dateRange] || RANGE_MS['Last 24 hours']);

    return P.data.searchRows.filter(function (r) {
      if (f.asset !== 'All assets' && r.asset !== f.asset) return false;
      if (f.region !== 'All regions' && r.region !== f.region) return false;
      if (r.tsMs < cutoff) return false;
      if (!f.events[r.event.key]) return false;
      if (!speedPasses(r.speed, rule)) return false;
      return true;
    });
  }

  function rowHtml(r) {
    var flagged = r.speed > 120;
    return '<tr>' +
      '<td class="mono">' + P.esc(r.asset) + '</td>' +
      '<td class="mono muted">' + P.esc(r.ts) + '</td>' +
      '<td class="mono muted">' + P.esc(r.lat) + '</td>' +
      '<td class="mono muted">' + P.esc(r.lon) + '</td>' +
      '<td class="mono' + (flagged ? ' speed-flag' : '') + '">' + r.speed + ' km/h</td>' +
      '<td>' + P.esc(r.region) + '</td>' +
      '<td><span class="event-badge ' + r.event.cls + '">' + P.esc(r.event.label) + '</span></td>' +
    '</tr>';
  }

  function pageButtons(pages, current) {
    var out = '<button class="page-btn" data-page="' + (current - 1) + '"' +
      (current === 1 ? ' disabled' : '') + ' aria-label="Previous page">‹</button>';

    var shown = [];
    for (var i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - current) <= 1) shown.push(i);
    }

    var last = 0;
    shown.forEach(function (n) {
      if (n - last > 1) out += '<span class="page-btn gap">…</span>';
      out += '<button class="page-btn' + (n === current ? ' active' : '') +
        '" data-page="' + n + '">' + n + '</button>';
      last = n;
    });

    out += '<button class="page-btn" data-page="' + (current + 1) + '"' +
      (current === pages ? ' disabled' : '') + ' aria-label="Next page">›</button>';
    return out;
  }

  function tableHtml() {
    var f = P.state.filters.search;
    var rows = filteredRows();
    var pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    if (f.page > pages) f.page = pages;

    if (!rows.length) {
      return '<div class="table-wrap"><div class="no-rows">No events match these filters.</div></div>';
    }

    var start = (f.page - 1) * PAGE_SIZE;
    var slice = rows.slice(start, start + PAGE_SIZE);

    return '<div class="table-wrap"><table>' +
      '<thead><tr><th>Asset</th><th>Timestamp</th><th>Latitude</th><th>Longitude</th>' +
        '<th>Speed</th><th>Region</th><th>Event</th></tr></thead>' +
      '<tbody>' + slice.map(rowHtml).join('') + '</tbody></table>' +
      '<div class="pagination">' +
        '<span>SHOWING ' + (start + 1) + '–' + (start + slice.length) + ' OF ' + rows.length + '</span>' +
        '<div class="page-btns">' + pageButtons(pages, f.page) + '</div>' +
      '</div></div>';
  }

  function placeholderHtml(kind) {
    var rows = filteredRows();
    var byRegion = {};
    rows.forEach(function (r) { byRegion[r.region] = (byRegion[r.region] || 0) + 1; });

    var swatch = kind === 'Heatmap'
      ? '<div class="ph-swatch">' +
          '<div style="position:absolute;top:22%;left:30%;width:120px;height:100px;' +
          'background:radial-gradient(circle,' + P.charts.alpha('teal', 0.5) + ',transparent 70%);filter:blur(12px);"></div>' +
          '<div style="position:absolute;top:44%;left:55%;width:90px;height:80px;' +
          'background:radial-gradient(circle,' + P.charts.alpha('red', 0.45) + ',transparent 70%);filter:blur(12px);"></div>' +
        '</div>'
      : P.charts.bar({
          values: Object.keys(byRegion).map(function (k) { return byRegion[k]; }),
          labels: Object.keys(byRegion), height: 150, color: 'teal'
        });

    return '<div class="placeholder-view">' +
      '<div class="ph-title">' + P.esc(kind) + ' view</div>' +
      '<p class="ph-text">Real map rendering is out of scope for this build — this stands in for it, ' +
        'but it is driven by the same ' + rows.length + ' filtered events as the table. ' +
        'The full geographic view lives on <a href="#/heatmap" style="color:var(--link);font-weight:600;text-decoration:none;">Geographic heatmap</a>.</p>' +
      swatch + '</div>';
  }

  function paintView(root) {
    var f = P.state.filters.search;
    P.qs('#sr-view', root).innerHTML = f.tab === 'Table' ? tableHtml() : placeholderHtml(f.tab);
    P.qs('#sr-count', root).textContent = P.fmtInt(filteredRows().length) + ' EVENTS MATCHED';
  }

  function filtersHtml() {
    var o = P.data.searchFilterOptions;

    function select(id, options, current) {
      return '<div class="select-wrap"><select class="select-field" id="' + id + '">' +
        options.map(function (v) {
          return '<option' + (v === current ? ' selected' : '') + '>' + P.esc(v) + '</option>';
        }).join('') + '</select><span class="select-chev">' + P.icon('chevronDown', 13) + '</span></div>';
    }

    var checks = P.data.searchEventTypes.map(function (t) {
      var on = draft.events[t.key];
      return '<label class="check-row" data-event="' + P.esc(t.key) + '" role="checkbox" tabindex="0" ' +
        'aria-checked="' + on + '"><span class="check-box' + (on ? ' checked' : '') + '">' +
        (on ? P.icon('tick', 10, 'stroke="white" stroke-width="3"') : '') + '</span>' +
        P.esc(t.label) + '</label>';
    }).join('');

    return '<aside class="filters-col">' +
      '<div class="filters-title">Filters</div>' +
      '<div class="filter-group"><div class="filter-label">Asset</div>' + select('sr-asset', o.assets, draft.asset) + '</div>' +
      '<div class="filter-group"><div class="filter-label">Date range</div>' + select('sr-range', o.dateRanges, draft.dateRange) + '</div>' +
      '<div class="filter-group"><div class="filter-label">Region</div>' + select('sr-region', o.regions, draft.region) + '</div>' +
      '<div class="filter-group"><div class="filter-label">Speed threshold</div>' +
        '<input class="input-field" id="sr-speed" type="text" placeholder="e.g. > 80 km/h" value="' +
        P.esc(draft.speed) + '"></div>' +
      '<div class="filter-group"><div class="filter-label">Event type</div>' + checks + '</div>' +
      '<div class="filter-actions">' +
        '<button class="btn btn-primary" id="sr-apply">Apply</button>' +
        '<button class="btn btn-ghost" id="sr-reset">Reset</button>' +
      '</div></aside>';
  }

  function render(outlet) {
    var f = P.state.filters.search;
    draft = {
      asset: f.asset, dateRange: f.dateRange, region: f.region, speed: f.speed,
      events: Object.assign({}, f.events)
    };

    var tabs = ['Table', 'Heatmap', 'Tracking'].map(function (t) {
      return '<button class="tab' + (t === f.tab ? ' active' : '') + '" data-tab="' + t + '">' + t + '</button>';
    }).join('');

    outlet.innerHTML = '<div class="page pg-search">' + filtersHtml() +
      '<main class="main">' +
      '<div class="eyebrow">Foundation · GPS events</div>' +
      '<h1>Search results</h1>' +
      '<p class="subtext">Raw position pings, time-ordered, across every tracked asset. Filter here for precision, or hand the question to Pulse in conversation.</p>' +
      '<div class="view-row">' +
        '<div class="tabs">' + tabs + '</div>' +
        '<div class="result-actions">' +
          '<span class="result-count" id="sr-count"></span>' +
          '<button class="action-btn" id="sr-ask">' + P.icon('search', 13) + 'Ask Pulse about these results</button>' +
          '<button class="action-btn" id="sr-save">' + P.icon('bars', 13) + 'Save as dashboard</button>' +
        '</div>' +
      '</div>' +
      '<div id="sr-view"></div>' +
      '</main></div>';

    var root = P.qs('.page', outlet);
    paintView(root);

    /* staged filter edits */
    P.qs('#sr-asset', root).addEventListener('change', function () { draft.asset = this.value; });
    P.qs('#sr-range', root).addEventListener('change', function () { draft.dateRange = this.value; });
    P.qs('#sr-region', root).addEventListener('change', function () { draft.region = this.value; });
    P.qs('#sr-speed', root).addEventListener('input', function () { draft.speed = this.value; });

    P.on(root, 'click', '[data-event]', function (e, node) {
      e.preventDefault();
      var key = node.getAttribute('data-event');
      var on = !draft.events[key];
      draft.events[key] = on;
      node.setAttribute('aria-checked', String(on));
      var box = P.qs('.check-box', node);
      box.classList.toggle('checked', on);
      box.innerHTML = on ? P.icon('tick', 10, 'stroke="white" stroke-width="3"') : '';
    });

    P.qs('#sr-apply', root).addEventListener('click', function () {
      var rule = parseSpeed(draft.speed);
      if (rule === false) {
        P.toast('Speed threshold must look like “> 80 km/h” — filter not applied.', 'warn');
        return;
      }
      Object.assign(f, {
        asset: draft.asset, dateRange: draft.dateRange, region: draft.region,
        speed: draft.speed, events: Object.assign({}, draft.events), page: 1
      });
      paintView(root);
    });

    P.qs('#sr-reset', root).addEventListener('click', function () {
      Object.assign(f, {
        asset: 'All assets', dateRange: 'Last 24 hours', region: 'All regions',
        speed: '', events: { ping: true, 'geo-in': true, 'geo-out': true, idle: true }, page: 1
      });
      render(outlet);
    });

    P.on(root, 'click', '[data-tab]', function (e, node) {
      f.tab = node.getAttribute('data-tab');
      P.qsa('[data-tab]', root).forEach(function (b) { b.classList.toggle('active', b === node); });
      paintView(root);
    });

    P.on(root, 'click', '[data-page]', function (e, node) {
      if (node.disabled) return;
      var n = Number(node.getAttribute('data-page'));
      if (!n || n < 1) return;
      f.page = n;
      paintView(root);
    });

    P.qs('#sr-ask', root).addEventListener('click', function () {
      P.state.pendingChatSeed = 'Explore anomalies in these ' + filteredRows().length + ' GPS events';
      P.navigate('/chat');
    });

    P.qs('#sr-save', root).addEventListener('click', function () {
      var entry = P.saveDashboard('data-quality-overview', 'GPS event search');
      P.toast('Saved “' + entry.title + '” to Dashboards.');
    });
  }

  P.route('/search-results', render, function () { return 'Search results'; });
})(window.Pulse);
