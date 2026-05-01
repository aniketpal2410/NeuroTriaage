import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import PatientIntake from './pages/PatientIntake';
import Chatbot from './pages/Chatbot';
import Dashboard from './pages/Dashboard';

function Nav() {
  const loc = useLocation();
  const links = [
    { to: '/', label: 'Patient Intake' },
    { to: '/dashboard', label: 'Triage Dashboard' },
  ];
  return (
    <nav style={{
      background: 'rgba(10,14,26,0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #1e2d45',
      padding: '0 32px',
      display: 'flex',
      alignItems: 'center',
      height: '60px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      gap: '32px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: 'auto' }}>
        <div style={{
          width: 32, height: 32, borderRadius: '8px',
          background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '14px', fontWeight: '700', color: 'white'
        }}>N</div>
        <span style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>NeuroTriage</span>
        <span style={{ fontSize: '0.7rem', color: '#00d4ff', fontFamily: 'var(--mono)', marginLeft: 4 }}>AI</span>
      </div>
      {links.map(l => (
        <Link key={l.to} to={l.to} style={{
          color: loc.pathname === l.to ? '#00d4ff' : '#64748b',
          textDecoration: 'none',
          fontSize: '0.875rem',
          fontWeight: 600,
          borderBottom: loc.pathname === l.to ? '2px solid #00d4ff' : '2px solid transparent',
          paddingBottom: '4px',
          transition: 'all 0.2s'
        }}>{l.label}</Link>
      ))}
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<PatientIntake />} />
        <Route path="/chat" element={<Chatbot />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}