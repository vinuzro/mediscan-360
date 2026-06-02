import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const icons = {
  dashboard: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  rooms: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>,
  admin: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  logout: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const roleColor = { ADMIN: '#ff3d6b', DOCTOR: '#00d4ff', TECHNICIAN: '#ffab00' }[user?.role] || '#8892a4';

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 60 : 220,
        minWidth: collapsed ? 60 : 220,
        background: 'var(--bg2)',
        borderRight: '1px solid var(--border)',
        display:'flex', flexDirection:'column',
        transition: 'width 0.2s, min-width 0.2s',
        overflow:'hidden',
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ padding: collapsed ? '20px 16px' : '20px 20px 16px', borderBottom:'1px solid var(--border)' }}>
          {!collapsed && (
            <div>
              <div style={{ fontFamily:'var(--font-head)', fontSize:16, fontWeight:800, color:'var(--accent)', letterSpacing:'0.02em' }}>
                MEDISCAN
              </div>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text2)', letterSpacing:'0.15em' }}>
                360° FACILITY INSPECTION
              </div>
            </div>
          )}
          {collapsed && <div style={{ fontFamily:'var(--font-head)', fontSize:14, fontWeight:800, color:'var(--accent)', textAlign:'center' }}>M</div>}
        </div>

        {/* Nav links */}
        <nav style={{ flex:1, padding:'12px 8px', display:'flex', flexDirection:'column', gap:4 }}>
          {[
            { to:'/', icon:'dashboard', label:'Dashboard' },
            { to:'/rooms', icon:'rooms', label:'Rooms' },
            ...(user?.role === 'ADMIN' ? [{ to:'/admin', icon:'admin', label:'Admin Panel' }] : []),
          ].map(({ to, icon, label }) => (
            <NavLink key={to} to={to} end={to==='/'} style={({ isActive }) => ({
              display:'flex', alignItems:'center', gap:10,
              padding: collapsed ? '10px 12px' : '10px 14px',
              borderRadius:'var(--radius)',
              color: isActive ? 'var(--accent)' : 'var(--text2)',
              background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
              border: isActive ? '1px solid rgba(0,212,255,0.15)' : '1px solid transparent',
              textDecoration:'none', fontSize:13,
              transition:'all 0.15s',
              whiteSpace:'nowrap',
              overflow:'hidden',
            })}>
              {icons[icon]}
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div style={{ padding:'12px 8px', borderTop:'1px solid var(--border)' }}>
          {!collapsed && (
            <div style={{ padding:'10px 14px', marginBottom:4 }}>
              <div style={{ fontSize:12, fontWeight:600, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {user?.fullName || user?.username}
              </div>
              <div style={{ fontSize:10, color: roleColor, fontWeight:500, letterSpacing:'0.1em', textTransform:'uppercase' }}>
                {user?.role}
              </div>
            </div>
          )}
          <button onClick={handleLogout} style={{
            display:'flex', alignItems:'center', gap:10,
            width:'100%', padding: collapsed ? '10px 12px' : '10px 14px',
            borderRadius:'var(--radius)',
            background:'transparent', color:'var(--text2)',
            fontSize:13, transition:'all 0.15s',
            '&:hover': { background: 'var(--crit-bg)', color:'var(--crit)' },
          }}
            onMouseEnter={e => { e.currentTarget.style.background='var(--crit-bg)'; e.currentTarget.style.color='var(--crit)'; }}
            onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--text2)'; }}
          >
            {icons.logout}
            {!collapsed && 'Sign out'}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)} style={{
          position:'absolute', left: collapsed ? 44 : 204, top:22,
          width:16, height:16, background:'var(--bg3)', border:'1px solid var(--border)',
          borderRadius:'50%', fontSize:8, color:'var(--text2)', display:'flex', alignItems:'center', justifyContent:'center',
          transition:'left 0.2s', zIndex:200,
        }}>
          {collapsed ? '›' : '‹'}
        </button>
      </aside>

      {/* Main content */}
      <main style={{ flex:1, overflow:'auto', position:'relative' }}>
        <Outlet />
      </main>
    </div>
  );
}
