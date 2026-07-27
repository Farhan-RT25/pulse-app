/* Pulse chat — the product's core Sense → Investigate → Explain → Act loop.
   Generation is faked from a keyword-matched fixture map. */
(function (P) {
  'use strict';

  var GEN_DELAY = 750;
  var outletRef = null;

  function resolveResponse(message) {
    var m = message.toLowerCase();
    var list = P.data.chat.responses;
    for (var i = 0; i < list.length; i++) {
      for (var j = 0; j < list[i].match.length; j++) {
        if (m.indexOf(list[i].match[j]) !== -1) return list[i];
      }
    }
    return P.data.chat.fallback;
  }

  function submit(message) {
    var text = String(message || '').trim();
    if (!text) return;

    var response = resolveResponse(text);
    var turn = { id: 't' + P.state.chatTurns.length, user: text, response: response, pending: true, saved: false };
    P.state.chatTurns.push(turn);
    if (!P.state.chatTitle) P.state.chatTitle = response.title;

    render(outletRef);

    window.setTimeout(function () {
      turn.pending = false;
      if (P.currentPath() === '/chat') render(outletRef);
    }, GEN_DELAY);
  }

  /* ── Markup ─────────────────────────────────────────────────────────────── */
  function renderEmpty() {
    var s = P.data.chat.suggestions.map(function (c, i) {
      return '<button class="suggest-card" data-suggest="' + i + '">' +
        '<span class="suggest-icon">' + P.icon(c.icon, 18) + '</span>' +
        '<span class="suggest-body">' +
          '<span class="suggest-title">' + P.esc(c.title) + '</span>' +
          '<span class="suggest-desc">' + c.descHtml + '</span>' +
        '</span>' +
        '<span class="suggest-chev">' + P.icon('chevronRight', 16) + '</span>' +
        '</button>';
    }).join('');

    return '<div class="empty-col"><div class="empty-wrap">' +
      '<div class="brand-row">' + P.brandMark() +
        '<span class="brand-eyebrow"><span class="dot"></span>Operations · live</span></div>' +

      '<form class="ask-hero" id="chat-hero-form">' +
        '<textarea id="chat-hero-input" placeholder="Ask Pulse anything about your operations…"></textarea>' +
        '<div class="ask-toolbar">' +
          '<button type="button" class="tool-btn" data-stub="Entity reference picker is not wired up in this prototype.">' +
            P.icon('reference', 16) + 'Reference</button>' +
          '<button type="button" class="tool-btn" data-stub="File attachment is not wired up in this prototype.">' +
            P.icon('attach', 16) + 'Attach</button>' +
          '<span class="tool-sp"></span>' +
          '<span class="auto-approve">Auto-approve actions' +
            '<button type="button" class="toggle' + (P.state.chatAutoApprove ? ' on' : '') +
            '" id="chat-auto-approve" role="switch" aria-checked="' + P.state.chatAutoApprove +
            '" aria-label="Auto-approve actions"></button></span>' +
          '<button class="ask-send" type="submit" aria-label="Ask">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.4">' +
            '<path d="M12 19V5M5 12l7-7 7 7"/></svg></button>' +
        '</div>' +
      '</form>' +

      '<div class="suggest-grid">' + s + '</div>' +
      '</div></div>';
  }

  function renderGeneratedDashboard(turn) {
    var r = turn.response;
    if (!r.dashboard) return '';
    var dash = P.findDashboard(r.dashboard);
    if (!dash) return '';

    var widgets = dash.widgets.map(function (w) {
      return P.renderWidget(w, 'compact');
    }).join('');

    var chips = (r.evidence || []).map(function (e) {
      return '<span class="ev-chip">' + P.esc(e) + '</span>';
    }).join('');

    return '<div class="gen-dash">' +
      '<div class="gen-dash-head">' +
        '<span class="gen-dash-title">' + P.esc(r.dashboardTitle || dash.title) + '</span>' +
        '<span class="gen-badge">GENERATED · ' + dash.widgets.length + ' WIDGETS</span>' +
      '</div>' +
      '<div class="gen-dash-body">' + widgets + '</div>' +
      '<div class="gen-dash-foot">' +
        '<div class="evidence-chips">' + chips + '</div>' +
        '<button class="add-widget-link" data-add-widget="' + P.esc(dash.id) + '">+ Add widget</button>' +
        '<button class="save-btn" data-save="' + P.esc(turn.id) + '"' + (turn.saved ? ' disabled' : '') + '>' +
          (turn.saved ? 'Saved ✓' : 'Save dashboard') + '</button>' +
      '</div>' +
    '</div>';
  }

  function renderTurn(turn) {
    var html = '<div class="msg-user"><div class="msg-user-bubble">' + P.esc(turn.user) + '</div></div>';
    var r = turn.response;

    html += '<div class="agent-trace"><span class="dot"></span>' +
      (turn.pending ? 'Working through connected sources…' : P.esc(r.trace)) + '</div>';

    if (turn.pending) return html;

    html += '<div class="msg-assistant">' +
      '<p class="assistant-text">' + r.textHtml + '</p>' +
      renderGeneratedDashboard(turn);

    (r.links || []).forEach(function (l) {
      html += '<p class="assistant-text"><a href="#' + P.esc(l.route) +
        '" style="color:var(--link);font-weight:600;text-decoration:none;">' +
        P.esc(l.label) + '</a></p>';
    });

    if (!r.dashboard && r.evidence && r.evidence.length) {
      html += '<div class="evidence-chips" style="margin-bottom:14px;">' +
        r.evidence.map(function (e) { return '<span class="ev-chip">' + P.esc(e) + '</span>'; }).join('') +
        '</div>';
    }

    html += '<div class="followups">' +
      (r.followups || []).map(function (f) {
        return '<button class="followup-chip" data-followup="' + P.esc(f) + '">' + P.esc(f) + '</button>';
      }).join('') +
      '</div></div>';

    return html;
  }

  function renderConversation() {
    var chips = P.data.chat.sources.map(function (s) {
      return '<span class="chip">' + P.esc(s) + '</span>';
    }).join('');

    var body = P.state.chatTurns.map(renderTurn).join('');

    return '<div class="chat-col">' +
      '<div class="chat-topbar">' +
        '<span class="chat-topbar-title">' + P.esc(P.state.chatTitle || 'Pulse chat') + '</span>' +
        '<div class="source-chips-row">Connected:' + chips + '</div>' +
        '<button class="new-btn" id="chat-new">+ New conversation</button>' +
      '</div>' +
      '<div class="transcript" id="chat-transcript"><div class="transcript-inner">' + body + '</div></div>' +
      '<div class="ask-dock">' +
        '<form class="ask-bar" id="chat-dock-form">' +
          P.icon('search', 16) +
          '<input type="text" id="chat-dock-input" placeholder="Ask a follow-up, or start something new…" autocomplete="off">' +
          '<button class="ask-send" type="submit" aria-label="Send">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.4">' +
            '<path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
        '</form>' +
        '<div class="ask-hint">PULSE REMEMBERS THIS CONVERSATION ACROSS SESSIONS</div>' +
      '</div>' +
    '</div>';
  }

  /* ── Wiring ─────────────────────────────────────────────────────────────── */
  function render(outlet) {
    outletRef = outlet;
    var hasTurns = P.state.chatTurns.length > 0;

    outlet.innerHTML = '<div class="page pg-chat">' +
      (hasTurns ? renderConversation() : renderEmpty()) + '</div>';

    /* delegate on the freshly-created page root — it is thrown away on the next
       render, so handlers cannot accumulate the way they would on #outlet */
    var root = P.qs('.page', outlet);

    if (hasTurns) {
      var transcript = P.qs('#chat-transcript', outlet);
      transcript.scrollTop = transcript.scrollHeight;

      P.qs('#chat-dock-form', outlet).addEventListener('submit', function (e) {
        e.preventDefault();
        var input = P.qs('#chat-dock-input', outlet);
        var v = input.value;
        input.value = '';
        submit(v);
      });

      P.qs('#chat-new', outlet).addEventListener('click', function () {
        P.state.chatTurns = [];
        P.state.chatTitle = null;
        render(outlet);
      });

      P.on(root, 'click', '[data-followup]', function (e, node) {
        submit(node.getAttribute('data-followup'));
      });

      P.on(root, 'click', '[data-save]', function (e, node) {
        var id = node.getAttribute('data-save');
        var turn = P.state.chatTurns.filter(function (t) { return t.id === id; })[0];
        if (!turn || turn.saved) return;
        var entry = P.saveDashboard(turn.response.dashboard,
          turn.response.dashboardTitle || 'Saved dashboard');
        turn.saved = true;
        node.disabled = true;
        node.textContent = 'Saved ✓';
        P.toast('Saved “' + entry.title + '” to Dashboards.');
      });

      P.on(root, 'click', '[data-add-widget]', function (e, node) {
        /* the configurator lives on the detail page — open it there */
        P.state.openConfigurator = true;
        P.navigate('/dashboards/' + node.getAttribute('data-add-widget'));
      });
    } else {
      P.qs('#chat-hero-form', outlet).addEventListener('submit', function (e) {
        e.preventDefault();
        submit(P.qs('#chat-hero-input', outlet).value);
      });

      P.qs('#chat-hero-input', outlet).addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          submit(e.target.value);
        }
      });

      P.qs('#chat-auto-approve', outlet).addEventListener('click', function () {
        P.state.chatAutoApprove = !P.state.chatAutoApprove;
        this.classList.toggle('on', P.state.chatAutoApprove);
        this.setAttribute('aria-checked', String(P.state.chatAutoApprove));
        P.toast(P.state.chatAutoApprove
          ? 'Auto-approve is on — playbook actions will fire without a prompt.'
          : 'Auto-approve is off — actions will wait for your approval.');
      });

      P.on(root, 'click', '[data-suggest]', function (e, node) {
        submit(P.data.chat.suggestions[Number(node.getAttribute('data-suggest'))].prompt);
      });

      P.on(root, 'click', '[data-stub]', function (e, node) {
        P.toast(node.getAttribute('data-stub'));
      });
    }

    /* a message typed into the Home ask-bar seeds the first turn */
    if (P.state.pendingChatSeed) {
      var seed = P.state.pendingChatSeed;
      P.state.pendingChatSeed = null;
      submit(seed);
    }
  }

  P.route('/chat', render, function () { return 'Pulse chat'; });
})(window.Pulse);
