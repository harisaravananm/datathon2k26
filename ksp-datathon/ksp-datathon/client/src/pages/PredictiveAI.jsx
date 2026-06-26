import { useEffect, useState } from 'react';
import {
  BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, ZAxis,
} from 'recharts';
import { fetchPredictions, fetchAlerts, fetchSocioeconomic } from '../api/client.js';

const C = { bg: '#0d1117', card: '#161b22', border: '#21262d', blue: '#388bfd', text: '#e6edf3', muted: '#8b949e', red: '#f85149', amber: '#d29922', green: '#3fb950' };

const RISK_COLOR  = { High: C.red, Medium: C.amber, Low: C.green };
const ALERT_COLOR = { High: C.red, Medium: C.amber, Low: '#56d364' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1c2128', border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ color: C.muted, marginBottom: 5 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || C.text }}>{p.name}: <strong>{p.value}</strong></div>
      ))}
    </div>
  );
};

function SectionTitle({ children }) {
  return <div style={{ fontSize: 15, fontWeight: 700, color: C.text, marginBottom: 14 }}>{children}</div>;
}

export default function PredictiveAI() {
  const [predictions, setPredictions] = useState([]);
  const [alerts,      setAlerts]      = useState([]);
  const [socioeco,    setSocioeco]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [activeTab,   setActiveTab]   = useState('risk');

  useEffect(() => {
    Promise.all([fetchPredictions(), fetchAlerts(), fetchSocioeconomic()])
      .then(([p, a, s]) => {
        setPredictions(p.predictions);
        setAlerts(a.alerts);
        setSocioeco(s.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const top10     = predictions.slice(0, 10);
  const scatterD  = socioeco.map(s => ({
    x:        s.poverty_index,
    y:        s.crime_count,
    z:        s.population / 1000000,
    district: s.district,
  }));

  const tabBtn = (key, label) => (
    <button key={key} onClick={() => setActiveTab(key)} style={{
      background:  activeTab === key ? C.blue : 'transparent',
      border:      `1px solid ${activeTab === key ? C.blue : C.border}`,
      borderRadius: 6, padding: '7px 16px', color: activeTab === key ? '#fff' : C.muted,
      fontSize: 13, fontWeight: 500, cursor: 'pointer',
    }}>{label}</button>
  );

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1280, background: C.bg, minHeight: '100vh' }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: C.text }}>Predictive AI Intelligence</h1>
        <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>ML risk scoring · Socio-economic correlation · Anomaly alerts</p>
      </div>

      {/* Tab selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[['risk','Risk Scoring'],['socio','Socio-Economic'],['alerts','Active Alerts']].map(([k, l]) => tabBtn(k, l))}
      </div>

      {/* ── Risk Scoring Tab ── */}
      {activeTab === 'risk' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Bar chart — top 10 */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '20px 20px 12px', gridColumn: '1 / -1' }}>
            <SectionTitle>Top 10 Districts by Predicted Risk Score</SectionTitle>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={top10} margin={{ top: 4, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                <XAxis dataKey="district" tick={{ fill: C.muted, fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={48} />
                <YAxis domain={[0, 100]} tick={{ fill: C.muted, fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="riskScore" name="Risk Score" radius={[4, 4, 0, 0]}>
                  {top10.map((d, i) => <Cell key={i} fill={RISK_COLOR[d.riskLevel] || C.blue} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Risk table */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, gridColumn: '1 / -1' }}>
            <SectionTitle>District Risk Intelligence Table</SectionTitle>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  {['District','Risk Score','Risk Level','Predicted Crimes','Top Crime Type','Trend'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: C.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {predictions.map((p) => (
                  <tr key={p.district} style={{ borderBottom: `1px solid ${C.border}22` }}>
                    <td style={{ padding: '10px 12px', color: C.text, fontWeight: 500 }}>{p.district}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: C.border, borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${p.riskScore}%`, height: '100%', background: RISK_COLOR[p.riskLevel], borderRadius: 3 }} />
                        </div>
                        <span style={{ fontWeight: 700, color: RISK_COLOR[p.riskLevel], minWidth: 28 }}>{p.riskScore}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ background: RISK_COLOR[p.riskLevel] + '22', color: RISK_COLOR[p.riskLevel], borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>{p.riskLevel}</span>
                    </td>
                    <td style={{ padding: '10px 12px', color: C.blue, fontWeight: 600 }}>{p.predictedCrimes}</td>
                    <td style={{ padding: '10px 12px', color: C.muted }}>{p.topCrimeType}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ color: p.trend === 'Increasing' ? C.red : p.trend === 'Decreasing' ? C.green : C.muted, fontSize: 12 }}>
                        {p.trend === 'Increasing' ? '↑' : p.trend === 'Decreasing' ? '↓' : '→'} {p.trend}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Socio-Economic Tab ── */}
      {activeTab === 'socio' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '20px 20px 12px', gridColumn: '1 / -1' }}>
            <SectionTitle>Crime vs Poverty Index — Socio-Economic Correlation</SectionTitle>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 14 }}>Bubble size = district population. Higher poverty correlates with higher crime incidence.</div>
            <ResponsiveContainer width="100%" height={320}>
              <ScatterChart margin={{ top: 10, right: 30, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis dataKey="x" name="Poverty Index" type="number" domain={[0, 50]} tick={{ fill: C.muted, fontSize: 11 }} label={{ value: 'Poverty Index (%)', position: 'bottom', fill: C.muted, fontSize: 12 }} />
                <YAxis dataKey="y" name="Crime Count"   type="number"                  tick={{ fill: C.muted, fontSize: 11 }} label={{ value: 'Crime Count', angle: -90, position: 'insideLeft', fill: C.muted, fontSize: 12 }} />
                <ZAxis dataKey="z" range={[40, 400]} name="Population (M)" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div style={{ background: '#1c2128', border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
                      <div style={{ color: C.text, fontWeight: 600, marginBottom: 5 }}>{d.district}</div>
                      <div style={{ color: C.muted }}>Poverty Index: <strong style={{ color: C.text }}>{d.x}%</strong></div>
                      <div style={{ color: C.muted }}>Crime Count: <strong style={{ color: C.red }}>{d.y}</strong></div>
                      <div style={{ color: C.muted }}>Population: <strong style={{ color: C.text }}>{d.z.toFixed(1)}M</strong></div>
                    </div>
                  );
                }} />
                <Scatter data={scatterD} fill={C.blue} fillOpacity={0.7} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Socioeconomic table */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, gridColumn: '1 / -1' }}>
            <SectionTitle>District Socio-Economic Indicators</SectionTitle>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  {['District','Population','Urbanization %','Poverty Index','Literacy %','Unemployment %','Crime Count'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 10px', color: C.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {socioeco.map(s => (
                  <tr key={s.district} style={{ borderBottom: `1px solid ${C.border}22` }}>
                    <td style={{ padding: '9px 10px', color: C.text, fontWeight: 500 }}>{s.district}</td>
                    <td style={{ padding: '9px 10px', color: C.muted }}>{(s.population / 1000000).toFixed(1)}M</td>
                    <td style={{ padding: '9px 10px', color: C.blue }}>{s.urbanization_rate}%</td>
                    <td style={{ padding: '9px 10px', color: s.poverty_index > 30 ? C.red : s.poverty_index > 20 ? C.amber : C.green }}>{s.poverty_index}%</td>
                    <td style={{ padding: '9px 10px', color: C.muted }}>{s.literacy_rate}%</td>
                    <td style={{ padding: '9px 10px', color: s.unemployment_rate > 12 ? C.red : C.muted }}>{s.unemployment_rate}%</td>
                    <td style={{ padding: '9px 10px', color: C.text, fontWeight: 600 }}>{s.crime_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Active Alerts Tab ── */}
      {activeTab === 'alerts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <SectionTitle>Active Anomaly & Spike Alerts — {alerts.length} detected</SectionTitle>
          {alerts.map(alert => (
            <div key={alert.id} style={{ background: C.card, border: `1px solid ${ALERT_COLOR[alert.level]}44`, borderLeft: `3px solid ${ALERT_COLOR[alert.level]}`, borderRadius: 10, padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: ALERT_COLOR[alert.level], marginTop: 5, flexShrink: 0, boxShadow: `0 0 8px ${ALERT_COLOR[alert.level]}` }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, color: C.text, fontSize: 14 }}>{alert.district}</span>
                  <span style={{ background: ALERT_COLOR[alert.level] + '22', color: ALERT_COLOR[alert.level], borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>{alert.level}</span>
                  <span style={{ background: '#21262d', color: C.muted, borderRadius: 4, padding: '2px 8px', fontSize: 11 }}>{alert.crime_type}</span>
                </div>
                <div style={{ fontSize: 13, color: '#cdd3da', lineHeight: 1.5 }}>{alert.message}</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>
                  {new Date(alert.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const Loading = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#8b949e', flexDirection: 'column', gap: 12 }}>
    <div style={{ width: 36, height: 36, border: '3px solid #21262d', borderTopColor: '#388bfd', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <span style={{ fontSize: 14 }}>Loading AI intelligence…</span>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);
