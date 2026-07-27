/* Mocked data. No backend — every dropdown, filter and pagination control in the
   app re-renders from these structures client-side. */
(function (P) {
  'use strict';

  /* ── Navigation ─────────────────────────────────────────────────────────── */
  var nav = [
    {
      label: 'Pulse',
      items: [
        { label: 'Home', route: '/', icon: 'home', crumb: 'Home' },
        { label: 'Pulse chat', route: '/chat', icon: 'pulse', crumb: 'Pulse chat' },
        { label: 'Dashboards', route: '/dashboards', icon: 'grid', crumb: 'Dashboards' },
        { label: 'Investigations', route: '/investigations', icon: 'bell', crumb: 'Investigations', badge: 'openInvestigations' }
      ]
    },
    {
      label: 'Explore',
      items: [
        { label: 'Search results', route: '/search-results', icon: 'table', crumb: 'Search results' },
        { label: 'Geographic heatmap', route: '/heatmap', icon: 'globe', crumb: 'Geographic heatmap' },
        { label: 'Asset tracking', route: '/asset-tracking', icon: 'asset', crumb: 'Asset tracking', disabled: true }
      ]
    },
    {
      label: 'Insights',
      items: [
        { label: 'Analytics', route: '/analytics', icon: 'bars', crumb: 'Analytics' },
        { label: 'Data quality', route: '/data-quality', icon: 'check', crumb: 'Data quality' }
      ]
    },
    {
      label: 'Governance',
      items: [
        { label: 'Context layer', route: '/context-layer', icon: 'gear', crumb: 'Context layer' }
      ]
    }
  ];

  /* ── Widget helpers ─────────────────────────────────────────────────────── */
  function kpi(title, value, delta, deltaTone, accent, span) {
    return {
      kind: 'kpi', title: title, value: value, delta: delta,
      deltaTone: deltaTone || 'flat', accent: accent || 'teal', span: span || 1
    };
  }

  /* ── Dashboards ─────────────────────────────────────────────────────────── */
  var dashboards = [
    {
      id: 'food-cost-operations',
      title: 'Food cost operations',
      category: 'F&B',
      cadence: 'WEEKLY · AUTO-REFRESH',
      cadenceShort: 'WEEKLY',
      lastRun: 'LAST RUN 2D AGO',
      sources: ['POS', 'Invoices'],
      widgets: [
        kpi('Avg food cost', '30.8%', '↑ NEAR TARGET', 'warn', 'amber'),
        kpi('Branches over target', '2', 'OF 12 BRANCHES', 'flat', 'red'),
        kpi('Target', '32%', 'CEILING', 'flat', 'gray'),
        kpi('Investigations opened', '1', 'FROM THIS DASHBOARD', 'flat', 'teal'),
        {
          kind: 'bar', title: 'Food cost % by branch', accent: 'amber', span: 2, target: 32,
          values: [33.5, 31.2, 29.4, 28.6, 27.9, 30.1],
          labels: ['Aziziyah', 'Al Malqa', 'Olaya', 'Sahafa', 'Nakheel', '+7'],
          colors: ['red', 'amber', 'teal', 'teal', 'teal', 'teal']
        },
        {
          kind: 'donut', title: 'Cost breakdown', accent: 'purple', span: 2,
          segments: [
            { label: 'Produce', value: 60, color: 'purple' },
            { label: 'Labor', value: 30, color: 'teal' },
            { label: 'Other', value: 10, color: 'amber' }
          ]
        },
        {
          kind: 'comparison', title: 'Aziziyah vs Al Malqa — weekly trend', accent: 'teal', span: 4,
          target: 32,
          left: { label: 'Aziziyah', current: '33.5%', values: [30.1, 31.0, 32.4, 33.5], color: 'red' },
          right: { label: 'Al Malqa', current: '31.2%', values: [30.4, 30.7, 31.0, 31.2], color: 'teal' }
        }
      ]
    },
    {
      id: 'fleet-utilization-by-depot',
      title: 'Fleet utilization by depot',
      category: 'Fleet',
      cadence: 'DAILY · AUTO-REFRESH',
      cadenceShort: 'DAILY',
      lastRun: 'LAST RUN 6H AGO',
      sources: ['GPS', 'ERP'],
      widgets: [
        kpi('Fleet utilization', '78%', '↓ 12% RIYADH', 'warn', 'teal'),
        kpi('Vehicles active', '12,840', '↑ 3.2% THIS MONTH', 'up', 'purple'),
        kpi('Idle hours', '1,204', 'LAST 7 DAYS', 'flat', 'gray'),
        kpi('Depots below target', '1', 'OF 6 DEPOTS', 'flat', 'red'),
        {
          kind: 'bar', title: 'Utilization % by depot', accent: 'teal', span: 2, target: 80,
          values: [72, 84, 81, 79, 86, 83],
          labels: ['Riyadh', 'Jeddah', 'Dammam', 'Mecca', 'Medina', 'Tabuk'],
          colors: ['red', 'teal', 'teal', 'amber', 'teal', 'teal']
        },
        {
          kind: 'line', title: 'Active vehicles — last 7 days', accent: 'purple', span: 2,
          values: [11980, 12140, 12420, 12310, 12690, 12580, 12840], color: 'purple', area: true
        }
      ]
    },
    {
      id: 'data-quality-overview',
      title: 'Data quality overview',
      category: 'Data quality',
      cadence: 'DAILY · AUTO-REFRESH',
      cadenceShort: 'DAILY',
      lastRun: 'LAST RUN 40M AGO',
      sources: ['GPS', 'POS', 'IoT'],
      widgets: [
        kpi('Quality score', '86/100', '— STEADY', 'flat', 'teal'),
        kpi('Alerts open', '7', '2 OPENED AS INVESTIGATIONS', 'warn', 'amber'),
        {
          kind: 'donut', title: 'Alert severity mix', accent: 'amber', span: 2,
          segments: [
            { label: 'High', value: 2, color: 'red' },
            { label: 'Warning', value: 5, color: 'amber' },
            { label: 'Clean columns', value: 12, color: 'teal' }
          ]
        },
        {
          kind: 'bar', title: 'Alerts by source', accent: 'purple', span: 2,
          values: [4, 2, 1], labels: ['GPS events', 'POS', 'IoT'], color: 'purple'
        }
      ]
    },
    {
      id: 'permits-monthly-trend',
      title: 'Permits, monthly trend',
      category: 'Fleet',
      cadence: 'SNAPSHOT',
      cadenceShort: 'SNAPSHOT',
      snapshot: true,
      lastRun: 'SAVED 6W AGO',
      sources: ['ERP'],
      widgets: [
        kpi('Permits active', '4,218', '↑ 124 TODAY', 'up', 'purple'),
        kpi('Issued this month', '8,932', '↑ 6.1% MOM', 'up', 'teal'),
        {
          kind: 'line', title: 'Permits issued — 7 months', accent: 'gray', span: 2,
          values: [5210, 5840, 6420, 7010, 7640, 8280, 8932], color: 'gray', area: true
        },
        {
          kind: 'bar', title: 'Permits by weight class', accent: 'teal', span: 2,
          values: [14200, 9800, 6400, 3200, 1100],
          labels: ['Light', 'Medium', 'Heavy', 'X-heavy', 'Trailer'], color: 'teal'
        }
      ]
    }
  ];

  var dashboardCategories = ['All', 'Fleet', 'F&B', 'Data quality'];

  /* Data sources offered by the "+ Add widget" configurator. */
  var widgetSources = [
    {
      id: 'labor-cost-by-branch', label: 'Labor cost % by branch',
      values: [26.4, 28.9, 24.1, 23.2, 27.6], labels: ['Aziziyah', 'Al Malqa', 'Olaya', 'Sahafa', 'Nakheel'],
      kpi: { value: '26.0%', delta: '↓ 0.4% MOM' },
      segments: [
        { label: 'Front of house', value: 55, color: 'teal' },
        { label: 'Kitchen', value: 33, color: 'purple' },
        { label: 'Management', value: 12, color: 'amber' }
      ],
      comparison: {
        left: { label: 'Aziziyah', current: '26.4%', values: [25.1, 25.6, 26.0, 26.4], color: 'amber' },
        right: { label: 'Al Malqa', current: '28.9%', values: [27.2, 27.9, 28.4, 28.9], color: 'red' }
      }
    },
    {
      id: 'waste-percent-by-branch', label: 'Waste % by branch',
      values: [4.2, 3.1, 2.6, 5.4, 3.8], labels: ['Aziziyah', 'Al Malqa', 'Olaya', 'Sahafa', 'Nakheel'],
      kpi: { value: '3.8%', delta: '↑ 0.6% MOM' },
      segments: [
        { label: 'Produce', value: 48, color: 'purple' },
        { label: 'Prepared', value: 34, color: 'teal' },
        { label: 'Packaging', value: 18, color: 'amber' }
      ],
      comparison: {
        left: { label: 'Sahafa', current: '5.4%', values: [4.4, 4.8, 5.1, 5.4], color: 'red' },
        right: { label: 'Olaya', current: '2.6%', values: [2.9, 2.8, 2.7, 2.6], color: 'teal' }
      }
    },
    {
      id: 'supplier-price-index', label: 'Supplier price index',
      values: [100, 103, 106, 109, 112], labels: ['W1', 'W2', 'W3', 'W4', 'W5'],
      kpi: { value: '112', delta: '↑ 9% VS BASELINE' },
      segments: [
        { label: 'Al-Waha Produce', value: 62, color: 'purple' },
        { label: 'Gulf Dairy', value: 24, color: 'teal' },
        { label: 'Others', value: 14, color: 'amber' }
      ],
      comparison: {
        left: { label: 'Al-Waha Produce', current: '+9%', values: [100, 104, 108, 112], color: 'red' },
        right: { label: 'Gulf Dairy', current: '+1%', values: [100, 100, 101, 101], color: 'teal' }
      }
    },
    {
      id: 'vehicle-utilization-by-depot', label: 'Vehicle utilization by depot',
      values: [72, 84, 81, 79, 86], labels: ['Riyadh', 'Jeddah', 'Dammam', 'Mecca', 'Medina'],
      kpi: { value: '78%', delta: '↓ 12% RIYADH' },
      segments: [
        { label: 'In service', value: 78, color: 'teal' },
        { label: 'Idle', value: 14, color: 'amber' },
        { label: 'Maintenance', value: 8, color: 'red' }
      ],
      comparison: {
        left: { label: 'Riyadh', current: '72%', values: [84, 80, 76, 72], color: 'red' },
        right: { label: 'Jeddah', current: '84%', values: [83, 83, 84, 84], color: 'teal' }
      }
    },
    {
      id: 'gps-ping-coverage', label: 'GPS ping coverage',
      values: [99.8, 99.6, 99.1, 94.2, 99.4], labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      kpi: { value: '94.2%', delta: '↓ 14 ASSETS DARK' },
      segments: [
        { label: 'Reporting', value: 94, color: 'teal' },
        { label: 'Silent', value: 6, color: 'red' }
      ],
      comparison: {
        left: { label: 'Firmware v2.3.1', current: '82%', values: [99, 98, 91, 82], color: 'red' },
        right: { label: 'Firmware v2.2.9', current: '99%', values: [99, 99, 99, 99], color: 'teal' }
      }
    }
  ];

  /* ── Investigations ─────────────────────────────────────────────────────── */
  var investigations = [
    {
      id: 'riyadh-utilization-drop',
      severity: 'high',
      title: 'Active vehicle utilization dropped 12% — Riyadh depot',
      detected: 'DETECTED 40 MIN AGO',
      sources: ['GPS', 'ERP'],
      status: 'open',
      sense: 'Utilization fell from 84% to 72% over the last two shifts.',
      sparkValues: [84, 83, 83, 81, 76, 74, 72],
      sparkColor: 'red',
      rootCause: 'Three vehicles held for overlapping maintenance windows, coinciding with a route reassignment lag in the dispatch system.',
      evidence: ['maintenance_log #4471', 'dispatch_events 08:12–09:40'],
      explain: "The depot has three vehicles down at once for the first time this month, and dispatch didn't reroute around it in time — that gap is what's showing up as lost utilization.",
      recommendation: 'reassign 2 idle vehicles from Jeddah depot',
      recommendationSuffix: ' to cover the gap.',
      actionTarget: 'Jira'
    },
    {
      id: 'aziziyah-food-cost',
      severity: 'med',
      title: 'Food cost trending above target — Aziziyah branch',
      detected: 'DETECTED 2H AGO',
      sources: ['POS', 'Invoices'],
      status: 'open',
      sense: 'Food cost hit 33.5% yesterday against a 32% target.',
      sparkValues: [30.1, 30.4, 30.9, 31.6, 32.4, 33.0, 33.5],
      sparkColor: 'amber',
      rootCause: "Produce supplier raised prices 9% two weeks ago; menu pricing hasn't been adjusted since.",
      evidence: ['supplier_invoice #8823', 'menu_pricing v14'],
      explain: "This isn't a one-off spike — the underlying supplier cost is now structurally higher, so it'll keep tracking above target until pricing catches up.",
      recommendation: 'flag a menu pricing review',
      recommendationSuffix: ' to the ops lead.',
      actionTarget: 'WhatsApp'
    },
    {
      id: 'gps-pings-missing',
      severity: 'info',
      title: 'GPS pings missing on 14 assets since last night',
      detected: 'DETECTED 6H AGO',
      sources: ['IoT', 'Device logs'],
      status: 'open',
      sense: '14 assets stopped reporting position at 23:10, all on the same firmware batch.',
      rootCause: 'A firmware update pushed at 23:04 correlates exactly with the gap window across all 14 devices.',
      evidence: ['firmware_release v2.3.1', 'device_heartbeat'],
      explain: 'This looks like a firmware regression, not a fleet issue — every affected device is on the same release, deployed six minutes before pings stopped.',
      recommendation: 'notify fleet ops to reboot',
      recommendationSuffix: ' the affected devices.',
      actionTarget: 'Slack'
    },
    {
      id: 'jeddah-idle-time',
      severity: 'med',
      title: 'Idle time up 18% — Jeddah depot night shift',
      detected: 'DETECTED 3D AGO',
      sources: ['GPS'],
      status: 'resolved',
      resolution: 'APPROVED · SENT TO JIRA',
      sense: 'Night-shift idle hours rose from 42 to 50 per night across two weeks.',
      sparkValues: [42, 43, 45, 46, 48, 49, 50],
      sparkColor: 'amber',
      rootCause: 'A revised loading-bay schedule left two bays unstaffed between 01:00 and 03:00.',
      evidence: ['shift_roster w29', 'bay_occupancy'],
      explain: 'The idle time is concentrated in exactly the two-hour window the roster change created — it is a staffing gap, not a vehicle problem.',
      recommendation: 'restore overnight bay staffing',
      recommendationSuffix: ' for bays 3 and 4.',
      actionTarget: 'Jira'
    },
    {
      id: 'permit-backlog',
      severity: 'info',
      title: 'Permit backlog cleared — Eastern Province',
      detected: 'DETECTED 1W AGO',
      sources: ['ERP'],
      status: 'resolved',
      resolution: 'DISMISSED · NO ACTION NEEDED',
      sense: 'Pending permits fell from 620 to 180 in four days.',
      rootCause: 'A batch import that had stalled on 2 July completed after the connector was restarted.',
      evidence: ['erp_job #2201'],
      explain: 'The backlog was an ingestion artefact rather than a real processing delay, and it resolved itself once the connector recovered.',
      recommendation: 'no action',
      recommendationSuffix: ' — monitoring only.',
      actionTarget: 'Slack'
    }
  ];

  var investigationFilters = ['Open', 'High', 'Medium', 'Info', 'Resolved'];

  /* ── Context layer ──────────────────────────────────────────────────────── */
  var context = {
    graphLabel: 'How Pulse connected "Aziziyah" from your data — auto-discovered, 2 days ago',
    graph: {
      center: 'Aziziyah',
      nodes: [
        { label: 'POS', x: 150, y: 30, fill: 'var(--teal-10)', stroke: 'var(--chart-teal)' },
        { label: 'Al-Waha Produce', x: 150, y: 120, fill: 'var(--purple-10)', stroke: 'var(--chart-purple)' },
        { label: 'Menu pricing v14', x: 550, y: 30, fill: 'var(--teal-10)', stroke: 'var(--chart-teal)' },
        { label: 'Ops lead: Fahad M.', x: 550, y: 120, fill: 'var(--gray-10)', stroke: 'var(--chart-gray)' }
      ]
    },
    entities: [
      { name: 'Aziziyah', type: 'Branch', tone: 'amber', linked: '4 entities', source: 'Auto-discovered', verified: '2d ago' },
      { name: 'Al Malqa', type: 'Branch', tone: 'amber', linked: '3 entities', source: 'Auto-discovered', verified: '2d ago' },
      { name: 'Riyadh depot', type: 'Depot', tone: 'teal', linked: '6 entities', source: 'Auto-discovered', verified: '6h ago' },
      { name: 'Jeddah depot', type: 'Depot', tone: 'teal', linked: '5 entities', source: 'Auto-discovered', verified: '6h ago' },
      { name: 'Al-Waha Produce Co.', type: 'Supplier', tone: 'purple', linked: '2 entities', source: 'Auto-discovered', verified: '2w ago' },
      { name: 'Ops lead — Fahad M.', type: 'Contact', tone: 'gray', linked: '3 entities', source: 'Manual', verified: '4w ago' }
    ],
    entitiesMore: '+ 6 more',
    thresholds: [
      { metric: 'Food cost %', scope: 'Any branch', condition: '> 32%', status: 'Active', triggered: 'Yesterday' },
      { metric: 'Vehicle utilization', scope: 'Any depot', condition: 'drop > 10% (7d)', status: 'Active', triggered: '40m ago' },
      { metric: 'Data quality score', scope: 'All sources', condition: '< 80/100', status: 'Active', triggered: 'Never' },
      { metric: 'GPS ping gap', scope: 'Any asset', condition: '> 2h', status: 'Active', triggered: '6h ago' },
      { metric: 'Labor cost %', scope: 'Any branch', condition: '> 28%', status: 'Active', triggered: 'Yesterday' },
      { metric: 'Permit backlog', scope: 'Any region', condition: '> 500 pending', status: 'Paused', triggered: '—' }
    ],
    thresholdsMore: '+ 2 more',
    playbooks: [
      {
        id: 'pb-food-cost', title: 'Food cost above target',
        trigger: 'Food cost % breaches threshold', action: 'brief the ops lead',
        target: 'WhatsApp', stats: '3 TRIGGERS · 30D', autoApprove: false
      },
      {
        id: 'pb-utilization', title: 'Vehicle utilization drop',
        trigger: 'Utilization breaches threshold', action: 'recommend reassignment',
        target: 'Jira', stats: '1 TRIGGER · 30D', autoApprove: false
      },
      {
        id: 'pb-data-quality', title: 'Data quality alert',
        trigger: 'Quality score breaches threshold', action: 'notify data owner',
        target: 'Slack', stats: '2 TRIGGERS · 30D', autoApprove: true
      }
    ]
  };

  /* ── Data quality ───────────────────────────────────────────────────────── */
  var dataQuality = {
    datasets: [
      {
        id: 'gps-events',
        label: 'GPS Events',
        stats: { score: '86', columns: '19', columnsSub: 'ACROSS 1 SOURCE', alerts: '7', missing: '0.4%' },
        columns: [
          {
            name: 'id', type: 'Text', dist: null, distText: 'unique', missing: '0.00%',
            distinct: '100%', range: '—', alertLevel: 'warn', alertCount: 1,
            details: [{ tone: 'warn', text: 'Free-text identifier — 3 values contain trailing whitespace and will not join cleanly.' }]
          },
          {
            name: 'activityId', type: 'Numeric', dist: [0, 0, 0, 0, 0, 0, 0], flat: true, missing: '0.00%',
            distinct: '0.00%', range: '0–0', alertLevel: 'high', alertCount: 2,
            details: [
              { tone: 'high', text: 'Column is constant — every value is 0. Likely unpopulated upstream, not a real signal.' },
              { tone: 'warn', text: 'Zero variance — excluded from correlation and dashboard suggestions automatically.' }
            ]
          },
          {
            name: 'assetId', type: 'Numeric', dist: [10, 16, 20, 14, 8, 6, 4], missing: '0.00%',
            distinct: '69.32%', range: '126–247,785', alertLevel: 'none', alertCount: 0, details: []
          },
          {
            name: 'companyId', type: 'Numeric', dist: [20, 8, 6, 5, 4, 4, 3], missing: '0.00%',
            distinct: '0.10%', range: '2–152', alertLevel: 'none', alertCount: 0, details: []
          },
          {
            name: 'insertionTime', type: 'Numeric', dist: [12, 16, 14, 10, 8, 1, 4], missing: '0.00%',
            distinct: '56.78%', range: '1,648,652,910–1,648,727,106', alertLevel: 'high', alertCount: 2,
            details: [
              { tone: 'high', text: '14 values fall outside the expected time window — matches the firmware rollout at 23:04.', link: { label: 'View investigation →', route: '/investigations' } },
              { tone: 'warn', text: 'Timezone inconsistency detected across 3% of records.' }
            ]
          },
          {
            name: 'peakWeight', type: 'Numeric', dist: [6, 12, 18, 14, 8, 5], missing: '0.00%',
            distinct: '41.2%', range: '80–3,400', alertLevel: 'none', alertCount: 0, details: []
          },
          {
            name: 'speedKph', type: 'Numeric', dist: [4, 9, 17, 19, 11, 6, 2], missing: '0.12%',
            distinct: '38.9%', range: '0–214', alertLevel: 'warn', alertCount: 1,
            details: [{ tone: 'warn', text: '27 readings above 180 km/h are physically implausible for this fleet class.' }]
          },
          {
            name: 'regionCode', type: 'Text', dist: null, distText: '14 categories', missing: '2.10%',
            distinct: '0.01%', range: '—', alertLevel: 'warn', alertCount: 1,
            details: [{ tone: 'warn', text: '2.1% of rows have an empty region code and fall into the "Unknown" bucket.' }]
          }
        ],
        moreColumns: '+ 11 more columns',
        matrixColumns: ['assetId', 'companyId', 'insertionTime', 'peakWeight'],
        correlations: {
          Pearson: [
            [1.00, 0.12, 0.34, 0.58],
            [0.12, 1.00, 0.05, -0.21],
            [0.34, 0.05, 1.00, 0.09],
            [0.58, -0.21, 0.09, 1.00]
          ],
          Spearman: [
            [1.00, 0.19, 0.41, 0.66],
            [0.19, 1.00, -0.03, -0.28],
            [0.41, -0.03, 1.00, 0.16],
            [0.66, -0.28, 0.16, 1.00]
          ],
          "Cramér's V": [
            [1.00, 0.31, 0.22, 0.44],
            [0.31, 1.00, 0.14, 0.27],
            [0.22, 0.14, 1.00, 0.11],
            [0.44, 0.27, 0.11, 1.00]
          ]
        }
      },
      {
        id: 'pos-transactions',
        label: 'POS Transactions',
        stats: { score: '92', columns: '14', columnsSub: 'ACROSS 1 SOURCE', alerts: '3', missing: '0.9%' },
        columns: [
          {
            name: 'transactionId', type: 'Text', dist: null, distText: 'unique', missing: '0.00%',
            distinct: '100%', range: '—', alertLevel: 'none', alertCount: 0, details: []
          },
          {
            name: 'branchId', type: 'Numeric', dist: [14, 12, 11, 9, 8, 6, 4], missing: '0.00%',
            distinct: '0.09%', range: '1–12', alertLevel: 'none', alertCount: 0, details: []
          },
          {
            name: 'netAmount', type: 'Numeric', dist: [3, 11, 19, 15, 9, 5, 2], missing: '0.00%',
            distinct: '74.10%', range: '4.50–2,890.00', alertLevel: 'warn', alertCount: 1,
            details: [{ tone: 'warn', text: '41 negative amounts are refunds stored in the same column as sales — split before aggregating.' }]
          },
          {
            name: 'discountPct', type: 'Numeric', dist: [22, 6, 4, 3, 2, 1, 1], missing: '11.40%',
            distinct: '4.20%', range: '0–100', alertLevel: 'high', alertCount: 2,
            details: [
              { tone: 'high', text: '11.4% missing — the field is only written when a promotion is applied, so nulls mean zero.' },
              { tone: 'warn', text: 'Six rows record a 100% discount; all trace back to staff meal comps.' }
            ]
          },
          {
            name: 'costOfGoods', type: 'Numeric', dist: [5, 12, 18, 16, 10, 4], missing: '0.00%',
            distinct: '68.30%', range: '1.10–1,204.00', alertLevel: 'none', alertCount: 0, details: []
          },
          {
            name: 'supplierRef', type: 'Text', dist: null, distText: '48 categories', missing: '3.60%',
            distinct: '0.03%', range: '—', alertLevel: 'none', alertCount: 0, details: []
          },
          {
            name: 'closedAt', type: 'Timestamp', dist: [8, 14, 17, 15, 11, 7, 3], missing: '0.00%',
            distinct: '91.20%', range: '2026-06-25–2026-07-25', alertLevel: 'none', alertCount: 0, details: []
          }
        ],
        moreColumns: '+ 7 more columns',
        matrixColumns: ['netAmount', 'discountPct', 'costOfGoods', 'branchId'],
        correlations: {
          Pearson: [
            [1.00, -0.34, 0.81, 0.07],
            [-0.34, 1.00, -0.19, 0.02],
            [0.81, -0.19, 1.00, 0.11],
            [0.07, 0.02, 0.11, 1.00]
          ],
          Spearman: [
            [1.00, -0.41, 0.77, 0.13],
            [-0.41, 1.00, -0.26, 0.05],
            [0.77, -0.26, 1.00, 0.18],
            [0.13, 0.05, 0.18, 1.00]
          ],
          "Cramér's V": [
            [1.00, 0.38, 0.62, 0.24],
            [0.38, 1.00, 0.29, 0.16],
            [0.62, 0.29, 1.00, 0.21],
            [0.24, 0.16, 0.21, 1.00]
          ]
        }
      }
    ],
    methods: ['Pearson', 'Spearman', "Cramér's V"]
  };

  /* ── Search results — ~60 rows so pagination has something to do ────────── */
  var searchAssets = ['VH-4471', 'VH-2290', 'VH-1058', 'VH-3387', 'VH-5502', 'VH-6120', 'VH-7043', 'VH-8891'];
  var searchRegions = ['Riyadh', 'Jeddah', 'Dammam', 'Mecca'];
  var searchEventTypes = [
    { key: 'ping', label: 'Position ping', cls: 'ping' },
    { key: 'geo-in', label: 'Geofence entry', cls: 'geo-in' },
    { key: 'geo-out', label: 'Geofence exit', cls: 'geo-out' },
    { key: 'idle', label: 'Idle start', cls: 'idle' }
  ];
  var regionCoords = {
    Riyadh: [24.7136, 46.6753],
    Jeddah: [21.5433, 39.1728],
    Dammam: [26.3927, 49.9777],
    Mecca: [21.3891, 39.8579]
  };

  function buildSearchRows() {
    var rand = P.seeded(20260725);
    var rows = [];
    /* Walk backwards from 2026-07-25 08:12:04 in 10–50 minute steps. The 60 rows
       span ~30 hours, so the default "last 24 hours" still leaves plenty to page
       through while the wider date ranges visibly pull in more. */
    var t = Date.UTC(2026, 6, 25, 8, 12, 4);
    for (var i = 0; i < 60; i++) {
      var region = searchRegions[Math.floor(rand() * searchRegions.length)];
      var evt = searchEventTypes[Math.floor(rand() * 10) < 6 ? 0 : 1 + Math.floor(rand() * 3)];
      var base = regionCoords[region];
      var speed = evt.key === 'ping' ? 60 + Math.floor(rand() * 90) : Math.floor(rand() * 8);
      var d = new Date(t);
      rows.push({
        asset: searchAssets[Math.floor(rand() * searchAssets.length)],
        ts: d.getUTCFullYear() + '-' + P.pad(d.getUTCMonth() + 1) + '-' + P.pad(d.getUTCDate()) +
            ' ' + P.pad(d.getUTCHours()) + ':' + P.pad(d.getUTCMinutes()) + ':' + P.pad(d.getUTCSeconds()),
        tsMs: t,
        lat: (base[0] + (rand() - 0.5) * 0.06).toFixed(4),
        lon: (base[1] + (rand() - 0.5) * 0.06).toFixed(4),
        speed: speed,
        region: region,
        event: evt
      });
      t -= (600 + Math.floor(rand() * 2400)) * 1000;
    }
    return rows;
  }

  var searchFilterOptions = {
    assets: ['All assets'].concat(searchAssets),
    dateRanges: ['Last 24 hours', 'Last 7 days', 'Last 30 days'],
    regions: ['All regions'].concat(searchRegions)
  };

  /* ── Geographic heatmap ─────────────────────────────────────────────────── */
  var heatmap = {
    cities: [
      { name: 'Riyadh', top: '38%', left: '33%' },
      { name: 'Jeddah', top: '56%', left: '23%' },
      { name: 'Dubai', top: '34%', left: '57%' },
      { name: 'Doha', top: '44%', left: '53%' },
      { name: 'Mecca', top: '62%', left: '38%' }
    ],
    dots: [
      { top: '20%', left: '42%', r: 7, c: 'teal' }, { top: '26%', left: '46%', r: 5, c: 'teal' },
      { top: '31%', left: '39%', r: 9, c: 'teal' }, { top: '36%', left: '55%', r: 6, c: 'amber' },
      { top: '41%', left: '58%', r: 8, c: 'red' }, { top: '45%', left: '50%', r: 5, c: 'amber' },
      { top: '52%', left: '34%', r: 7, c: 'teal' }, { top: '57%', left: '29%', r: 6, c: 'teal' },
      { top: '61%', left: '41%', r: 4, c: 'teal' }, { top: '48%', left: '44%', r: 10, c: 'red' },
      { top: '29%', left: '61%', r: 4, c: 'teal' }, { top: '66%', left: '36%', r: 5, c: 'amber' }
    ],
    routes: [
      'M180,120 Q320,180 400,300 Q450,400 520,460',
      'M240,90 Q380,160 460,260 Q520,340 640,380',
      'M150,300 Q260,340 380,380 Q480,410 600,430',
      'M420,140 Q470,240 440,360'
    ],
    regionOptions: ['All regions', 'Central', 'Western', 'Eastern', 'Gulf']
  };

  /* ── Analytics ──────────────────────────────────────────────────────────── */
  var analytics = {
    regions: ['All regions', 'Riyadh', 'Makkah', 'Eastern Province', 'Madinah'],
    dateRanges: ['Last 30 days', 'Last 90 days', 'Last 12 months'],
    plateTypes: ['All plate types', 'Private', 'Public transport', 'Export'],
    base: {
      vehicles: 159048,
      dataPoints: 5.12,
      permitsIssued: 47572,
      permitsActive: 79690,
      plateSplit: [
        { label: 'Private', value: 60, color: 'teal' },
        { label: 'Public transport', value: 24, color: 'amber' },
        { label: 'Export', value: 16, color: 'red' }
      ],
      weightClasses: {
        labels: ['Light', 'Medium', 'Heavy', 'Extra heavy', 'Trailer'],
        values: [14200000, 9800000, 6300000, 3400000, 1200000]
      },
      accidents: [
        { region: 'Riyadh', value: 1842 }, { region: 'Makkah', value: 1620 },
        { region: 'Eastern Province', value: 1438 }, { region: 'Madinah', value: 964 },
        { region: 'Qassim', value: 518 }, { region: 'Hail', value: 352 },
        { region: 'Asir', value: 296 }, { region: 'Tabuk', value: 240 },
        { region: 'Al Jawf', value: 184 }, { region: 'Northern Borders', value: 148 },
        { region: 'Jazan', value: 129 }, { region: 'Najran', value: 111 },
        { region: 'Al Baha', value: 74 }, { region: 'Unknown', value: 37 }
      ]
    },
    /* Deterministic multipliers so a filter change produces a visibly different,
       but stable, set of numbers. */
    regionShare: {
      'All regions': 1, 'Riyadh': 0.31, 'Makkah': 0.24, 'Eastern Province': 0.19, 'Madinah': 0.12
    },
    rangeShare: { 'Last 30 days': 1, 'Last 90 days': 2.7, 'Last 12 months': 9.4 },
    plateShare: {
      'All plate types': 1, 'Private': 0.6, 'Public transport': 0.24, 'Export': 0.16
    }
  };

  /* ── Home ───────────────────────────────────────────────────────────────── */
  var home = {
    hero: {
      label: 'Data points this week',
      value: '2.4M',
      tag: '↑ 8% vs last week',
      insight: 'Transaction volume rose 5% since last month, led by Riyadh and Jeddah branch activity.',
      wave: [30, 32, 28, 34, 8, 38, 26, 24, 26, 14, 30, 24, 26, 16, 22, 18, 20, 14]
    },
    watching: { entities: 12, thresholds: 8, playbooks: 3 },
    stats: [
      { accent: 'teal', label: 'Total vehicles', value: '12,840', delta: '↑ 3.2% THIS MONTH', tone: 'up' },
      { accent: 'purple', label: 'Permits active', value: '4,218', delta: '↑ 124 TODAY', tone: 'up' },
      { accent: 'amber', label: 'Avg food cost', value: '30.8%', delta: '↑ NEAR TARGET', tone: 'warn' },
      { accent: 'gray', label: 'Data quality score', value: '86/100', delta: '— STEADY', tone: 'flat' }
    ],
    dailyTrips: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], values: [56, 44, 70, 80, 74] },
    activeVehicles: [11980, 12140, 12420, 12310, 12690, 12580, 12840]
  };

  /* ── Pulse chat ─────────────────────────────────────────────────────────── */
  var chat = {
    sources: ['POS', 'ERP', 'Supplier invoices', 'Fleet GPS', 'IoT'],
    suggestions: [
      {
        icon: 'target', title: 'Investigate an anomaly',
        descHtml: 'Correlate <span class="hl">GPS</span>, <span class="hl">POS</span>, and <span class="hl">ERP</span> data across sources to trace a root cause',
        prompt: 'Investigate the vehicle utilization drop at the Riyadh depot'
      },
      {
        icon: 'doc', title: 'Explore operational data',
        descHtml: 'Search for <span class="hl">patterns</span> and <span class="hl">anomalies</span> across every connected source',
        prompt: 'Explore anomalies across GPS and POS data this week'
      },
      {
        icon: 'sparkline', title: 'Check operations health',
        descHtml: 'Surface <span class="hl">degraded metrics</span> and <span class="hl">triggered thresholds</span> relevant right now',
        prompt: 'Which thresholds are currently breached?'
      },
      {
        icon: 'bars', title: 'Build a dashboard',
        descHtml: 'Create charts for <span class="hl">key metrics</span> and <span class="hl">KPIs</span> I can save and revisit',
        prompt: 'Build me a dashboard on food cost across branches'
      }
    ],

    /* Keyword-matched response map — first match wins, `fallback` closes it out. */
    responses: [
      {
        match: ['food cost', 'aziziyah', 'menu pricing', 'supplier price'],
        title: 'Food cost review — Aziziyah',
        trace: 'Queried POS and supplier invoices across 12 branches · composing 7 widgets · 2.4s',
        textHtml: "Here's a food cost dashboard across all branches. Two are over target — <b>Aziziyah</b> at 33.5% is the one to watch, it's been climbing for three weeks tied to a produce supplier price increase.",
        dashboard: 'food-cost-operations',
        dashboardTitle: 'Food cost operations',
        evidence: ['pos_transactions', 'supplier_invoice #8823'],
        followups: [
          'Break Aziziyah down by week',
          'Why did the supplier price change?',
          'Open an investigation on this'
        ]
      },
      {
        match: ['utilization', 'depot', 'fleet', 'vehicle'],
        title: 'Fleet utilization review',
        trace: 'Queried GPS and ERP across 6 depots · composing 6 widgets · 1.9s',
        textHtml: 'Riyadh is the outlier at <b>72%</b> against an 80% target — three vehicles are in overlapping maintenance windows and dispatch has not rerouted around them. Every other depot is at or above target.',
        dashboard: 'fleet-utilization-by-depot',
        dashboardTitle: 'Fleet utilization by depot',
        evidence: ['gps_events', 'maintenance_log #4471'],
        followups: [
          'Which vehicles are down in Riyadh?',
          'Compare Riyadh against Jeddah',
          'Open an investigation on this'
        ]
      },
      {
        match: ['data quality', 'missing', 'nulls', 'gps ping', 'firmware'],
        title: 'Data quality check',
        trace: 'Profiled 19 columns across GPS events · 7 alerts raised · 1.4s',
        textHtml: 'Overall quality score is <b>86/100</b>. Two columns need attention: <b>activityId</b> is constant at zero, and <b>insertionTime</b> has 14 values outside the expected window — those line up exactly with the 23:04 firmware rollout.',
        dashboard: 'data-quality-overview',
        dashboardTitle: 'Data quality overview',
        evidence: ['column_profile v9', 'firmware_release v2.3.1'],
        followups: [
          'Show me the affected assets',
          'Open an investigation on this',
          'What changed in the firmware release?'
        ]
      },
      {
        match: ['threshold', 'breach', 'health', 'alert'],
        title: 'Operations health',
        trace: 'Evaluated 8 thresholds against live sources · 0.8s',
        textHtml: 'Three thresholds are currently breached: <b>vehicle utilization</b> at Riyadh depot (40 minutes ago), <b>food cost %</b> at Aziziyah (yesterday), and <b>GPS ping gap</b> across 14 assets (6 hours ago). Each already has an open investigation with a recommended action.',
        evidence: ['threshold_registry', 'investigation_queue'],
        links: [{ label: 'Open investigations →', route: '/investigations' }],
        followups: [
          'Which one is most urgent?',
          'Show me the Riyadh utilization drop',
          'Review my thresholds'
        ]
      },
      {
        match: ['permit'],
        title: 'Permit activity',
        trace: 'Queried ERP permit tables across 14 regions · composing 4 widgets · 1.6s',
        textHtml: 'Permits issued are up <b>6.1%</b> month over month, with 8,932 issued this month against 4,218 currently active. Light-class permits still make up the bulk of the volume.',
        dashboard: 'permits-monthly-trend',
        dashboardTitle: 'Permits, monthly trend',
        evidence: ['erp_permits', 'weight_class_ref'],
        followups: [
          'Break permits down by region',
          'Why did light-class volume jump?',
          'Save this as a weekly dashboard'
        ]
      },
      {
        match: ['dashboard', 'chart', 'kpi', 'build', 'visuali'],
        title: 'New dashboard',
        trace: 'Scanned connected sources · composing 4 widgets · 1.7s',
        textHtml: "Here's a starting dashboard from what's currently connected. Tell me which metric matters most and I'll rebuild it around that — or open it and add widgets yourself.",
        dashboard: 'data-quality-overview',
        dashboardTitle: 'Operations starter',
        evidence: ['pos_transactions', 'gps_events'],
        followups: [
          'Focus it on food cost instead',
          'Add fleet utilization',
          'Make this run weekly'
        ]
      }
    ],

    fallback: {
      title: 'Pulse chat',
      trace: 'Checked entities, thresholds and connected sources · 0.6s',
      textHtml: "I've logged that against the context layer. I can pull this apart properly if you point me at a metric, an entity, or a time window — try food cost, fleet utilization, permits, or data quality.",
      evidence: ['context_layer v14'],
      followups: [
        'Build me a dashboard on food cost across branches',
        'Which thresholds are currently breached?',
        'Investigate the Riyadh utilization drop'
      ]
    },

    savedQuestions: [
      { q: '"Which branches are trending over food cost target?"', meta: 'RECURS WEEKLY · LAST RUN 2D AGO', dashboard: 'food-cost-operations' },
      { q: '"Fleet A vs fleet B, utilization this quarter"', meta: 'SAVED 3W AGO', dashboard: 'fleet-utilization-by-depot' },
      { q: '"Coverage gaps in Riyadh vs Jeddah"', meta: 'SAVED 10W AGO', dashboard: 'data-quality-overview' }
    ]
  };

  P.nav = nav;
  P.data = {
    dashboards: dashboards,
    dashboardCategories: dashboardCategories,
    widgetSources: widgetSources,
    investigations: investigations,
    investigationFilters: investigationFilters,
    context: context,
    dataQuality: dataQuality,
    searchRows: buildSearchRows(),
    searchEventTypes: searchEventTypes,
    searchFilterOptions: searchFilterOptions,
    heatmap: heatmap,
    analytics: analytics,
    home: home,
    chat: chat
  };
})(window.Pulse);
