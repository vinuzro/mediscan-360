import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { roomsAPI, hotspotsAPI, visitsAPI, processorAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import HotspotPanel from '../components/HotspotPanel';

const PANORAMAS = [
  'https://pannellum.org/images/alma.jpg',
  'https://pannellum.org/images/jfk.jpg',
  'https://pannellum.org/images/cerro-toco-0.jpg',
  'https://pannellum.org/images/bma-1.jpg',
];

const STATUS_COLORS = { OK: '#00e676', NEEDS_ATTENTION: '#ffab00', CRITICAL: '#ff3d6b' };

function AIModal({ result, onClose }) {
  if (!result) return null;
  const statusColor = STATUS_COLORS[result.suggestedStatus] || '#8892a4';
  return (
    <div style={{
      position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)',
      zIndex:400, background:'var(--bg2)', border:'1px solid rgba(0,212,255,0.2)',
      borderRadius:12, padding:24, width:360, boxShadow:'0 20px 60px rgba(0,0,0,0.6)',
      animation:'fadeIn 0.2s ease',
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <div style={{ fontSize:11, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:2 }}>
            ⚙ C# AI Analysis Result
          </div>
          <h3 style={{ fontFamily:'var(--font-head)', fontSize:16, fontWeight:700 }}>Equipment Detected</h3>
        </div>
        <button onClick={onClose} style={{
          width:28, height:28, borderRadius:6, background:'var(--bg3)',
          border:'1px solid var(--border)', color:'var(--text2)', fontSize:14,
        }}>×</button>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        <div style={{ background:'var(--bg3)', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:20, fontFamily:'var(--font-head)', fontWeight:700, marginBottom:4 }}>
            {result.detectedEquipmentType}
          </div>
          <div style={{ display:'flex', gap:8, alignItems:'center' }}>
            <div style={{ flex:1, height:4, background:'var(--border)', borderRadius:4 }}>
              <div style={{ height:'100%', width:`${result.confidenceScore * 100}%`, background:'var(--accent)', borderRadius:4 }}/>
            </div>
            <span style={{ fontSize:11, color:'var(--accent)', whiteSpace:'nowrap' }}>
              {Math.round(result.confidenceScore * 100)}% confidence
            </span>
          </div>
        </div>

        <div style={{ display:'flex', gap:10 }}>
          <div style={{ flex:1, background:'var(--bg3)', borderRadius:8, padding:12, textAlign:'center' }}>
            <div style={{ fontSize:24, fontFamily:'var(--font-head)', fontWeight:800, color: statusColor }}>
              {result.riskScore}
            </div>
            <div style={{ fontSize:10, color:'var(--text2)', textTransform:'uppercase', letterSpacing:'0.08em' }}>Risk Score</div>
          </div>
          <div style={{ flex:2, background:'var(--bg3)', borderRadius:8, padding:12 }}>
            <div style={{ fontSize:10, color:'var(--text2)', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.08em' }}>Suggested Status</div>
            <span style={{ fontSize:12, color: statusColor, fontWeight:600 }}>
              {result.suggestedStatus?.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div style={{ background:'var(--bg3)', borderRadius:8, padding:12 }}>
          <div style={{ fontSize:10, color:'var(--text2)', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.08em' }}>Recommended Action</div>
          <p style={{ fontSize:12, lineHeight:1.6, color:'var(--text)' }}>{result.recommendedAction}</p>
        </div>

        <div style={{ background:'rgba(0,212,255,0.04)', border:'1px solid rgba(0,212,255,0.12)', borderRadius:8, padding:12 }}>
          <div style={{ fontSize:10, color:'var(--accent)', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.08em' }}>Maintenance Note</div>
          <p style={{ fontSize:12, lineHeight:1.6, color:'var(--text2)' }}>{result.maintenanceNote}</p>
        </div>
      </div>

      <button onClick={onClose} style={{
        marginTop:16, width:'100%', padding:'10px', background:'var(--accent)',
        color:'#000', borderRadius:'var(--radius)', fontFamily:'var(--font-head)',
        fontWeight:600, fontSize:13,
      }}>
        Close Analysis
      </button>
    </div>
  );
}

export default function RoomViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const pannellumRef = useRef(null);
  const viewerRef = useRef(null);

  const [room, setRoom] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiResult, setAiResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [pannellumLoaded, setPannellumLoaded] = useState(false);

  const MOCK_ROOMS = {
    1: { id:1, name:'ICU Ward A', description:'Intensive Care Unit', panoramaUrl: PANORAMAS[0] },
    2: { id:2, name:'MRI Suite 1', description:'MRI Scanning Room', panoramaUrl: PANORAMAS[1] },
    3: { id:3, name:'Operating Room 3', description:'General Surgery OR', panoramaUrl: PANORAMAS[2] },
    4: { id:4, name:'Pathology Lab', description:'Clinical Pathology', panoramaUrl: PANORAMAS[3] },
  };

  const MOCK_HOTSPOTS = {
    1: [
      { id:1, title:'Ventilator Unit #3', description:'Hamilton C6 Mechanical Ventilator', equipmentType:'Ventilator', pitch:5, yaw:-30, status:'CRITICAL', lastMaintained:'2024-11-01', nextMaintenance:'2024-12-01' },
      { id:2, title:'Patient Monitor Bed 4', description:'Philips IntelliVue MX500', equipmentType:'Monitor', pitch:-2, yaw:45, status:'OK', lastMaintained:'2025-01-10', nextMaintenance:'2025-04-10' },
      { id:3, title:'IV Infusion Pump', description:'Baxter Sigma Spectrum Pump', equipmentType:'IV Pump', pitch:10, yaw:120, status:'NEEDS_ATTENTION', lastMaintained:'2024-12-20', nextMaintenance:'2025-02-20' },
    ],
    2: [
      { id:4, title:'3T MRI Machine', description:'Siemens MAGNETOM Vida 3T', equipmentType:'MRI', pitch:0, yaw:0, status:'OK', lastMaintained:'2025-01-01', nextMaintained:'2025-07-01' },
      { id:5, title:'Gradient Coil', description:'High-performance gradient system', equipmentType:'MRI Component', pitch:-5, yaw:90, status:'NEEDS_ATTENTION', lastMaintained:'2024-11-15', nextMaintenance:'2025-01-15' },
    ],
    3: [
      { id:6, title:'Anesthesia Machine', description:"Dräger Perseus A500", equipmentType:'Anesthesia', pitch:3, yaw:-60, status:'OK', lastMaintained:'2025-01-20', nextMaintenance:'2025-02-20' },
      { id:7, title:'Surgical Light Array', description:'Stryker 1588 LED System', equipmentType:'Lighting', pitch:20, yaw:0, status:'CRITICAL', lastMaintained:'2024-10-01', nextMaintenance:'2024-12-01' },
    ],
    4: [
      { id:8, title:'Centrifuge Unit A', description:'Beckman Coulter Allegra', equipmentType:'Centrifuge', pitch:0, yaw:30, status:'OK', lastMaintained:'2025-01-05', nextMaintenance:'2025-07-05' },
    ],
  };

  useEffect(() => {
    Promise.all([roomsAPI.getById(id), hotspotsAPI.getByRoom(id)])
      .then(([r, h]) => { setRoom(r.data); setHotspots(h.data); })
      .catch(() => {
        setRoom(MOCK_ROOMS[parseInt(id)] || MOCK_ROOMS[1]);
        setHotspots(MOCK_HOTSPOTS[parseInt(id)] || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Log visit
  useEffect(() => {
    if (!room) return;
    visitsAPI.log({ roomId: room.id, notes: 'Panoramic inspection session' }).catch(() => {});
  }, [room]);

  // Load Pannellum and init viewer
  useEffect(() => {
    if (loading || !room) return;

    const loadPannellum = () => {
      if (window.pannellum) { initViewer(); return; }

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js';
      script.onload = initViewer;
      document.head.appendChild(script);
    };

    const initViewer = () => {
      if (!pannellumRef.current || pannellumLoaded) return;
      const panoramaUrl = room.panoramaUrl || PANORAMAS[0];

      const hs = (hotspots.length > 0 ? hotspots : []).map(h => ({
        pitch: h.pitch || 0,
        yaw: h.yaw || 0,
        type: 'info',
        text: h.title,
        cssClass: `hs-${h.status?.toLowerCase() || 'ok'}`,
        clickHandlerFunc: () => setSelectedHotspot(h),
      }));

      try {
        viewerRef.current = window.pannellum.viewer(pannellumRef.current, {
          type: 'equirectangular',
          panorama: panoramaUrl,
          autoLoad: true,
          showControls: true,
          hfov: 100,
          minHfov: 50,
          maxHfov: 120,
          hotSpots: hs,
          compass: false,
          mouseZoom: true,
        });
        setPannellumLoaded(true);
      } catch (e) {
        console.warn('Pannellum init error:', e);
      }
    };

    loadPannellum();
    return () => {
      if (viewerRef.current) { try { viewerRef.current.destroy(); } catch(e){} }
    };
  }, [loading, room, hotspots]);

  const handleDoubleClick = async (e) => {
    if (!pannellumRef.current) return;
    const rect = pannellumRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setAnalyzing(true);
    try {
      const metaRes = await processorAPI.metadata({ clickX: xPct, clickY: yPct, viewerWidth: rect.width, viewerHeight: rect.height });
      const meta = metaRes.data;
      const analysisRes = await processorAPI.analyze({ description: meta.regionLabel, regionLabel: meta.regionLabel, daysSinceLastMaintenance: 35, isOverdue: false, priorAnnotationsCount: 1 });
      setAiResult(analysisRes.data);
    } catch {
      // Fallback mock AI response
      const mockResults = [
        { detectedEquipmentType:'Ventilator', confidenceScore:0.87, riskScore:72, suggestedStatus:'CRITICAL', maintenanceNote:'Every 30 days — check circuits, valves, filters', recommendedAction:'IMMEDIATE: Take Ventilator offline and schedule urgent biomedical inspection.' },
        { detectedEquipmentType:'Patient Monitor', confidenceScore:0.91, riskScore:15, suggestedStatus:'OK', maintenanceNote:'Every 90 days — calibrate sensors, check leads', recommendedAction:'Patient Monitor is within normal operating parameters. Continue standard monitoring schedule.' },
        { detectedEquipmentType:'IV Pump', confidenceScore:0.78, riskScore:45, suggestedStatus:'NEEDS_ATTENTION', maintenanceNote:'Every 60 days — clean mechanism, test accuracy', recommendedAction:'Schedule IV Pump maintenance within 7 days. Increase monitoring frequency.' },
      ];
      setAiResult(mockResults[Math.floor(Math.random() * mockResults.length)]);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', color:'var(--accent)', flexDirection:'column', gap:12 }}>
      <div style={{ animation:'pulse 1.5s infinite', fontSize:24 }}>⊕</div>
      <div style={{ fontSize:12, color:'var(--text2)' }}>Loading 360° viewer...</div>
    </div>
  );

  return (
    <div style={{ position:'relative', height:'100vh', background:'#000', overflow:'hidden' }}>
      {/* Custom hotspot styles */}
      <style>{`
        .pnlm-hotspot { cursor: pointer !important; }
        .hs-ok .pnlm-hotspot-base { background: #00e676 !important; box-shadow: 0 0 10px #00e676 !important; }
        .hs-needs_attention .pnlm-hotspot-base { background: #ffab00 !important; box-shadow: 0 0 10px #ffab00 !important; }
        .hs-critical .pnlm-hotspot-base { background: #ff3d6b !important; box-shadow: 0 0 15px #ff3d6b !important; animation: pulse 1.2s infinite !important; }
        .pnlm-container { background: #0a0c10 !important; }
      `}</style>

      {/* Pannellum viewer */}
      <div
        ref={pannellumRef}
        onDoubleClick={handleDoubleClick}
        style={{ width: selectedHotspot ? 'calc(100% - 380px)' : '100%', height:'100%', transition:'width 0.25s ease' }}
      />

      {/* Top bar overlay */}
      <div style={{
        position:'absolute', top:0, left:0, right: selectedHotspot ? 380 : 0,
        padding:'16px 20px', display:'flex', alignItems:'center', justifyContent:'space-between',
        background:'linear-gradient(180deg, rgba(10,12,16,0.9) 0%, transparent 100%)',
        zIndex:100, transition:'right 0.25s ease',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <button onClick={() => navigate('/rooms')} style={{
            padding:'6px 12px', background:'rgba(17,20,27,0.8)', border:'1px solid var(--border)',
            borderRadius:'var(--radius)', color:'var(--text2)', fontSize:12, fontFamily:'var(--font-mono)',
          }}>← Back</button>
          <div>
            <div style={{ fontFamily:'var(--font-head)', fontWeight:700, fontSize:16 }}>{room?.name}</div>
            <div style={{ fontSize:11, color:'var(--text2)' }}>{room?.description}</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          {analyzing && (
            <div style={{ fontSize:11, color:'var(--accent)', padding:'6px 12px', background:'rgba(0,212,255,0.1)', borderRadius:20, border:'1px solid rgba(0,212,255,0.2)', animation:'pulse 1s infinite' }}>
              ⚙ Analyzing...
            </div>
          )}
          <div style={{ fontSize:11, color:'var(--text2)', padding:'6px 12px', background:'rgba(17,20,27,0.8)', borderRadius:20, border:'1px solid var(--border)' }}>
            Double-click → AI Analysis
          </div>
          {/* Legend */}
          <div style={{ display:'flex', gap:6, padding:'6px 12px', background:'rgba(17,20,27,0.8)', borderRadius:20, border:'1px solid var(--border)' }}>
            {[['#00e676','OK'],['#ffab00','Attention'],['#ff3d6b','Critical']].map(([c,l]) => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:4, fontSize:10 }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:c }}/>
                <span style={{ color:'var(--text2)' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hotspot panel */}
      {selectedHotspot && (
        <div style={{ position:'absolute', right:0, top:0, bottom:0, width:380, zIndex:200 }}>
          <HotspotPanel
            hotspot={selectedHotspot}
            onClose={() => setSelectedHotspot(null)}
          />
        </div>
      )}

      {/* AI Result modal */}
      {aiResult && (
        <>
          <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)', zIndex:300 }} onClick={() => setAiResult(null)}/>
          <AIModal result={aiResult} onClose={() => setAiResult(null)} />
        </>
      )}

      {/* Hotspot list overlay - bottom */}
      <div style={{
        position:'absolute', bottom:0, left:0, right: selectedHotspot ? 380 : 0,
        padding:'20px', display:'flex', gap:8, flexWrap:'wrap', alignItems:'flex-end',
        background:'linear-gradient(0deg, rgba(10,12,16,0.9) 0%, transparent 100%)',
        zIndex:100, transition:'right 0.25s ease',
      }}>
        {hotspots.map(h => (
          <button key={h.id} onClick={() => setSelectedHotspot(selectedHotspot?.id === h.id ? null : h)} style={{
            padding:'6px 12px', borderRadius:20, fontSize:11, fontFamily:'var(--font-mono)',
            background: selectedHotspot?.id === h.id ? STATUS_COLORS[h.status] : 'rgba(17,20,27,0.85)',
            color: selectedHotspot?.id === h.id ? '#000' : STATUS_COLORS[h.status],
            border:`1px solid ${STATUS_COLORS[h.status]}40`,
            transition:'all 0.15s', display:'flex', alignItems:'center', gap:5,
          }}>
            <span style={{ width:5, height:5, borderRadius:'50%', background: STATUS_COLORS[h.status], display:'inline-block' }}/>
            {h.title}
          </button>
        ))}
      </div>
    </div>
  );
}
