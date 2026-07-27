/* Inline line-icons, lifted verbatim from the mockups' SVG. */
(function (P) {
  'use strict';

  function svg(size, body, extra) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2"' + (extra ? ' ' + extra : '') + '>' + body + '</svg>';
  }

  var paths = {
    home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
    pulse: '<path d="M3 12h4l2 8 4-16 2 8h6"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>' +
          '<rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    bell: '<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>',
    table: '<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 21V9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18 14 14 0 010-18z"/>',
    asset: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 6h5a3 3 0 013 3v6"/>',
    bars: '<path d="M3 20V10M11 20V4M19 20v-7"/>',
    check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    chevronUp: '<path d="M18 15l-6-6-6 6"/>',
    chevronRight: '<path d="M9 6l6 6-6 6"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4z"/>',
    tick: '<path d="M20 6L9 17l-5-5"/>',
    dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    warn: '<path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.5" fill="currentColor"/>',
    doc: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    sparkline: '<path d="M3 12h4l2-7 4 14 3-9 2 4h3"/>',
    reference: '<path d="M16 12a4 4 0 10-8 0 4 4 0 008 0zM12 8v4M20.5 12a8.5 8.5 0 10-3.5 6.9"/>',
    attach: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    layers: '<path d="M12 2l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    polygon: '<path d="M12 2l8 6-3 10H7L4 8z"/>',
    rect: '<rect x="4" y="4" width="16" height="16"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0l-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6"/>',
    drag: '',
    gearFull: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>'
  };

  /* icon(name, size, extraAttrs) */
  P.icon = function (name, size, extra) {
    var body = paths[name];
    if (body == null) return '';
    return svg(size || 16, body, extra);
  };

  /* The 6-dot drag handle uses fill, not stroke. */
  P.dragHandle = function () {
    return '<svg class="widget-drag" width="13" height="13" viewBox="0 0 24 24" fill="currentColor">' +
      '<circle cx="8" cy="6" r="1.4"/><circle cx="16" cy="6" r="1.4"/>' +
      '<circle cx="8" cy="12" r="1.4"/><circle cx="16" cy="12" r="1.4"/>' +
      '<circle cx="8" cy="18" r="1.4"/><circle cx="16" cy="18" r="1.4"/></svg>';
  };

  P.brandMark = function () {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none">' +
      '<path d="M2 12h4l2-7 4 14 3-9 2 4h5" stroke="var(--link)" stroke-width="2.4" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };
})(window.Pulse);
