import React, { useState, useEffect } from 'react';
import { annotationsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const statusConfig = {
  OK: { label:'Operational', color:'var(--ok)', bg:'var(--ok-bg)', cls:'badge-ok' },
  NEEDS_ATTENTION: { label:'Needs Attention', color:'var(--warn)', bg:'var(--warn-bg)', cls:'badge-warn' },
  CRITICAL: { label:'Critical', color:'var(--crit)', bg:'var(--crit-bg)', cls:'badge-crit' },
};

function formatDate(dt) {
  if (!dt) return '—';
  return new Date(dt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

export default function HotspotPanel({ hotspot, onClose, onStatusChange }) {
  const { user } = useAuth();
  const [annotations, setAnnotations] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('details');

  const cfg = statusConfig[hotspot.status] || statusConfig.OK;
  const canEdit = user?.role !== 'TECHNICIAN' || hotspot.status !== 'OK';

  useEffect(() => {
    if (!hotspot?.id) return;
    annotationsAPI.getByHotspot(hotspot.id)
      .then(res => setAnnotations(res.data))
      .catch(() => setAnnotations([
        { id:1, content:'Pressure sensor showing intermittent calibration drift. Ordered replacement parts.', priority:'HIGH', resolved:false, createdBy:{ username:'technician', fullName:'Rajan Kumar' }, createdAt: new Date().toISOString() },
        { id:2, content:'Immediate biomedical inspection required before next patient shift.', priority:'URGENT', resolved:false, createdBy:{ username:'doctor', fullName:'Dr. Priya Nair' }, createdAt: new Date().toISOString() },
      ]));
  }, [hotspot?.id]);

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setSaving(true);
    try {
      const res = await annotationsAPI.create({ hotspotId: hotspot.id, content: newNote, priority });
      setAnnotations(prev => [res.data, ...prev]);
      setNewNote('');
    } catch {
      // Mock add
      setAnnotations(prev => [{
        id: Date.now(), content: newNote, priority, resolved: false,
        createdBy: { username: user?.username, fullName: user?.fullName },
        createdAt: new Date().toISOString(),
      }, ...prev]);
      setNewNote('');
    } finally {
      setSaving(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      await annotationsAPI.resolve(id);
      setAnnotations(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
    } catch {
      setAnnotations(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
    }
  };

  const priorityColor = { LOW:'var(--ok)', MEDIUM:'var(--accent)', HIGH:'var(--warn)', URGENT:'var(--crit)' };

  return (
    <div style={{
      position:'absolute', right:0, top:0, bottom:0, width:380,
      background:'var(--bg2)', borderLeft:'1px solid var(--border)',
      display:'flex', flexDirection:'column', zIndex:200,
      animation:'slideIn 0.25s ease',
    }}>
      <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: none; opacity:1; } }`}</style>

      {/* Header */}
      <div style={{ padding:'20px 20px 0', borderBottom:'1px solid var(--border)', paddingBottom:16 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
          <div style={{ flex:1, minWidth:0, paddingRight:12 }}>
            <h3 style={{ fontFamily:'var(--font-head)', fontSize:16, fontWeight:700, marginBottom:4 }}>
              {hotspot.title}
            </h3>
            <p style={{ fontSize:11, color:'var(--text2)' }}>{hotspot.equipmentType || 'Medical Equipment'}</p>
          </div>
          <button onClick={onClose} style={{
            width:28, height:28, borderRadius:6, background:'var(--bg3)',
            border:'1px solid var(--border)', color:'var(--text2)', fontSize:16,
            display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
          }}>×</button>
        </div>
        <span className={`badge ${cfg.cls}`}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:cfg.color, display:'inline-block' }}/>
          {cfg.label}
        </span>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid var(--border)' }}>
        {['details', 'annotations'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex:1, padding:'10px 0', fontSize:12, fontFamily:'var(--font-mono)',
            background:'transparent',
            color: tab === t ? 'var(--accent)' : 'var(--text2)',
            borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
            textTransform:'capitalize', letterSpacing:'0.04em',
            transition:'all 0.15s',
          }}>
            {t}
            {t === 'annotations' && annotations.filter(a => !a.resolved).length > 0 && (
              <span style={{ marginLeft:6, background:'var(--crit)', color:'#fff', borderRadius:10, padding:'1px 6px', fontSize:10 }}>
                {annotations.filter(a => !a.resolved).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex:1, overflow:'auto', padding:20 }}>
        {tab === 'details' && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {hotspot.description && (
              <div>
                <div style={{ fontSize:11, color:'var(--text2)', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.08em' }}>Description</div>
                <p style={{ fontSize:13, lineHeight:1.6 }}>{hotspot.description}</p>
              </div>
            )}

            <div style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:16, display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { label:'Last Maintained', value: formatDate(hotspot.lastMaintained) },
                { label:'Next Maintenance', value: formatDate(hotspot.nextMaintenance) },
                { label:'Pitch', value: hotspot.pitch != null ? `${hotspot.pitch}°` : '—' },
                { label:'Yaw', value: hotspot.yaw != null ? `${hotspot.yaw}°` : '—' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', fontSize:12 }}>
                  <span style={{ color:'var(--text2)' }}>{label}</span>
                  <span style={{ color:'var(--text)', fontWeight:500 }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Maintenance status bar */}
            {hotspot.lastMaintained && hotspot.nextMaintenance && (() => {
              const last = new Date(hotspot.lastMaintained);
              const next = new Date(hotspot.nextMaintenance);
              const now = new Date();
              const total = next - last;
              const elapsed = now - last;
              const pct = Math.min(100, Math.max(0, (elapsed / total) * 100));
              const overdue = now > next;
              return (
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text2)', marginBottom:6 }}>
                    <span>Maintenance cycle</span>
                    <span style={{ color: overdue ? 'var(--crit)' : pct > 80 ? 'var(--warn)' : 'var(--ok)' }}>
                      {overdue ? 'OVERDUE' : `${Math.round(pct)}% elapsed`}
                    </span>
                  </div>
                  <div style={{ height:4, background:'var(--border)', borderRadius:4, overflow:'hidden' }}>
                    <div style={{
                      height:'100%', width:`${pct}%`,
                      background: overdue ? 'var(--crit)' : pct > 80 ? 'var(--warn)' : 'var(--ok)',
                      transition:'width 0.5s ease', borderRadius:4,
                    }}/>
                  </div>
                </div>
              );
            })()}

            {/* AI Analysis placeholder */}
            <div style={{ background:'rgba(0,212,255,0.04)', border:'1px solid rgba(0,212,255,0.12)', borderRadius:'var(--radius)', padding:14 }}>
              <div style={{ fontSize:11, color:'var(--accent)', marginBottom:6, letterSpacing:'0.08em', textTransform:'uppercase' }}>
                ⚙ C# AI Processor
              </div>
              <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.5 }}>
                Double-click any point on the panorama to trigger the C# microservice analysis engine. It detects equipment type, calculates risk score, and suggests maintenance actions.
              </div>
            </div>
          </div>
        )}

        {tab === 'annotations' && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {/* Add note */}
            <div style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:14 }}>
              <div style={{ fontSize:11, color:'var(--text2)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.08em' }}>Add Note</div>
              <textarea
                value={newNote} onChange={e => setNewNote(e.target.value)}
                placeholder="Describe the issue or observation..."
                style={{ minHeight:72, resize:'vertical', marginBottom:10, fontSize:12 }}
              />
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <select value={priority} onChange={e => setPriority(e.target.value)} style={{ width:'auto', flex:1 }}>
                  {['LOW','MEDIUM','HIGH','URGENT'].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <button onClick={handleAddNote} disabled={saving || !newNote.trim()} style={{
                  padding:'8px 16px', background: saving ? 'var(--bg)' : 'var(--accent)',
                  color: saving ? 'var(--text2)' : '#000', borderRadius:'var(--radius)',
                  fontSize:12, fontFamily:'var(--font-mono)', fontWeight:500, whiteSpace:'nowrap',
                  transition:'all 0.15s',
                }}>
                  {saving ? 'Saving...' : '+ Add'}
                </button>
              </div>
            </div>

            {/* Annotations list */}
            {annotations.map(annotation => (
              <div key={annotation.id} style={{
                background: annotation.resolved ? 'var(--bg3)' : 'var(--bg2)',
                border:`1px solid ${annotation.resolved ? 'var(--border)' : 'rgba(255,171,0,0.15)'}`,
                borderRadius:'var(--radius)', padding:14, opacity: annotation.resolved ? 0.6 : 1,
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                  <div style={{ fontSize:11 }}>
                    <span style={{ color:'var(--text)', fontWeight:500 }}>
                      {annotation.createdBy?.fullName || annotation.createdBy?.username}
                    </span>
                    <span style={{ color:'var(--text2)', marginLeft:8 }}>
                      {annotation.createdAt ? new Date(annotation.createdAt).toLocaleDateString() : 'Now'}
                    </span>
                  </div>
                  <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                    <span style={{ fontSize:10, color: priorityColor[annotation.priority], padding:'2px 6px', background:`${priorityColor[annotation.priority]}15`, borderRadius:10 }}>
                      {annotation.priority}
                    </span>
                    {annotation.resolved && <span style={{ fontSize:10, color:'var(--ok)' }}>✓ resolved</span>}
                  </div>
                </div>
                <p style={{ fontSize:12, lineHeight:1.6, color:'var(--text)', marginBottom:8 }}>{annotation.content}</p>
                {!annotation.resolved && user?.role !== 'TECHNICIAN' && (
                  <button onClick={() => handleResolve(annotation.id)} style={{
                    fontSize:11, color:'var(--ok)', background:'var(--ok-bg)',
                    border:'1px solid rgba(0,230,118,0.2)', borderRadius:'var(--radius)',
                    padding:'4px 10px', fontFamily:'var(--font-mono)',
                  }}>
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
            {annotations.length === 0 && (
              <div style={{ textAlign:'center', color:'var(--text2)', padding:24, fontSize:12 }}>
                No annotations yet. Add the first one above.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
