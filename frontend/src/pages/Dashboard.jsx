import React, { useEffect, useState, } from 'react';
import API from '../api';
import { socket } from '../App';

const statusColor = function(status) {
  if (status === 'up') return '#22c55e';
  if (status === 'down') return '#ef4444';
  return '#eab308';
};

const statusBg = function(status, dark) {
  if (!dark) {
    if (status === 'up') return 'rgba(34,197,94,0.08)';
    if (status === 'down') return 'rgba(239,68,68,0.08)';
    return 'rgba(234,179,8,0.08)';
  }
  if (status === 'up') return '#052e16';
  if (status === 'down') return '#2d0a0a';
  return '#1c1a05';
};

const statusLabel = function(status) {
  if (status === 'up') return 'ONLINE';
  if (status === 'down') return 'OFFLINE';
  return 'UNKNOWN';
};

const ITEMS_PER_PAGE = 10;

function StatCard({ label, value, color, onClick, darkMode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={function() { setHovered(true); }}
      onMouseLeave={function() { setHovered(false); }}
      style={{
        background: darkMode ? '#1e293b' : hovered && onClick ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.65)',
        backdropFilter: darkMode ? 'none' : 'blur(16px)',
        WebkitBackdropFilter: darkMode ? 'none' : 'blur(16px)',
        border: darkMode ? '1px solid ' + color + '40' : '1px solid ' + (hovered && onClick ? color + '60' : 'rgba(200,210,255,0.5)'),
        borderRadius: 16, padding: '20px 24px', flex: 1, minWidth: 130,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.22s cubic-bezier(.4,0,.2,1)',
        boxShadow: darkMode ? 'none' : hovered && onClick
          ? '0 8px 32px ' + color + '22, inset 0 1px 0 rgba(255,255,255,0.9)'
          : '0 4px 20px rgba(99,102,241,0.07), inset 0 1px 0 rgba(255,255,255,0.8)',
        transform: hovered && onClick ? 'translateY(-2px)' : 'none',
      }}
    >
      <p style={{ color: darkMode ? '#64748b' : '#8892b0', fontSize: 13, marginBottom: 6 }}>{label}</p>
      <h2 style={{ color: color, fontSize: 28, fontWeight: 700 }}>{value}</h2>
      {onClick && (
        <p style={{ color: darkMode ? '#475569' : color + 'aa', fontSize: 11, marginTop: 4 }}>Click to view →</p>
      )}
    </div>
  );
}

