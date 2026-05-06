import React, { useEffect, useState } from 'react';
import API from '../api';
import NotificationBell from '../components/NotificationBell';
import { socket } from '../App';

const GROUPS = [
  { label: 'Internet Service Providers', icon: '🌐', color: '#38bdf8', match: d => d.type === 'ISP' },
  { label: 'Core Infrastructure', icon: '🔥', color: '#f97316', match: d => d.type === 'Firewall' || d.type === 'PBX' || d.name.toLowerCase().includes('core') || d.name.toLowerCase().includes('firewall') || d.name.toLowerCase().includes('ip pbx') },
  { label: 'Virtual LANs (VLANs)', icon: '🔀', color: '#a855f7', match: d => d.type === 'VLAN' },
  { label: 'Access Switches / IDFs', icon: '🔌', color: '#6366f1', match: d => d.type === 'Switch' && !d.name.toLowerCase().includes('core') },
  { label: 'Access Points', icon: '📶', color: '#22c55e', match: d => d.type === 'Access Point' },
  { label: 'Antennas & Wireless Links', icon: '📡', color: '#eab308', match: d => d.type === 'Antenna' },
  { label: 'Routers', icon: '🔁', color: '#06b6d4', match: d => d.type === 'Router' },
  { label: 'Controllers', icon: '🎛️', color: '#ec4899', match: d => d.type === 'Controller' },
  { label: 'CCTV Systems', icon: '📹', color: '#a855f7', match: d => d.type === 'CCTV' },
  { label: 'Work Stations', icon: '💻', color: '#64748b', match: d => d.type === 'Work Station' },
];

function DeviceBlock({ device, onClick, darkMode }) {
  const [hovered, setHovered] = useState(false);
  const isUp = device.status === 'up';
  const isDown = device.status === 'down';
  const dot = isUp ? '#22c55e' : isDown ? '#ef4444' : '#eab308';
  const statusText = isUp ? 'UP' : isDown ? 'DOWN' : 'UNKNOWN';
  return (
    <div onClick={() => onClick(device)} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        background: darkMode ? (isUp ? '#052e16' : isDown ? '#2d0a0a' : '#1c1a05') : hovered ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.65)',
        backdropFilter: darkMode ? 'none' : 'blur(12px)',
        border: darkMode ? '1px solid ' + dot + '30' : '1px solid ' + (hovered ? dot + '50' : 'rgba(200,210,255,0.45)'),
        borderRadius: 10, padding: '10px 12px', cursor: 'pointer',
        transition: 'all 0.18s cubic-bezier(.4,0,.2,1)',
        minWidth: 155, maxWidth: 190, flex: '1 1 155px', position: 'relative',
        boxShadow: darkMode ? 'none' : hovered ? '0 6px 20px ' + dot + '20, inset 0 1px 0 rgba(255,255,255,0.9)' : '0 2px 10px rgba(99,102,241,0.07), inset 0 1px 0 rgba(255,255,255,0.8)',
        transform: hovered ? 'translateY(-2px)' : 'none',
      }}
    >
      <div style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: '50%', background: dot, boxShadow: isDown ? '0 0 8px ' + dot : '0 0 4px ' + dot + '80' }} />
      <p style={{ color: darkMode ? '#e2e8f0' : '#2d3561', fontSize: 11, fontWeight: 600, marginBottom: 3, paddingRight: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{device.name}</p>
      <p style={{ color: darkMode ? '#475569' : '#8892b0', fontSize: 10, fontFamily: 'monospace', marginBottom: 5 }}>{device.ipAddress}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: dot, fontSize: 10, fontWeight: 700, letterSpacing: 0.8 }}>● {statusText}</span>
        {device.remarks && <span style={{ color: '#f59e0b', fontSize: 10 }} title={device.remarks}>⚠</span>}
      </div>
      {device.location && <p style={{ color: darkMode ? '#334155' : '#a0aec0', fontSize: 9, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>📍 {device.location}</p>}
    </div>
  );
}

