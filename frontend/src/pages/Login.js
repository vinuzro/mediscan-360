import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (u, p) => { setUsername(u); setPassword(p); };

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'var(--bg)',
      backgroundImage:'radial-gradient(ellipse at 20% 50%, rgba(0,212,255,0.04) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(0,152,184,0.04) 0%, transparent 50%)',
    }}>
      {/* Grid lines */}
      <div style={{
        position:'fixed', inset:0, pointerEvents:'none',
        backgroundImage:'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize:'48px 48px', opacity:0.3,
      }}/>

      <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:420, padding:'0 20px' }} className="animate-in">
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{
            display:'inline-flex', alignItems:'center', justifyContent:'center',
            width:56, height:56, borderRadius:12,
            background:'rgba(0,212,255,0.1)', border:'1px solid rgba(0,212,255,0.2)',
            marginBottom:16,
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="12" r="3"/>
              <line x1="12" y1="2" x2="12" y2="6"/>
              <line x1="12" y1="18" x2="12" y2="22"/>
              <line x1="2" y1="12" x2="6" y2="12"/>
              <line x1="18" y1="12" x2="22" y2="12"/>
            </svg>
          </div>
          <h1 style={{ fontFamily:'var(--font-head)', fontSize:24, fontWeight:800, color:'var(--text)' }}>
            MEDISCAN <span style={{ color:'var(--accent)' }}>360</span>
          </h1>
          <p style={{ color:'var(--text2)', fontSize:12, marginTop:4, letterSpacing:'0.08em' }}>
            HOSPITAL FACILITY INSPECTION PLATFORM
          </p>
        </div>

        {/* Card */}
        <div style={{
          background:'var(--bg2)', border:'1px solid var(--border)',
          borderRadius:12, padding:32,
          boxShadow:'0 20px 60px rgba(0,0,0,0.4)',
        }}>
          <h2 style={{ fontFamily:'var(--font-head)', fontSize:18, marginBottom:24 }}>Sign In</h2>

          {error && (
            <div style={{
              background:'var(--crit-bg)', border:'1px solid rgba(255,61,107,0.2)',
              borderRadius:'var(--radius)', padding:'10px 14px', marginBottom:16,
              color:'var(--crit)', fontSize:12,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--text2)', marginBottom:6, letterSpacing:'0.08em', textTransform:'uppercase' }}>
                Username
              </label>
              <input
                value={username} onChange={e => setUsername(e.target.value)}
                placeholder="Enter username" required
              />
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, color:'var(--text2)', marginBottom:6, letterSpacing:'0.08em', textTransform:'uppercase' }}>
                Password
              </label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Enter password" required
              />
            </div>

            <button type="submit" disabled={loading} style={{
              marginTop:8, padding:'12px 24px',
              background: loading ? 'var(--bg3)' : 'var(--accent)',
              color: loading ? 'var(--text2)' : '#000',
              borderRadius:'var(--radius)', fontWeight:600, fontSize:13,
              fontFamily:'var(--font-head)', letterSpacing:'0.04em',
              transition:'all 0.2s',
            }}>
              {loading ? 'Authenticating...' : 'Sign In →'}
            </button>
          </form>
        </div>

        {/* Demo credentials */}
        <div style={{
          marginTop:20, background:'var(--bg2)', border:'1px solid var(--border)',
          borderRadius:12, padding:20,
        }}>
          <p style={{ fontSize:11, color:'var(--text2)', marginBottom:12, textTransform:'uppercase', letterSpacing:'0.08em' }}>
            Demo Credentials
          </p>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {[
              { label:'Admin', u:'admin', p:'admin123', color:'var(--crit)' },
              { label:'Doctor', u:'doctor', p:'doctor123', color:'var(--accent)' },
              { label:'Technician', u:'technician', p:'tech123', color:'var(--warn)' },
            ].map(({ label, u, p, color }) => (
              <button key={u} onClick={() => quickLogin(u, p)} style={{
                display:'flex', justifyContent:'space-between', alignItems:'center',
                padding:'8px 12px', background:'var(--bg3)',
                border:'1px solid var(--border)', borderRadius:'var(--radius)',
                color:'var(--text)', fontSize:12, transition:'border-color 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = color}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <span style={{ color, fontWeight:500 }}>{label}</span>
                <span style={{ color:'var(--text2)', fontFamily:'var(--font-mono)' }}>{u} / {p}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
