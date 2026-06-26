/**
 * KSP Crime Analytics Platform — Mock Data Seeder
 * Run: node database/seed.js
 *
 * For Catalyst production use, replace the console.log stubs below with:
 *   const catalystApp = catalyst.initialize(...);
 *   const table = catalystApp.datastore().table('table_name');
 *   await table.insertRows(rows);
 */

'use strict';

// ── Same deterministic generator as the API ───────────────────────────────────
function sr(seed) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}
function wpick(weights, seed) {
  let acc = 0, rand = sr(seed) * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    if (rand <= acc) return i;
  }
  return weights.length - 1;
}

const DISTRICTS = [
  { name: 'Bengaluru Urban',  lat: 12.9716, lng: 77.5946 },
  { name: 'Mysuru',           lat: 12.2958, lng: 76.6394 },
  { name: 'Belagavi',         lat: 15.8497, lng: 74.4977 },
  { name: 'Kalaburagi',       lat: 17.3297, lng: 76.8200 },
  { name: 'Hubballi-Dharwad', lat: 15.3647, lng: 75.1240 },
  { name: 'Mangaluru',        lat: 12.9141, lng: 74.8560 },
  { name: 'Tumakuru',         lat: 13.3409, lng: 77.1010 },
  { name: 'Raichur',          lat: 16.2120, lng: 77.3439 },
  { name: 'Shivamogga',       lat: 13.9299, lng: 75.5681 },
  { name: 'Ballari',          lat: 15.1394, lng: 76.9214 },
  { name: 'Vijayapura',       lat: 16.8302, lng: 75.7100 },
  { name: 'Bidar',            lat: 17.9104, lng: 77.5199 },
  { name: 'Davanagere',       lat: 14.4644, lng: 75.9218 },
  { name: 'Hassan',           lat: 13.0033, lng: 76.1001 },
  { name: 'Chitradurga',      lat: 14.2251, lng: 76.4029 },
  { name: 'Kolar',            lat: 13.1357, lng: 78.1294 },
  { name: 'Mandya',           lat: 12.5220, lng: 76.8951 },
  { name: 'Udupi',            lat: 13.3409, lng: 74.7421 },
  { name: 'Chikkamagaluru',   lat: 13.3161, lng: 75.7720 },
  { name: 'Kodagu',           lat: 12.4215, lng: 75.7397 },
];
const TYPES    = ['Theft','Vehicle Theft','Chain Snatching','Robbery','Assault','Burglary','Cybercrime','Fraud','Drug Offenses','Domestic Violence','Kidnapping','Murder'];
const DW       = [35,8,6,7,5,4,4,6,3,4,4,3,3,2,1,1,1,1,1,1];
const CW       = [18,10,9,8,8,8,7,7,6,5,3,2];
const STATUSES = ['Under Investigation','Chargesheet Filed','Solved','Closed'];
const SW       = [45,15,30,10];

function buildCrimes() {
  const now = Date.now();
  return Array.from({ length: 847 }, (_, i) => {
    const d    = DISTRICTS[wpick(DW, i*7+1)];
    const occ  = new Date(now - Math.floor(sr(i*7+4) * 540) * 86400000);
    return {
      crime_id:           `CR${String(i+1).padStart(5,'0')}`,
      fir_number:         `FIR/${d.name.substring(0,3).toUpperCase()}/${occ.getFullYear()}/${String(i+1).padStart(4,'0')}`,
      crime_type:         TYPES[wpick(CW, i*7+2)],
      date_of_occurrence: occ.toISOString(),
      district:           d.name,
      police_station:     ['Cubbon Park','Whitefield','Shivajinagar','Yelahanka','Hebbal'][i%5] + ' PS',
      latitude:           parseFloat((d.lat + (sr(i*7+5)-0.5)*0.6).toFixed(6)),
      longitude:          parseFloat((d.lng + (sr(i*7+6)-0.5)*0.6).toFixed(6)),
      status:             STATUSES[wpick(SW, i*7+3)],
      severity:           sr(i*7+7) > 0.72 ? 'High' : sr(i*7+7) > 0.38 ? 'Medium' : 'Low',
    };
  });
}

const crimes = buildCrimes();

// ── Output summary ─────────────────────────────────────────────────────────────
console.log('\n📦 KSP Mock Data Summary');
console.log('─────────────────────────────────────────');
console.log(`  Total crimes generated : ${crimes.length}`);
console.log(`  Date range             : ${crimes[crimes.length-1].date_of_occurrence.slice(0,10)} → ${crimes[0].date_of_occurrence.slice(0,10)}`);
console.log(`  Districts covered      : ${DISTRICTS.length}`);
console.log('');

const byType = {};
crimes.forEach(c => { byType[c.crime_type] = (byType[c.crime_type]||0)+1; });
console.log('Crime breakdown:');
Object.entries(byType).sort((a,b)=>b[1]-a[1]).forEach(([t,n]) => {
  console.log(`  ${t.padEnd(20)} ${n}`);
});

console.log('\n✅ To insert into Catalyst Data Store:');
console.log('   1. Initialize catalyst: const app = catalyst.initialize(req)');
console.log('   2. Get table:           const tbl = app.datastore().table("crime_incidents")');
console.log('   3. Bulk insert:         await tbl.insertRows(crimes)   // max 100/batch');
console.log('');
console.log('   Or paste the JSON below into Catalyst Data Store → Import:');
console.log('\n' + JSON.stringify(crimes.slice(0, 5), null, 2) + '\n   ... (first 5 shown)\n');
