/* Hash router. Hash rather than history API so the app runs straight off the
   filesystem with no server — `#/dashboards/food-cost-operations` etc. */
(function (P) {
  'use strict';

  var routes = [];
  P.pages = {};

  /* register('/dashboards/:id', renderFn, crumbFn) */
  P.route = function (pattern, render, crumb) {
    var names = [];
    var regexSrc = '^' + pattern.replace(/:[A-Za-z0-9_]+/g, function (m) {
      names.push(m.slice(1));
      return '([^/]+)';
    }) + '$';
    routes.push({ pattern: pattern, re: new RegExp(regexSrc), names: names, render: render, crumb: crumb });
  };

  function currentPath() {
    var h = window.location.hash || '#/';
    var path = h.replace(/^#/, '');
    if (!path || path.charAt(0) !== '/') path = '/' + path;
    return path.replace(/\/+$/, '') || '/';
  }

  P.currentPath = currentPath;

  P.navigate = function (path) {
    if (currentPath() === path) { render(); return; }
    window.location.hash = '#' + path;
  };

  function match(path) {
    for (var i = 0; i < routes.length; i++) {
      var m = routes[i].re.exec(path);
      if (m) {
        var params = {};
        routes[i].names.forEach(function (n, idx) {
          params[n] = decodeURIComponent(m[idx + 1]);
        });
        return { route: routes[i], params: params };
      }
    }
    return null;
  }

  function render() {
    var path = currentPath();
    var hit = match(path);
    var outlet = P.el('outlet');

    if (!hit) {
      outlet.innerHTML =
        '<main class="main pg-placeholder"><div class="ph-card">' +
        '<h1>Page not found</h1>' +
        '<p class="ph-text">Nothing is routed at <code>' + P.esc(path) + '</code>.</p>' +
        '<a class="btn btn-primary" href="#/">Back to Home</a>' +
        '</div></main>';
      P.setCrumb('Not found');
      P.setActiveNav(null);
      return;
    }

    outlet.innerHTML = '';
    hit.route.render(outlet, hit.params);

    P.setCrumb(hit.route.crumb ? hit.route.crumb(hit.params) : '');
    P.setActiveNav(path);

    /* On mobile the sidebar is a rail; nothing to close, but scroll position
       should reset between routes. */
    var main = P.qs('.main, .transcript', outlet);
    if (main) main.scrollTop = 0;
  }

  P.renderRoute = render;

  window.addEventListener('hashchange', render);
})(window.Pulse);
