/* Context layer — entities, thresholds and playbooks Pulse reasons against. */
(function (P) {
  'use strict';

  function graph(c) {
    var lines = c.graph.nodes.map(function (n) {
      return '<line x1="350" y1="75" x2="' + n.x + '" y2="' + n.y +
        '" stroke="var(--border)" stroke-width="1.5"/>';
    }).join('');

    var nodes = c.graph.nodes.map(function (n) {
      return '<circle cx="' + n.x + '" cy="' + n.y + '" r="18" fill="' + n.fill +
        '" stroke="' + n.stroke + '" stroke-width="1.5"/>' +
        '<text x="' + n.x + '" y="' + (n.y + 5) + '" text-anchor="middle" class="node-label">' +
        P.esc(n.label) + '</text>';
    }).join('');

    return '<svg viewBox="0 0 700 150" width="100%" height="150" style="min-width:640px;">' + lines +
      '<circle cx="350" cy="75" r="24" fill="var(--amber-10)" stroke="var(--amber-line)" stroke-width="1.5"/>' +
      '<text x="350" y="80" text-anchor="middle" class="node-label center">' +
      P.esc(c.graph.center) + '</text>' + nodes + '</svg>';
  }

  function entityRows(c) {
    var rows = c.entities.map(function (e) {
      return '<tr><td>' + P.esc(e.name) + '</td>' +
        '<td><span class="type-badge ' + e.tone + '">' + P.esc(e.type) + '</span></td>' +
        '<td>' + P.esc(e.linked) + '</td>' +
        '<td class="muted">' + P.esc(e.source) + '</td>' +
        '<td class="muted">' + P.esc(e.verified) + '</td>' +
        '<td class="row-actions">' +
          '<button class="icon-btn" data-verify="' + P.esc(e.name) + '" aria-label="Verify">' + P.icon('tick', 14) + '</button>' +
          '<button class="icon-btn" data-edit="' + P.esc(e.name) + '" aria-label="Edit">' + P.icon('pencil', 14) + '</button>' +
        '</td></tr>';
    }).join('');
    return rows + '<tr><td class="muted">' + P.esc(c.entitiesMore) + '</td><td></td><td></td><td></td><td></td><td></td></tr>';
  }

  function thresholdRows(c) {
    var rows = c.thresholds.map(function (t) {
      return '<tr><td>' + P.esc(t.metric) + '</td>' +
        '<td class="muted">' + P.esc(t.scope) + '</td>' +
        '<td>' + P.esc(t.condition) + '</td>' +
        '<td><span class="status-badge ' + t.status.toLowerCase() + '">' + P.esc(t.status) + '</span></td>' +
        '<td class="muted">' + P.esc(t.triggered) + '</td>' +
        '<td class="row-actions">' +
          '<button class="icon-btn" data-edit="' + P.esc(t.metric) + '" aria-label="Edit">' + P.icon('pencil', 14) + '</button>' +
        '</td></tr>';
    }).join('');
    return rows + '<tr><td class="muted">' + P.esc(c.thresholdsMore) + '</td><td></td><td></td><td></td><td></td><td></td></tr>';
  }

  function playbookCards() {
    return P.state.playbooks.map(function (p) {
      return '<div class="pb-card">' +
        '<div class="pb-main">' +
          '<div class="pb-title">' + P.esc(p.title) + '</div>' +
          '<div class="pb-flow">' + P.esc(p.trigger) + ' <span class="arrow">→</span> ' +
            P.esc(p.action) + ' <span class="pb-target">' + P.esc(p.target) + '</span></div>' +
        '</div>' +
        '<div class="pb-stats">' + P.esc(p.stats) + '</div>' +
        '<div class="pb-approve"><span class="pb-approve-label">Auto-approve</span>' +
          '<button class="toggle' + (p.autoApprove ? ' on' : '') + '" data-playbook="' + P.esc(p.id) +
          '" role="switch" aria-checked="' + p.autoApprove + '" aria-label="Auto-approve ' +
          P.esc(p.title) + '"></button></div>' +
        '<button class="icon-btn" data-edit="' + P.esc(p.title) + '" aria-label="Edit">' + P.icon('pencil', 15) + '</button>' +
      '</div>';
    }).join('');
  }

  function render(outlet) {
    var c = P.data.context;

    outlet.innerHTML =
      '<div class="page pg-context"><main class="main"><div class="content">' +
      '<div class="eyebrow">Governed · auditable</div>' +
      '<h1>Context layer</h1>' +
      '<p class="subtext">The ground truth Pulse reasons against — entities, thresholds, and playbooks. Inferred from your data and every conversation, and always yours to review or correct.</p>' +

      '<div class="count-row">' +
        '<div class="count-cell"><div class="count-value">' + (c.entities.length + 6) + '</div><div class="count-label">Entities tracked</div></div>' +
        '<div class="count-cell"><div class="count-value">8</div><div class="count-label">Thresholds monitored</div></div>' +
        '<div class="count-cell"><div class="count-value">' + P.state.playbooks.length + '</div><div class="count-label">Playbooks active</div></div>' +
      '</div>' +

      '<div class="section-head"><span class="section-title">Entities · the knowledge graph</span>' +
        '<button class="add-btn" data-stub="Adding entities is stubbed in this prototype.">+ Add entity</button></div>' +
      '<div class="graph-card"><div class="graph-label">' + P.esc(c.graphLabel) + '</div>' + graph(c) + '</div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>Entity</th><th>Type</th><th>Linked to</th><th>Source</th><th>Last verified</th><th></th></tr></thead>' +
        '<tbody>' + entityRows(c) + '</tbody></table></div>' +

      '<div class="section-head"><span class="section-title">Thresholds · what Pulse watches for</span>' +
        '<button class="add-btn" data-stub="Adding thresholds is stubbed in this prototype.">+ Add threshold</button></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>Metric</th><th>Scope</th><th>Condition</th><th>Status</th><th>Last triggered</th><th></th></tr></thead>' +
        '<tbody>' + thresholdRows(c) + '</tbody></table></div>' +

      '<div class="section-head"><span class="section-title">Playbooks · what happens when a threshold breaks</span>' +
        '<button class="add-btn" data-stub="Creating playbooks is stubbed in this prototype.">+ New playbook</button></div>' +
      '<div class="playbook-grid">' + playbookCards() + '</div>' +

      '<div class="gov-footer"><b>Governed &amp; auditable</b> · MCP-native for agentic interop · multi-LLM flexibility · an open + proprietary model mix</div>' +
      '</div></main></div>';

    var root = P.qs('.page', outlet);

    P.on(root, 'click', '[data-playbook]', function (e, node) {
      var id = node.getAttribute('data-playbook');
      var pb = P.state.playbooks.filter(function (p) { return p.id === id; })[0];
      if (!pb) return;
      pb.autoApprove = !pb.autoApprove;
      node.classList.toggle('on', pb.autoApprove);
      node.setAttribute('aria-checked', String(pb.autoApprove));
      P.toast(pb.autoApprove
        ? '“' + pb.title + '” will now fire without approval.'
        : '“' + pb.title + '” will now wait for approval.');
    });

    P.on(root, 'click', '[data-verify]', function (e, node) {
      P.toast('Verified “' + node.getAttribute('data-verify') + '” — marked as reviewed just now.');
    });

    P.on(root, 'click', '[data-edit]', function (e, node) {
      P.toast('Editing “' + node.getAttribute('data-edit') + '” is stubbed in this prototype.');
    });

    P.on(root, 'click', '[data-stub]', function (e, node) {
      P.toast(node.getAttribute('data-stub'));
    });
  }

  P.route('/context-layer', render, function () { return 'Context layer'; });
})(window.Pulse);
