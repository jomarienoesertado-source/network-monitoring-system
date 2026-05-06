import React, { useEffect, useState, useRef } from 'react';
import API from '../api';
import NotificationBell from '../components/NotificationBell';

const DEVICE_TYPES = ['Switch', 'Access Point', 'Antenna', 'Router', 'ISP', 'Controller', 'Firewall', 'Work Station', 'CCTV'];

function Devices({ darkMode, notifications, unreadCount, markAllRead, clearNotifications }) {
  const t = darkMode ? {
    bg: '#1e293b', border: '#334155', text: '#e2e8f0',
    muted: '#64748b', hint: '#475569', input: '#0f172a',
    accent: '#38bdf8', rowHover: '#1e293b', rowBorder: '#1e293b',
    badge: '#0f172a', card: '#1e293b', cardShadow: 'none',
    modalBg: 'rgba(0,0,0,0.75)', labelColor: '#94a3b8',
  } : {
    bg: 'rgba(255,255,255,0.65)', border: 'rgba(200,210,255,0.45)',
    text: '#2d3561', muted: '#8892b0', hint: '#a0aec0',
    input: 'rgba(255,255,255,0.8)', accent: '#6366f1',
    rowHover: 'rgba(99,102,241,0.05)', rowBorder: 'rgba(200,210,255,0.3)',
    badge: 'rgba(255,255,255,0.8)', card: 'rgba(255,255,255,0.65)',
    cardShadow: '0 4px 20px rgba(99,102,241,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
    modalBg: 'rgba(0,0,0,0.5)', labelColor: '#8892b0',
  };

  const inputStyle = {
    background: t.input, backdropFilter: darkMode ? 'none' : 'blur(10px)',
    border: '1px solid ' + t.border, borderRadius: 8,
    padding: '8px 12px', color: t.text, fontSize: 13, width: '100%', outline: 'none',
  };

  const [devices, setDevices] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editDevice, setEditDevice] = useState(null);
  const [toolDevice, setToolDevice] = useState(null);
  const [detailDevice, setDetailDevice] = useState(null);
  const [sortCategory, setSortCategory] = useState('All');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  // Form State
  const [form, setForm] = useState({ name: '', ipAddress: '', type: 'Switch', location: '', remarks: '', deviceName: '', username: '', password: '', wifiPassword: '', connectedToIp: '', connectedToName: '', buildingId: '', officeId: '' });

  // Network Tools States
  const [activeTab, setActiveTab] = useState('ping');
  const [pingLines, setPingLines] = useState([]);
  const [isPinging, setIsPinging] = useState(false);
  const [pingStats, setPingStats] = useState({ sent: 0, received: 0, times: [] });
  const [traceResult, setTraceResult] = useState(null);
  const [traceLoading, setTraceLoading] = useState(false);
  const [bwStats, setBwStats] = useState(null);
  const [bwLoading, setBwLoading] = useState(false);
  
  const pingIntervalRef = useRef(null);
  const pingTerminalRef = useRef(null);

  useEffect(() => { 
    fetchDevices(); 
    fetchBuildings();
  }, []);

  useEffect(() => {
    if (editDevice) {
      setForm({
        name: editDevice.name || '',
        ipAddress: editDevice.ipAddress || '',
        type: editDevice.type || 'Switch',
        location: editDevice.location || '',
        remarks: editDevice.remarks || '',
        deviceName: editDevice.deviceName || '',
        username: editDevice.username || '',
        password: editDevice.password || '',
        wifiPassword: editDevice.wifiPassword || '',
        connectedToIp: editDevice.connectedToIp || '',
        connectedToName: editDevice.connectedToName || '',
        buildingId: editDevice.buildingId || '',
        officeId: editDevice.officeId || ''
      });
    } else {
      setForm({ name: '', ipAddress: '', type: 'Switch', location: '', remarks: '', deviceName: '', username: '', password: '', wifiPassword: '', connectedToIp: '', connectedToName: '', buildingId: '', officeId: '' });
    }
  }, [editDevice, showModal]);

  const fetchDevices = async () => {
    try { const res = await API.get('/devices'); setDevices(res.data.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchBuildings = async () => {
    try {
      const res = await API.get('/buildings');
      setBuildings(res.data.data);
    } catch (err) {
      console.error('Failed to fetch buildings', err);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm('Delete "' + name + '"?')) return;
    try { await API.delete('/devices/' + id); fetchDevices(); }
    catch (err) { alert('Error deleting device.'); }
  };

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const stopPing = () => {
    if (pingIntervalRef.current) { clearInterval(pingIntervalRef.current); pingIntervalRef.current = null; }
    setIsPinging(false);
    setPingLines(prev => {
      const loss = pingStats.sent > 0 ? Math.round(((pingStats.sent - pingStats.received) / pingStats.sent) * 100) : 0;
      const avg = pingStats.times.length > 0 ? Math.round(pingStats.times.reduce((a, b) => a + b, 0) / pingStats.times.length) : 0;
      return [...prev, '', '--- Ping statistics ---', `Sent=${pingStats.sent}, Received=${pingStats.received}, Loss=${loss}%`, `Avg=${avg}ms`, '', 'Ping stopped.'];
    });
  };

  const runPing = () => {
    if (!toolDevice) return;
    setIsPinging(true); setPingLines(['Pinging ' + toolDevice.ipAddress + '...', '']);
    setPingStats({ sent: 0, received: 0, times: [] });
    let seq = 1; let ls = { sent: 0, received: 0, times: [] };
    const doPing = async () => {
      try {
        const res = await API.post('/devices/tools/ping', { ipAddress: toolDevice.ipAddress });
        ls.sent++;
        const time = parseFloat(res.data.avg) || 1;
        const line = res.data.alive ? `Reply from ${toolDevice.ipAddress}: time=${time}ms seq=${seq}` : `Request timeout seq=${seq}`;
        if (res.data.alive) { ls.received++; ls.times.push(time); }
        seq++; setPingStats({ ...ls }); setPingLines(p => [...p, line]);
        if (pingTerminalRef.current) pingTerminalRef.current.scrollTop = pingTerminalRef.current.scrollHeight;
      } catch (err) { setPingLines(p => [...p, 'Error: ' + err.message]); }
    };
    doPing(); pingIntervalRef.current = setInterval(doPing, 1500);
  };

  const runTraceroute = async () => {
    if (!toolDevice) return;
    setTraceLoading(true); setTraceResult(null);
    try { 
      const res = await API.post('/devices/tools/traceroute', { ipAddress: toolDevice.ipAddress }); 
      setTraceResult(res.data); 
    }
    catch (err) { 
      const msg = err.response?.data?.output || err.message || 'Failed to connect to server.';
      setTraceResult({ output: 'Error: ' + msg }); 
    }
    finally { setTraceLoading(false); }
  };

  const runBwTest = async () => {
    if (!toolDevice) return;
    setBwLoading(true); setBwStats(null);
    const samples = []; let lost = 0;
    for (let i = 0; i < 10; i++) {
      try {
        const res = await API.post('/devices/tools/ping', { ipAddress: toolDevice.ipAddress });
        if (res.data.alive) samples.push(parseFloat(res.data.avg) || 1);
        else lost++;
      } catch { lost++; }
      await new Promise(r => setTimeout(r, 200));
    }
    if (samples.length > 0) {
      const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
      const jitter = samples.length > 1 ? samples.reduce((acc, val, i) => i === 0 ? acc : acc + Math.abs(val - samples[i-1]), 0) / (samples.length - 1) : 0;
      setBwStats({ avg, jitter, loss: (lost / 10) * 100, samples: samples.length });
    } else setBwStats({ error: 'Device unreachable' });
    setBwLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.ipAddress || !form.type) { alert('Name, IP and Type are required.'); return; }
    try {
      const payload = {
        ...form,
        buildingId: form.buildingId ? parseInt(form.buildingId) : null,
        officeId: form.officeId ? parseInt(form.officeId) : null,
      };
      if (editDevice) await API.put('/devices/' + editDevice.id, payload);
      else await API.post('/devices', payload);
      fetchDevices(); setShowModal(false); setEditDevice(null);
    } catch (err) { alert((err.response?.data?.message) || 'Error saving.'); }
  };

  const categories = ['All', ...DEVICE_TYPES];
  const filtered = devices
    .filter(d => {
      const q = search.toLowerCase();
      const matchSearch = d.name.toLowerCase().includes(q) || d.ipAddress.includes(q) ||
        (d.location || '').toLowerCase().includes(q) || d.type.toLowerCase().includes(q);
      const matchCat = sortCategory === 'All' || d.type === sortCategory;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      if (sortField === 'status') {
        const order = { up: 0, down: 1, unknown: 2 };
        const av = order[a.status] ?? 3;
        const bv = order[b.status] ?? 3;
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      const av = (a[sortField] || '').toString().toLowerCase();
      const bv = (b[sortField] || '').toString().toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });

  const statusDot = (s) => <span style={{ color: s === 'up' ? '#22c55e' : s === 'down' ? '#ef4444' : '#eab308', fontSize: 14 }}>●</span>;
  const SortIcon = ({ field }) => sortField !== field
    ? <span style={{ color: t.hint, fontSize: 10, marginLeft: 4 }}>↕</span>
    : <span style={{ color: t.accent, fontSize: 10, marginLeft: 4 }}>{sortDir === 'asc' ? '↑' : '↓'}</span>;

  const modalOverlay = { position: 'fixed', inset: 0, background: t.modalBg, backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 };
  const modalBox = {
    background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.92)',
    backdropFilter: darkMode ? 'none' : 'blur(20px)',
    border: '1px solid ' + t.border, borderRadius: 16, padding: 28,
    boxShadow: darkMode ? 'none' : '0 24px 48px rgba(99,102,241,0.15)',
    maxHeight: '90vh', overflowY: 'auto',
  };

  const selBuilding = buildings.find(b => b.id === parseInt(form.buildingId));
  const availableOffices = selBuilding ? selBuilding.offices : [];

  if (loading) return (
    <div style={{ color: t.muted, padding: 40, textAlign: 'center' }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid ' + t.accent, borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
      Loading...
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  );

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      <style>{'@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}}'}</style>

      {/* ── Device Detail Modal ── */}
      {detailDevice && (
        <div style={modalOverlay}>
          <div style={{ ...modalBox, width: '100%', maxWidth: 500 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h3 style={{ color: t.text, fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{detailDevice.name}</h3>
                <span style={{ background: (detailDevice.status === 'up' ? '#22c55e' : detailDevice.status === 'down' ? '#ef4444' : '#eab308') + '20', color: (detailDevice.status === 'up' ? '#22c55e' : detailDevice.status === 'down' ? '#ef4444' : '#eab308'), border: '1px solid ' + (detailDevice.status === 'up' ? '#22c55e' : detailDevice.status === 'down' ? '#ef4444' : '#eab308') + '40', borderRadius: 6, padding: '3px 12px', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>● {detailDevice.status === 'up' ? 'ONLINE' : detailDevice.status === 'down' ? 'OFFLINE' : 'UNKNOWN'}</span>
              </div>
              <button onClick={() => setDetailDevice(null)} style={{ background: 'transparent', border: 'none', color: t.muted, cursor: 'pointer', fontSize: 24 }}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 20 }}>
              {[
                { label: 'IP Address', value: detailDevice.ipAddress, mono: true, clickable: true },
                { label: 'Type', value: detailDevice.type },
                { label: 'Location', value: detailDevice.location },
                { label: 'Device Model', value: detailDevice.deviceName },
                { label: 'Username', value: detailDevice.username },
                { label: 'Password', value: detailDevice.password },
                { label: 'WiFi Password', value: detailDevice.wifiPassword },
                { label: 'Connected To IP', value: detailDevice.connectedToIp, mono: true },
                { label: 'Connected To Name', value: detailDevice.connectedToName },
                { label: 'Remarks', value: detailDevice.remarks },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid ' + t.rowBorder }}>
                  <span style={{ color: t.muted, fontSize: 12, minWidth: 130 }}>{f.label}</span>
                  {f.clickable && f.value ? (
                    <span onClick={() => window.open('http://' + f.value, '_blank')} style={{ color: t.accent, fontSize: 13, fontFamily: 'monospace', cursor: 'pointer', textDecoration: 'underline' }}>{f.value}</span>
                  ) : (
                    <span style={{ color: f.value ? t.text : t.hint, fontSize: 13, fontFamily: f.mono ? 'monospace' : 'inherit', textAlign: 'right' }}>{f.value || '—'}</span>
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { setEditDevice(detailDevice); setDetailDevice(null); setShowModal(true); }} style={{ background: '#0369a1', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 0', cursor: 'pointer', fontSize: 13, fontWeight: 600, flex: 1 }}>Edit Device</button>
              <button onClick={() => setDetailDevice(null)} style={{ background: darkMode ? '#334155' : 'rgba(99,102,241,0.1)', color: darkMode ? '#e2e8f0' : t.accent, border: '1px solid ' + t.border, borderRadius: 10, padding: '10px 0', cursor: 'pointer', fontSize: 13, flex: 1 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add/Edit Modal ── */}
      {showModal && (
        <div style={modalOverlay}>
          <form onSubmit={handleSubmit} style={{ ...modalBox, width: '100%', maxWidth: 520 }}>
            <h3 style={{ color: t.accent, marginBottom: 20, fontSize: 16 }}>{editDevice ? 'Edit Device' : 'Add New Device'}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ color: t.labelColor, fontSize: 12, display: 'block', marginBottom: 4 }}>Building (Link to Inventory)</label>
                  <select name="buildingId" value={form.buildingId || ''} onChange={e => setForm({ ...form, buildingId: e.target.value, officeId: '' })} style={{ ...inputStyle, cursor: 'pointer' }}>
                    <option value="">— Select Building —</option>
                    {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ color: t.labelColor, fontSize: 12, display: 'block', marginBottom: 4 }}>Office</label>
                  <select name="officeId" value={form.officeId || ''} onChange={e => setForm({ ...form, officeId: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }} disabled={!form.buildingId}>
                    <option value="">— Select Office —</option>
                    {availableOffices.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
              </div>

              {[
                { label: 'Device Name *', name: 'name' }, { label: 'IP Address *', name: 'ipAddress' },
                { label: 'Location (Manual)', name: 'location', placeholder: 'Defaults to building name if linked' }, { label: 'Device Model', name: 'deviceName' },
                { label: 'Username', name: 'username' }, { label: 'Password', name: 'password' },
                { label: 'WiFi Password', name: 'wifiPassword' }, { label: 'Connected To (IP)', name: 'connectedToIp' },
                { label: 'Connected To (Name)', name: 'connectedToName' }, { label: 'Remarks', name: 'remarks' },
              ].map(f => (
                <div key={f.name}>
                  <label style={{ color: t.labelColor, fontSize: 12, display: 'block', marginBottom: 4 }}>{f.label}</label>
                  <input style={inputStyle} name={f.name} value={form[f.name] || ''} placeholder={f.placeholder || ''} onChange={e => setForm({ ...form, [e.target.name]: e.target.value })} />
                </div>
              ))}
              <div>
                <label style={{ color: t.labelColor, fontSize: 12, display: 'block', marginBottom: 4 }}>Type *</label>
                <select name="type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                  {DEVICE_TYPES.map(tp => <option key={tp} value={tp}>{tp}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => { setShowModal(false); setEditDevice(null); }} style={{ background: darkMode ? '#334155' : 'rgba(99,102,241,0.08)', color: darkMode ? '#e2e8f0' : t.accent, border: '1px solid ' + t.border, borderRadius: 10, padding: '10px 20px', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
              <button type="submit" style={{ background: '#0369a1', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>{editDevice ? 'Save Changes' : 'Add Device'}</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Tool Modal ── */}
      {toolDevice && (
        <div style={modalOverlay}>
          <div style={{ ...modalBox, width: '100%', maxWidth: 580 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ color: t.accent, fontSize: 16, marginBottom: 2 }}>Network Tools</h3>
                <p style={{ color: t.muted, fontSize: 12 }}>{toolDevice.name} — <span style={{ fontFamily: 'monospace', color: t.text }}>{toolDevice.ipAddress}</span></p>
              </div>
              <button onClick={() => { stopPing(); setToolDevice(null); setBwStats(null); setTraceResult(null); }} style={{ background: 'transparent', border: 'none', color: t.muted, cursor: 'pointer', fontSize: 22 }}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {['ping', 'traceroute', 'bandwidth'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{ background: activeTab === tab ? '#0369a1' : (darkMode ? '#0f172a' : 'rgba(255,255,255,0.6)'), color: activeTab === tab ? '#fff' : t.muted, border: '1px solid ' + (activeTab === tab ? '#0369a1' : t.border), borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600, textTransform: 'capitalize' }}>
                  {tab === 'bandwidth' ? 'Bandwith Test' : tab}
                </button>
              ))}
            </div>
            
            {activeTab === 'ping' && (
              <div>
                <p style={{ color: t.muted, fontSize: 13, marginBottom: 12 }}>Pinging <span style={{ color: t.text, fontFamily: 'monospace' }}>{toolDevice.ipAddress}</span> every 1.5s.</p>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
                  {!isPinging ? (
                    <button onClick={runPing} style={{ background: '#0369a1', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>▶ Start Ping</button>
                  ) : (
                    <button onClick={stopPing} style={{ background: '#7f1d1d', color: '#fca5a5', border: '1px solid #ef444460', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>⏹ Stop</button>
                  )}
                  {isPinging && (
                    <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                      <span style={{ color: '#22c55e' }}>✓ {pingStats.received}</span>
                      <span style={{ color: '#ef4444' }}>✗ {pingStats.sent - pingStats.received}</span>
                      <span style={{ color: t.muted }}>{pingStats.sent} sent</span>
                    </div>
                  )}
                </div>
                {pingLines.length > 0 && (
                  <div style={{ background: '#0a0f1e', borderRadius: 8, border: '1px solid #1e3a5f', padding: 16 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                      {['#ef4444','#f59e0b','#22c55e'].map((c,i) => <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
                      <span style={{ color: '#475569', fontSize: 11 }}>ping — {toolDevice.ipAddress}{isPinging && <span style={{ color: '#22c55e', marginLeft: 8 }}>● live</span>}</span>
                    </div>
                    <pre ref={pingTerminalRef} style={{ color: '#22c55e', fontSize: 12, fontFamily: 'monospace', whiteSpace: 'pre-wrap', margin: 0, lineHeight: 1.8, maxHeight: 280, overflowY: 'auto' }}>{pingLines.join('\n')}</pre>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bandwidth' && (
              <div>
                <p style={{ color: t.muted, fontSize: 13, marginBottom: 16 }}>Measures connection stability and latency (10-packet burst).</p>
                <button onClick={runBwTest} disabled={bwLoading} style={{ background: '#0369a1', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: bwLoading ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 600 }}>{bwLoading ? '⏳ Testing...' : '▶ Run Bandwith Test'}</button>
                {bwStats && (
                  <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {bwStats.error ? <p style={{ color: '#ef4444', gridColumn: 'span 2' }}>{bwStats.error}</p> : (
                      <>
                        <div style={{ background: t.innerCard, padding: 16, borderRadius: 10, border: '1px solid ' + t.border }}>
                          <p style={{ color: t.muted, fontSize: 11, marginBottom: 4 }}>Avg Latency</p>
                          <p style={{ color: t.accent, fontSize: 18, fontWeight: 700 }}>{bwStats.avg.toFixed(1)}ms</p>
                        </div>
                        <div style={{ background: t.innerCard, padding: 16, borderRadius: 10, border: '1px solid ' + t.border }}>
                          <p style={{ color: t.muted, fontSize: 11, marginBottom: 4 }}>Jitter</p>
                          <p style={{ color: '#a855f7', fontSize: 18, fontWeight: 700 }}>{bwStats.jitter.toFixed(1)}ms</p>
                        </div>
                        <div style={{ background: t.innerCard, padding: 16, borderRadius: 10, border: '1px solid ' + t.border }}>
                          <p style={{ color: t.muted, fontSize: 11, marginBottom: 4 }}>Packet Loss</p>
                          <p style={{ color: bwStats.loss > 0 ? '#ef4444' : '#22c55e', fontSize: 18, fontWeight: 700 }}>{bwStats.loss}%</p>
                        </div>
                        <div style={{ background: t.innerCard, padding: 16, borderRadius: 10, border: '1px solid ' + t.border }}>
                          <p style={{ color: t.muted, fontSize: 11, marginBottom: 4 }}>Reliability</p>
                          <p style={{ color: bwStats.loss === 0 ? '#22c55e' : '#f59e0b', fontSize: 18, fontWeight: 700 }}>{bwStats.loss === 0 ? 'EXCELLENT' : bwStats.loss < 20 ? 'GOOD' : 'POOR'}</p>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'traceroute' && (
              <div>
                <p style={{ color: t.muted, fontSize: 13, marginBottom: 16 }}>
                  Traces path to <span style={{ color: t.text, fontFamily: 'monospace' }}>{toolDevice.ipAddress}</span>. 
                </p>
                <button onClick={runTraceroute} disabled={traceLoading} style={{ background: traceLoading ? '#334155' : '#7c3aed', color: traceLoading ? t.muted : '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: traceLoading ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 600, marginBottom: 16 }}>{traceLoading ? '⏳ Tracing...' : '▶ Run Traceroute'}</button>
                {traceResult && (
                  <div style={{ background: '#0a0f1e', borderRadius: 8, border: '1px solid #1e3a5f', padding: 16 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                      {['#ef4444','#f59e0b','#22c55e'].map((c,i) => <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
                      <span style={{ color: '#475569', fontSize: 11 }}>traceroute — {toolDevice.ipAddress}</span>
                    </div>
                    <pre style={{ color: traceResult.error ? '#ef4444' : '#22c55e', fontSize: 12, fontFamily: 'monospace', whiteSpace: 'pre-wrap', maxHeight: 300, overflowY: 'auto', margin: 0 }}>{traceResult.output || 'No output.'}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Floating Sticky Header ── */}
      <div style={{
        position: 'sticky', top: -24, zIndex: 40,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid ' + (darkMode ? '#1e293b' : 'rgba(200, 210, 255, 0.4)'),
        padding: '24px 0 16px', marginBottom: 16,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <div>
          <h2 style={{ color: t.accent, fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em' }}>Devices</h2>
          <p style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{devices.length} total monitored assets</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
          <button onClick={() => { setEditDevice(null); setShowModal(true); }} style={{ background: '#0369a1', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600, boxShadow: '0 4px 12px rgba(3,105,161,0.2)' }}>+ Add Device</button>
        </div>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {categories.map(cat => {
          const count = cat === 'All' ? devices.length : devices.filter(d => d.type === cat).length;
          const active = sortCategory === cat;
          return (
            <button key={cat} onClick={() => setSortCategory(cat)} style={{ background: active ? '#0369a1' : (darkMode ? '#0f172a' : 'rgba(255,255,255,0.65)'), color: active ? '#fff' : t.muted, border: '1px solid ' + (active ? '#0369a1' : t.border), borderRadius: 20, padding: '5px 14px', cursor: 'pointer', fontSize: 12, fontWeight: active ? 600 : 400, backdropFilter: darkMode ? 'none' : 'blur(10px)', transition: 'all 0.15s' }}>
              {cat} {count > 0 && <span style={{ fontSize: 10, opacity: 0.7, marginLeft: 4 }}>({count})</span>}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <input type="text" placeholder="Search devices..." value={search} onChange={e => setSearch(e.target.value)}
        style={{ ...inputStyle, width: '100%', maxWidth: 400, marginBottom: 16, borderRadius: 10 }} />

      {/* Table with scrollbar */}
      <div style={{
        background: t.card, backdropFilter: darkMode ? 'none' : 'blur(16px)',
        WebkitBackdropFilter: darkMode ? 'none' : 'blur(16px)',
        border: '1px solid ' + t.border, borderRadius: 14,
        boxShadow: t.cardShadow,
        overflowX: 'auto', overflowY: 'auto',
        maxHeight: 'calc(100vh - 240px)',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 5 }}>
            <tr style={{ borderBottom: '1px solid ' + t.border, background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.95)' }}>
              {[
                { label: 'Status', field: 'status' }, { label: 'Name', field: 'name' },
                { label: 'IP Address', field: 'ipAddress' }, { label: 'Type', field: 'type' },
                { label: 'Location', field: 'location' }, { label: 'Remarks', field: null },
                { label: 'Tools', field: null }, { label: 'Actions', field: null },
              ].map(col => (
                <th key={col.label} onClick={col.field ? () => handleSort(col.field) : undefined}
                  style={{ color: t.muted, fontWeight: 600, padding: '12px 14px', textAlign: 'left', whiteSpace: 'nowrap', cursor: col.field ? 'pointer' : 'default', userSelect: 'none' }}>
                  {col.label}{col.field && <SortIcon field={col.field} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ color: t.hint, textAlign: 'center', padding: 40 }}>No devices found.</td></tr>
            ) : filtered.map(device => (
              <tr key={device.id} style={{ borderBottom: '1px solid ' + t.rowBorder, transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = t.rowHover}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '11px 14px' }}>{statusDot(device.status)}</td>
                <td style={{ padding: '11px 14px' }}>
                  <span onClick={() => setDetailDevice(device)} style={{ color: t.text, fontWeight: 600, cursor: 'pointer', borderBottom: '1px dashed ' + t.border }}
                    onMouseEnter={e => { e.target.style.color = t.accent; }}
                    onMouseLeave={e => { e.target.style.color = t.text; }}
                  >{device.name}</span>
                </td>
                <td style={{ padding: '11px 14px', fontFamily: 'monospace' }}>
                  <span onClick={() => window.open('http://' + device.ipAddress, '_blank')} style={{ color: t.accent, cursor: 'pointer', textDecoration: 'underline' }}>{device.ipAddress}</span>
                </td>
                <td style={{ padding: '11px 14px' }}>
                  <span style={{ background: t.badge, border: '1px solid ' + t.border, borderRadius: 6, padding: '2px 8px', color: t.muted, fontSize: 11 }}>{device.type}</span>
                </td>
                <td style={{ padding: '11px 14px', color: t.muted }}>{device.location || '—'}</td>
                <td style={{ padding: '11px 14px' }}>
                  {device.remarks ? (
                    <span title={device.remarks} style={{ background: '#451a03', color: '#f59e0b', border: '1px solid #f59e0b40', borderRadius: 6, padding: '2px 8px', fontSize: 11, cursor: 'help', fontWeight: 600 }}>⚠ Note</span>
                  ) : <span style={{ color: t.hint }}>—</span>}
                </td>
                <td style={{ padding: '11px 14px' }}>
                  <button onClick={() => {
                    // Reset tool states when opening
                    setBwStats(null);
                    setTraceResult(null);
                    setPingLines([]);
                    setIsPinging(false);
                    setToolDevice(device);
                  }} style={{ background: t.badge, border: '1px solid ' + t.border, borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontSize: 11, color: t.accent, fontWeight: 600 }}>🔧 Tools</button>
                </td>
                <td style={{ padding: '11px 14px' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { setEditDevice(device); setShowModal(true); }} style={{ background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}>Edit</button>
                    <button onClick={() => handleDelete(device.id, device.name)} style={{ background: darkMode ? '#7f1d1d' : '#fee2e2', color: darkMode ? '#fca5a5' : '#dc2626', border: 'none', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ color: t.hint, fontSize: 12, marginTop: 10 }}>
        Showing {filtered.length} of {devices.length} devices{sortCategory !== 'All' && ' in ' + sortCategory} • Click headers to sort
      </p>
    </div>
  );
}

export default Devices;