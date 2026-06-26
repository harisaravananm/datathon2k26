'use strict';

/**
 * KSP Crime Analytics Platform — Catalyst Functions API
 * All endpoints serve realistic Karnataka crime mock data.
 * Replace generateXxx() sections with ZCQL queries (see comments) for production.
 */

const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// ─── Reference Data ───────────────────────────────────────────────────────────

const DISTRICTS = [
  { name: 'Bengaluru Urban',   lat: 12.9716, lng: 77.5946, population: 13193000 },
  { name: 'Mysuru',            lat: 12.2958, lng: 76.6394, population: 3000000  },
  { name: 'Belagavi',          lat: 15.8497, lng: 74.4977, population: 4800000  },
  { name: 'Kalaburagi',        lat: 17.3297, lng: 76.8200, population: 2700000  },
  { name: 'Hubballi-Dharwad',  lat: 15.3647, lng: 75.1240, population: 2200000  },
  { name: 'Mangaluru',         lat: 12.9141, lng: 74.8560, population: 2000000  },
  { name: 'Tumakuru',          lat: 13.3409, lng: 77.1010, population: 2680000  },
  { name: 'Raichur',           lat: 16.2120, lng: 77.3439, population: 1928000  },
  { name: 'Shivamogga',        lat: 13.9299, lng: 75.5681, population: 1753000  },
  { name: 'Ballari',           lat: 15.1394, lng: 76.9214, population: 2531000  },
  { name: 'Vijayapura',        lat: 16.8302, lng: 75.7100, population: 2177000  },
  { name: 'Bidar',             lat: 17.9104, lng: 77.5199, population: 1699000  },
  { name: 'Davanagere',        lat: 14.4644, lng: 75.9218, population: 1946000  },
  { name: 'Hassan',            lat: 13.0033, lng: 76.1001, population: 1776000  },
  { name: 'Chitradurga',       lat: 14.2251, lng: 76.4029, population: 1659000  },
  { name: 'Kolar',             lat: 13.1357, lng: 78.1294, population: 1556000  },
  { name: 'Mandya',            lat: 12.5220, lng: 76.8951, population: 1800000  },
  { name: 'Udupi',             lat: 13.3409, lng: 74.7421, population: 1178000  },
  { name: 'Chikkamagaluru',    lat: 13.3161, lng: 75.7720, population: 1137000  },
  { name: 'Kodagu',            lat: 12.4215, lng: 75.7397, population:  554000  },
];

const CRIME_TYPES = [
  'Theft', 'Vehicle Theft', 'Chain Snatching', 'Robbery',
  'Assault', 'Burglary', 'Cybercrime', 'Fraud',
  'Drug Offenses', 'Domestic Violence', 'Kidnapping', 'Murder',
];

// District-level crime weight (sum = 100)
const DIST_WEIGHTS  = [35, 8, 6, 7, 5, 4, 4, 6, 3, 4, 4, 3, 3, 2, 1, 1, 1, 1, 1, 1];
// Crime-type weight (sum = 100)
const CRIME_WEIGHTS = [18, 10, 9, 8, 8, 8, 7, 7, 6, 5, 3, 2];
const STATUSES      = ['Under Investigation', 'Chargesheet Filed', 'Solved', 'Closed'];
const STATUS_W      = [45, 15, 30, 10];

// ─── Deterministic pseudo-random (for stable mock data) ───────────────────────

function sr(seed) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function weightedPick(weights, seed) {
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0, rand = sr(seed) * total;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    if (rand <= acc) return i;
  }
  return weights.length - 1;
}

// ─── Mock Data Generation ─────────────────────────────────────────────────────

function buildCrimes() {
  const crimes = [];
  const now = Date.now();
  const psNames = [
    'Cubbon Park', 'Whitefield', 'Shivajinagar', 'Yelahanka', 'Banaswadi',
    'Sadashivanagar', 'Jayanagar', 'Indiranagar', 'Hebbal', 'KR Puram',
  ];
  for (let i = 0; i < 847; i++) {
    const dIdx  = weightedPick(DIST_WEIGHTS,  i * 7 + 1);
    const cIdx  = weightedPick(CRIME_WEIGHTS, i * 7 + 2);
    const stIdx = weightedPick(STATUS_W,      i * 7 + 3);
    const d     = DISTRICTS[dIdx];
    const daysAgo  = Math.floor(sr(i * 7 + 4) * 540);
    const occurred = new Date(now - daysAgo * 86400000);
    const latOff   = (sr(i * 7 + 5) - 0.5) * 0.6;
    const lngOff   = (sr(i * 7 + 6) - 0.5) * 0.6;
    const sev      = sr(i * 7 + 7) > 0.72 ? 'High' : sr(i * 7 + 7) > 0.38 ? 'Medium' : 'Low';

    crimes.push({
      crime_id:           `CR${String(i + 1).padStart(5, '0')}`,
      fir_number:         `FIR/${d.name.substring(0,3).toUpperCase()}/${occurred.getFullYear()}/${String(i+1).padStart(4,'0')}`,
      crime_type:         CRIME_TYPES[cIdx],
      date_of_occurrence: occurred.toISOString(),
      district:           d.name,
      police_station:     psNames[i % psNames.length] + ' PS',
      latitude:           parseFloat((d.lat + latOff).toFixed(6)),
      longitude:          parseFloat((d.lng + lngOff).toFixed(6)),
      status:             STATUSES[stIdx],
      severity:           sev,
    });
  }
  return crimes;
}

