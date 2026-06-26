import { useEffect, useRef, useState } from 'react';
import { fetchNetworkGraph } from '../api/client.js';

const C = { bg: '#0d1117', card: '#161b22', border: '#21262d', blue: '#388bfd', text: '#e6edf3', muted: '#8b949e', red: '#f85149', amber: '#d29922', green: '#3fb950' };

const RISK_COLOR = { High: C.red, Medium: C.amber, Low: C.green };

function Badge({ label, color }) {
  return (
    <span style={{ background: color + '22', color, borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>
      {label}
    </span>
  );
}

export default function NetworkGraph() {
  const containerRef = useRef(null);
  const cyRef        = useRef(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [stats, setStats]     = useState(null);
  const [layout, setLayout]   = useState('cose');

  useEffect(() => {
    let mounted = true;

    Promise.all([
      fetchNetworkGraph(),
      import('cytoscape'),
    ]).then(([graphData, { default: cytoscape }]) => {
      if (!mounted || !containerRef.current) return;

      const { nodes, edges } = graphData;

      // Build cytoscape elements
      const elements = [
        ...nodes.map(n => ({
          group: 'nodes',
          data:  { id: n.id, label: n.label, sublabel: n.sublabel || n.district || '', ...n },
        })),
        ...edges.map((e, i) => ({
          group: 'edges',
          data:  { id: `e${i}`, source: e.source, target: e.target, label: e.relationship || '', strength: e.strength || 0.5 },
        })),
      ];

      const cy = cytoscape({
        container: containerRef.current,
        elements,
        style: [
          // Offender nodes — red circles
          {
            selector: 'node[type="offender"]',
            style: {
              'background-color':   (n) => RISK_COLOR[n.data('riskLevel')] || C.red,
              'border-color':       '#fff',
              'border-width':       (n) => n.data('isRepeat') ? 3 : 1.5,
              'border-style':       (n) => n.data('isRepeat') ? 'double' : 'solid',
              'width':              (n) => 24 + (n.data('convictions') || 0) * 4,
              'height':             (n) => 24 + (n.data('convictions') || 0) * 4,
              'label':              'data(label)',
              'font-size':          11,
              'color':              '#e6edf3',
              'text-valign':        'bottom',
              'text-halign':        'center',
              'text-margin-y':      6,
              'text-background-color': '#0d1117',
              'text-background-opacity': 0.75,
              'text-background-padding': '2px',
              'text-background-shape': 'roundrectangle',
            },
          },
          // Incident nodes — amber squares
          {
            selector: 'node[type="incident"]',
            style: {
              'background-color': C.amber,
              'shape':            'rectangle',
              'width':            22,
              'height':           16,
              'label':            'data(label)',
              'font-size':        10,
              'color':            '#e6edf3',
              'text-valign':      'bottom',
              'text-halign':      'center',
              'text-margin-y':    5,
              'text-background-color': '#0d1117',
              'text-background-opacity': 0.7,
              'text-background-padding': '2px',
              'text-background-shape': 'roundrectangle',
            },
          },
          // Edges
          {
            selector: 'edge',
            style: {
              'width':              (e) => 1 + (e.data('strength') || 0.5) * 2,
              'line-color':         '#30363d',
              'target-arrow-color': '#30363d',
              'target-arrow-shape': 'triangle',
              'curve-style':        'bezier',
              'label':              'data(label)',
              'font-size':          9,
              'color':              C.muted,
              'text-rotation':      'autorotate',
              'edge-text-rotation': 'autorotate',
            },
          },
          // Highlighted state
          {
            selector: 'node:selected',
            style: { 'border-color': C.blue, 'border-width': 3 },
          },
          {
            selector: 'edge:selected',
            style: { 'line-color': C.blue, 'target-arrow-color': C.blue },
          },
        ],
        layout:  { name: layout, animate: true, animationDuration: 800, randomize: false, nodeRepulsion: 8000, idealEdgeLength: 100 },
        userZoomingEnabled: true,
        userPanningEnabled: true,
      });

      cy.on('tap', 'node', (e) => {
        const d = e.target.data();
        setSelected(d);
      });

      cy.on('tap', (e) => {
        if (e.target === cy) setSelected(null);
      });

      cyRef.current = cy;

      const offenderCount = nodes.filter(n => n.type === 'offender').length;
      const incidentCount = nodes.filter(n => n.type === 'incident').length;
      setStats({ nodes: nodes.length, edges: edges.length, offenders: offenderCount, incidents: incidentCount });
      setLoading(false);
    }).catch(e => { console.error(e); setLoading(false); });

    return () => {
      mounted = false;
      if (cyRef.current) { cyRef.current.destroy(); cyRef.current = null; }
    };
  // eslint-disable-next-line
  }, []);

  function changeLayout(name) {
    setLayout(name);
    if (cyRef.current) {
      cyRef.current.layout({ name, animate: true, animationDuration: 600, nodeRepulsion: 8000, idealEdgeLength: 100 }).run();
    }
  }

  function fitGraph() {
    if (cyRef.current) cyRef.current.fit(undefined, 40);
  }

  const btnStyle = (active) => ({
    background: active ? C.blue : '#21262d',
    border: 'none', borderRadius: 5, padding: '5px 12px',
    color: active ? '#fff' : C.muted, fontSize: 12, cursor: 'pointer', fontWeight: 500,
  });

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: C.bg }}>

      {/* Header */}
      <div style={{ padding: '14px 24px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: C.text }}>Criminal Network & Link Analysis</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Node graph · Offender associations · Repeat MO patterns</div>
        </div>
        {stats && (
          <div style={{ display: 'flex', gap: 20, fontSize: 13 }}>
            {[['Nodes', stats.nodes, C.blue],['Offenders', stats.offenders, C.red],['Incidents', stats.incidents, C.amber],['Connections', stats.edges, C.green]].map(([l, v, col]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 700, color: col, fontSize: 18 }}>{v}</div>
                <div style={{ color: C.muted, fontSize: 11 }}>{l}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Toolbar */}
      <div style={{ padding: '10px 24px', borderBottom: `1px solid ${C.border}`, background: C.card, display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
        <span style={{ fontSize: 12, color: C.muted, marginRight: 4 }}>Layout:</span>
        {['cose','circle','grid','breadthfirst'].map(l => (
          <button key={l} style={btnStyle(layout === l)} onClick={() => changeLayout(l)}>{l}</button>
        ))}
        <div style={{ flex: 1 }} />
        <button style={btnStyle(false)} onClick={fitGraph}>Fit to screen</button>
        <div style={{ display: 'flex', gap: 16, marginLeft: 12, fontSize: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: C.red }} />High risk offender</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: C.amber }} />Medium risk</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ display: 'inline-block', width: 10, height: 8, background: C.amber, borderRadius: 2 }} />Incident</span>
        </div>
      </div>

      {/* Graph + detail panel */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <div ref={containerRef} style={{ width: '100%', height: '100%', background: '#0a0e16' }} />
          {loading && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: C.muted }}>
              <div style={{ width: 36, height: 36, border: '3px solid #21262d', borderTopColor: C.blue, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <span style={{ fontSize: 14 }}>Building network graph…</span>
              <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
          )}
        </div>

        {/* Node detail panel */}
        {selected && (
          <div style={{ width: 260, background: C.card, borderLeft: `1px solid ${C.border}`, padding: 20, overflow: 'auto', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                {selected.type === 'offender' ? '👤 Offender Profile' : '🔶 Incident'}
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 18 }}>×</button>
            </div>

            {selected.type === 'offender' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontWeight: 600, color: C.text, fontSize: 16 }}>{selected.label}</div>
                <Badge label={`${selected.riskLevel} Risk`} color={RISK_COLOR[selected.riskLevel] || C.muted} />
                {selected.isRepeat && <Badge label="Repeat Offender" color={C.red} />}
                {[
                  ['District',        selected.district   || '—'],
                  ['Prior Convictions', selected.convictions ?? 0],
                  ['Modus Operandi',  selected.mo         || '—'],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: '#0d1117', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ fontSize: 11, color: C.muted, marginBottom: 3 }}>{k.toUpperCase()}</div>
                    <div style={{ fontSize: 13, color: C.text }}>{String(v)}</div>
                  </div>
                ))}
              </div>
            )}

            {selected.type === 'incident' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontWeight: 600, color: C.text }}>{selected.label}</div>
                {[
                  ['District',    selected.district   || '—'],
                  ['Crime Type',  selected.crime_type || '—'],
                  ['Date',        selected.date       || '—'],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: '#0d1117', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ fontSize: 11, color: C.muted, marginBottom: 3 }}>{k.toUpperCase()}</div>
                    <div style={{ fontSize: 13, color: C.text }}>{v}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