function DeviceCard({ device, darkMode }) {
  const sc = statusColor(device.status);
  return (
    <div style={{
      background: darkMode ? statusBg(device.status, true) : 'rgba(255,255,255,0.65)',
      backdropFilter: darkMode ? 'none' : 'blur(12px)',
      WebkitBackdropFilter: darkMode ? 'none' : 'blur(12px)',
      border: darkMode ? '1px solid ' + sc + '30' : '1px solid rgba(200,210,255,0.45)',
      borderRadius: 12, padding: '12px 14px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      transition: 'all 0.18s',
      boxShadow: darkMode ? 'none' : '0 2px 10px rgba(99,102,241,0.05), inset 0 1px 0 rgba(255,255,255,0.7)',
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 600, fontSize: 13, color: darkMode ? '#e2e8f0' : '#2d3561', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {device.name}
        </p>
        <p style={{ fontSize: 11, color: darkMode ? '#64748b' : '#8892b0' }}>
          <span
            onClick={function() { window.open('http://' + device.ipAddress, '_blank'); }}
            style={{ color: darkMode ? '#38bdf8' : '#6366f1', cursor: 'pointer', textDecoration: 'underline' }}
          >{device.ipAddress}</span>
          {' — '}{device.type}
        </p>
        {device.remarks && (
          <p style={{ fontSize: 10, color: '#f59e0b', marginTop: 2 }}>⚠ {device.remarks}</p>
        )}
      </div>
      <span style={{ fontSize: 10, fontWeight: 700, color: sc, letterSpacing: 1, whiteSpace: 'nowrap', marginLeft: 10, flexShrink: 0 }}>
        ● {statusLabel(device.status)}
      </span>
    </div>
  );
}

function DownIncidentsPage({ onBack, darkMode }) {
  const [downDevices, setDownDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fixing, setFixing] = useState(null);

  useEffect(function() { fetchDownDevices(); }, []);

  const fetchDownDevices = async function() {
    try {
      const res = await API.get('/devices');
      setDownDevices(res.data.data.filter(function(d) { return d.status === 'down'; }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleFixed = async function(device) {
    setFixing(device.id);
    try {
      await API.put('/devices/' + device.id, Object.assign({}, device, {
        status: 'up',
        remarks: device.remarks ? device.remarks + ' - Fixed' : 'Fixed',
      }));
      setDownDevices(function(prev) { return prev.filter(function(d) { return d.id !== device.id; }); });
    } catch (err) { console.error(err); }
    finally { setFixing(null); }
  };

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      <div style={{
        position: 'sticky', top: -24, zIndex: 40,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(16px)',
        padding: '24px 0 16px', marginBottom: 24,
        display: 'flex', alignItems: 'center', gap: 16,
        borderBottom: '1px solid ' + (darkMode ? '#1e293b' : 'rgba(200, 210, 255, 0.4)'),
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <button onClick={onBack} style={{
          background: darkMode ? 'transparent' : 'rgba(255,255,255,0.65)',
          backdropFilter: 'blur(10px)',
          border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'),
          borderRadius: 10, padding: '7px 16px',
          color: darkMode ? '#94a3b8' : '#6366f1',
          cursor: 'pointer', fontSize: 13,
        }}>← Back</button>
        <div>
          <h2 style={{ color: '#ef4444', fontSize: 22, fontWeight: 700 }}>Down Incidents</h2>
          <p style={{ color: darkMode ? '#64748b' : '#8892b0', fontSize: 13 }}>
            {downDevices.length} device{downDevices.length !== 1 ? 's' : ''} currently offline
          </p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: darkMode ? '#64748b' : '#8892b0', textAlign: 'center', padding: 40 }}>Loading...</p>
      ) : downDevices.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: 60,
          background: darkMode ? '#052e16' : 'rgba(34,197,94,0.08)',
          borderRadius: 16, border: '1px solid rgba(34,197,94,0.2)',
        }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>✅</p>
          <p style={{ color: '#22c55e', fontSize: 18, fontWeight: 700 }}>All devices are online!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {downDevices.map(function(device) {
            return (
              <div key={device.id} style={{
                background: darkMode ? '#2d0a0a' : 'rgba(255,255,255,0.65)',
                backdropFilter: 'blur(12px)',
                border: darkMode ? '1px solid #ef444430' : '1px solid rgba(239,68,68,0.2)',
                borderRadius: 12, padding: '16px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16,
              }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 14, color: darkMode ? '#e2e8f0' : '#2d3561', marginBottom: 4 }}>
                    {device.name}
                  </p>
                  <p style={{ fontSize: 12, color: darkMode ? '#64748b' : '#8892b0' }}>
                    {device.ipAddress} — {device.type} — {device.location || '—'}
                  </p>
                  {device.remarks && (
                    <p style={{ fontSize: 11, color: '#f59e0b', marginTop: 3 }}>⚠ {device.remarks}</p>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#ef4444', letterSpacing: 1 }}>OFFLINE</span>
                  <button
                    onClick={function() { handleFixed(device); }}
                    disabled={fixing === device.id}
                    style={{
                      background: darkMode ? '#052e16' : 'rgba(34,197,94,0.1)',
                      border: '1px solid #22c55e', borderRadius: 10,
                      padding: '8px 18px', color: '#22c55e',
                      cursor: fixing === device.id ? 'not-allowed' : 'pointer',
                      fontSize: 12, fontWeight: 600,
                    }}
                  >
                    {fixing === device.id ? 'Fixing...' : '✔ Fixed / Solved'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────
function Dashboard({ user, onLogout, darkMode, notifications, unreadCount, addNotification, markAllRead, clearNotifications }) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDownPage, setShowDownPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(function() {
    fetchDevices();
    const interval = setInterval(fetchDevices, 30000);

    const handleSocketUpdate = function(data) {
      setDevices(function(prev) {
        return prev.map(function(d) {
          return d.id === data.id ? Object.assign({}, d, { status: data.status }) : d;
        });
      });
    };

    socket.on('device_status_changed', handleSocketUpdate);
    return function() { clearInterval(interval); socket.off('device_status_changed', handleSocketUpdate); };
  }, []);

  const fetchDevices = async function() {
    try {
      const res = await API.get('/devices');
      setDevices(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const total = devices.length;
  const up = devices.filter(function(d) { return d.status === 'up'; }).length;
  const down = devices.filter(function(d) { return d.status === 'down'; }).length;
  const unknown = devices.filter(function(d) { return d.status === 'unknown'; }).length;
  const types = ['all'].concat(Array.from(new Set(devices.map(function(d) { return d.type; }))));

  const filtered = devices.filter(function(d) {
    const matchStatus = filter === 'all' || d.status === filter;
    const matchType = typeFilter === 'all' || d.type === typeFilter;
    const matchSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.ipAddress.includes(search) ||
      (d.location || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchType && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleFilterChange = function(setter) {
    return function(val) { setter(val); setCurrentPage(1); };
  };

  const inputStyle = {
    background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)',
    backdropFilter: darkMode ? 'none' : 'blur(10px)',
    border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'),
    borderRadius: 10, padding: '8px 12px',
    color: darkMode ? '#e2e8f0' : '#2d3561',
    fontSize: 12, outline: 'none',
  };

  const formatNotifTime = function(d) {
    const diff = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
    if (diff < 60) return diff + 's ago';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return Math.floor(diff / 86400) + 'd ago';
  };

  if (showDownPage) {
    return <DownIncidentsPage darkMode={darkMode} onBack={function() { setShowDownPage(false); fetchDevices(); }} />;
  }

  if (loading) return (
    <div style={{ color: darkMode ? '#64748b' : '#8892b0', padding: 40, textAlign: 'center' }}>
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        border: '3px solid ' + (darkMode ? '#38bdf8' : '#6366f1'),
        borderTopColor: 'transparent',
        animation: 'spin 0.8s linear infinite',
        margin: '0 auto 12px',
      }} />
      Loading devices...
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  );

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      <style>{'@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}'}</style>

      {/* Header — Floating/Sticky */}
      <div style={{
        position: 'sticky', top: -24, zIndex: 40,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        padding: '24px 0 16px', marginBottom: 24,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid ' + (darkMode ? '#1e293b' : 'rgba(200, 210, 255, 0.4)'),
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <div>
          <h2 style={{ color: darkMode ? '#38bdf8' : '#6366f1', fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em' }}>Dashboard</h2>
          <p style={{ color: darkMode ? '#64748b' : '#8892b0', fontSize: 13, marginTop: 2 }}>
            Provincial Government of Cagayan • Network Monitoring System
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ color: darkMode ? '#e2e8f0' : '#2d3561', fontSize: 13, fontWeight: 600 }}>
              {user ? user.username : 'Admin'}
            </span>
            <span style={{ color: darkMode ? '#64748b' : '#8892b0', fontSize: 11 }}>System Administrator</span>
          </div>
          <button onClick={onLogout} style={{
            backgroundColor: 'transparent', border: '1px solid #ef4444',
            borderRadius: 10, padding: '8px 16px',
            color: '#ef4444', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#ef444410'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
          >Logout</button>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
        <StatCard darkMode={darkMode} label="Total Devices" value={total} color={darkMode ? '#38bdf8' : '#6366f1'} />
        <StatCard darkMode={darkMode} label="Online" value={up} color="#22c55e" />
        <StatCard darkMode={darkMode} label="Offline" value={down} color="#ef4444" onClick={function() { setShowDownPage(true); }} />
        <StatCard darkMode={darkMode} label="Unknown" value={unknown} color="#eab308" />
      </div>

      {/* Split layout */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>

        {/* LEFT — Device list */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <input
              type="text" placeholder="Search devices..."
              value={search}
              onChange={function(e) { handleFilterChange(setSearch)(e.target.value); }}
              style={Object.assign({}, inputStyle, { flex: 1, minWidth: 160 })}
            />
            <select value={filter} onChange={function(e) { handleFilterChange(setFilter)(e.target.value); }} style={Object.assign({}, inputStyle, { cursor: 'pointer' })}>
              <option value="all">All Statuses</option>
              <option value="up">Online</option>
              <option value="down">Offline</option>
              <option value="unknown">Unknown</option>
            </select>
            <select value={typeFilter} onChange={function(e) { handleFilterChange(setTypeFilter)(e.target.value); }} style={Object.assign({}, inputStyle, { cursor: 'pointer' })}>
              {types.map(function(tp) { return <option key={tp} value={tp}>{tp === 'all' ? 'All Types' : tp}</option>; })}
            </select>
          </div>

          <p style={{ color: darkMode ? '#475569' : '#8892b0', fontSize: 12, marginBottom: 10 }}>
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} devices
          </p>

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: 8,
            maxHeight: 'calc(100vh - 140px)',
            overflowY: 'auto',
            paddingRight: 4
          }}>
            {paginated.length === 0 ? (
              <p style={{ color: darkMode ? '#475569' : '#8892b0', textAlign: 'center', padding: 40 }}>
                No devices match your search.
              </p>
            ) : paginated.map(function(device) {
              return <DeviceCard key={device.id} device={device} darkMode={darkMode} />;
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
              <button
                onClick={function() { setCurrentPage(function(p) { return Math.max(1, p - 1); }); }}
                disabled={currentPage === 1}
                style={{
                  background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)',
                  border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'),
                  borderRadius: 8, padding: '6px 12px',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  color: darkMode ? '#64748b' : '#8892b0',
                  fontSize: 13, opacity: currentPage === 1 ? 0.4 : 1,
                }}
              >← Prev</button>

              {Array.from({ length: totalPages }, function(_, i) { return i + 1; })
                .filter(function(p) { return Math.abs(p - currentPage) <= 2 || p === 1 || p === totalPages; })
                .reduce(function(acc, p, idx, arr) {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                  acc.push(p); return acc;
                }, [])
                .map(function(p, idx) {
                  if (p === '...') return <span key={'e' + idx} style={{ color: darkMode ? '#475569' : '#8892b0', fontSize: 13 }}>…</span>;
                  return (
                    <button key={p} onClick={function() { setCurrentPage(p); }}
                      style={{
                        background: currentPage === p ? '#0369a1' : (darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)'),
                        border: '1px solid ' + (currentPage === p ? '#0369a1' : (darkMode ? '#334155' : 'rgba(200,210,255,0.5)')),
                        borderRadius: 8, padding: '6px 12px',
                        cursor: 'pointer',
                        color: currentPage === p ? '#fff' : (darkMode ? '#64748b' : '#8892b0'),
                        fontSize: 13, fontWeight: currentPage === p ? 700 : 400, minWidth: 36,
                      }}
                    >{p}</button>
                  );
                })}

              <button
                onClick={function() { setCurrentPage(function(p) { return Math.min(totalPages, p + 1); }); }}
                disabled={currentPage === totalPages}
                style={{
                  background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)',
                  border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'),
                  borderRadius: 8, padding: '6px 12px',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  color: darkMode ? '#64748b' : '#8892b0',
                  fontSize: 13, opacity: currentPage === totalPages ? 0.4 : 1,
                }}
              >Next →</button>
            </div>
          )}
        </div>

        {/* RIGHT — Live Alerts panel */}
        <div style={{ width: 300, flexShrink: 0 }}>
          <div style={{
            background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.45)'),
            borderRadius: 14, overflow: 'hidden',
            boxShadow: darkMode ? 'none' : '0 4px 20px rgba(99,102,241,0.08)',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '14px 16px',
              borderBottom: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.3)'),
            }}>
              <span style={{ color: darkMode ? '#e2e8f0' : '#2d3561', fontSize: 14, fontWeight: 700 }}>
                🔔 Live Alerts
                {unreadCount > 0 && (
                  <span style={{
                    marginLeft: 8, background: '#ef4444', color: '#fff',
                    borderRadius: '50%', width: 18, height: 18,
                    fontSize: 10, fontWeight: 700,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </span>
              <button onClick={clearNotifications} style={{
                background: 'transparent', border: 'none',
                color: darkMode ? '#64748b' : '#8892b0', cursor: 'pointer', fontSize: 11,
              }}>Clear</button>
            </div>
            <div style={{ maxHeight: 'calc(100vh - 140px)', overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 32 }}>
                  <p style={{ fontSize: 24, marginBottom: 8 }}>🔕</p>
                  <p style={{ color: darkMode ? '#475569' : '#8892b0', fontSize: 13 }}>No alerts yet</p>
                  <p style={{ color: darkMode ? '#334155' : '#a0aec0', fontSize: 11, marginTop: 4 }}>
                    Alerts appear when devices change status
                  </p>
                </div>
              ) : notifications.map(function(n) {
                return (
                  <div key={n.id} style={{
                    padding: '11px 14px',
                    borderBottom: '1px solid ' + (darkMode ? '#0f172a' : 'rgba(200,210,255,0.2)'),
                    background: n.read ? 'transparent'
                      : (darkMode
                        ? (n.status === 'up' ? '#052e1620' : '#2d0a0a40')
                        : (n.status === 'up' ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.06)')),
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 12, fontWeight: 600, color: darkMode ? '#e2e8f0' : '#2d3561', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <span style={{ color: n.status === 'up' ? '#22c55e' : '#ef4444', marginRight: 5 }}>
                            {n.status === 'up' ? '✅' : '❌'}
                          </span>
                          {n.name}
                        </p>
                        <p style={{ fontSize: 10, color: darkMode ? '#64748b' : '#8892b0' }}>{n.message}</p>
                        <p style={{ fontSize: 9, color: darkMode ? '#334155' : '#a0aec0', marginTop: 1, fontFamily: 'monospace' }}>{n.ip}</p>
                      </div>
                      <span style={{ fontSize: 10, color: darkMode ? '#475569' : '#a0aec0', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        {formatNotifTime(n.time)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;