function buildOffenders() {
  const firstNames = ['Rajan','Mohan','Suresh','Prakash','Vikram','Arun','Sanjay','Rajesh','Dinesh','Mahesh',
                      'Ganesh','Sunil','Ramesh','Anand','Venkat','Praveen','Naresh','Girish','Ravi','Kumar'];
  const lastNames  = ['K.','L.','B.','N.','S.','T.','M.','P.','C.','H.','R.','V.','D.','J.','G.'];
  const mos = ['Theft at crowded markets','Night-time burglary','Vehicle theft ring','Cybercrime & phishing','Chain snatching on bikes'];
  return firstNames.map((fn, i) => ({
    offender_id:        `OFF${String(i+1).padStart(3,'0')}`,
    name:               `${fn} ${lastNames[i % lastNames.length]}`,
    age:                22 + Math.floor(sr(i * 5 + 100) * 28),
    gender:             sr(i * 5 + 101) > 0.15 ? 'Male' : 'Female',
    district:           DISTRICTS[Math.floor(sr(i * 5 + 102) * DISTRICTS.length)].name,
    modus_operandi:     mos[i % mos.length],
    prior_convictions:  Math.floor(sr(i * 5 + 103) * 6),
    risk_level:         sr(i * 5 + 104) > 0.65 ? 'High' : sr(i * 5 + 104) > 0.35 ? 'Medium' : 'Low',
    is_repeat_offender: sr(i * 5 + 105) > 0.55,
  }));
}

function buildNetworkEdges(offenders) {
  const rels = ['Known associate','Gang member','Family','Co-accused','Supplier'];
  const pairs = [[0,1],[0,2],[1,2],[3,4],[3,5],[4,5],[4,6],[6,7],[7,8],[9,10],
                 [10,11],[12,13],[12,14],[13,14],[14,15],[15,16],[17,18],[18,19]];
  return pairs.map(([a, b], i) => ({
    source:       offenders[a].offender_id,
    target:       offenders[b].offender_id,
    relationship: rels[i % rels.length],
    strength:     parseFloat((0.3 + sr(i * 9 + 200) * 0.7).toFixed(2)),
  }));
}

function buildSocioeconomic() {
  return DISTRICTS.map((d, i) => ({
    district:           d.name,
    population:         d.population,
    urbanization_rate:  Math.round(30 + sr(i * 6 + 300) * 60),
    poverty_index:      Math.round(8  + sr(i * 6 + 301) * 38),
    literacy_rate:      Math.round(62 + sr(i * 6 + 302) * 28),
    unemployment_rate:  Math.round(4  + sr(i * 6 + 303) * 14),
  }));
}

// Build once at startup
const CRIMES       = buildCrimes();
const OFFENDERS    = buildOffenders();
const NET_EDGES    = buildNetworkEdges(OFFENDERS);
const SOCIOECO     = buildSocioeconomic();

// ─── Helpers ──────────────────────────────────────────────────────────────────

