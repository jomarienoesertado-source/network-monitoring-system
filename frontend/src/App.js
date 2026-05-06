import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { io } from 'socket.io-client';
import Login from './Login';
import API from './api';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import Reports from './pages/Reports';
import Buildings from './pages/Buildings';
import StatusMap from './pages/StatusMap';
import NetworkDiagram from './pages/NetworkDiagram';
import AdminConsole from './pages/AdminConsole';
import logo from './logo.png.png';
import './App.css';

// Initialize socket at the module level with dynamic host
const socketHost = process.env.REACT_APP_SOCKET_URL || 
                   `http://${window.location.hostname}:5000`;
export const socket = io(socketHost);

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') !== 'light');
  const [showInfoModal, setShowInfoModal] = useState(false);

  const [notifications, setNotifications] = useState(() => {
    try { const s = localStorage.getItem('netmon_notifications'); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [unreadCount, setUnreadCount] = useState(() => {
    try { return parseInt(localStorage.getItem('netmon_unread') || '0', 10); } catch { return 0; }
  });

  useEffect(() => {
    try { localStorage.setItem('netmon_notifications', JSON.stringify(notifications.slice(0, 50))); } catch {}
  }, [notifications]);

  useEffect(() => {
    try { localStorage.setItem('netmon_unread', String(unreadCount)); } catch {}
  }, [unreadCount]);

  const addNotification = (n) => { setNotifications(p => [n, ...p].slice(0, 50)); setUnreadCount(c => c + 1); };
  const markAllRead = () => { setNotifications(p => p.map(n => ({ ...n, read: true }))); setUnreadCount(0); };
  const clearNotifications = () => {
    setNotifications([]); setUnreadCount(0);
    localStorage.removeItem('netmon_notifications');
    localStorage.removeItem('netmon_unread');
  };

  // Global Socket Listener for Notifications
  const lastAlertRef = useRef({});

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const handleStatusChange = (data) => {
      const now = Date.now();
      const alertKey = `${data.ipAddress}_${data.status}`;
      
      // DE-DUPLICATION: Ignore if the same alert for this IP arrived in the last 2 seconds
      if (lastAlertRef.current[alertKey] && (now - lastAlertRef.current[alertKey] < 2000)) {
        return;
      }
      
      lastAlertRef.current[alertKey] = now;

      const notif = {
        id: now,
        deviceId: data.id,
        name: data.name,
        ip: data.ipAddress,
        status: data.status,
        message: `${data.name} is now ${data.status === 'up' ? 'ONLINE' : 'OFFLINE'}`,
        time: new Date().toISOString(),
        read: false,
      };
      addNotification(notif);

      // Browser push notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`NetMon PGC — ${data.status === 'up' ? '✅ Online' : '❌ Offline'}`, {
          body: `${data.name} is now ${data.status === 'up' ? 'back online' : 'offline'}`,
          icon: '/favicon.ico',
        });
      }
    };

    socket.on('device_status_changed', handleStatusChange);
    socket.on('employee_status_changed', handleStatusChange);
    socket.on('office_status_changed', handleStatusChange);
    socket.on('equipment_status_changed', handleStatusChange);
    return () => {
      socket.off('device_status_changed', handleStatusChange);
      socket.off('employee_status_changed', handleStatusChange);
      socket.off('office_status_changed', handleStatusChange);
      socket.off('equipment_status_changed', handleStatusChange);
    };
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const s = localStorage.getItem('sidebarCollapsed');
    if (s === 'true') setCollapsed(true);
  }, []);

  const toggleSidebar = () => {
    setCollapsed(p => { localStorage.setItem('sidebarCollapsed', String(!p)); return !p; });
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      API.get('/auth/verify')
        .then(() => setUser(JSON.parse(savedUser)))
        .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); })
        .finally(() => setChecking(false));
    } else { setChecking(false); }
  }, []);

  const handleLogin = (u) => setUser(u);
  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };

  const theme = darkMode ? {
    bg: '#060e1a', sidebar: '#0d1b2a', sidebarBorder: '#1e3a5f',
    text: '#e2e8f0', textMuted: '#64748b',
    activeLinkBg: '#0c2340', activeLinkText: '#38bdf8',
    hoverBg: '#1e293b', mainBg: '#060e1a',
  } : {
    bg: 'linear-gradient(135deg,#e8eaf6 0%,#f3e5f5 50%,#e3f2fd 100%)',
    sidebar: 'rgba(255,255,255,0.75)', sidebarBorder: 'rgba(200,210,255,0.4)',
    text: '#2d3561', textMuted: '#8892b0',
    activeLinkBg: 'rgba(99,102,241,0.12)', activeLinkText: '#6366f1',
    hoverBg: 'rgba(99,102,241,0.07)', mainBg: 'transparent',
  };

  if (checking) return (
    <div style={{ minHeight: '100vh', background: darkMode ? '#0a0f1e' : 'linear-gradient(135deg,#e8eaf6,#f3e5f5,#e3f2fd)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: darkMode ? '#00d4ff' : '#6366f1', fontSize: 16, fontFamily: 'Segoe UI, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid ' + (darkMode ? '#38bdf8' : '#6366f1'), borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        Loading...
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!user) return <Login onLogin={handleLogin} />;

  const navItems = [
    { to: '/', label: 'Dashboard', icon: '🖥️', end: true },
    { to: '/devices', label: 'Devices', icon: '🖧' },
    { to: '/status-map', label: 'Status Map', icon: '🗺️' },
    { to: '/network-diagram', label: 'Network Diagram', icon: '🔗' },
    { to: '/reports', label: 'Reports', icon: '📊' },
    { to: '/buildings', label: 'Buildings', icon: '🏢' },
    { to: '/admin-cmd', label: 'Admin CMD', icon: '⌨️' },
  ];

  const sidebarWidth = collapsed ? 64 : 220;

  // Global props for notifications to be used in page headers
  const notifProps = { notifications, unreadCount, markAllRead, clearNotifications };

  return (
    <Router>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        *{box-sizing:border-box}
        body[data-theme="light"]{background:linear-gradient(135deg,#e8eaf6 0%,#f3e5f5 50%,#e3f2fd 100%);min-height:100vh}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:${darkMode ? '#334155' : 'rgba(99,102,241,0.25)'};border-radius:10px}
      `}</style>

      <div style={{ 
        display: 'flex', 
        height: '100vh', 
        overflow: 'hidden', 
        background: darkMode ? '#060e1a' : 'linear-gradient(135deg,#e8eaf6 0%,#f3e5f5 50%,#e3f2fd 100%)', 
        fontFamily: 'Segoe UI, sans-serif' 
      }}>

        {/* SIDEBAR */}
        <nav style={{
          width: sidebarWidth, minWidth: sidebarWidth,
          background: darkMode ? theme.sidebar : 'rgba(255,255,255,0.72)',
          backdropFilter: darkMode ? 'none' : 'blur(20px)',
          borderRight: '1px solid ' + theme.sidebarBorder,
          boxShadow: darkMode ? 'none' : '4px 0 24px rgba(99,102,241,0.08)',
          display: 'flex', flexDirection: 'column',
          transition: 'width 0.25s cubic-bezier(.4,0,.2,1), min-width 0.25s cubic-bezier(.4,0,.2,1)',
          overflow: 'hidden', height: '100vh', zIndex: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', padding: collapsed ? '18px 0' : '18px 14px', borderBottom: '1px solid ' + theme.sidebarBorder, gap: 8 }}>
            {!collapsed && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
                <img src={logo} alt="Capitol Logo" style={{ width: 60, height: 60, objectFit: 'contain', borderRadius: 8, flexShrink: 0, boxShadow: darkMode ? 'none' : '0 2px 8px rgba(99,102,241,0.15)' }} />
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ color: theme.text, fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' }}>NetMon</div>
                  <div style={{ color: theme.textMuted, fontSize: 10, whiteSpace: 'nowrap' }}>PGC Network</div>
                </div>
              </div>
            )}
            <button onClick={toggleSidebar} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}
              onMouseEnter={e => e.currentTarget.style.background = theme.hoverBg}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {[0,1,2].map(i => <span key={i} style={{ display: 'block', width: 18, height: 2, background: theme.textMuted, borderRadius: 2 }} />)}
            </button>
          </div>

          <ul style={{ listStyle: 'none', padding: '10px 0', margin: 0, flex: 1 }}>
            {navItems.map(item => (
              <li key={item.to} style={{ margin: '2px 8px' }}>
                <NavLink to={item.to} end={item.end} title={collapsed ? item.label : ''}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: collapsed ? '10px 0' : '10px 12px',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    textDecoration: 'none',
                    color: isActive ? theme.activeLinkText : theme.textMuted,
                    background: isActive ? theme.activeLinkBg : 'transparent',
                    borderRadius: 10,
                    boxShadow: isActive && !darkMode ? '0 2px 12px rgba(99,102,241,0.13)' : 'none',
                    fontSize: 13, fontWeight: isActive ? 600 : 400,
                    transition: 'all 0.18s', whiteSpace: 'nowrap', overflow: 'hidden',
                  })}
                  onMouseEnter={e => e.currentTarget.style.background = theme.hoverBg}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>

          <div style={{ padding: collapsed ? '12px 0' : '12px 14px', borderTop: '1px solid ' + theme.sidebarBorder, display: 'flex', flexDirection: 'column', alignItems: collapsed ? 'center' : 'stretch', gap: 10 }}>
            {!collapsed && (
              <div style={{ padding: '0 4px', marginBottom: 4 }}>
                <p style={{ color: theme.textMuted, fontSize: 10, opacity: 0.8, letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>© Informations System Division</span>
                </p>
              </div>
            )}
            <button onClick={() => setDarkMode(p => !p)} title={darkMode ? 'Light mode' : 'Dark mode'}
              style={{ background: darkMode ? '#1e293b' : 'rgba(99,102,241,0.08)', border: '1px solid ' + theme.sidebarBorder, borderRadius: 10, padding: collapsed ? '8px' : '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 8, color: theme.textMuted, fontSize: 13, width: '100%' }}
            >
              <span style={{ fontSize: 16 }}>{darkMode ? '☀️' : '🌙'}</span>
              {!collapsed && <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>}
            </button>

            {/* Info Icon Button */}
            <button onClick={() => setShowInfoModal(true)} title="System Information"
              style={{ background: darkMode ? '#1e293b' : 'rgba(99,102,241,0.08)', border: '1px solid ' + theme.sidebarBorder, borderRadius: 10, padding: collapsed ? '8px' : '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 8, color: theme.textMuted, fontSize: 13, width: '100%' }}
            >
              <span style={{ fontSize: 16 }}>ℹ️</span>
              {!collapsed && <span>About System</span>}
            </button>

            {!collapsed && <p style={{ color: theme.textMuted, fontSize: 12, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>👤 {user.username}</p>}
            <button onClick={handleLogout} title={collapsed ? 'Logout' : ''}
              style={{ backgroundColor: 'transparent', border: '1px solid #ef4444', borderRadius: 8, padding: collapsed ? '7px' : '6px 12px', color: '#ef4444', cursor: 'pointer', fontSize: collapsed ? 16 : 12, width: '100%', whiteSpace: 'nowrap' }}
            >{collapsed ? '⏻' : 'Logout'}</button>
          </div>
        </nav>

        {/* MAIN */}
        <main style={{ 
          flex: 1, 
          background: 'transparent', 
          overflowY: 'auto', 
          padding: '24px 32px 32px', 
          minWidth: 0, 
          color: theme.text,
          position: 'relative'
        }}>
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard user={user} onLogout={handleLogout} darkMode={darkMode} {...notifProps} />} />
              <Route path="/devices" element={<Devices darkMode={darkMode} {...notifProps} />} />
              <Route path="/status-map" element={<StatusMap darkMode={darkMode} {...notifProps} />} />
              <Route path="/network-diagram" element={<NetworkDiagram darkMode={darkMode} {...notifProps} />} />
              <Route path="/reports" element={<Reports darkMode={darkMode} {...notifProps} />} />
              <Route path="/buildings" element={<Buildings darkMode={darkMode} {...notifProps} />} />
              <Route path="/admin-cmd" element={<AdminConsole darkMode={darkMode} {...notifProps} />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* System Information Modal */}
      {showInfoModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.95)',
            border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'),
            borderRadius: 16, padding: 32, width: '90%', maxWidth: 500,
            maxHeight: '90vh', overflowY: 'auto',
            boxShadow: '0 24px 48px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ color: darkMode ? '#38bdf8' : '#6366f1', margin: 0 }}>System Information</h3>
              <button onClick={() => setShowInfoModal(false)} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 24 }}>×</button>
            </div>
            <div style={{ color: theme.text, fontSize: 13, lineHeight: '1.6' }}>
              <p style={{ marginBottom: 12, fontWeight: 600, color: darkMode ? '#38bdf8' : '#6366f1' }}>Overview</p>
              <p style={{ marginBottom: 16 }}>An optimized, high-performance Network Monitoring System (NetMon) for the Provincial Government of Cagayan. The system provides real-time visibility into network health through intelligent IP deduplication, low-latency socket communication, and multi-tier infrastructure tracking.</p>
              
              <p style={{ marginBottom: 8, fontWeight: 600, color: darkMode ? '#38bdf8' : '#6366f1' }}>Core Features</p>
              <ul style={{ paddingLeft: 18, marginBottom: 16 }}>
                <li>Real-time Monitoring: High-frequency polling with IP deduplication and sub-second database synchronization.</li>
                <li>Topology Mapping: Interactive status map and dynamic network diagram with instant status updates via WebSockets.</li>
                <li>Inventory Parity: Fully synchronized lifecycle management across devices, buildings, offices, and personnel.</li>
                <li>Diagnostic Suite: Live network analysis tools including multi-path Ping, Traceroute, and Connection Stability tests.</li>
                <li>Analytics & Reporting: Automated activity logging with downtime heatmaps and comprehensive Excel report generation.</li>
                <li>Remote Administration: Secure, low-latency command console for distributed server management and rapid diagnostics.</li>
              </ul>

              <div style={{ padding: '12px 16px', background: darkMode ? '#0f172a' : 'rgba(99,102,241,0.05)', borderRadius: 10, border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.4)') }}>
                <p style={{ fontSize: 11, color: theme.textMuted, marginBottom: 4 }}>DEVELOPED BY:</p>
                <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>Jomarie C. Norsertado</p>
                <p style={{ fontSize: 12 }}>University of Cagayan Valley | 4th Year Intern</p>
                <p style={{ fontSize: 12, color: theme.textMuted }}>Information Systems Division | Provincial Administrator</p>
                <p style={{ fontSize: 12, color: theme.textMuted }}>Provincial Government of Cagayan</p>
                <p style={{ fontSize: 11, marginTop: 8, color: darkMode ? '#38bdf8' : '#6366f1', fontWeight: 600 }}>April 2026</p>
              </div>
            </div>
            <button onClick={() => setShowInfoModal(false)} style={{
              marginTop: 24, width: '100%', background: darkMode ? '#334155' : 'rgba(99,102,241,0.1)',
              color: darkMode ? '#e2e8f0' : '#6366f1', border: 'none', borderRadius: 8, padding: '10px',
              cursor: 'pointer', fontWeight: 600
            }}>Close</button>
          </div>
        </div>
      )}
    </Router>
  );
}

export default App;