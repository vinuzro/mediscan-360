import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { hotspotsAPI, annotationsAPI, roomsAPI, visitsAPI } from '../services/api';

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div style={{
      background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12,
      padding:'20px 24px', position:'relative', overflow:'hidden',
    }}>
      <div style={{
        position:'absolute', right:16, top:16, opacity:0.12, fontSize:40,
        color: color || 'var(--accent)',
      }}>{icon}</div>
      <div style={{ fontSize:11, color:'var(--text2)', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:8 }}>{label}</div>
      <div style={{ fontFamily:'var(--font-head)', fontSize:36, fontWeight:800, color: color || 'var(--text)' }}>{value}</div>
      {sub && <div style={{ fontSize:11, color:'var(--text2)', marginTop:4 }}>{sub}</div>}
    </div>
  );
}

function AlertRow({ hotspot }) {
  const navigate = useNavigate();
  const statusColor = hotspot.status === 'CRITICAL' ? 'var(--crit)' : 'var(--warn)';
  const statusBg = hotspot.status === 'CRITICAL' ? 'var(--crit-bg)' : 'var(--warn-bg)';
  return (
    <div
      onClick={() => navigate(`/rooms/${hotspot.room?.id || 1}`)}
      style={{
        display:'flex', alignItems:'center', gap:12, padding:'12px 16px',
        background:'var(--bg3)', border:`1px solid ${hotspot.status === 'CRITICAL' ? 'rgba(255,61,107,0.2)' : 'rgba(255,171,0,0.2)'}`,
        borderRadius:'var(--radius)', cursor:'pointer', transition:'all 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = statusBg}
      onMouseLeave={e => e.currentTarget.style.background = 'var(--bg3)'}
    >
      <div style={{
        width:8, height:8, borderRadius:'50%', background: statusColor, flexShrink:0,
        boxShadow: `0 0 6px ${statusColor}`,
        animation: hotspot.status === 'CRITICAL' ? 'pulse 1.5s infinite' : 'none',
      }}/>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:13, fontWeight:500, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {hotspot.title}
        </div>
        <div style={{ fontSize:11, color:'var(--text2)' }}>{hotspot.equipmentType || 'Equipment'}</div>
      </div>
      <span className={`badge badge-${hotspot.status === 'CRITICAL' ? 'crit' : 'warn'}`}>
        {hotspot.status?.replace('_', ' ')}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total:0, critical:0, needsAttention:0, ok:0 });
  const [annoStats, setAnnoStats] = useState({ total:0, unresolved:0 });
  const [rooms, setRooms] = useState([]);
  const [criticalHotspots, setCriticalHotspots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      hotspotsAPI.getStats(),
      annotationsAPI.getStats(),
      roomsAPI.getAll(),
      hotspotsAPI.getCritical(),
    ]).then(([hs, as, rs, ch]) => {
      setStats(hs.data);
      setAnnoStats(as.data);
      setRooms(rs.data);
      setCriticalHotspots(ch.data);
    }).catch(() => {
      // Use mock data if backend not connected
      setStats({ total:12, critical:2, needsAttention:3, ok:7 });
      setAnnoStats({ total:8, unresolved:5 });
      setRooms([
        { id:1, name:'ICU Ward A', department:'Critical Care', roomType:'ICU' },
        { id:2, name:'MRI Suite 1', department:'Radiology', roomType:'Imaging' },
        { id:3, name:'Operating Room 3', department:'Surgery', roomType:'OR' },
        { id:4, name:'Pathology Lab', department:'Pathology', roomType:'Laboratory' },
      ]);
      setCriticalHotspots([
        { id:1, title:'Ventilator Unit #3', status:'CRITICAL', equipmentType:'Ventilator', room:{id:1} },
        { id:2, title:'Surgical Light Array', status:'CRITICAL', equipmentType:'Lighting', room:{id:3} },
        { id:3, title:'IV Infusion Pump', status:'NEEDS_ATTENTION', equipmentType:'IV Pump', room:{id:1} },
        { id:4, title:'Gradient Coil', status:'NEEDS_ATTENTION', equipmentType:'MRI Component', room:{id:2} },
      ]);
    }).finally(() => setLoading(false));
  }, []);

  const roleColor = { ADMIN: 'var(--crit)', DOCTOR: 'var(--accent)', TECHNICIAN: 'var(--warn)' }[user?.role];

  return (
    <div style={{ padding:32, maxWidth:1200, margin:'0 auto' }} className="animate-in">
      {/* Header */}
      <div style={{ marginBottom:32 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <h1 style={{ fontSize:28, fontWeight:800, color:'var(--text)', marginBottom:4 }}>
              Dashboard
            </h1>
            <p style={{ color:'var(--text2)', fontSize:13 }}>
              Welcome back, <span style={{ color: roleColor }}>{user?.fullName || user?.username}</span>
              <span style={{ marginLeft:8, fontSize:11, padding:'2px 8px', background:'var(--bg3)', borderRadius:20, border:'1px solid var(--border)', color: roleColor }}>
                {user?.role}
              </span>
            </p>
          </div>
          <div style={{ fontSize:11, color:'var(--text2)', textAlign:'right' }}>
            <div>{new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</div>
            <div style={{ color:'var(--accent)' }}>MediScan 360 — Live</div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:16, marginBottom:32 }}>
        <StatCard label="Total Hotspots" value={stats.total} sub="Across all rooms" color="var(--accent)" icon="⊕" />
        <StatCard label="Critical" value={stats.critical} sub="Immediate action required" color="var(--crit)" icon="⚠" />
        <StatCard label="Needs Attention" value={stats.needsAttention} sub="Schedule soon" color="var(--warn)" icon="◑" />
        <StatCard label="Operational" value={stats.ok} sub="Within normal params" color="var(--ok)" icon="✓" />
        <StatCard label="Open Alerts" value={annoStats.unresolved} sub={`of ${annoStats.total} total`} color="var(--warn)" icon="✎" />
        <StatCard label="Facilities" value={rooms.length} sub="Active rooms" color="var(--accent)" icon="⬡" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
        {/* Critical Alerts */}
        <div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <h2 style={{ fontSize:16, fontWeight:700 }}>Active Alerts</h2>
            <span style={{ fontSize:11, color:'var(--crit)', padding:'2px 8px', background:'var(--crit-bg)', borderRadius:20, border:'1px solid rgba(255,61,107,0.2)' }}>
              {criticalHotspots.length} flagged
            </span>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {loading ? (
              <div style={{ color:'var(--text2)', fontSize:12, padding:16, textAlign:'center' }}>Loading alerts...</div>
            ) : criticalHotspots.length === 0 ? (
              <div style={{ color:'var(--ok)', fontSize:12, padding:16, textAlign:'center', background:'var(--ok-bg)', borderRadius:'var(--radius)', border:'1px solid rgba(0,230,118,0.2)' }}>
                ✓ No active alerts — all systems nominal
              </div>
            ) : (
              criticalHotspots.map(h => <AlertRow key={h.id} hotspot={h} />)
            )}
          </div>
        </div>

        {/* Rooms */}
        <div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <h2 style={{ fontSize:16, fontWeight:700 }}>Facilities</h2>
            <button onClick={() => navigate('/rooms')} style={{
              fontSize:11, color:'var(--accent)', background:'transparent',
              padding:'2px 8px',
            }}>View all →</button>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {rooms.slice(0, 6).map(room => (
              <div key={room.id}
                onClick={() => navigate(`/rooms/${room.id}`)}
                style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'12px 16px', background:'var(--bg3)',
                  border:'1px solid var(--border)', borderRadius:'var(--radius)',
                  cursor:'pointer', transition:'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.background='rgba(0,212,255,0.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.background='var(--bg3)'; }}
              >
                <div>
                  <div style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{room.name}</div>
                  <div style={{ fontSize:11, color:'var(--text2)' }}>{room.department}</div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ fontSize:10, color:'var(--text2)', padding:'2px 8px', background:'var(--bg2)', borderRadius:20 }}>
                    {room.roomType}
                  </span>
                  <span style={{ color:'var(--accent)', fontSize:16 }}>›</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
