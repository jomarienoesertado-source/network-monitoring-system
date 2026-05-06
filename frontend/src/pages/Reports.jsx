import React, { useEffect, useState, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import API from '../api';
import NotificationBell from '../components/NotificationBell';

function Reports({ darkMode, notifications, unreadCount, markAllRead, clearNotifications }) {
  const [logs, setLogs] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState('all');
  const [page, setPage] = useState('main');
  const printRef = useRef(null);

  const t = darkMode ? {
    bg: '#1e293b', border: '#334155', text: '#e2e8f0',
    muted: '#64748b', hint: '#475569', input: '#0f172a',
    accent: '#38bdf8', rowBorder: '#0f172a', rowHover: '#1e293b',
    card: '#1e293b', cardShadow: 'none', modalBg: 'rgba(0,0,0,0.75)',
  } : {
    bg: 'rgba(255,255,255,0.65)', border: 'rgba(200,210,255,0.45)',
    text: '#2d3561', muted: '#8892b0', hint: '#a0aec0',
    input: 'rgba(255,255,255,0.8)', accent: '#6366f1',
    rowBorder: 'rgba(200,210,255,0.3)', rowHover: 'rgba(99,102,241,0.05)',
    card: 'rgba(255,255,255,0.65)',
    cardShadow: '0 4px 20px rgba(99,102,241,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
    modalBg: 'rgba(0,0,0,0.5)',
  };

  useEffect(function() { fetchData(); }, []);

  const fetchData = async function() {
    try {
      const [logsRes, devicesRes] = await Promise.all([API.get('/logs'), API.get('/devices')]);
      setLogs(logsRes.data.data);
      setDevices(devicesRes.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleExportExcel = function() {
    const wb = XLSX.utils.book_new();

    // Sheet 1 — Down Incidents
    const downRows = downIncidents.map(function(d) {
      return {
        'Device Name': d.name,
        'IP Address': d.ipAddress,
        'Type': d.type,
        'Location': d.location || '—',
        'Status': 'OFFLINE',
        'Down Since': formatTime(d.latestLog && d.latestLog.createdAt),
        'Remarks': d.remarks || '—',
      };
    });
    const ws1 = XLSX.utils.json_to_sheet(downRows.length > 0 ? downRows : [{ 'Note': 'No devices currently offline.' }]);
    XLSX.utils.book_append_sheet(wb, ws1, 'Down Incidents');

    // Sheet 2 — Activity Log
    const logRows = logs.slice(0, 500).map(function(l) {
      return {
        'Time': formatTime(l.createdAt),
        'Device': (l.device && l.device.name) || '—',
        'IP Address': (l.device && l.device.ipAddress) || '—',
        'Status': l.status === 'up' ? 'ONLINE' : l.status === 'down' ? 'OFFLINE' : 'UNKNOWN',
        'Message': l.message || '—',
      };
    });
    const ws2 = XLSX.utils.json_to_sheet(logRows.length > 0 ? logRows : [{ 'Note': 'No log entries.' }]);
    XLSX.utils.book_append_sheet(wb, ws2, 'Activity Log');

    // Sheet 3 — All Devices
    const deviceRows = devices.map(function(d) {
      return {
        'Device Name': d.name,
        'IP Address': d.ipAddress,
        'Type': d.type,
        'Location': d.location || '—',
        'Status': d.status === 'up' ? 'ONLINE' : d.status === 'down' ? 'OFFLINE' : 'UNKNOWN',
        'Remarks': d.remarks || '—',
      };
    });
    const ws3 = XLSX.utils.json_to_sheet(deviceRows);
    XLSX.utils.book_append_sheet(wb, ws3, 'All Devices');

    // Sheet 4 — Summary
    const summaryRows = [
      { 'Metric': 'Total Log Entries', 'Value': logs.length },
      { 'Metric': 'Down Incidents (total)', 'Value': downCount },
      { 'Metric': 'Recovery Events', 'Value': recoveryCount },
      { 'Metric': 'Devices Currently Offline', 'Value': currentDownCount },
      { 'Metric': 'Devices Online', 'Value': upCount },
      { 'Metric': 'Devices Unknown', 'Value': unknownCount },
      { 'Metric': 'Total Devices Monitored', 'Value': devices.length },
      { 'Metric': 'Report Generated', 'Value': new Date().toLocaleString('en-PH') },
    ];
    const ws4 = XLSX.utils.json_to_sheet(summaryRows);
    XLSX.utils.book_append_sheet(wb, ws4, 'Summary');

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'NetMon_PGC_Report_' + new Date().toISOString().slice(0, 10) + '.xlsx');
  };

  const filteredLogs = selectedDevice === 'all'
    ? logs
    : logs.filter(function(l) { return l.deviceId === parseInt(selectedDevice); });

  const downIncidents = devices
    .filter(function(d) { return d.status === 'down'; })
    .map(function(d) {
      return Object.assign({}, d, { latestLog: logs.find(function(l) { return l.deviceId === d.id && l.status === 'down'; }) });
    });

  const recoveryCount = logs.filter(function(l) { return l.status === 'up'; }).length;
  const downCount = logs.filter(function(l) { return l.status === 'down'; }).length;

  const incidentMap = {};
  logs.forEach(function(log) {
    if (log.status === 'down') {
      const name = (log.device && log.device.name) || ('Device ' + log.deviceId);
      incidentMap[name] = (incidentMap[name] || 0) + 1;
    }
  });
  const incidentData = Object.entries(incidentMap)
    .sort(function(a, b) { return b[1] - a[1]; }).slice(0, 10)
    .map(function(entry) { return { name: entry[0].length > 20 ? entry[0].slice(0, 20) + '…' : entry[0], count: entry[1] }; });

  const upCount = devices.filter(function(d) { return d.status === 'up'; }).length;
  const currentDownCount = devices.filter(function(d) { return d.status === 'down'; }).length;
  const unknownCount = devices.filter(function(d) { return d.status === 'unknown'; }).length;
  const statusData = [
    { name: 'Online', value: upCount },
    { name: 'Offline', value: currentDownCount },
    { name: 'Unknown', value: unknownCount },
  ];

  const formatTime = function(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const cardStyle = function(borderColor, extra) {
    return Object.assign({
      background: t.card, backdropFilter: darkMode ? 'none' : 'blur(16px)',
      WebkitBackdropFilter: darkMode ? 'none' : 'blur(16px)',
      border: '1px solid ' + borderColor, borderRadius: 14,
      padding: '20px 24px', boxShadow: t.cardShadow,
    }, extra || {});
  };

  const inputStyle = {
    background: darkMode ? '#0f172a' : 'rgba(255,255,255,0.8)',
    border: '1px solid ' + t.border, borderRadius: 10, padding: '7px 12px',
    color: t.text, fontSize: 13, outline: 'none', cursor: 'pointer',
    backdropFilter: darkMode ? 'none' : 'blur(10px)',
  };

  if (loading) return (
    <div style={{ color: t.muted, padding: 40, textAlign: 'center' }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid ' + t.accent, borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
      Loading reports...
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  );

  // ── DOWN INCIDENTS PAGE ───────────────────────────────────
  if (page === 'downIncidents') {
    return (
      <div style={{ animation: 'fadeIn 0.25s ease' }}>
        <style>{'@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}'}</style>
        <div style={{
          position: 'sticky', top: 0, zIndex: 40,
          background: darkMode ? '#060e1a' : 'rgba(255,255,255,0.88)',
          backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          padding: '12px 0 16px', marginBottom: 28,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid ' + (darkMode ? '#1e293b' : 'rgba(200,210,255,0.4)'),
          flexWrap: 'wrap', gap: 12
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button onClick={function() { setPage('main'); }} style={{ background: darkMode ? 'transparent' : 'rgba(255,255,255,0.65)', backdropFilter: darkMode ? 'none' : 'blur(10px)', border: '1px solid ' + t.border, borderRadius: 10, padding: '7px 16px', color: darkMode ? '#94a3b8' : t.accent, cursor: 'pointer', fontSize: 13 }}>← Back</button>
            <div>
              <h2 style={{ color: '#ef4444', fontSize: 22, fontWeight: 700 }}>● Down Incidents</h2>
              <p style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{downIncidents.length} device{downIncidents.length !== 1 ? 's' : ''} currently offline</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
            <button onClick={handleExportExcel} style={{ background: darkMode ? '#052e16' : 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 10, padding: '10px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600, backdropFilter: darkMode ? 'none' : 'blur(10px)' }}>
              📊 Export to Excel
            </button>
          </div>
        </div>

        <div ref={printRef}>
          {downIncidents.length === 0 ? (
            <div style={Object.assign(cardStyle('rgba(34,197,94,0.3)'), { textAlign: 'center', padding: 60 })}>
              <p style={{ fontSize: 40, marginBottom: 12 }}>✅</p>
              <p style={{ color: '#22c55e', fontSize: 18, fontWeight: 700, marginBottom: 4 }}>All devices are online!</p>
              <p style={{ color: t.muted, fontSize: 13 }}>No down incidents to display.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {downIncidents.map(function(device) {
                return (
                  <div key={device.id} style={Object.assign(cardStyle('rgba(239,68,68,0.3)'), { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 })}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <span style={{ color: '#ef4444', fontSize: 14 }}>●</span>
                        <h3 style={{ color: t.text, fontSize: 16, fontWeight: 700 }}>{device.name}</h3>
                        <span style={{ background: darkMode ? '#2d0a0a' : 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid #ef444440', borderRadius: 6, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>OFFLINE</span>
                      </div>
                      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                        {[
                          { label: 'IP Address', value: device.ipAddress, mono: true },
                          { label: 'Type', value: device.type },
                          { label: 'Location', value: device.location || '—' },
                          { label: 'Down Since', value: formatTime(device.latestLog && device.latestLog.createdAt), warn: true },
                        ].map(function(item) {
                          return (
                            <div key={item.label}>
                              <p style={{ color: t.hint, fontSize: 11, marginBottom: 2 }}>{item.label}</p>
                              <p style={{ color: item.warn ? '#f87171' : t.muted, fontSize: 13, fontFamily: item.mono ? 'monospace' : 'inherit' }}>{item.value}</p>
                            </div>
                          );
                        })}
                        {device.remarks && (
                          <div>
                            <p style={{ color: t.hint, fontSize: 11, marginBottom: 2 }}>Remarks</p>
                            <p style={{ color: '#f59e0b', fontSize: 13 }}>⚠ {device.remarks}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ background: darkMode ? '#2d0a0a' : 'rgba(239,68,68,0.08)', border: '1px solid #ef444440', borderRadius: 8, padding: '8px 16px', color: '#ef4444', fontSize: 11, fontWeight: 700 }}>
                      ● OFFLINE — Auto-recovers when device comes back online
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── MAIN REPORTS PAGE ─────────────────────────────────────
  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      <style>{'@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}'}</style>

      <div style={{
        position: 'sticky', top: -24, zIndex: 40,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        padding: '24px 0 16px', marginBottom: 28,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid ' + (darkMode ? '#1e293b' : 'rgba(200, 210, 255, 0.4)'),
        flexWrap: 'wrap', gap: 12,
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <div>
          <h2 style={{ color: t.accent, fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em' }}>Reports</h2>
          <p style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>Activity logs and network health analytics</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
          <button onClick={handleExportExcel} style={{ background: darkMode ? '#052e16' : 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 10, padding: '10px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            📊 Export Full Report
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Log Entries', value: logs.length, color: t.accent, border: darkMode ? '#38bdf830' : 'rgba(99,102,241,0.2)' },
          { label: 'Down Incidents', value: downCount, color: '#ef4444', border: 'rgba(239,68,68,0.3)', click: true },
          { label: 'Recovery Events', value: recoveryCount, color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
          { label: 'Devices Monitored', value: devices.length, color: '#a855f7', border: 'rgba(168,85,247,0.3)' },
        ].map(function(item) {
          return (
            <div key={item.label} onClick={item.click ? function() { setPage('downIncidents'); } : undefined}
              style={Object.assign(cardStyle(item.border), { flex: 1, minWidth: 160, cursor: item.click ? 'pointer' : 'default', transition: 'all 0.2s' })}
              onMouseEnter={item.click ? function(e) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px ' + item.color + '20'; } : undefined}
              onMouseLeave={item.click ? function(e) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = t.cardShadow; } : undefined}
            >
              <p style={{ color: t.muted, fontSize: 13, marginBottom: 6 }}>{item.label}</p>
              <h2 style={{ color: item.color, fontSize: 28, fontWeight: 700 }}>{item.value}</h2>
              {item.click && <p style={{ color: item.color + '80', fontSize: 11, marginTop: 6 }}>{currentDownCount} currently offline — click to view →</p>}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 20, marginBottom: 32, flexWrap: 'wrap' }}>
        <div style={Object.assign(cardStyle(t.border), { flex: 2, minWidth: 300 })}>
          <h3 style={{ color: t.text, fontSize: 15, marginBottom: 20 }}>Top Devices by Downtime Incidents</h3>
          {incidentData.length === 0 ? (
            <p style={{ color: t.hint, textAlign: 'center', padding: 40 }}>No incidents recorded yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={incidentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#334155' : 'rgba(200,210,255,0.4)'} />
                <XAxis type="number" stroke={t.hint} tick={{ fill: t.muted, fontSize: 12 }} />
                <YAxis type="category" dataKey="name" stroke={t.hint} tick={{ fill: t.muted, fontSize: 11 }} width={140} />
                <Tooltip contentStyle={{ background: darkMode ? '#0f172a' : 'rgba(255,255,255,0.9)', border: '1px solid ' + t.border, borderRadius: 8 }} labelStyle={{ color: t.text }} />
                <Bar dataKey="count" fill="#ef4444" radius={[0, 4, 4, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <div style={Object.assign(cardStyle(t.border), { flex: 1, minWidth: 220 })}>
          <h3 style={{ color: t.text, fontSize: 15, marginBottom: 20 }}>Current Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#334155' : 'rgba(200,210,255,0.4)'} />
              <XAxis dataKey="name" stroke={t.hint} tick={{ fill: t.muted, fontSize: 12 }} />
              <YAxis stroke={t.hint} tick={{ fill: t.muted, fontSize: 12 }} />
              <Tooltip contentStyle={{ background: darkMode ? '#0f172a' : 'rgba(255,255,255,0.9)', border: '1px solid ' + t.border, borderRadius: 8 }} labelStyle={{ color: t.text }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Devices" fill={t.accent} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={cardStyle(t.border, { padding: 24 })}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <h3 style={{ color: t.text, fontSize: 15 }}>Activity Log</h3>
          <select value={selectedDevice} onChange={function(e) { setSelectedDevice(e.target.value); }} style={inputStyle}>
            <option value="all">All Devices</option>
            {devices.map(function(d) { return <option key={d.id} value={d.id}>{d.name}</option>; })}
          </select>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid ' + t.border }}>
                {['Time', 'Device', 'IP', 'Status', 'Message'].map(function(h) {
                  return <th key={h} style={{ color: t.muted, fontWeight: 600, padding: '10px 12px', textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>;
                })}
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr><td colSpan={5} style={{ color: t.hint, textAlign: 'center', padding: 40 }}>No log entries yet.</td></tr>
              ) : filteredLogs.map(function(log) {
                return (
                  <tr key={log.id} style={{ borderBottom: '1px solid ' + t.rowBorder }}
                    onMouseEnter={function(e) { e.currentTarget.style.background = t.rowHover; }}
                    onMouseLeave={function(e) { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <td style={{ padding: '10px 12px', color: t.hint, whiteSpace: 'nowrap' }}>{formatTime(log.createdAt)}</td>
                    <td style={{ padding: '10px 12px', color: t.text, fontWeight: 500 }}>{(log.device && log.device.name) || '—'}</td>
                    <td style={{ padding: '10px 12px', color: t.muted, fontFamily: 'monospace' }}>{(log.device && log.device.ipAddress) || '—'}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ color: log.status === 'up' ? '#22c55e' : log.status === 'down' ? '#ef4444' : '#eab308', fontWeight: 700, fontSize: 11, letterSpacing: 1 }}>
                        {log.status === 'up' ? '● ONLINE' : log.status === 'down' ? '● OFFLINE' : '● UNKNOWN'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: t.muted }}>{log.message || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;