function DeviceDetailModal({ device, onClose, darkMode }) {
  const isUp = device.status === 'up';
  const isDown = device.status === 'down';
  const color = isUp ? '#22c55e' : isDown ? '#ef4444' : '#eab308';
  const statusText = isUp ? 'ONLINE' : isDown ? 'OFFLINE' : 'UNKNOWN';
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300 }}>
      <div style={{ background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.85)', backdropFilter: darkMode ? 'none' : 'blur(20px)', borderRadius: 16, padding: 28, width: '100%', maxWidth: 440, border: darkMode ? '1px solid ' + color + '40' : '1px solid rgba(200,210,255,0.5)', boxShadow: darkMode ? 'none' : '0 24px 48px rgba(99,102,241,0.15)', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h3 style={{ color: darkMode ? '#e2e8f0' : '#2d3561', fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{device.name}</h3>
            <span style={{ background: color + '20', color, border: '1px solid ' + color + '40', borderRadius: 6, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>● {statusText}</span>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 22 }}>×</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: '🌐 IP Address', value: device.ipAddress, mono: true },
            { label: '📦 Type', value: device.type },
            { label: '📍 Location', value: device.location },
            { label: '🖥️ Device Model', value: device.deviceName },
            { label: '⚠️ Remarks', value: device.remarks, warn: true },
          ].filter(f => f.value).map(({ label, value, mono, warn }) => (
            <div key={label} style={{ background: darkMode ? '#0f172a' : 'rgba(255,255,255,0.6)', borderRadius: 10, padding: '10px 14px', border: darkMode ? '1px solid #334155' : '1px solid rgba(200,210,255,0.4)' }}>
              <p style={{ color: darkMode ? '#475569' : '#8892b0', fontSize: 11, marginBottom: 3 }}>{label}</p>
              <p style={{ color: warn ? '#f59e0b' : darkMode ? '#e2e8f0' : '#2d3561', fontSize: 13, fontFamily: mono ? 'monospace' : 'inherit' }}>{value}</p>
            </div>
          ))}
        </div>
        <button onClick={onClose} style={{ marginTop: 20, width: '100%', background: darkMode ? '#334155' : 'rgba(99,102,241,0.1)', color: darkMode ? '#e2e8f0' : '#6366f1', border: darkMode ? 'none' : '1px solid rgba(99,102,241,0.2)', borderRadius: 10, padding: '10px', cursor: 'pointer', fontSize: 13 }}>Close</button>
      </div>
    </div>
  );
}

