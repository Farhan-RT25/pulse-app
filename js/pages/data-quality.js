/* Data quality — column profiling and the correlation explorer.
   Deliberately a conventional technical tool, not an investigation feed. */
(function (P) {
  'use strict';

  function dataset() {
    var id = P.state.filters.dataQuality.dataset;
    var list = P.data.dataQuality.datasets;
    return list.filter(function (d) { return d.id === id; })[0] || list[0];
  }

  function visibleColumns(ds) {
    var f = P.state.filters.dataQuality;
    var q = f.query.trim().toLowerCase();
    return ds.columns.filter(function (c) {
      if (f.alertsOnly && !c.alertCount) return false;
      if (q && c.name.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function distributionCell(c) {
    if (c.distText) return '<span class="muted">' + P.esc(c.distText) + '</span>';
    if (c.flat) {
      return '<svg viewBox="0 0 60 22" width="60" height="22">' +
        '<rect x="0" y="18" width="60" height="4" fill="var(--border)"/></svg>';
    }
    return P.charts.histogram(c.dist || []);
  }

  function alertCell(c) {
    if (!c.alertCount) return '<span class="alert-badge none">0</span>';
    var expanded = !!P.state.filters.dataQuality.expanded[c.name];
    return '<button class="alert-badge ' + c.alertLevel + '" data-col="' + P.esc(c.name) + '" ' +
      'aria-expanded="' + expanded + '">' + c.alertCount + ' alert' + (c.alertCount === 1 ? '' : 's') +
      P.icon(expanded ? 'chevronUp' : 'chevronDown', 10, 'stroke-width="2.5"') + '</button>';
  }

  function detailRow(c) {
    var items = c.details.map(function (d) {
      return '<div class="detail-item' + (d.tone === 'high' ? ' high' : '') + '">' +
        P.icon('warn', 13) + P.esc(d.text) +
        (d.link ? ' <a class="detail-link" href="#' + P.esc(d.link.route) + '">' +
          P.esc(d.link.label) + '</a>' : '') + '</div>';
    }).join('');
    return '<tr class="detail-row"><td colspan="7"><div class="detail-inner">' + items + '</div></td></tr>';
  }

  function tableBody(ds) {
    var cols = visibleColumns(ds);
    if (!cols.length) {
      return '<tr><td colspan="7" class="muted" style="text-align:center;padding:28px;">No columns match those filters.</td></tr>';
    }
    var expanded = P.state.filters.dataQuality.expanded;
    var html = cols.map(function (c) {
      var isOpen = !!expanded[c.name] && c.details.length;
      return '<tr' + (isOpen ? ' class="expanded"' : '') + '>' +
        '<td class="col-name">' + P.esc(c.name) + '</td>' +
        '<td><span class="type-badge">' + P.esc(c.type) + '</span></td>' +
        '<td>' + distributionCell(c) + '</td>' +
        '<td class="muted">' + P.esc(c.missing) + '</td>' +
        '<td class="muted">' + P.esc(c.distinct) + '</td>' +
        '<td class="muted">' + P.esc(c.range) + '</td>' +
        '<td>' + alertCell(c) + '</td></tr>' +
        (isOpen ? detailRow(c) : '');
    }).join('');
    return html + '<tr><td colspan="7" class="muted" style="text-align:center;padding:14px;">' +
      P.esc(ds.moreColumns) + '</td></tr>';
  }

  /* Teal for positive correlation, red for negative — matching the legend scale.
     Only the fill is inline; the label colour is a class so the stylesheet can
     pick the right one per theme (white on a light tint, near-black on the
     bright dark-theme diagonal). */
  function cellClass(v) {
    if (v >= 0.999) return 'mx-cell diag';
    var mag = Math.abs(v);
    return 'mx-cell' + (mag > 0.5 ? ' strong' : (mag > 0.2 ? ' mid' : ''));
  }

  function cellStyle(v) {
    if (v >= 0.999) return '';   /* the diag class supplies its own fill */
    var mag = Math.abs(v);
    var tint = v >= 0 ? 'var(--matrix-pos-rgb)' : 'var(--matrix-neg-rgb)';
    return 'background:rgba(' + tint + ',' + mag.toFixed(2) + ');';
  }

  function matrixHtml(ds) {
    var method = P.state.filters.dataQuality.method;
    var m = ds.correlations[method];
    var cols = ds.matrixColumns;

    var html = '<div class="mx-corner"></div>';
    cols.forEach(function (c) { html += '<div class="mx-head">' + P.esc(c) + '</div>'; });

    cols.forEach(function (rowName, r) {
      html += '<div class="mx-rowlabel">' + P.esc(rowName) + '</div>';
      cols.forEach(function (colName, cIdx) {
        var v = m[r][cIdx];
        var label = (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
        html += '<div class="' + cellClass(v) + '" style="' + cellStyle(v) + '">' + label + '</div>';
      });
    });
    return html;
  }

  function paintTable(root) {
    P.qs('#dq-table-body', root).innerHTML = tableBody(dataset());
  }

  function paintMatrix(root) {
    P.qs('#dq-matrix', root).innerHTML = matrixHtml(dataset());
  }

  function render(outlet) {
    var f = P.state.filters.dataQuality;
    var ds = dataset();
    var s = ds.stats;

    var datasetOptions = P.data.dataQuality.datasets.map(function (d) {
      return '<option value="' + P.esc(d.id) + '"' + (d.id === ds.id ? ' selected' : '') + '>' +
        P.esc(d.label) + '</option>';
    }).join('');

    var methods = P.data.dataQuality.methods.map(function (m) {
      return '<button class="seg-opt' + (m === f.method ? ' selected' : '') +
        '" data-method="' + P.esc(m) + '">' + P.esc(m) + '</button>';
    }).join('');

    outlet.innerHTML =
      '<div class="page pg-dq"><main class="main"><div class="content">' +
      '<div class="eyebrow">Foundation · profiled continuously</div>' +
      '<h1>Data quality</h1>' +
      '<p class="subtext">How healthy the data behind every investigation and dashboard actually is. This is what Pulse checks before it trusts a source enough to reason from it.</p>' +

      '<div class="stat-grid">' +
        '<div class="stat-tile teal"><div class="stat-label">Quality score</div>' +
          '<div class="stat-value">' + P.esc(s.score) + '</div><div class="stat-sub">OUT OF 100</div></div>' +
        '<div class="stat-tile gray"><div class="stat-label">Columns profiled</div>' +
          '<div class="stat-value">' + P.esc(s.columns) + '</div><div class="stat-sub">' + P.esc(s.columnsSub) + '</div></div>' +
        '<div class="stat-tile amber"><div class="stat-label">Columns with alerts</div>' +
          '<div class="stat-value">' + P.esc(s.alerts) + '</div>' +
          '<div class="stat-sub"><a href="#/investigations">2 opened as investigations →</a></div></div>' +
        '<div class="stat-tile gray"><div class="stat-label">Avg missing</div>' +
          '<div class="stat-value">' + P.esc(s.missing) + '</div><div class="stat-sub">ACROSS ALL COLUMNS</div></div>' +
      '</div>' +

      '<div class="filter-row">' +
        '<div class="select-wrap" style="max-width:200px;"><select class="select-field" id="dq-dataset">' +
          datasetOptions + '</select><span class="select-chev">' + P.icon('chevronDown', 14) + '</span></div>' +
        '<div class="search-box">' + P.icon('search', 13) +
          '<input type="text" id="dq-search" placeholder="Search columns…" value="' + P.esc(f.query) + '"></div>' +
        '<button class="filter-pill' + (f.alertsOnly ? ' active' : '') + '" id="dq-alerts-only">Alerts only</button>' +
      '</div>' +

      '<div class="section-title">Column statistics</div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>Column</th><th>Type</th><th>Distribution</th><th>Missing</th>' +
          '<th>Distinct</th><th>Range</th><th>Alerts</th></tr></thead>' +
        '<tbody id="dq-table-body"></tbody></table></div>' +

      '<div class="section-title">Correlation explorer</div>' +
      '<div class="corr-card">' +
        '<div class="corr-head"><div class="seg-control">' + methods + '</div>' +
          '<div class="corr-legend">−1.0<span class="corr-scale"></span>+1.0</div></div>' +
        '<div class="matrix" id="dq-matrix"></div>' +
      '</div>' +
      '</div></main></div>';

    var root = P.qs('.page', outlet);
    paintTable(root);
    paintMatrix(root);

    P.qs('#dq-dataset', root).addEventListener('change', function () {
      f.dataset = this.value;
      f.expanded = {};
      render(outlet);   /* stat tiles and matrix columns both change */
    });

    P.qs('#dq-search', root).addEventListener('input', function () {
      f.query = this.value;
      paintTable(root);
    });

    P.qs('#dq-alerts-only', root).addEventListener('click', function () {
      f.alertsOnly = !f.alertsOnly;
      this.classList.toggle('active', f.alertsOnly);
      paintTable(root);
    });

    P.on(root, 'click', '[data-col]', function (e, node) {
      var name = node.getAttribute('data-col');
      f.expanded[name] = !f.expanded[name];
      paintTable(root);
    });

    P.on(root, 'click', '[data-method]', function (e, node) {
      f.method = node.getAttribute('data-method');
      P.qsa('[data-method]', root).forEach(function (b) {
        b.classList.toggle('selected', b === node);
      });
      paintMatrix(root);
    });
  }

  P.route('/data-quality', render, function () { return 'Data quality'; });
})(window.Pulse);
