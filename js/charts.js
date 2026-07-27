/* Data-driven SVG chart generators.
   The mockups hand-authored their SVG; these reproduce the same visual language
   from fixture values so filters and the widget configurator can actually
   re-render charts instead of swapping static markup. */
(function (P) {
  'use strict';

  /* Emitted as CSS custom properties rather than literal hex so a theme switch
     recolours every chart live, with no re-render. The -rgb variants back the
     alpha blends (correlation matrix cells, map blooms). */
  var PALETTE = {
    teal: 'var(--chart-teal)',
    purple: 'var(--chart-purple)',
    amber: 'var(--chart-amber)',
    red: 'var(--chart-red)',
    gray: 'var(--chart-gray)'
  };

  var PALETTE_RGB = {
    teal: 'var(--chart-teal-rgb)',
    purple: 'var(--chart-purple-rgb)',
    amber: 'var(--chart-amber-rgb)',
    red: 'var(--chart-red-rgb)',
    gray: 'var(--chart-gray-rgb)'
  };

  function color(name) { return PALETTE[name] || name || PALETTE.teal; }

  /* rgba(<ramp colour>, alpha) — for fills that need transparency */
  function alpha(name, a) {
    var rgb = PALETTE_RGB[name] || PALETTE_RGB.teal;
    return 'rgba(' + rgb + ',' + a + ')';
  }

  function gridLines(w, ys) {
    return ys.map(function (y) {
      return '<line x1="0" y1="' + y + '" x2="' + w + '" y2="' + y +
        '" stroke="var(--border)" stroke-width="1"/>';
    }).join('');
  }

  /* Vertical bars with optional dashed target line.
     opts: values, labels, colors[], height, labelled, target (in value units), max */
  function bar(opts) {
    var values = opts.values || [];
    var w = 400;
    var h = opts.height || 110;
    var labelled = opts.labels && opts.labels.length;
    var plotBottom = labelled ? h - 24 : h - 4;
    var plotTop = 14;
    var max = opts.max || Math.max.apply(null, values.concat([0])) * 1.15 || 1;
    var n = values.length || 1;
    var slot = w / n;
    var barW = Math.min(46, slot * 0.55);

    var mid = plotTop + (plotBottom - plotTop) / 2;
    var out = gridLines(w, [plotTop, mid, plotBottom]);

    if (opts.target != null) {
      var ty = plotBottom - (opts.target / max) * (plotBottom - plotTop);
      out += '<line x1="0" y1="' + ty.toFixed(1) + '" x2="' + w + '" y2="' + ty.toFixed(1) +
        '" stroke="' + PALETTE.red + '" stroke-width="1" stroke-dasharray="3,3"/>';
    }

    values.forEach(function (v, i) {
      var bh = Math.max(2, (v / max) * (plotBottom - plotTop));
      var x = i * slot + (slot - barW) / 2;
      var y = plotBottom - bh;
      var c = color((opts.colors && opts.colors[i]) || opts.color || 'teal');
      var op = (opts.colors && opts.colors[i]) ? 0.88 : (0.4 + 0.6 * (v / max));
      out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) +
        '" height="' + bh.toFixed(1) + '" fill="' + c + '" opacity="' + op.toFixed(2) + '"/>';
      if (labelled) {
        out += '<text x="' + (i * slot + slot / 2).toFixed(1) + '" y="' + (h - 8) +
          '" class="axis-label" text-anchor="middle">' + P.esc(opts.labels[i]) + '</text>';
      }
    });

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '">' + out + '</svg>';
  }

  /* Line / area chart. opts: values, color, area, target, height, dot */
  function line(opts) {
    var values = opts.values || [];
    var w = 380;
    var h = opts.height || 70;
    var top = 10;
    var bottom = h - 10;
    var max = opts.max || Math.max.apply(null, values.concat([0])) * 1.15 || 1;
    var min = opts.min != null ? opts.min : 0;
    var n = values.length;
    var stepX = n > 1 ? (w - 40) / (n - 1) : 0;

    var pts = values.map(function (v, i) {
      var x = 20 + i * stepX;
      var y = bottom - ((v - min) / (max - min || 1)) * (bottom - top);
      return x.toFixed(1) + ',' + y.toFixed(1);
    });

    var c = color(opts.color || 'teal');
    var out = '';

    if (opts.grid) out += gridLines(w, [top, (top + bottom) / 2, bottom]);

    if (opts.target != null) {
      var ty = bottom - ((opts.target - min) / (max - min || 1)) * (bottom - top);
      out += '<line x1="0" y1="' + ty.toFixed(1) + '" x2="' + w + '" y2="' + ty.toFixed(1) +
        '" stroke="' + PALETTE.red + '" stroke-width="1" stroke-dasharray="3,3"/>';
    }

    if (opts.area && pts.length) {
      out += '<polygon points="' + pts.join(' ') + ' ' +
        (20 + (n - 1) * stepX).toFixed(1) + ',' + bottom + ' 20,' + bottom +
        '" fill="' + c + '" opacity="0.1"/>';
    }

    out += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + c +
      '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';

    if (opts.dot !== false && pts.length) {
      var last = pts[pts.length - 1].split(',');
      out += '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="3.5" fill="' + c + '"/>';
    }

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '">' + out + '</svg>';
  }

  /* Donut. opts: segments [{label, value, color}], size, thickness */
  function donut(opts) {
    var segs = opts.segments || [];
    var size = opts.size || 90;
    var thickness = opts.thickness || Math.round(size * 0.155);
    var cx = size / 2;
    var r = (size - thickness) / 2;
    var circ = 2 * Math.PI * r;
    var total = segs.reduce(function (a, s) { return a + s.value; }, 0) || 1;

    var out = '<circle cx="' + cx + '" cy="' + cx + '" r="' + r.toFixed(1) +
      '" fill="none" stroke="var(--border)" stroke-width="' + thickness + '"/>';

    var offset = 0;
    segs.forEach(function (s) {
      var len = (s.value / total) * circ;
      out += '<circle cx="' + cx + '" cy="' + cx + '" r="' + r.toFixed(1) +
        '" fill="none" stroke="' + color(s.color) + '" stroke-width="' + thickness +
        '" stroke-dasharray="' + len.toFixed(1) + ' ' + circ.toFixed(1) +
        '" stroke-dashoffset="' + (-offset).toFixed(1) +
        '" transform="rotate(-90 ' + cx + ' ' + cx + ')"/>';
      offset += len;
    });

    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
      '" style="flex-shrink:0;">' + out + '</svg>';
  }

  /* Small inline sparkline (investigation cards, home hero wave). */
  function spark(opts) {
    var values = opts.values || [];
    var w = opts.width || 110;
    var h = opts.height || 28;
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var span = (max - min) || 1;
    var stepX = values.length > 1 ? w / (values.length - 1) : 0;
    var pts = values.map(function (v, i) {
      return (i * stepX).toFixed(1) + ',' + (h - 4 - ((v - min) / span) * (h - 8)).toFixed(1);
    }).join(' ');
    return '<svg class="' + (opts.cls || 'spark') + '" viewBox="0 0 ' + w + ' ' + h +
      '" preserveAspectRatio="none"><polyline points="' + pts + '" fill="none" stroke="' +
      color(opts.color) + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* Horizontal micro-histogram used in the data-quality distribution column. */
  function histogram(values) {
    var w = 60;
    var h = 22;
    var max = Math.max.apply(null, values.concat([0])) || 1;
    var barW = w / values.length - 2;
    var out = values.map(function (v, i) {
      var bh = Math.max(1, (v / max) * (h - 2));
      var op = 0.25 + 0.75 * (v / max);
      return '<rect x="' + (i * (barW + 2)).toFixed(1) + '" y="' + (h - bh).toFixed(1) +
        '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) +
        '" fill="' + PALETTE.teal + '" opacity="' + op.toFixed(2) + '"/>';
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + out + '</svg>';
  }

  /* ── Widget tiles ───────────────────────────────────────────────────────
     Shared by the chat-generated dashboard and the dashboard detail grid.
     `variant` is 'compact' (chat) or 'full' (detail page). */
  function widgetBody(w, variant) {
    var compact = variant === 'compact';

    if (w.kind === 'kpi') {
      return '<div class="kpi-value">' + P.esc(w.value) + '</div>' +
        (w.delta ? '<div class="kpi-delta ' + (w.deltaTone || 'flat') + '">' + P.esc(w.delta) + '</div>' : '');
    }

    if (w.kind === 'bar') {
      return bar({
        values: w.values, labels: w.labels, colors: w.colors, color: w.color,
        target: w.target, height: compact ? 70 : 110
      });
    }

    if (w.kind === 'line') {
      return line({
        values: w.values, color: w.color, area: w.area, target: w.target,
        height: compact ? 70 : 110, grid: !compact
      });
    }

    if (w.kind === 'donut') {
      var legend = (w.segments || []).map(function (s) {
        return '<div class="legend-row"><span class="legend-dot" style="background:' +
          color(s.color) + '"></span>' + P.esc(s.label) + ' · ' + s.value + '%</div>';
      }).join('');
      return '<div style="display:flex;align-items:center;gap:' + (compact ? '14px' : '20px') + ';">' +
        donut({ segments: w.segments, size: compact ? 60 : 90 }) +
        '<div class="legend">' + legend + '</div></div>';
    }

    if (w.kind === 'comparison') {
      var side = function (s) {
        return '<div class="comp-col">' +
          (compact ? '' : '<div class="comp-label">' + P.esc(s.label) + ' — currently <b>' +
            P.esc(s.current) + '</b></div>') +
          line({
            values: s.values, color: s.color, target: compact ? null : w.target,
            height: compact ? 60 : 70, min: Math.min.apply(null, s.values) * 0.94
          }) + '</div>';
      };
      return '<div class="comp-split" style="display:grid;grid-template-columns:1fr 1fr;gap:0;">' +
        side(w.left) + side(w.right) + '</div>';
    }

    return '';
  }

  function renderWidget(w, variant) {
    var span = 'span-' + (w.span || 1);
    var head = variant === 'compact'
      ? '<div class="widget-head">' + P.esc(w.title) + '</div>'
      : '<div class="widget-head"><span class="widget-title">' + P.esc(w.title) + '</span>' +
        P.dragHandle() + '</div>';
    return '<div class="widget ' + (w.accent || 'teal') + ' ' + span + '">' + head +
      '<div class="widget-body">' + widgetBody(w, variant) + '</div></div>';
  }

  P.renderWidget = renderWidget;
  P.widgetBody = widgetBody;

  P.charts = {
    palette: PALETTE,
    color: color,
    alpha: alpha,
    bar: bar,
    line: line,
    donut: donut,
    spark: spark,
    histogram: histogram
  };
})(window.Pulse);
