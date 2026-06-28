import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { FiMoon, FiSun, FiBell } from 'react-icons/fi';

const TITLES = { '/dashboard':'Dashboard', '/expenses':'Expenses', '/income':'Income', '/budget':'Budget Planner', '/goals':'Savings Goals', '/subscriptions':'Subscriptions', '/analytics':'Analytics', '/insights':'AI Insights', '/profile':'Profile' };

export default function Navbar() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <header style={{ position:'sticky', top:0, zIndex:50, background:'var(--bg-card)', borderBottom:'1px solid var(--border)', padding:'0 24px', height:64, display:'flex', alignItems:'center', justifyContent:'space-between', boxShadow:'var(--shadow-sm)' }}>
      <div>
        <h2 style={{ fontSize:'1.125rem', fontWeight:700 }}>{TITLES[location.pathname] || 'FinSightAI'}</h2>
        <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginTop:1 }}>{new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <button onClick={toggleTheme} className="btn btn-secondary btn-icon">{theme === 'dark' ? <FiSun size={16} /> : <FiMoon size={16} />}</button>
        <button className="btn btn-secondary btn-icon"><FiBell size={16} /></button>
        <div style={{ width:36, height:36, borderRadius:'50%', background:'var(--accent)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.875rem' }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
