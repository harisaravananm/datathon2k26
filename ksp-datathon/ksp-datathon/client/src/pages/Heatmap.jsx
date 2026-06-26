import { useEffect, useRef, useState } from 'react';
import { fetchHeatmap, fetchMeta } from '../api/client.js';

const C = { bg: '#0d1117', card: '#161b22', border: '#21262d', blue: '#388bfd', text: '#e6edf3', muted: '#8b949e' };

// Risk color from count
function riskColor(count, max) {
  if (count === 0) return '#21262d';
  const ratio = count / max;
  if (ratio > 0.5) return '#f85149';
  if (ratio > 0.2) return '#d29922';
  return '#3fb950';
}

export default function Heatmap() {
  const mapRef     = useRef(null);
  const mapInst    = useRef(null);
  const heatLayer  = useRef(null);
  const markersRef = useRef([]);

  const [meta, setMeta]             = useState({ districts: [], crimeTypes: [] });
  const [filters, setFilters]       = useState({ district: '', crimeType: '', startDate: '', endDate: '' });
  const [summary, setSummary]       = useState(null);
  const [selected, setSelected]     = useState(null);
  const [loading, setLoading]       = useState(false);

  // Load meta for filter dropdowns
  useEffect(() => {
    import('../api/client.js').then(m => m.fetchMeta()).then(setMeta).catch(() => {});
  }, []);

  // Init Leaflet once
  useEffect(() => {
    if (mapInst.current) return;

    import('leaflet').then(({ default: L }) => {
      import('leaflet/dist/leaflet.css');

      const map = L.map(mapRef.current, {
        center: [14.52, 75.72],
        zoom: 7,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap · © CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      mapInst.current = map;
      loadData(L, map);
    });

    return () => {
      if (mapInst.current) {
        mapInst.current.remove();
        mapInst.current = null;
      }
    };
  // eslint-disable-next-line
  }, []);

  async function loadData(L, map, params = {}) {
    setLoading(true);
    try {
      const { points, districtSummaries, total } = await fetchHeatmap(params);

      // Clear previous layers
      if (heatLayer.current) map.removeLayer(heatLayer.current);
      markersRef.current.forEach(m => map.removeLayer(m));
      markersRef.current = [];

      // Heat layer
      const L2 = L || (await import('leaflet')).default;
      await import('leaflet.heat');
      heatLayer.current = L2.heatLayer(
        points.map(p => [p.lat, p.lng, p.weight]),
        { radius: 28, blur: 18, maxZoom: 13, max: 10 }
      ).addTo(map);

      // District circle markers
      const max = Math.max(...districtSummaries.map(d => d.count), 1);
      districtSummaries.forEach(ds => {
        if (ds.count === 0) return;
        const radius = 8 + (ds.count / max) * 22;
        const color  = riskColor(ds.count, max);
        const marker = L2.circleMarker([ds.lat, ds.lng], {
          radius, color, fillColor: color, fillOpacity: 0.55, weight: 2,
        }).addTo(map);

        marker.bindPopup(`
          <div style="font-family:system-ui;min-width:160px">
            <strong style="font-size:14px">${ds.district}</strong><br/>
            <span style="color:#555">Incidents: <strong>${ds.count}</strong></span><br/>
            <span style="color:#555">Top crime: <strong>${ds.topCrime}</strong></span>
          </div>`, { maxWidth: 220 });

        marker.on('click', () => setSelected(ds));
        markersRef.current.push(marker);
      });

      setSummary({ total, districts: districtSummaries.length });
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  function applyFilters() {
    import('leaflet').then(({ default: L }) => {
      loadData(L, mapInst.current, {
        district:  filters.district  || undefined,
        crimeType: filters.crimeType || undefined,
        startDate: filters.startDate || undefined,
        endDate:   filters.endDate   || undefined,
      });
    });
  }

  function resetFilters() {
    const cleared = { district: '', crimeType: '', startDate: '', endDate: '' };
    setFilters(cleared);
    import('leaflet').then(({ default: L }) => loadData(L, mapInst.current, {}));
  }

  const sel = { background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: '7px 10px', color: C.text, fontSize: 13, width: '100%' };
  const btn = (color, bg) => ({ background: bg, border: 'none', borderRadius: 6, padding: '8px 16px', color, fontSize: 13, fontWeight: 600, cursor: 'pointer' });

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: C.bg }}>

      {/* Header */}
      <div style={{ padding: '16px 24px', borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: C.text }}>Crime Heatmap — Karnataka</div>
        <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Spatiotemporal crime density · District drill-down</div>
      </div>

      {/* Filter bar */}
      <div style={{ padding: '12px 24px', borderBottom: `1px solid ${C.border}`, background: C.card, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap', flexShrink: 0 }}>
        <div style={{ flex: 1, minWidth: 160 }}>
          <label style={{ fontSize: 11, color: C.muted, display: 'block', marginBottom: 4 }}>DISTRICT</label>
          <select style={sel} value={filters.district} onChange={e => setFilters(f => ({ ...f, district: e.target.value }))}>
            <option value="">All Districts</option>
            {meta.districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 160 }}>
          <label style={{ fontSize: 11, color: C.muted, display: 'block', marginBottom: 4 }}>CRIME TYPE</label>
          <select style={sel} value={filters.crimeType} onChange={e => setFilters(f => ({ ...f, crimeType: e.target.value }))}>
            <option value="">All Types</option>
            {meta.crimeTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 130 }}>
          <label style={{ fontSize: 11, color: C.muted, display: 'block', marginBottom: 4 }}>FROM</label>
          <input type="date" style={sel} value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} />
        </div>
        <div style={{ flex: 1, minWidth: 130 }}>
          <label style={{ fontSize: 11, color: C.muted, display: 'block', marginBottom: 4 }}>TO</label>
          <input type="date" style={sel} value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} />
        </div>
        <button style={btn('#fff', C.blue)} onClick={applyFilters}>Apply</button>
        <button style={btn(C.muted, 'transparent')} onClick={resetFilters}>Reset</button>
      </div>

      {/* Map + sidebar */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Map */}
        <div style={{ flex: 1, position: 'relative' }}>
          <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
          {loading && (
            <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', background: '#1c2128cc', borderRadius: 8, padding: '8px 16px', color: C.text, fontSize: 13, display: 'flex', gap: 8, alignItems: 'center', zIndex: 1000 }}>
              <div style={{ width: 14, height: 14, border: '2px solid #444', borderTopColor: C.blue, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Loading heatmap…
              <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
          )}
          {summary && !loading && (
            <div style={{ position: 'absolute', bottom: 24, left: 16, background: '#1c2128ee', borderRadius: 10, padding: '12px 16px', zIndex: 1000, fontSize: 13, color: C.text, minWidth: 180 }}>
              <div style={{ color: C.muted, fontSize: 11, marginBottom: 6 }}>FILTERED RESULTS</div>
              <div><strong style={{ color: C.blue }}>{summary.total}</strong> incidents plotted</div>
              <div style={{ marginTop: 4 }}>
                <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#f85149', marginRight: 6 }} />High
                <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#d29922', margin: '0 6px 0 12px' }} />Medium
                <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#3fb950', marginRight: 6 }} />Low
              </div>
            </div>
          )}
        </div>

        {/* District detail panel */}
        {selected && (
          <div style={{ width: 240, background: C.card, borderLeft: `1px solid ${C.border}`, padding: 20, overflow: 'auto', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{selected.district}</div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Total Incidents', value: selected.count, color: C.blue },
                { label: 'Top Crime Type', value: selected.topCrime, color: '#d29922' },
                { label: 'Coordinates', value: `${selected.lat.toFixed(3)}°N, ${selected.lng.toFixed(3)}°E`, color: C.muted },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ background: '#0d1117', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
