import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { roomsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const ROOM_ICONS = { ICU:'🏥', Imaging:'🔬', OR:'⚕️', Laboratory:'🧪', default:'🏢' };

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    roomsAPI.getAll()
      .then(res => setRooms(res.data))
      .catch(() => setRooms([
        { id:1, name:'ICU Ward A', description:'Intensive Care Unit - Wing A', roomType:'ICU', department:'Critical Care', floor:'2', building:'Main' },
        { id:2, name:'MRI Suite 1', description:'MRI Scanning Room with 3T Machine', roomType:'Imaging', department:'Radiology', floor:'1', building:'Annex' },
        { id:3, name:'Operating Room 3', description:'General Surgery OR - Fully Equipped', roomType:'OR', department:'Surgery', floor:'3', building:'Main' },
        { id:4, name:'Pathology Lab', description:'Clinical Pathology & Sample Analysis', roomType:'Laboratory', department:'Pathology', floor:'B1', building:'Main' },
      ]))
      .finally(() => setLoading(false));
  }, []);

  const departments = ['All', ...new Set(rooms.map(r => r.department).filter(Boolean))];
  const filtered = rooms.filter(r =>
    (filterDept === 'All' || r.department === filterDept) &&
    (r.name.toLowerCase().includes(search.toLowerCase()) || (r.department || '').toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ padding:32, maxWidth:1200, margin:'0 auto' }} className="animate-in">
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:28, fontWeight:800, marginBottom:4 }}>Facilities</h1>
        <p style={{ color:'var(--text2)', fontSize:13 }}>
          Select a room to open the 360° inspection viewer.
        </p>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search rooms..." style={{ maxWidth:260 }}
        />
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {departments.map(dept => (
            <button key={dept} onClick={() => setFilterDept(dept)} style={{
              padding:'7px 16px', borderRadius:20,
              background: filterDept === dept ? 'var(--accent)' : 'var(--bg3)',
              color: filterDept === dept ? '#000' : 'var(--text2)',
              border: filterDept === dept ? '1px solid var(--accent)' : '1px solid var(--border)',
              fontSize:12, fontFamily:'var(--font-mono)', transition:'all 0.15s',
            }}>
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Room grid */}
      {loading ? (
        <div style={{ textAlign:'center', color:'var(--text2)', padding:60 }}>Loading facilities...</div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:16 }}>
          {filtered.map(room => (
            <div key={room.id}
              onClick={() => navigate(`/rooms/${room.id}`)}
              style={{
                background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12,
                padding:24, cursor:'pointer', transition:'all 0.2s',
                position:'relative', overflow:'hidden',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--accent)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,212,255,0.1)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {/* BG decoration */}
              <div style={{
                position:'absolute', right:-10, top:-10, fontSize:80, opacity:0.05,
                lineHeight:1, userSelect:'none',
              }}>
                {ROOM_ICONS[room.roomType] || ROOM_ICONS.default}
              </div>

              <div style={{ fontSize:32, marginBottom:12 }}>
                {ROOM_ICONS[room.roomType] || ROOM_ICONS.default}
              </div>

              <h3 style={{ fontFamily:'var(--font-head)', fontSize:16, fontWeight:700, marginBottom:6 }}>
                {room.name}
              </h3>
              <p style={{ fontSize:12, color:'var(--text2)', marginBottom:16, lineHeight:1.5 }}>
                {room.description || 'No description available.'}
              </p>

              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {room.department && (
                  <span style={{ fontSize:11, color:'var(--accent)', padding:'2px 8px', background:'rgba(0,212,255,0.08)', borderRadius:20, border:'1px solid rgba(0,212,255,0.15)' }}>
                    {room.department}
                  </span>
                )}
                {room.floor && (
                  <span style={{ fontSize:11, color:'var(--text2)', padding:'2px 8px', background:'var(--bg3)', borderRadius:20, border:'1px solid var(--border)' }}>
                    Floor {room.floor}
                  </span>
                )}
                {room.building && (
                  <span style={{ fontSize:11, color:'var(--text2)', padding:'2px 8px', background:'var(--bg3)', borderRadius:20, border:'1px solid var(--border)' }}>
                    {room.building} Bldg
                  </span>
                )}
              </div>

              <div style={{ marginTop:20, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:11, color:'var(--text2)' }}>Click to inspect →</span>
                <div style={{
                  width:32, height:32, borderRadius:8,
                  background:'rgba(0,212,255,0.08)', border:'1px solid rgba(0,212,255,0.15)',
                  display:'flex', alignItems:'center', justifyContent:'center', color:'var(--accent)',
                }}>
                  ↗
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div style={{ textAlign:'center', padding:60, color:'var(--text2)' }}>
          No rooms match your search.
        </div>
      )}
    </div>
  );
}
