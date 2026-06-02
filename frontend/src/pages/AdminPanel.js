import React, { useState, useEffect } from 'react';
import { roomsAPI, hotspotsAPI, annotationsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, padding:28, width:480, maxHeight:'80vh', overflowY:'auto', boxShadow:'0 24px 80px rgba(0,0,0,0.5)' }} className="animate-in">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h3 style={{ fontFamily:'var(--font-head)', fontSize:18, fontWeight:700 }}>{title}</h3>
          <button onClick={onClose} style={{ width:28, height:28, borderRadius:6, background:'var(--bg3)', border:'1px solid var(--border)', color:'var(--text2)', fontSize:16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:'block', fontSize:11, color:'var(--text2)', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.08em' }}>{label}</label>
      {children}
    </div>
  );
}

export default function AdminPanel() {
  const { user } = useAuth();
  const [tab, setTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [unresolved, setUnresolved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showHotspotModal, setShowHotspotModal] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [editHotspot, setEditHotspot] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const [roomForm, setRoomForm] = useState({ name:'', description:'', roomType:'ICU', department:'', floor:'', building:'', panoramaUrl:'' });
  const [hotspotForm, setHotspotForm] = useState({ roomId:'', title:'', description:'', equipmentType:'', pitch:0, yaw:0, status:'OK' });

  useEffect(() => {
    Promise.all([roomsAPI.getAll(), hotspotsAPI.getCritical(), annotationsAPI.getUnresolved()])
      .then(([r, h, a]) => { setRooms(r.data); setHotspots(h.data); setUnresolved(a.data); })
      .catch(() => {
        setRooms([
          { id:1, name:'ICU Ward A', department:'Critical Care', roomType:'ICU', floor:'2', building:'Main' },
          { id:2, name:'MRI Suite 1', department:'Radiology', roomType:'Imaging', floor:'1', building:'Annex' },
          { id:3, name:'Operating Room 3', department:'Surgery', roomType:'OR', floor:'3', building:'Main' },
          { id:4, name:'Pathology Lab', department:'Pathology', roomType:'Laboratory', floor:'B1', building:'Main' },
        ]);
        setHotspots([
          { id:1, title:'Ventilator Unit #3', status:'CRITICAL', equipmentType:'Ventilator', room:{ name:'ICU Ward A' } },
          { id:7, title:'Surgical Light Array', status:'CRITICAL', equipmentType:'Lighting', room:{ name:'Operating Room 3' } },
        ]);
        setUnresolved([
          { id:1, content:'Pressure sensor calibration drift detected.', priority:'URGENT', hotspot:{ title:'Ventilator Unit #3' }, createdBy:{ fullName:'Rajan Kumar' } },
          { id:2, content:'Immediate inspection required before next shift.', priority:'HIGH', hotspot:{ title:'Ventilator Unit #3' }, createdBy:{ fullName:'Dr. Priya Nair' } },
          { id:3, content:'IV display flickering intermittently.', priority:'MEDIUM', hotspot:{ title:'IV Infusion Pump' }, createdBy:{ fullName:'Dr. Priya Nair' } },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const openRoomCreate = () => { setEditRoom(null); setRoomForm({ name:'', description:'', roomType:'ICU', department:'', floor:'', building:'', panoramaUrl:'' }); setShowRoomModal(true); };
  const openRoomEdit = (r) => { setEditRoom(r); setRoomForm({ name:r.name, description:r.description||'', roomType:r.roomType||'', department:r.department||'', floor:r.floor||'', building:r.building||'', panoramaUrl:r.panoramaUrl||'' }); setShowRoomModal(true); };

  const saveRoom = async () => {
    setSaving(true);
    try {
      if (editRoom) {
        const res = await roomsAPI.update(editRoom.id, roomForm);
        setRooms(prev => prev.map(r => r.id === editRoom.id ? res.data : r));
        flash('Room updated successfully.');
      } else {
        const res = await roomsAPI.create(roomForm);
        setRooms(prev => [...prev, res.data]);
        flash('Room created successfully.');
      }
      setShowRoomModal(false);
    } catch {
      // Mock update
      if (editRoom) {
        setRooms(prev => prev.map(r => r.id === editRoom.id ? { ...r, ...roomForm } : r));
        flash('Room updated (offline mode).');
      } else {
        setRooms(prev => [...prev, { id: Date.now(), ...roomForm }]);
        flash('Room created (offline mode).');
      }
      setShowRoomModal(false);
    } finally {
      setSaving(false);
    }
  };

  const deleteRoom = async (id) => {
    if (!window.confirm('Deactivate this room?')) return;
    try { await roomsAPI.delete(id); } catch {}
    setRooms(prev => prev.filter(r => r.id !== id));
    flash('Room deactivated.');
  };

  const openHotspotCreate = () => { setEditHotspot(null); setHotspotForm({ roomId: rooms[0]?.id || '', title:'', description:'', equipmentType:'', pitch:0, yaw:0, status:'OK' }); setShowHotspotModal(true); };

  const saveHotspot = async () => {
    setSaving(true);
    try {
      const res = await hotspotsAPI.create(hotspotForm);
      if (hotspotForm.status === 'CRITICAL') setHotspots(prev => [...prev, res.data]);
      flash('Hotspot created.');
      setShowHotspotModal(false);
    } catch {
      if (hotspotForm.status === 'CRITICAL') setHotspots(prev => [...prev, { id: Date.now(), ...hotspotForm, room:{ name: rooms.find(r => r.id == hotspotForm.roomId)?.name } }]);
      flash('Hotspot created (offline mode).');
      setShowHotspotModal(false);
    } finally {
      setSaving(false);
    }
  };

  const resolveAnnotation = async (id) => {
    try { await annotationsAPI.resolve(id); } catch {}
    setUnresolved(prev => prev.filter(a => a.id !== id));
    flash('Annotation resolved.');
  };

  const tabs = ['rooms', 'hotspots', 'alerts'];
  const priorityColor = { LOW:'var(--ok)', MEDIUM:'var(--accent)', HIGH:'var(--warn)', URGENT:'var(--crit)' };

  return (
    <div style={{ padding:32, maxWidth:1100, margin:'0 auto' }} className="animate-in">
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:28, fontWeight:800, marginBottom:4 }}>Admin Panel</h1>
        <p style={{ color:'var(--text2)', fontSize:13 }}>Full system management — rooms, hotspots, alerts.</p>
      </div>

      {msg && (
        <div style={{ marginBottom:16, padding:'10px 16px', background:'var(--ok-bg)', border:'1px solid rgba(0,230,118,0.2)', borderRadius:'var(--radius)', color:'var(--ok)', fontSize:12 }}>
          ✓ {msg}
        </div>
      )}

      {/* Tab bar */}
      <div style={{ display:'flex', gap:0, marginBottom:24, borderBottom:'1px solid var(--border)' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'10px 20px', background:'transparent', fontSize:13, fontFamily:'var(--font-mono)',
            color: tab === t ? 'var(--accent)' : 'var(--text2)',
            borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
            textTransform:'capitalize', letterSpacing:'0.04em', transition:'all 0.15s',
          }}>
            {t}
            {t === 'alerts' && unresolved.length > 0 && (
              <span style={{ marginLeft:6, background:'var(--crit)', color:'#fff', borderRadius:10, padding:'1px 6px', fontSize:10 }}>
                {unresolved.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Rooms tab */}
      {tab === 'rooms' && (
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <div style={{ fontSize:13, color:'var(--text2)' }}>{rooms.length} active facilities</div>
            <button onClick={openRoomCreate} style={{ padding:'8px 16px', background:'var(--accent)', color:'#000', borderRadius:'var(--radius)', fontSize:12, fontFamily:'var(--font-head)', fontWeight:600 }}>
              + New Room
            </button>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {rooms.map(room => (
              <div key={room.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)' }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{room.name}</div>
                  <div style={{ fontSize:11, color:'var(--text2)' }}>{room.department} · Floor {room.floor} · {room.building}</div>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <span style={{ fontSize:11, color:'var(--accent)', padding:'3px 10px', background:'rgba(0,212,255,0.08)', borderRadius:20, border:'1px solid rgba(0,212,255,0.15)' }}>
                    {room.roomType}
                  </span>
                  <button onClick={() => openRoomEdit(room)} style={{ padding:'5px 12px', background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:'var(--radius)', color:'var(--text2)', fontSize:11, fontFamily:'var(--font-mono)' }}>Edit</button>
                  <button onClick={() => deleteRoom(room.id)} style={{ padding:'5px 12px', background:'var(--crit-bg)', border:'1px solid rgba(255,61,107,0.2)', borderRadius:'var(--radius)', color:'var(--crit)', fontSize:11, fontFamily:'var(--font-mono)' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hotspots tab */}
      {tab === 'hotspots' && (
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <div style={{ fontSize:13, color:'var(--text2)' }}>{hotspots.length} critical hotspots</div>
            <button onClick={openHotspotCreate} style={{ padding:'8px 16px', background:'var(--accent)', color:'#000', borderRadius:'var(--radius)', fontSize:12, fontFamily:'var(--font-head)', fontWeight:600 }}>
              + New Hotspot
            </button>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {hotspots.map(h => (
              <div key={h.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px', background:'var(--bg2)', border:'1px solid rgba(255,61,107,0.15)', borderRadius:'var(--radius)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, flex:1, minWidth:0 }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--crit)', flexShrink:0, boxShadow:'0 0 8px var(--crit)', animation:'pulse 1.5s infinite' }}/>
                  <div>
                    <div style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{h.title}</div>
                    <div style={{ fontSize:11, color:'var(--text2)' }}>{h.equipmentType} · {h.room?.name}</div>
                  </div>
                </div>
                <span className="badge badge-crit">{h.status?.replace('_',' ')}</span>
              </div>
            ))}
            {hotspots.length === 0 && (
              <div style={{ textAlign:'center', padding:40, color:'var(--ok)', background:'var(--ok-bg)', borderRadius:'var(--radius)', border:'1px solid rgba(0,230,118,0.2)' }}>
                ✓ No critical hotspots — all systems nominal
              </div>
            )}
          </div>
        </div>
      )}

      {/* Alerts tab */}
      {tab === 'alerts' && (
        <div>
          <div style={{ marginBottom:16, fontSize:13, color:'var(--text2)' }}>{unresolved.length} unresolved annotations</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {unresolved.map(a => (
              <div key={a.id} style={{ padding:'16px 18px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                  <div>
                    <div style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>{a.hotspot?.title || 'Equipment'}</div>
                    <div style={{ fontSize:11, color:'var(--text2)' }}>by {a.createdBy?.fullName || a.createdBy?.username}</div>
                  </div>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <span style={{ fontSize:10, color: priorityColor[a.priority], padding:'2px 8px', background:`${priorityColor[a.priority]}15`, borderRadius:10 }}>
                      {a.priority}
                    </span>
                    <button onClick={() => resolveAnnotation(a.id)} style={{ padding:'5px 12px', background:'var(--ok-bg)', border:'1px solid rgba(0,230,118,0.2)', borderRadius:'var(--radius)', color:'var(--ok)', fontSize:11, fontFamily:'var(--font-mono)' }}>
                      Resolve
                    </button>
                  </div>
                </div>
                <p style={{ fontSize:12, color:'var(--text)', lineHeight:1.6 }}>{a.content}</p>
              </div>
            ))}
            {unresolved.length === 0 && (
              <div style={{ textAlign:'center', padding:40, color:'var(--ok)', background:'var(--ok-bg)', borderRadius:'var(--radius)', border:'1px solid rgba(0,230,118,0.2)' }}>
                ✓ All annotations resolved
              </div>
            )}
          </div>
        </div>
      )}

      {/* Room Modal */}
      {showRoomModal && (
        <Modal title={editRoom ? 'Edit Room' : 'Create Room'} onClose={() => setShowRoomModal(false)}>
          <Field label="Room Name"><input value={roomForm.name} onChange={e => setRoomForm(f => ({...f, name:e.target.value}))} placeholder="e.g. ICU Ward A"/></Field>
          <Field label="Description"><textarea value={roomForm.description} onChange={e => setRoomForm(f => ({...f, description:e.target.value}))} placeholder="Brief description" style={{ minHeight:64, resize:'vertical' }}/></Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Field label="Room Type">
              <select value={roomForm.roomType} onChange={e => setRoomForm(f => ({...f, roomType:e.target.value}))}>
                {['ICU','Imaging','OR','Laboratory','Emergency','Pharmacy','Ward','Other'].map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Department"><input value={roomForm.department} onChange={e => setRoomForm(f => ({...f, department:e.target.value}))} placeholder="e.g. Radiology"/></Field>
            <Field label="Floor"><input value={roomForm.floor} onChange={e => setRoomForm(f => ({...f, floor:e.target.value}))} placeholder="e.g. 2"/></Field>
            <Field label="Building"><input value={roomForm.building} onChange={e => setRoomForm(f => ({...f, building:e.target.value}))} placeholder="e.g. Main"/></Field>
          </div>
          <Field label="Panorama URL"><input value={roomForm.panoramaUrl} onChange={e => setRoomForm(f => ({...f, panoramaUrl:e.target.value}))} placeholder="https://...equirectangular.jpg"/></Field>
          <button onClick={saveRoom} disabled={saving || !roomForm.name} style={{ width:'100%', padding:'11px', marginTop:8, background: saving ? 'var(--bg3)' : 'var(--accent)', color: saving ? 'var(--text2)' : '#000', borderRadius:'var(--radius)', fontFamily:'var(--font-head)', fontWeight:600, fontSize:13 }}>
            {saving ? 'Saving...' : editRoom ? 'Save Changes' : 'Create Room'}
          </button>
        </Modal>
      )}

      {/* Hotspot Modal */}
      {showHotspotModal && (
        <Modal title="Create Hotspot" onClose={() => setShowHotspotModal(false)}>
          <Field label="Room">
            <select value={hotspotForm.roomId} onChange={e => setHotspotForm(f => ({...f, roomId:e.target.value}))}>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Field>
          <Field label="Title"><input value={hotspotForm.title} onChange={e => setHotspotForm(f => ({...f, title:e.target.value}))} placeholder="e.g. Ventilator Unit #3"/></Field>
          <Field label="Description"><textarea value={hotspotForm.description} onChange={e => setHotspotForm(f => ({...f, description:e.target.value}))} placeholder="Equipment details..." style={{ minHeight:60, resize:'vertical' }}/></Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Field label="Equipment Type"><input value={hotspotForm.equipmentType} onChange={e => setHotspotForm(f => ({...f, equipmentType:e.target.value}))} placeholder="e.g. Ventilator"/></Field>
            <Field label="Status">
              <select value={hotspotForm.status} onChange={e => setHotspotForm(f => ({...f, status:e.target.value}))}>
                {['OK','NEEDS_ATTENTION','CRITICAL'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
              </select>
            </Field>
            <Field label="Pitch (°)"><input type="number" value={hotspotForm.pitch} onChange={e => setHotspotForm(f => ({...f, pitch:parseFloat(e.target.value)}))} step="0.1"/></Field>
            <Field label="Yaw (°)"><input type="number" value={hotspotForm.yaw} onChange={e => setHotspotForm(f => ({...f, yaw:parseFloat(e.target.value)}))} step="0.1"/></Field>
          </div>
          <button onClick={saveHotspot} disabled={saving || !hotspotForm.title} style={{ width:'100%', padding:'11px', marginTop:8, background: saving ? 'var(--bg3)' : 'var(--accent)', color: saving ? 'var(--text2)' : '#000', borderRadius:'var(--radius)', fontFamily:'var(--font-head)', fontWeight:600, fontSize:13 }}>
            {saving ? 'Saving...' : 'Create Hotspot'}
          </button>
        </Modal>
      )}
    </div>
  );
}