function StatusMap({ darkMode, notifications, unreadCount, markAllRead, clearNotifications }) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDevices();
    const interval = setInterval(autoRefresh, 30000);
    socket.on('device_status_changed', data => {
      setDevices(prev => prev.map(d => d.id === data.id ? { ...d, status: data.status } : d));
      setLastUpdated(new Date());
    });
    return () => { clearInterval(interval); socket.off('device_status_changed'); };
  }, []);

  const autoRefresh = async () => {
    try { const res = await API.get('/devices'); setDevices(res.data.data); setLastUpdated(new Date()); } catch {}
  };

  const fetchDevices = async () => {
    setRefreshing(true);
    try { const res = await API.get('/devices'); setDevices(res.data.data); setLastUpdated(new Date()); }
    catch (err) { console.error(err); }
    finally { setLoading(false); setTimeout(() => setRefreshing(false), 600); }
  };

  const handlePrint = () => {
    const total = devices.length;
    const up = devices.filter(d => d.status === 'up').length;
    const down = devices.filter(d => d.status === 'down').length;
    const unknown = devices.filter(d => d.status === 'unknown').length;

    const pw = window.open('', '_blank');
    pw.document.write('<html><head><title>Network Status Map — NetMon PGC</title>');
    pw.document.write('<style>body{font-family:Arial,sans-serif;padding:24px;color:#000;background:#fff}h1{color:#1e3a5f;font-size:20px;margin-bottom:4px}p.sub{color:#555;font-size:12px;margin-bottom:20px}.summary{display:flex;gap:20px;margin-bottom:24px;flex-wrap:wrap}.scard{border:1px solid #ddd;border-radius:8px;padding:14px 20px;min-width:120px}.scard p{font-size:11px;color:#888;margin-bottom:4px}.scard h2{font-size:24px;font-weight:bold;margin:0}.group{margin-bottom:20px;page-break-inside:avoid}.group-title{font-size:13px;font-weight:700;color:#444;border-bottom:2px solid #eee;padding-bottom:6px;margin-bottom:12px}.devices{display:flex;flex-wrap:wrap;gap:10px}.device{border:1px solid #ddd;border-radius:8px;padding:10px 12px;min-width:160px;max-width:200px}.device-name{font-size:12px;font-weight:600;margin-bottom:3px}.device-ip{font-size:10px;color:#888;font-family:monospace;margin-bottom:5px}.device-status{font-size:10px;font-weight:700;letter-spacing:0.8px}.up{color:#22c55e;border-color:#22c55e40}.down{color:#ef4444;border-color:#ef444440}.unknown{color:#eab308;border-color:#eab30840}.footer{margin-top:24px;font-size:10px;color:#aaa;border-top:1px solid #eee;padding-top:12px}@media print{body{padding:0}}</style>');
    pw.document.write('</head><body>');
    pw.document.write('<h1>🗺️ Network Status Map</h1>');
    pw.document.write('<p class="sub">Provincial Government of Cagayan — ISD NetMon PGC | Generated: ' + new Date().toLocaleString('en-PH') + '</p>');
    pw.document.write('<div class="summary">');
    [['Total', total, '#1e3a5f'], ['Online', up, '#22c55e'], ['Offline', down, '#ef4444'], ['Unknown', unknown, '#eab308']].forEach(([l, v, c]) => {
      pw.document.write('<div class="scard"><p>' + l + '</p><h2 style="color:' + c + '">' + v + '</h2></div>');
    });
    pw.document.write('</div>');
    GROUPS.forEach(group => {
      const gd = devices.filter(group.match);
      if (gd.length === 0) return;
      pw.document.write('<div class="group">');
      pw.document.write('<div class="group-title">' + group.icon + ' ' + group.label + ' (' + gd.length + ')</div>');
      pw.document.write('<div class="devices">');
      gd.forEach(d => {
        const cls = d.status === 'up' ? 'up' : d.status === 'down' ? 'down' : 'unknown';
        const st = d.status === 'up' ? 'ONLINE' : d.status === 'down' ? 'OFFLINE' : 'UNKNOWN';
        pw.document.write('<div class="device ' + cls + '"><div class="device-name">' + d.name + '</div><div class="device-ip">' + d.ipAddress + '</div><div class="device-status ' + cls + '">● ' + st + '</div>' + (d.location ? '<div style="font-size:9px;color:#999;margin-top:3px">📍 ' + d.location + '</div>' : '') + '</div>');
      });
      pw.document.write('</div></div>');
    });
    pw.document.write('<div class="footer">Provincial Government of Cagayan — Information Systems Division — NetMon PGC</div>');
    pw.document.write('</body></html>');
    pw.document.close();
    pw.focus();
    setTimeout(() => pw.print(), 500);
  };

  const total = devices.length;
  const up = devices.filter(d => d.status === 'up').length;
  const down = devices.filter(d => d.status === 'down').length;
  const unknown = devices.filter(d => d.status === 'unknown').length;
  const filteredDevices = filterStatus === 'all' ? devices : devices.filter(d => d.status === filterStatus);

  const cardBase = (color, active) => ({
    background: darkMode ? (active ? color + '15' : '#1e293b') : (active ? color + '12' : 'rgba(255,255,255,0.65)'),
    backdropFilter: darkMode ? 'none' : 'blur(12px)',
    border: darkMode ? '1px solid ' + (active ? color : '#334155') : '1px solid ' + (active ? color + '60' : 'rgba(200,210,255,0.45)'),
    borderRadius: 12, padding: '12px 20px', cursor: 'pointer',
    transition: 'all 0.18s', display: 'flex', alignItems: 'center', gap: 10,
    boxShadow: darkMode ? 'none' : active ? '0 4px 16px ' + color + '20' : '0 2px 10px rgba(99,102,241,0.07)',
  });

  if (loading) return <div style={{ color: darkMode ? '#64748b' : '#8892b0', padding: 40, textAlign: 'center' }}>Loading status map...</div>;

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      <style>{'@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}} @keyframes slideRefresh{0%{transform:translateX(-100%)}100%{transform:translateX(350%)}}'}</style>

      {/* Floating sticky header */}
      <div style={{
        position: 'sticky', top: -24, zIndex: 40,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid ' + (darkMode ? '#1e293b' : 'rgba(200, 210, 255, 0.4)'),
        padding: '24px 0 12px', marginBottom: 16,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: darkMode ? 'none' : '0 4px 20px rgba(99,102,241,0.07)',
        flexWrap: 'wrap', gap: 10,
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <div>
          <h2 style={{ color: darkMode ? '#38bdf8' : '#6366f1', fontSize: 22, fontWeight: 700 }}>🗺️ Network Status Map</h2>
          <p style={{ color: darkMode ? '#64748b' : '#8892b0', fontSize: 13, marginTop: 2 }}>
            Provincial Government of Cagayan - Network Monitoring System
            {lastUpdated && <span style={{ color: darkMode ? '#334155' : '#a0aec0', marginLeft: 12 }}>· {lastUpdated.toLocaleTimeString('en-PH')}</span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
          <button onClick={handlePrint} style={{ background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)', backdropFilter: 'blur(10px)', color: darkMode ? '#a855f7' : '#7c3aed', border: '1px solid ' + (darkMode ? '#a855f730' : 'rgba(124,58,237,0.2)'), borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            🖨️ Print PDF
          </button>
          <button onClick={fetchDevices} disabled={refreshing}
            style={{ background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)', backdropFilter: 'blur(10px)', color: darkMode ? '#38bdf8' : '#6366f1', border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'), borderRadius: 10, padding: '8px 16px', cursor: refreshing ? 'not-allowed' : 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, opacity: refreshing ? 0.7 : 1 }}>
            <span style={{ display: 'inline-block', animation: refreshing ? 'spin 0.7s linear infinite' : 'none', fontSize: 15 }}>↻</span>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {refreshing && (
        <div style={{ height: 3, borderRadius: 2, marginBottom: 16, background: darkMode ? '#0f172a' : 'rgba(200,210,255,0.3)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '40%', background: darkMode ? '#38bdf8' : '#6366f1', borderRadius: 2, animation: 'slideRefresh 0.8s ease-in-out infinite' }} />
        </div>
      )}

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
        {[
          { label: 'All Devices', value: total, color: darkMode ? '#38bdf8' : '#6366f1', filter: 'all' },
          { label: 'Online', value: up, color: '#22c55e', filter: 'up' },
          { label: 'Offline', value: down, color: '#ef4444', filter: 'down' },
          { label: 'Unknown', value: unknown, color: '#eab308', filter: 'unknown' },
        ].map(({ label, value, color, filter }) => (
          <div key={filter} onClick={() => setFilterStatus(filter)} style={cardBase(color, filterStatus === filter)}>
            <span style={{ color, fontSize: 22, fontWeight: 700 }}>{value}</span>
            <span style={{ color: darkMode ? '#64748b' : '#8892b0', fontSize: 13 }}>{label}</span>
          </div>
        ))}
      </div>

      {GROUPS.map(group => {
        const gd = filteredDevices.filter(group.match);
        if (gd.length === 0) return null;
        const gUp = gd.filter(d => d.status === 'up').length;
        const gDown = gd.filter(d => d.status === 'down').length;
        const gUnk = gd.filter(d => d.status === 'unknown').length;
        return (
          <div key={group.label} style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid ' + (darkMode ? group.color + '30' : group.color + '20'), flexWrap: 'wrap' }}>
              <span style={{ fontSize: 18 }}>{group.icon}</span>
              <h3 style={{ color: group.color, fontSize: 14, fontWeight: 700 }}>{group.label}</h3>
              <span style={{ color: darkMode ? '#475569' : '#a0aec0', fontSize: 12 }}>({gd.length})</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {gUp > 0 && <span style={{ background: darkMode ? '#052e16' : 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid #22c55e30', borderRadius: 6, padding: '1px 8px', fontSize: 10, fontWeight: 700 }}>↑ {gUp} UP</span>}
                {gDown > 0 && <span style={{ background: darkMode ? '#2d0a0a' : 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid #ef444430', borderRadius: 6, padding: '1px 8px', fontSize: 10, fontWeight: 700 }}>↓ {gDown} DOWN</span>}
                {gUnk > 0 && <span style={{ background: darkMode ? '#1c1a05' : 'rgba(234,179,8,0.1)', color: '#eab308', border: '1px solid #eab30830', borderRadius: 6, padding: '1px 8px', fontSize: 10, fontWeight: 700 }}>? {gUnk}</span>}
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {gd.map(device => <DeviceBlock key={device.id} device={device} onClick={setSelected} darkMode={darkMode} />)}
            </div>
          </div>
        );
      })}

      {selected && <DeviceDetailModal device={selected} onClose={() => setSelected(null)} darkMode={darkMode} />}

      {filteredDevices.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)', backdropFilter: 'blur(12px)', borderRadius: 16, border: darkMode ? '1px solid #334155' : '1px solid rgba(200,210,255,0.45)' }}>
          <p style={{ color: darkMode ? '#475569' : '#8892b0', fontSize: 15 }}>No devices match the current filter.</p>
        </div>
      )}
    </div>
  );
}

export default StatusMap;