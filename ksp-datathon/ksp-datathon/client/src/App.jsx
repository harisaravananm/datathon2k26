import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Map, Share2, Brain, ShieldAlert } from 'lucide-react';
import Dashboard    from './pages/Dashboard.jsx';
import Heatmap      from './pages/Heatmap.jsx';
import NetworkGraph from './pages/NetworkGraph.jsx';
import PredictiveAI from './pages/PredictiveAI.jsx';

const NAV = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard'        },
  { to: '/heatmap',    icon: Map,             label: 'Crime Heatmap'    },
  { to: '/network',    icon: Share2,          label: 'Network Analysis' },
  { to: '/predictive', icon: Brain,           label: 'Predictive AI'   },
];

const SB = {
  width: 220, background: '#0d1117',
  borderRight: '1px solid #21262d',
  display: 'flex', flexDirection: 'column',
  position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100,
};

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#0d1117' }}>

        {/* ── Sidebar ── */}
        <aside style={SB}>
          {/* Logo */}
          <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid #21262d' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: 'linear-gradient(135deg,#1f6feb,#388bfd)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <ShieldAlert size={20} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#e6edf3', lineHeight: 1.2 }}>KSP Crime</div>
                <div style={{ fontSize: 11, color: '#8b949e' }}>Intelligence Platform</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ padding: '12px 8px', flex: 1 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: '#8b949e', textTransform: 'uppercase', padding: '4px 8px 8px', letterSpacing: '0.08em' }}>
              Analytics
            </div>
            {NAV.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 6, marginBottom: 2,
                textDecoration: 'none', fontSize: 13, fontWeight: 500,
                transition: 'all 0.15s',
                background:  isActive ? '#1f6feb22' : 'transparent',
                color:       isActive ? '#388bfd'   : '#8b949e',
                borderLeft:  isActive ? '2px solid #388bfd' : '2px solid transparent',
              })}>
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div style={{ padding: '12px 16px', borderTop: '1px solid #21262d', fontSize: 11, color: '#8b949e' }}>
            <div style={{ fontWeight: 600, color: '#e6edf3' }}>KSP Datathon 2026</div>
            <div>SCRB · Zoho Catalyst</div>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main style={{ marginLeft: 220, flex: 1, minHeight: '100vh', overflow: 'auto' }}>
          <Routes>
            <Route path="/"            element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"   element={<Dashboard />}    />
            <Route path="/heatmap"     element={<Heatmap />}      />
            <Route path="/network"     element={<NetworkGraph />} />
            <Route path="/predictive"  element={<PredictiveAI />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
