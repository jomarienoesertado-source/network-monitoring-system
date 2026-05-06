import React, { useState, useEffect, useRef } from 'react';

const formatTime = (d) => {
  const diff = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (diff < 60) return diff + 's ago';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  return Math.floor(diff / 86400) + 'd ago';
};

function NotificationBell({ notifications, unreadCount, markAllRead, clearNotifications, darkMode }) {
  const [show, setShow] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setShow(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => { setShow(p => !p); if (unreadCount > 0) markAllRead(); }}
        style={{
          background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)',
          backdropFilter: 'blur(10px)',
          border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'),
          borderRadius: 10, padding: '8px 12px',
          cursor: 'pointer', fontSize: 18,
          position: 'relative', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: '#ef4444', color: '#fff',
            borderRadius: '50%', width: 18, height: 18,
            fontSize: 10, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'pulse 1.5s infinite',
          }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {show && (
        <div style={{
          position: 'absolute', top: '110%', right: 0, width: 340,
          background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.98)',
          backdropFilter: 'blur(20px)',
          border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.5)'),
          borderRadius: 14,
          boxShadow: '0 16px 48px rgba(0,0,0,0.2)',
          zIndex: 1000, overflow: 'hidden',
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 16px',
            borderBottom: '1px solid ' + (darkMode ? '#334155' : 'rgba(200,210,255,0.3)'),
          }}>
            <span style={{ color: darkMode ? '#e2e8f0' : '#2d3561', fontSize: 14, fontWeight: 700 }}>🔔 Notifications</span>
            <button onClick={clearNotifications} style={{ background: 'transparent', border: 'none', color: darkMode ? '#64748b' : '#8892b0', cursor: 'pointer', fontSize: 11 }}>Clear all</button>
          </div>
          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <p style={{ color: darkMode ? '#475569' : '#8892b0', fontSize: 13, textAlign: 'center', padding: '24px 16px' }}>No notifications yet</p>
            ) : notifications.map(n => (
              <div key={n.id} style={{
                padding: '12px 16px',
                borderBottom: '1px solid ' + (darkMode ? '#0f172a' : 'rgba(200,210,255,0.2)'),
                background: n.read ? 'transparent' : (darkMode ? (n.status === 'up' ? '#052e1610' : '#2d0a0a30') : (n.status === 'up' ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)')),
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: darkMode ? '#e2e8f0' : '#2d3561', marginBottom: 2 }}>
                      <span style={{ color: n.status === 'up' ? '#22c55e' : '#ef4444', marginRight: 6 }}>●</span>{n.name}
                    </p>
                    <p style={{ fontSize: 11, color: darkMode ? '#64748b' : '#8892b0' }}>{n.message}</p>
                    <p style={{ fontSize: 10, color: darkMode ? '#475569' : '#a0aec0', fontFamily: 'monospace' }}>{n.ip}</p>
                  </div>
                  <span style={{ fontSize: 10, color: darkMode ? '#475569' : '#a0aec0', whiteSpace: 'nowrap' }}>{formatTime(n.time)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;