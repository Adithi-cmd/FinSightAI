import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { FiHome, FiTrendingDown, FiTrendingUp, FiTarget, FiRepeat, FiPieChart, FiBarChart2, FiLogOut, FiMoon, FiSun, FiUser, FiMenu, FiX } from 'react-icons/fi';

const navItems = [
  { to:'/dashboard', icon:FiHome, label:'Dashboard' },
  { to:'/expenses', icon:FiTrendingDown, label:'Expenses' },
  { to:'/income', icon:FiTrendingUp, label:'Income' },
  { to:'/budget', icon:FiBarChart2, label:'Budget' },
  { to:'/goals', icon:FiTarget, label:'Savings Goals' },
  { to:'/subscriptions', icon:FiRepeat, label:'Subscriptions' },
  { to:'/analytics', icon:FiPieChart, label:'Analytics' },
  { to:'/insights', icon:FiBarChart2, label:'AI Insights' },
  { to:'/profile', icon:FiUser, label:'Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleLogout = () => { logout(); navigate('/login'); };

  const content = (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      <div style={{ padding:'24px 20px 16px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'1.1rem' }}>₹</div>
          <div><div style={{ fontWeight:700, fontSize:'0.95rem' }}>FinSightAI</div><div style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>Smart Finance</div></div>
        </div>
      </div>
      <nav style={{ flex:1, padding:'12px', overflowY:'auto' }}>
        {navItems.map(({ to, icon:Icon, label }) => (
          <NavLink key={to} to={to} onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:8, marginBottom:2, textDecoration:'none', fontSize:'0.875rem', fontWeight: isActive ? 600 : 400, background: isActive ? 'var(--accent-light)' : 'transparent', color: isActive ? 'var(--accent)' : 'var(--text-secondary)', transition:'all 0.15s' })}>
            <Icon size={16} />{label}
          </NavLink>
        ))}
      </nav>
      <div style={{ padding:12, borderTop:'1px solid var(--border)' }}>
        <div style={{ padding:'8px 12px', fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:4 }}>👤 {user?.name}</div>
        <button onClick={toggleTheme} className="btn btn-secondary" style={{ width:'100%', justifyContent:'flex-start', marginBottom:4 }}>
          {theme === 'dark' ? <FiSun size={16} /> : <FiMoon size={16} />}{theme === 'dark' ? ' Light Mode' : ' Dark Mode'}
        </button>
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width:'100%', justifyContent:'flex-start', color:'var(--red)' }}>
          <FiLogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside style={{ width:'var(--sidebar-width)', position:'fixed', left:0, top:0, bottom:0, background:'var(--bg-card)', borderRight:'1px solid var(--border)', zIndex:100, display:'flex', flexDirection:'column' }} className="sidebar-desktop">{content}</aside>
      <button onClick={() => setMobileOpen(!mobileOpen)} className="btn btn-secondary btn-icon" style={{ position:'fixed', top:16, left:16, zIndex:200, display:'none' }} id="mob-btn">{mobileOpen ? <FiX size={20}/> : <FiMenu size={20}/>}</button>
      {mobileOpen && <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:150 }} onClick={() => setMobileOpen(false)} />}
      <aside style={{ width:'var(--sidebar-width)', position:'fixed', left: mobileOpen ? 0 : -300, top:0, bottom:0, background:'var(--bg-card)', borderRight:'1px solid var(--border)', zIndex:200, transition:'left 0.3s', display:'none', flexDirection:'column' }} className="sidebar-mobile">{content}</aside>
      <style>{`@media(max-width:768px){.sidebar-desktop{display:none!important}.sidebar-mobile{display:flex!important}#mob-btn{display:flex!important}}`}</style>
    </>
  );
}
