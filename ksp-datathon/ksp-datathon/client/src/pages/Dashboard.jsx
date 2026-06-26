import { useEffect, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts';
import { Shield, CheckCircle, AlertTriangle, TrendingUp, Users, MapPin } from 'lucide-react';
import { fetchDashboard } from '../api/client.js';

const C = { bg: '#0d1117', card: '#161b22', border: '#21262d', blue: '#388bfd', green: '#3fb950', red: '#f85149', amber: '#d29922', text: '#e6edf3', muted: '#8b949e' };
const CHART_COLORS = ['#388bfd','#f78166','#3fb950','#d29922','#bc8cff','#56d364','#ff7b72','#79c0ff','#ffa657','#f2cc60'];

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '18px 20px', display: 'flex', gap: 14, alignItems: 'center' }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 11, color: C.muted, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: C.text, lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{sub}</div>}
      </div>
    </div>
  );
}

function PageHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, color: C.text }}>{title}</h1>
      <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{subtitle}</p>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1c2128', border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ color: C.muted, marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, display: 'flex', gap: 8 }}>
          <span>{p.name}:</span><strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (!data)   return <Error />;

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1280 }}>
      <PageHeader
        title="Crime Intelligence Dashboard"
        subtitle="State-wide overview — Karnataka State Police · SCRB"
      />

      {/* ── KPI Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon={Shield}        label="Total Crimes"       value={data.totalCrimes.toLocaleString('en-IN')} color={C.blue}  sub="All recorded FIRs" />
        <StatCard icon={CheckCircle}   label="Cases Solved"       value={`${data.solveRate}%`}                     color={C.green} sub={`${data.solvedCases.toLocaleString('en-IN')} cases`} />
        <StatCard icon={AlertTriangle} label="Active Alerts"      value={data.activeAlerts}                        color={C.amber} sub="Spike detections" />
        <StatCard icon={MapPin}        label="High-Risk Districts" value={data.highRiskDistricts}                   color={C.red}   sub="Risk score ≥ 65" />
        <StatCard icon={Users}         label="Repeat Offenders"   value={data.repeatOffenders}                     color="#bc8cff" sub="Multi-incident" />
        <StatCard icon={TrendingUp}    label="Districts Tracked"  value={20}                                       color="#56d364" sub="Full Karnataka" />
      </div>

      {/* ── Charts row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Monthly trend */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '20px 20px 12px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 16 }}>Monthly Crime Trend (12 months)</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.monthlyTrend} margin={{ top: 4, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="month" tick={{ fill: C.muted, fontSize: 11 }} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: C.muted }} />
              <Line type="monotone" dataKey="total"  name="Total"  stroke={C.blue}  strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="solved" name="Solved" stroke={C.green} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Crime by type */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '20px 20px 12px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 16 }}>Crimes by Type</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.crimesByType} layout="vertical" margin={{ top: 0, right: 10, left: 70, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
              <XAxis type="number" tick={{ fill: C.muted, fontSize: 11 }} />
              <YAxis type="category" dataKey="type" tick={{ fill: C.muted, fontSize: 11 }} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Count" radius={[0, 4, 4, 0]}>
                {data.crimesByType.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Top districts table ── */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: '20px 20px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 14 }}>Top 10 Districts by Crime Count</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              {['#','District','Crime Count','Share','Bar'].map(h => (
                <th key={h} style={{ textAlign: h === 'Bar' || h === '#' ? 'center' : 'left', padding: '8px 12px', color: C.muted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.topDistricts.map((d, i) => {
              const max = data.topDistricts[0].count;
              const pct = Math.round((d.count / data.totalCrimes) * 100);
              return (
                <tr key={d.district} style={{ borderBottom: `1px solid ${C.border}22` }}>
                  <td style={{ padding: '10px 12px', color: C.muted, textAlign: 'center', fontWeight: 600 }}>{i + 1}</td>
                  <td style={{ padding: '10px 12px', color: C.text, fontWeight: 500 }}>{d.district}</td>
                  <td style={{ padding: '10px 12px', color: C.blue, fontWeight: 600 }}>{d.count.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '10px 12px', color: C.muted }}>{pct}%</td>
                  <td style={{ padding: '10px 12px', width: 160 }}>
                    <div style={{ height: 8, background: C.border, borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(d.count / max) * 100}%`, background: CHART_COLORS[i % CHART_COLORS.length], borderRadius: 4, transition: 'width 0.6s ease' }} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Loading = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#8b949e', flexDirection: 'column', gap: 12 }}>
    <div style={{ width: 36, height: 36, border: '3px solid #21262d', borderTopColor: '#388bfd', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <span style={{ fontSize: 14 }}>Loading dashboard…</span>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);
const Error = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#f85149', fontSize: 14 }}>
    Failed to load dashboard. Is the API running?
  </div>
);
