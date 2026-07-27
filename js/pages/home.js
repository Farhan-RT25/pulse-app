/* Home — monitoring overview. */
(function (P) {
  'use strict';

  function render(outlet) {
    var d = P.data.home;
    var open = P.state.investigations.filter(function (i) { return i.status === 'open'; });
    var counts = { high: 0, med: 0, info: 0 };
    open.forEach(function (i) { counts[i.severity]++; });

    /* hero wave: fixture holds y-coordinates lifted from the mockup polyline */
    var wave = P.charts.spark({
      values: d.hero.wave.map(function (y) { return 40 - y; }),
      width: 520, height: 52, color: 'teal', cls: 'wave'
    });

    var statTiles = d.stats.map(function (s) {
      return '<div class="stat-tile ' + s.accent + '">' +
        '<div class="stat-label">' + P.esc(s.label) + '</div>' +
        '<div class="stat-value">' + P.esc(s.value) + '</div>' +
        '<div class="stat-delta ' + s.tone + '">' + P.esc(s.delta) + '</div>' +
        '</div>';
    }).join('');

    var sevCounts = ['high', 'med', 'info'].map(function (k) {
      if (!counts[k]) return '';
      var word = k === 'med' ? 'medium' : k;
      return '<span class="sev-count"><span class="sev-dot ' + k + '"></span>' +
        counts[k] + ' ' + word + '</span>';
    }).join('');

    var invRows = open.length
      ? open.map(function (i) {
        return '<a class="inv-mini-row" href="#/investigations">' +
          '<span class="sev-dot ' + i.severity + '"></span>' +
          '<span class="inv-mini-title">' + P.esc(i.title) + '</span>' +
          '<span class="inv-mini-meta">' + P.esc(i.detected.replace('DETECTED ', '')) + '</span>' +
          '</a>';
      }).join('')
      : '<div class="inv-mini-row"><span class="inv-mini-title muted">Nothing open — every investigation has been actioned.</span></div>';

    var saved = P.data.chat.savedQuestions.map(function (s) {
      return '<a class="saved-row" href="#/dashboards/' + P.esc(s.dashboard) + '">' +
        '<div class="saved-q">' + P.esc(s.q) + '</div>' +
        '<div class="saved-meta">' + P.esc(s.meta) + '</div>' +
        '</a>';
    }).join('');

    outlet.innerHTML =
      '<div class="page pg-home"><main class="main"><div class="content">' +
      '<div class="col-main">' +
        '<div class="eyebrow">Operations · live</div>' +
        '<h1>Business overview</h1>' +
        '<p class="subtext">A running pulse of fleet, revenue, and permit activity — plus anything Pulse is currently investigating.</p>' +

        '<form class="ask-bar" id="home-ask">' +
          P.icon('search', 16) +
          '<input type="text" id="home-ask-input" placeholder="Ask Pulse anything about your operations…" autocomplete="off">' +
          '<button class="ask-send" type="submit" aria-label="Ask">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
          '</button>' +
        '</form>' +

        '<div class="context-strip">Watching <b>' + d.watching.entities + '</b> entities · <b>' +
          d.watching.thresholds + '</b> thresholds · <b>' + d.watching.playbooks + '</b> playbooks' +
          '<span class="sp"></span><a href="#/context-layer">View context layer →</a></div>' +

        '<div class="hero">' +
          '<div class="hero-left">' +
            '<div class="hero-label">' + P.esc(d.hero.label) + '</div>' +
            '<div class="hero-value">' + P.esc(d.hero.value) + '</div>' +
            '<span class="tag green">' + P.esc(d.hero.tag) + '</span>' +
          '</div>' +
          '<div class="hero-right">' +
            '<p class="hero-insight">' + P.esc(d.hero.insight) + '</p>' + wave +
          '</div>' +
        '</div>' +

        '<div class="stat-grid">' + statTiles + '</div>' +

        '<div class="chart-row">' +
          '<div class="chart-tile">' +
            '<div class="chart-head"><span class="chart-title">Daily trips</span><span class="chart-meta">MON—FRI</span></div>' +
            P.charts.bar({ values: d.dailyTrips.values, labels: d.dailyTrips.labels, height: 120, color: 'teal' }) +
          '</div>' +
          '<div class="chart-tile">' +
            '<div class="chart-head"><span class="chart-title">Active vehicles</span><span class="chart-meta">LAST 7D</span></div>' +
            P.charts.line({ values: d.activeVehicles, color: 'purple', area: true, height: 120, dot: false, min: 11500 }) +
          '</div>' +
        '</div>' +

        '<div class="inv-summary">' +
          '<div class="inv-summary-head">' +
            '<span class="inv-summary-title">Open investigations</span>' + sevCounts +
          '</div>' + invRows +
          '<div class="inv-summary-foot"><a class="view-all-link" href="#/investigations">View all investigations →</a></div>' +
        '</div>' +
      '</div>' +

      '<div class="col-side">' +
        '<div class="side-title">Dashboards</div>' + saved +
      '</div>' +
      '</div></main></div>';

    P.qs('#home-ask', outlet).addEventListener('submit', function (e) {
      e.preventDefault();
      var value = P.qs('#home-ask-input', outlet).value.trim();
      if (!value) return;
      P.state.pendingChatSeed = value;
      P.navigate('/chat');
    });
  }

  P.route('/', render, function () { return 'Home'; });
})(window.Pulse);
