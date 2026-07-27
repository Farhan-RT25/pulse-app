/* Command palette — Cmd/Ctrl+K or the header search button. */
(function (P) {
  'use strict';

  var backdrop, input, results;
  var flat = [];      /* the currently-visible, filtered destinations */
  var selected = 0;

  function destinations() {
    var out = [];

    P.nav.forEach(function (section) {
      section.items.forEach(function (item) {
        if (item.disabled) return;   /* Asset tracking is excluded by design */
        out.push({ group: 'Views', title: item.label, route: item.route, icon: item.icon });
      });
    });

    P.state.dashboards.forEach(function (d) {
      out.push({
        group: 'Dashboards', title: d.title, route: '/dashboards/' + d.id,
        icon: 'grid', meta: d.cadenceShort
      });
    });

    P.state.investigations.forEach(function (inv) {
      if (inv.status !== 'open') return;
      out.push({
        group: 'Investigations', title: inv.title, route: '/investigations',
        icon: 'bell', meta: inv.severity.toUpperCase()
      });
    });

    return out;
  }

  function renderList(query) {
    var q = query.trim().toLowerCase();
    var all = destinations();
    var matched = q
      ? all.filter(function (d) { return d.title.toLowerCase().indexOf(q) !== -1; })
      : all;

    flat = matched;
    if (selected >= flat.length) selected = Math.max(0, flat.length - 1);

    if (!flat.length) {
      results.innerHTML = '<div class="cp-empty">No matches for &ldquo;' + P.esc(query) + '&rdquo;</div>';
      return;
    }

    var html = '';
    var lastGroup = null;
    flat.forEach(function (d, i) {
      if (d.group !== lastGroup) {
        html += '<div class="cp-group-label">' + P.esc(d.group) + '</div>';
        lastGroup = d.group;
      }
      html += '<div class="cp-item' + (i === selected ? ' selected' : '') + '" data-index="' + i + '">' +
        P.icon(d.icon, 15) +
        '<span class="cp-item-title">' + P.esc(d.title) + '</span>' +
        (d.meta ? '<span class="cp-item-meta">' + P.esc(d.meta) + '</span>' : '') +
        '</div>';
    });
    results.innerHTML = html;
  }

  function moveSelection(delta) {
    if (!flat.length) return;
    selected = (selected + delta + flat.length) % flat.length;
    P.qsa('.cp-item', results).forEach(function (node) {
      var isSel = Number(node.getAttribute('data-index')) === selected;
      node.classList.toggle('selected', isSel);
      if (isSel && node.scrollIntoView) node.scrollIntoView({ block: 'nearest' });
    });
  }

  function commit() {
    var target = flat[selected];
    if (!target) return;
    close();
    P.navigate(target.route);
  }

  function open() {
    backdrop.hidden = false;
    input.value = '';
    selected = 0;
    renderList('');
    input.focus();
  }

  function close() {
    backdrop.hidden = true;
  }

  P.openPalette = open;
  P.closePalette = close;

  P.initPalette = function () {
    backdrop = P.el('cp-backdrop');
    input = P.el('cp-input');
    results = P.el('cp-results');

    P.el('search-trigger').addEventListener('click', open);

    input.addEventListener('input', function () {
      selected = 0;
      renderList(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); moveSelection(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveSelection(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); commit(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });

    results.addEventListener('click', function (e) {
      var item = e.target.closest('.cp-item');
      if (!item) return;
      selected = Number(item.getAttribute('data-index'));
      commit();
    });

    backdrop.addEventListener('mousedown', function (e) {
      if (e.target === backdrop) close();
    });

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (backdrop.hidden) open(); else close();
      } else if (e.key === 'Escape' && !backdrop.hidden) {
        close();
      }
    });
  };
})(window.Pulse);