function topCrimeType(crimes, district) {
  const counts = {};
  crimes.filter(c => !district || c.district === district)
        .forEach(c => { counts[c.crime_type] = (counts[c.crime_type] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';
}

function applyFilters(crimes, { district, crimeType, startDate, endDate, status }) {
  return crimes.filter(c => {
    if (district   && c.district    !== district)   return false;
    if (crimeType  && c.crime_type  !== crimeType)  return false;
    if (status     && c.status      !== status)     return false;
    if (startDate  && new Date(c.date_of_occurrence) < new Date(startDate)) return false;
    if (endDate    && new Date(c.date_of_occurrence) > new Date(endDate))   return false;
    return true;
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────────

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', records: CRIMES.length, timestamp: new Date().toISOString() });
});

// ── Dashboard summary ──────────────────────────────────────────────────────────
// PRODUCTION: Replace body with ZCQL queries using catalystApp.zcql()
// Example: const r = await zcql.executeZCQLQuery(`SELECT crime_type, COUNT(*) cnt FROM crime_incidents GROUP BY crime_type`);
app.get('/api/analytics/dashboard', (_req, res) => {
  const solved = CRIMES.filter(c => c.status === 'Solved' || c.status === 'Chargesheet Filed').length;

  const crimesByType = CRIME_TYPES.map(t => ({
    type:  t,
    count: CRIMES.filter(c => c.crime_type === t).length,
  })).sort((a, b) => b.count - a.count);

  const now = new Date();
  const monthlyTrend = [];
  for (let m = 11; m >= 0; m--) {
    const start = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const end   = new Date(now.getFullYear(), now.getMonth() - m + 1, 1);
    const slice = CRIMES.filter(c => {
      const d = new Date(c.date_of_occurrence);
      return d >= start && d < end;
    });
    monthlyTrend.push({
      month:  start.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      total:  slice.length,
      solved: slice.filter(c => c.status === 'Solved').length,
    });
  }

  const topDistricts = DISTRICTS.map(d => ({
    district: d.name,
    count:    CRIMES.filter(c => c.district === d.name).length,
  })).sort((a, b) => b.count - a.count).slice(0, 10);

  res.json({
    totalCrimes:       CRIMES.length,
    solvedCases:       solved,
    solveRate:         Math.round((solved / CRIMES.length) * 100),
    activeAlerts:      8,
    highRiskDistricts: 4,
    repeatOffenders:   OFFENDERS.filter(o => o.is_repeat_offender).length,
    crimesByType,
    monthlyTrend,
    topDistricts,
  });
});

// ── Heatmap data ───────────────────────────────────────────────────────────────
app.get('/api/analytics/heatmap', (req, res) => {
  const filtered = applyFilters(CRIMES, req.query);

  const points = filtered.map(c => ({
    lat:        c.latitude,
    lng:        c.longitude,
    weight:     c.severity === 'High' ? 10 : c.severity === 'Medium' ? 5 : 2,
    crime_type: c.crime_type,
    district:   c.district,
    date:       c.date_of_occurrence.slice(0, 10),
  }));

  const districtSummaries = DISTRICTS.map(d => ({
    district:  d.name,
    lat:       d.lat,
    lng:       d.lng,
    count:     filtered.filter(c => c.district === d.name).length,
    topCrime:  topCrimeType(filtered, d.name),
  }));

  res.json({ points, districtSummaries, total: filtered.length });
});

// ── Trend analysis ────────────────────────────────────────────────────────────
app.get('/api/analytics/trends', (req, res) => {
  const { district, crimeType } = req.query;
  let base = CRIMES;
  if (district)  base = base.filter(c => c.district   === district);
  if (crimeType) base = base.filter(c => c.crime_type === crimeType);

  const now = new Date();
  const trends = [];
  for (let m = 11; m >= 0; m--) {
    const start = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const end   = new Date(now.getFullYear(), now.getMonth() - m + 1, 1);
    const entry = { month: start.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }) };
    CRIME_TYPES.forEach(t => {
      entry[t] = base.filter(c => {
        const cd = new Date(c.date_of_occurrence);
        return cd >= start && cd < end && c.crime_type === t;
      }).length;
    });
    trends.push(entry);
  }
  res.json({ trends, crimeTypes: CRIME_TYPES });
});

// ── Criminal network graph ────────────────────────────────────────────────────
app.get('/api/network/graph', (_req, res) => {
  const offenderNodes = OFFENDERS.map(o => ({
    id:          o.offender_id,
    label:       o.name,
    type:        'offender',
    riskLevel:   o.risk_level,
    convictions: o.prior_convictions,
    district:    o.district,
    mo:          o.modus_operandi,
    isRepeat:    o.is_repeat_offender,
  }));

  // Sample incident nodes linked to offenders
  const incidentNodes = CRIMES.slice(0, 25).map(c => ({
    id:         c.crime_id,
    label:      `${c.crime_type}`,
    sublabel:   c.district,
    type:       'incident',
    crime_type: c.crime_type,
    district:   c.district,
    date:       c.date_of_occurrence.slice(0, 10),
  }));

  // Offender → incident edges
  const incidentEdges = OFFENDERS.slice(0, 15).flatMap((o, i) => {
    const count = 1 + Math.floor(sr(i * 4 + 500) * 3);
    return Array.from({ length: count }, (_, j) => ({
      source:       o.offender_id,
      target:       CRIMES[Math.floor(sr(i * 4 + j + 501) * 25)].crime_id,
      relationship: 'suspect',
    }));
  });

  res.json({
    nodes: [...offenderNodes, ...incidentNodes],
    edges: [...NET_EDGES, ...incidentEdges],
  });
});

// ── Predictive risk scoring ───────────────────────────────────────────────────
// PRODUCTION: Replace with Zia QuickML inference endpoint via Catalyst SDK
app.get('/api/predictions/risk', (_req, res) => {
  const now = Date.now();
  const predictions = DISTRICTS.map((d, i) => {
    const total   = CRIMES.filter(c => c.district === d.name).length;
    const recent  = CRIMES.filter(c => {
      return c.district === d.name &&
             (now - new Date(c.date_of_occurrence).getTime()) < 30 * 86400000;
    }).length;
    const raw       = (total / CRIMES.length) * 100 + recent * 1.5 + sr(i * 3 + 600) * 8;
    const riskScore = Math.min(99, Math.round(raw));
    return {
      district:        d.name,
      lat:             d.lat,
      lng:             d.lng,
      riskScore,
      riskLevel:       riskScore >= 65 ? 'High' : riskScore >= 35 ? 'Medium' : 'Low',
      predictedCrimes: Math.round(recent * 1.25),
      topCrimeType:    topCrimeType(CRIMES, d.name),
      trend:           sr(i * 3 + 601) > 0.45 ? 'Increasing' : sr(i * 3 + 601) > 0.2 ? 'Stable' : 'Decreasing',
    };
  }).sort((a, b) => b.riskScore - a.riskScore);

  res.json({ predictions });
});

// ── Active alerts ─────────────────────────────────────────────────────────────
app.get('/api/alerts', (_req, res) => {
  const now = Date.now();
  const alerts = [
    { id:'ALT001', district:'Kalaburagi',       crime_type:'Robbery',          level:'High',   message:'Robbery incidents up 42% vs 30-day average. Deploy additional patrol units.' },
    { id:'ALT002', district:'Raichur',           crime_type:'Assault',          level:'High',   message:'Assault cases spiked in eastern zones — night curfew evaluation recommended.' },
    { id:'ALT003', district:'Ballari',           crime_type:'Drug Offenses',    level:'High',   message:'Inter-district drug network detected across 3 police station jurisdictions.' },
    { id:'ALT004', district:'Bengaluru Urban',   crime_type:'Cybercrime',       level:'Medium', message:'Online fraud complaints increased 28% this week — awareness advisory issued.' },
    { id:'ALT005', district:'Vijayapura',        crime_type:'Chain Snatching',  level:'Medium', message:'Series of chain-snatching incidents near central market area.' },
    { id:'ALT006', district:'Bidar',             crime_type:'Burglary',         level:'Medium', message:'Residential burglary cluster — possible organised gang. Forensics alerted.' },
    { id:'ALT007', district:'Hubballi-Dharwad',  crime_type:'Vehicle Theft',    level:'Low',    message:'Vehicle theft rate 15% above seasonal norm in industrial zones.' },
    { id:'ALT008', district:'Bengaluru Urban',   crime_type:'Theft',            level:'Medium', message:'Theft cluster identified — Whitefield–KR Puram metro corridor.' },
  ].map((a, i) => ({ ...a, created_at: new Date(now - i * 14400000).toISOString() }));

  res.json({ alerts });
});

// ── Paginated crime list ──────────────────────────────────────────────────────
app.get('/api/crimes', (req, res) => {
  const { page = 1, limit = 25, district, crimeType, status, startDate, endDate } = req.query;
  const filtered = applyFilters(CRIMES, { district, crimeType, status, startDate, endDate });
  const p     = Number(page);
  const l     = Number(limit);
  const start = (p - 1) * l;
  res.json({
    data:  filtered.slice(start, start + l),
    total: filtered.length,
    page:  p,
    pages: Math.ceil(filtered.length / l),
  });
});

// ── Socio-economic data ───────────────────────────────────────────────────────
app.get('/api/socioeconomic', (_req, res) => {
  const data = SOCIOECO.map(s => ({
    ...s,
    crime_count: CRIMES.filter(c => c.district === s.district).length,
  }));
  res.json({ data });
});

// ── Meta: district & crime-type lists ────────────────────────────────────────
app.get('/api/meta', (_req, res) => {
  res.json({
    districts:  DISTRICTS.map(d => d.name),
    crimeTypes: CRIME_TYPES,
    statuses:   STATUSES,
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`KSP API running on port ${PORT}`));

module.exports = app;
