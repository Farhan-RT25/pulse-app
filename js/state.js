/* Mutable app state. Sidebar-collapsed and theme persist to localStorage;
   everything else is session-scoped, which is what the mockups imply. */
(function (P) {
  'use strict';

  var KEY_SIDEBAR = 'pulse.sidebarCollapsed';
  var KEY_THEME = 'pulse.theme';

  function read(key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch (e) {
      return fallback; /* private mode / storage disabled */
    }
  }

  function write(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* non-fatal */ }
  }

  var listeners = [];

  var state = {
    sidebarCollapsed: read(KEY_SIDEBAR, 'false') === 'true',
    theme: read(KEY_THEME, 'light') === 'dark' ? 'dark' : 'light',

    /* live copies the pages mutate */
    dashboards: P.data.dashboards.slice(),
    investigations: P.data.investigations.map(function (i) { return Object.assign({}, i); }),
    playbooks: P.data.context.playbooks.map(function (p) { return Object.assign({}, p); }),

    /* chat */
    chatTurns: [],
    chatTitle: null,
    chatAutoApprove: false,
    pendingChatSeed: null,

    /* per-page filter state, kept so navigating away and back is not jarring */
    filters: {
      dashboards: { category: 'All', query: '' },
      investigations: { pill: 'Open' },
      dataQuality: { dataset: 'gps-events', query: '', alertsOnly: false, method: 'Pearson', expanded: {} },
      search: {
        asset: 'All assets', dateRange: 'Last 24 hours', region: 'All regions',
        speed: '> 80 km/h', events: { ping: true, 'geo-in': true, 'geo-out': false, idle: false },
        page: 1, tab: 'Table'
      },
      heatmap: { mode: 'Heat map', tool: null, region: 'All regions', zoom: 6 },
      analytics: { region: 'All regions', dateRange: 'Last 30 days', plateType: 'All plate types' }
    }
  };

  function notify() {
    listeners.forEach(function (fn) { fn(state); });
  }

  P.state = state;

  P.subscribe = function (fn) { listeners.push(fn); };

  P.setSidebarCollapsed = function (collapsed) {
    state.sidebarCollapsed = !!collapsed;
    write(KEY_SIDEBAR, String(state.sidebarCollapsed));
    notify();
  };

  P.setTheme = function (theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    write(KEY_THEME, state.theme);
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    notify();
  };

  P.openInvestigationCount = function () {
    return state.investigations.filter(function (i) { return i.status === 'open'; }).length;
  };

  P.findDashboard = function (id) {
    for (var i = 0; i < state.dashboards.length; i++) {
      if (state.dashboards[i].id === id) return state.dashboards[i];
    }
    return null;
  };

  /* Saving from chat pushes a genuinely new entry that then shows up on
     /dashboards and in the command palette. */
  P.saveDashboard = function (source, title) {
    var base = P.findDashboard(source);
    var id = P.slug(title) + '-' + (state.dashboards.length + 1);
    var entry = {
      id: id,
      title: title,
      category: base ? base.category : 'F&B',
      cadence: 'SNAPSHOT',
      cadenceShort: 'SNAPSHOT',
      snapshot: true,
      lastRun: 'SAVED JUST NOW',
      sources: base ? base.sources.slice() : ['POS'],
      widgets: base ? base.widgets.slice() : [],
      savedFromChat: true
    };
    state.dashboards.unshift(entry);
    notify();
    return entry;
  };

  P.notify = notify;
})(window.Pulse);
