import React, { useState, useEffect, useRef } from 'react';
import API from '../api';
import NotificationBell from '../components/NotificationBell';
import { socket } from '../App';

const AdminConsole = ({ darkMode, notifications, unreadCount, markAllRead, clearNotifications }) => {
  const [history, setLogs] = useState([
    { type: 'info', text: 'Capitol NetMon — Remote Administration Console' },
    { type: 'info', text: 'Microsoft Windows [Version 10.0.19045.2251]' },
    { type: 'info', text: '(c) Microsoft Corporation. All rights reserved.' },
    { type: 'info', text: '' },
  ]);
  const [currentPath, setCurrentPath] = useState('C:\\');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Theme matching the system
  const t = darkMode ? {
    bg: '#0a0f1e',
    text: '#00ff41', // Classic Matrix/Terminal green
    path: '#38bdf8',
    border: '#1e3a5f',
    header: '#060e1a',
    titleBg: '#1e293b',
    titleText: '#aaa',
  } : {
    bg: '#f8fafc',
    text: '#1e293b',
    path: '#6366f1',
    border: 'rgba(200, 210, 255, 0.45)',
    header: 'rgba(255,255,255,0.85)',
    titleBg: '#e2e8f0',
    titleText: '#64748b',
  };

  useEffect(() => {
    // Get initial path from server
    API.get('/admin/path')
      .then(res => setCurrentPath(res.data.cwd))
      .catch(err => console.error('Failed to get path', err));
  }, []);

  useEffect(() => {
    const handleOutput = (data) => {
      setLogs(prev => {
        const last = prev[prev.length - 1];
        if (last && last.type === 'output') {
          // Append to last output entry
          const updated = [...prev];
          updated[updated.length - 1] = { ...last, text: last.text + data };
          return updated;
        } else {
          // Create new output entry
          return [...prev, { type: 'output', text: data }];
        }
      });
    };

    const handleDone = () => {
      setLoading(false);
    };

    const handleCwd = (newCwd) => {
      setCurrentPath(newCwd);
    };

    socket.on('admin_output', handleOutput);
    socket.on('admin_command_done', handleDone);
    socket.on('admin_cwd_updated', handleCwd);

    // Global listener for Ctrl+C
    const handleGlobalKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'c') {
        socket.emit('admin_kill_command');
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);

    return () => {
      socket.off('admin_output', handleOutput);
      socket.off('admin_command_done', handleDone);
      socket.off('admin_cwd_updated', handleCwd);
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommand = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const cmd = input.trim();
    setLogs(prev => [...prev, { type: 'command', path: currentPath, text: cmd }]);
    setCommandHistory(prev => [cmd, ...prev]);
    setHistoryIndex(-1);
    setInput('');
    setLoading(true);

    const token = localStorage.getItem('token');
    socket.emit('admin_run_command', { command: cmd, token });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.25s ease', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .terminal-scroll::-webkit-scrollbar { width: 8px; }
        .terminal-scroll::-webkit-scrollbar-track { background: ${darkMode ? '#050505' : '#f1f5f9'}; }
        .terminal-scroll::-webkit-scrollbar-thumb { background: ${darkMode ? '#333' : '#cbd5e1'}; border-radius: 4px; }
        .terminal-scroll::-webkit-scrollbar-thumb:hover { background: ${darkMode ? '#444' : '#94a3b8'}; }
      `}</style>

      {/* Header */}
      <div style={{
        position: 'sticky', top: -24, zIndex: 40,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        padding: '24px 0 16px', marginBottom: 16,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid ' + (darkMode ? '#1e293b' : 'rgba(200, 210, 255, 0.4)'),
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <div>
          <h2 style={{ color: darkMode ? '#38bdf8' : '#6366f1', fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em' }}>Admin Console</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 2 }}>
            <p style={{ color: darkMode ? '#64748b' : '#8892b0', fontSize: 13 }}>Secure remote server administration</p>
            <span style={{ height: 4, width: 4, borderRadius: '50%', background: '#475569' }}></span>
            <p style={{ color: '#f59e0b', fontSize: 11, fontWeight: 600 }}>Tip: Press Ctrl + C to stop a command</p>
          </div>
        </div>
        <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
      </div>

      {/* Terminal Container */}
      <div 
        onClick={() => inputRef.current?.focus()}
        style={{
          flex: 1,
          background: t.bg,
          borderRadius: '12px',
          border: '1px solid ' + t.border,
          boxShadow: darkMode ? 'none' : '0 12px 32px rgba(99, 102, 241, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          fontFamily: '"Consolas", "Courier New", monospace',
          marginBottom: '20px',
          maxHeight: 'calc(100vh - 160px)'
        }}
      >
        {/* Terminal Title Bar */}
        <div style={{
          background: t.titleBg,
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid ' + t.border
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f56' }}></div>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ffbd2e' }}></div>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#27c93f' }}></div>
          </div>
          <span style={{ color: t.titleText, fontSize: '11px', fontWeight: 600 }}>Administrator: Command Prompt</span>
          <div style={{ width: 40 }}></div>
        </div>

        {/* Terminal Content */}
        <div 
          ref={scrollRef}
          className="terminal-scroll"
          style={{
            flex: 1,
            padding: '20px',
            overflowY: 'auto',
            fontSize: '13px',
            lineHeight: '1.6',
            color: t.text
          }}
        >
          {history.map((log, i) => (
            <div key={i} style={{ marginBottom: log.type === 'command' ? '4px' : '2px' }}>
              {log.type === 'command' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ color: t.path, fontWeight: 600 }}>{log.path}&gt;</span>
                  <span style={{ color: t.text }}>{log.text}</span>
                </div>
              )}
              {log.type === 'output' && (
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', opacity: 0.9 }}>{log.text}</pre>
              )}
              {log.type === 'info' && (
                <div style={{ opacity: 0.7 }}>{log.text}</div>
              )}
              {log.type === 'error' && (
                <div style={{ color: '#ff6b6b' }}>{log.text}</div>
              )}
            </div>
          ))}

          {/* Current Input Line */}
          <form onSubmit={handleCommand} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <span style={{ color: t.path, whiteSpace: 'nowrap', fontWeight: 600 }}>{currentPath}&gt;</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              autoFocus
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: t.text,
                fontFamily: 'inherit',
                fontSize: 'inherit',
                flex: 1,
                minWidth: '200px',
                padding: 0
              }}
            />
          </form>
          {loading && <div style={{ color: '#aaa', fontSize: '12px', marginTop: '8px', fontStyle: 'italic' }}>Executing remote command...</div>}
        </div>
      </div>
    </div>
  );
};

export default AdminConsole;