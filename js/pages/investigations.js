/* Investigations — the Sense → Investigate → Explain → Act loop, with approval. */
(function (P) {
  'use strict';

  var SEV_BY_PILL = { High: 'high', Medium: 'med', Info: 'info' };

  function matches(inv, pill) {
    if (pill === 'Open') return inv.status === 'open';
    if (pill === 'Resolved') return inv.status === 'resolved';
    return inv.status === 'open' && inv.severity === SEV_BY_PILL[pill];
  }

  function pillCount(pill) {
    return P.state.investigations.filter(function (i) { return matches(i, pill); }).length;
  }

  function card(inv) {
    var chips = inv.sources.map(function (s) {
      return '<span class="chip">' + P.esc(s) + '</span>';
    }).join('');

    var spark = inv.sparkValues
      ? P.charts.spark({ values: inv.sparkValues, color: inv.sparkColor, width: 110, height: 28 })
      : '';

    var evidence = (inv.evidence || []).length
      ? '<div class="evidence-chips">' + inv.evidence.map(function (e) {
        return '<span class="ev-chip">' + P.esc(e) + '</span>';
      }).join('') + '</div>'
      : '';

    var resolved = inv.status === 'resolved';

    var actions = resolved
      ? '<span class="resolved-flag">' + P.icon('tick', 11) + P.esc(inv.resolution || 'RESOLVED') + '</span>'
      : '<button class="btn btn-ghost" data-dismiss="' + P.esc(inv.id) + '">Dismiss</button>' +
        '<button class="btn btn-primary" data-approve="' + P.esc(inv.id) + '">Approve → ' +
        P.esc(inv.actionTarget) + '</button>';

    return '<div class="inv-card' + (resolved ? ' resolved' : '') + '">' +
      '<div class="inv-head">' +
        '<span class="sev-dot ' + inv.severity + '"></span>' +
        '<div class="inv-title-wrap">' +
          '<div class="inv-title">' + P.esc(inv.title) + '</div>' +
          '<div class="inv-meta">' + P.esc(inv.detected) + '</div>' +
        '</div>' +
        '<div class="source-chips">' + chips + '</div>' +
      '</div>' +
      '<div class="inv-body">' +
        '<div class="inv-row"><div class="inv-tag">SENSE</div>' +
          '<div class="inv-text">' + P.esc(inv.sense) + '</div>' + spark + '</div>' +
        '<div class="inv-row"><div class="inv-tag">ROOT CAUSE</div>' +
          '<div class="inv-text">' + P.esc(inv.rootCause) + evidence + '</div></div>' +
        '<div class="inv-row"><div class="inv-tag">EXPLAIN</div>' +
          '<div class="inv-text">' + P.esc(inv.explain) + '</div></div>' +
      '</div>' +
      '<div class="act-row' + (resolved ? ' done' : '') + '">' +
        '<div class="act-text">Recommended: <b>' + P.esc(inv.recommendation) + '</b>' +
          P.esc(inv.recommendationSuffix) + '</div>' + actions +
      '</div>' +
      (resolved ? '' : '<div class="approval-note">HUMAN APPROVAL REQUIRED BEFORE THIS ACTION IS SENT</div>') +
    '</div>';
  }

  function paintList(root) {
    var pill = P.state.filters.investigations.pill;
    var list = P.state.investigations.filter(function (i) { return matches(i, pill); });
    P.qs('#inv-list', root).innerHTML = list.length
      ? list.map(card).join('')
      : '<div class="empty-state">Nothing in this bucket right now.</div>';
  }

  function paintPills(root) {
    var current = P.state.filters.investigations.pill;
    P.qsa('[data-pill]', root).forEach(function (node) {
      var name = node.getAttribute('data-pill');
      node.classList.toggle('active', name === current);
      var count = pillCount(name);
      node.textContent = (name === 'Open' || name === 'Resolved')
        ? name + ' (' + count + ')'
        : name;
    });
  }

  function resolve(id, mode) {
    var inv = P.state.investigations.filter(function (i) { return i.id === id; })[0];
    if (!inv || inv.status !== 'open') return;
    inv.status = 'resolved';
    inv.resolution = mode === 'approve'
      ? 'APPROVED · SENT TO ' + inv.actionTarget.toUpperCase()
      : 'DISMISSED · NO ACTION TAKEN';
    P.notify();
    P.toast(mode === 'approve'
      ? 'Approved — action sent to ' + inv.actionTarget + '.'
      : 'Dismissed — no action was sent.');
  }

  function render(outlet) {
    var pills = P.data.investigationFilters.map(function (name) {
      var label = (name === 'Open' || name === 'Resolved')
        ? name + ' (' + pillCount(name) + ')' : name;
      return '<button class="filter-pill' +
        (name === P.state.filters.investigations.pill ? ' active' : '') +
        '" data-pill="' + P.esc(name) + '">' + P.esc(label) + '</button>';
    }).join('');

    outlet.innerHTML =
      '<div class="page pg-investigations"><main class="main"><div class="content">' +
      '<div class="eyebrow">Governed · auditable</div>' +
      '<h1>Investigations</h1>' +
      '<p class="subtext">Every anomaly Pulse has traced to a cause, with the evidence behind it and a recommended action awaiting your approval.</p>' +
      '<div class="filter-row">' + pills +
        '<span class="filter-sp"></span><span class="filter-sort">SORTED BY MOST RECENT</span></div>' +
      '<div id="inv-list"></div>' +
      '</div></main></div>';

    var root = P.qs('.page', outlet);
    paintList(root);

    P.on(root, 'click', '[data-pill]', function (e, node) {
      P.state.filters.investigations.pill = node.getAttribute('data-pill');
      paintPills(root);
      paintList(root);
    });

    P.on(root, 'click', '[data-approve]', function (e, node) {
      resolve(node.getAttribute('data-approve'), 'approve');
      paintPills(root);
      paintList(root);
    });

    P.on(root, 'click', '[data-dismiss]', function (e, node) {
      resolve(node.getAttribute('data-dismiss'), 'dismiss');
      paintPills(root);
      paintList(root);
    });
  }

  P.route('/investigations', render, function () { return 'Investigations'; });
})(window.Pulse);
