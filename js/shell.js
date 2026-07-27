/* App shell behaviour: sidebar (collapse, persistence, rail tooltips),
   breadcrumb, theme, profile menu, toasts. */
(function (P) {
  'use strict';

  var sidenav, tooltip, tooltipTimer = null;

  /* ── Sidebar ──────────────────────────────────────────────────────────── */
  function renderNav() {
    var html = '';
    P.nav.forEach(function (section) {
      html += '<div class="nav-section-label">' + P.esc(section.label) + '</div>';
      section.items.forEach(function (item) {
        var badge = '';
        if (item.badge === 'openInvestigations') {
          var n = P.openInvestigationCount();
          if (n > 0) badge = '<span class="nav-badge">' + n + '</span>';
        }
        if (item.disabled) {
          html += '<div class="nav-item disabled" aria-disabled="true" title="Coming soon">' +
            P.icon(item.icon, 16) +
            '<span class="nav-label">' + P.esc(item.label) + '</span></div>';
        } else {
          html += '<a class="nav-item" href="#' + item.route + '" data-route="' + P.esc(item.route) + '">' +
            P.icon(item.icon, 16) +
            '<span class="nav-label">' + P.esc(item.label) + '</span>' + badge + '</a>';
        }
      });
    });
    sidenav.innerHTML = html;
    P.setActiveNav(P.currentPath());
  }

  P.renderNav = renderNav;

  P.setActiveNav = function (path) {
    if (!sidenav) return;
    path = path || '';          /* unrouted paths simply clear the highlight */
    var best = null;
    P.qsa('.nav-item[data-route]', sidenav).forEach(function (a) {
      a.classList.remove('active');
      var r = a.getAttribute('data-route');
      if (path === r || (r !== '/' && path.indexOf(r + '/') === 0)) {
        if (!best || r.length > best.getAttribute('data-route').length) best = a;
      }
    });
    if (best) best.classList.add('active');
  };

  P.setCrumb = function (html) {
    P.el('crumb').innerHTML = html || '';
  };

  function applySidebar() {
    sidenav.classList.toggle('collapsed', P.state.sidebarCollapsed);
    P.el('sidebar-toggle').setAttribute('aria-expanded', String(!P.state.sidebarCollapsed));
    if (P.state.sidebarCollapsed) hideTooltip();
  }

  /* ── Collapsed-rail tooltips ──────────────────────────────────────────── */
  function showTooltip(item) {
    var label = P.qs('.nav-label', item);
    if (!label) return;
    tooltip.textContent = label.textContent;
    tooltip.hidden = false;
    var r = item.getBoundingClientRect();
    tooltip.style.left = (r.right + 8) + 'px';
    tooltip.style.top = (r.top + r.height / 2 - tooltip.offsetHeight / 2) + 'px';
  }

  function hideTooltip() {
    window.clearTimeout(tooltipTimer);
    tooltip.hidden = true;
  }

  function wireTooltips() {
    sidenav.addEventListener('mouseover', function (e) {
      var item = e.target.closest('.nav-item');
      if (!item || !P.state.sidebarCollapsed) return;
      window.clearTimeout(tooltipTimer);
      tooltipTimer = window.setTimeout(function () { showTooltip(item); }, 350);
    });
    sidenav.addEventListener('mouseout', function (e) {
      if (e.target.closest('.nav-item')) hideTooltip();
    });
    sidenav.addEventListener('scroll', hideTooltip);
    window.addEventListener('scroll', hideTooltip, true);
  }

  /* ── Responsive auto-collapse ─────────────────────────────────────────── */
  function wireResponsiveSidebar() {
    if (!window.matchMedia) return;
    var mq = window.matchMedia('(max-width: 768px)');
    var wasNarrow = mq.matches;
    /* remember the wide-viewport preference so widening restores it */
    var widePreference = P.state.sidebarCollapsed;

    if (wasNarrow && !P.state.sidebarCollapsed) {
      P.state.sidebarCollapsed = true;
      applySidebar();
    }

    function onChange() {
      var narrow = mq.matches;
      if (narrow === wasNarrow) return;
      if (narrow) {
        widePreference = P.state.sidebarCollapsed;
        P.state.sidebarCollapsed = true;
      } else {
        P.state.sidebarCollapsed = widePreference;
      }
      wasNarrow = narrow;
      applySidebar();
    }

    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);

    /* a manual toggle while wide updates the remembered preference */
    P.rememberWidePreference = function (v) { if (!mq.matches) widePreference = v; };
  }

  /* ── Profile menu ─────────────────────────────────────────────────────── */
  function applyTheme() {
    var dark = P.state.theme === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    var toggle = P.el('theme-toggle');
    toggle.classList.toggle('on', dark);
    toggle.setAttribute('aria-checked', String(dark));
    P.el('pm-theme-label').textContent = dark ? 'Dark' : 'Light';
  }

  function openProfile() {
    P.el('pm-backdrop').hidden = false;
    P.el('avatar-trigger').setAttribute('aria-expanded', 'true');
  }

  function closeProfile() {
    P.el('pm-backdrop').hidden = true;
    P.el('avatar-trigger').setAttribute('aria-expanded', 'false');
  }

  P.closeProfile = closeProfile;

  /* ── Toasts ───────────────────────────────────────────────────────────── */
  P.toast = function (message, tone) {
    var stack = P.el('toast-stack');
    var node = document.createElement('div');
    node.className = 'toast' + (tone ? ' ' + tone : '');
    node.textContent = message;
    stack.appendChild(node);
    window.setTimeout(function () {
      node.style.opacity = '0';
      window.setTimeout(function () { node.remove(); }, 200);
    }, 3200);
  };

  /* ── Init ─────────────────────────────────────────────────────────────── */
  P.initShell = function () {
    sidenav = P.el('sidenav');
    tooltip = P.el('nav-tooltip');

    renderNav();
    applySidebar();
    applyTheme();
    wireTooltips();
    wireResponsiveSidebar();

    P.el('sidebar-toggle').addEventListener('click', function () {
      var next = !P.state.sidebarCollapsed;
      P.setSidebarCollapsed(next);
      if (P.rememberWidePreference) P.rememberWidePreference(next);
      applySidebar();
    });

    P.el('avatar-trigger').addEventListener('click', function (e) {
      e.stopPropagation();
      if (P.el('pm-backdrop').hidden) openProfile(); else closeProfile();
    });

    P.el('pm-backdrop').addEventListener('click', function (e) {
      if (e.target === P.el('pm-backdrop')) closeProfile();
    });

    P.el('theme-toggle').addEventListener('click', function () {
      P.setTheme(P.state.theme === 'dark' ? 'light' : 'dark');
      applyTheme();
    });

    P.el('pm-logout').addEventListener('click', function () {
      closeProfile();
      P.toast('Signed out — this is a stub, there is no auth wired up.');
    });

    P.el('notif-trigger').addEventListener('click', function () {
      var n = P.openInvestigationCount();
      P.toast(n
        ? n + ' open investigation' + (n === 1 ? '' : 's') + ' waiting on approval.'
        : 'No open investigations right now.');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !P.el('pm-backdrop').hidden) closeProfile();
    });

    /* keep the Investigations badge honest as cards are approved/dismissed */
    P.subscribe(function () {
      var badgeItem = P.qs('.nav-item[data-route="/investigations"]', sidenav);
      if (!badgeItem) return;
      var badge = P.qs('.nav-badge', badgeItem);
      var n = P.openInvestigationCount();
      if (n > 0) {
        if (badge) badge.textContent = n;
        else badgeItem.insertAdjacentHTML('beforeend', '<span class="nav-badge">' + n + '</span>');
      } else if (badge) {
        badge.remove();
      }
    });
  };
})(window.Pulse);
