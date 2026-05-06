import React, { useEffect, useState } from 'react';
import API from '../api';
import NotificationBell from '../components/NotificationBell';

const DEFAULT_IDF = [
  { ip: "172.16.100.2",  label: "TFLC ACCESS SWITCH" },
  { ip: "172.16.100.3",  label: "ENG ACCESS SWITCH" },
  { ip: "172.16.100.4",  label: "PA/PSWDO ACCESS SWITCH" },
  { ip: "172.16.100.5",  label: "FINANCE ACCESS SWITCH" },
  { ip: "172.16.100.6",  label: "GUEST HOUSE ACCESS SW" },
  { ip: "172.16.100.7",  label: "KAMARANAN ACCESS SW" },
  { ip: "172.16.100.8",  label: "HR ACCESS SWITCH" },
  { ip: "172.16.100.9",  label: "CLINIC ACCESS SWITCH" },
  { ip: "172.16.100.10", label: "SP ACCESS SWITCH" },
  { ip: "172.16.100.11", label: "GSO ACCESS SWITCH" },
  { ip: "172.16.100.12", label: "MAIN BLD ACCESS SWITCH" },
  { ip: "172.16.100.14", label: "PGC MAIN ACCESS SWITCH" },
];

const DEFAULT_VLAN_DEPT = [
  { ip: "172.16.12.1",   label: "TFLC_VLAN" },
  { ip: "172.16.10.1",   label: "ENG_VLAN" },
  { ip: "172.16.13.1",   label: "PA/PSWDO_VLAN" },
  { ip: "172.16.14.1",   label: "FINANCE_VLAN" },
  { ip: "172.16.15.1",   label: "GUEST_HOUSE_VLAN" },
  { ip: "172.16.16.1",   label: "KAMARANAN_VLAN" },
  { ip: "172.16.17.1",   label: "HR_VLAN" },
  { ip: "172.16.18.1",   label: "CLINIC_VLAN" },
  { ip: "172.16.19.1",   label: "SP_VLAN" },
  { ip: "172.16.20.1",   label: "GSO_VLAN" },
  { ip: "172.16.21.1",   label: "MAINBLDG_VLAN" },
  { ip: "172.16.30.127", label: "PGC_VLAN" },
];

const DEFAULT_AP_COLUMNS = [
  [
    { ip: "172.16.100.119", label: "AP 19 - TFLC GF" },
    { ip: "172.16.100.120", label: "AP 20 - TFLC 2F" },
  ],
  [
    { ip: "172.16.100.104", label: "AP 4 - ENG GF" },
    { ip: "172.16.100.105", label: "AP 5 - ENG 2F" },
    { ip: "172.16.100.106", label: "AP 6 - ENG 2F" },
    { ip: "172.16.10.100",  label: "PHO ANTENNA" },
    { ip: "172.16.10.45",   label: "GASAT ANTENNA" },
  ],
  [{ ip: "172.16.100.107", label: "AP 7 - PSWDO GF" }],
  [
    { ip: "172.16.100.108", label: "AP 8 - FINANCE GF" },
    { ip: "172.16.100.109", label: "AP 9 - FINANCE GF" },
    { ip: "172.16.100.110", label: "AP 10 - FINANCE 2F" },
    { ip: "172.16.100.111", label: "AP 11 - FINANCE 2F" },
  ],
  [
    { ip: "172.16.100.112", label: "AP 12 - GUEST GF" },
    { ip: "172.16.100.113", label: "AP 13 - GUEST GF" },
    { ip: "172.16.100.114", label: "AP 14 - GUEST GF" },
    { ip: "172.16.16.19",   label: "PPDO Satellite" },
  ],
  [
    { ip: "172.16.100.128", label: "AP 28 - KAM 1F" },
    { ip: "172.16.100.132", label: "AP 32 - KAM 2F" },
  ],
  [
    { ip: "172.16.100.115", label: "AP 15 - HR GF" },
    { ip: "172.16.100.116", label: "AP 16 - HR 2F" },
    { ip: "172.16.100.117", label: "AP 17 - HR 2F" },
    { ip: "172.16.100.118", label: "AP 18 - HR 2F" },
  ],
  [
    { ip: "172.16.100.101", label: "AP 1 - CLINIC" },
    { ip: "172.16.100.102", label: "AP 2 - CLINIC" },
    { ip: "172.16.100.103", label: "AP 3 - CLINIC" },
  ],
  [
    { ip: "172.16.100.121", label: "AP 21 - SP GF" },
    { ip: "172.16.100.122", label: "AP 22 - SP GF" },
    { ip: "172.16.100.23",  label: "AP 23 - SP GF" },
  ],
  [
    { ip: "172.16.100.124", label: "AP 24 - GSO GF" },
    { ip: "172.16.100.125", label: "AP 25 - GSO GF" },
    { ip: "172.16.100.126", label: "AP 26 - GSO GF" },
    { ip: "172.16.100.131", label: "AP 31 - INFO SYS" },
  ],
  [
    { ip: "172.16.100.127", label: "AP 27 - Conf Room" },
    { ip: "172.16.100.88",  label: "AP 28 - KAMAROV" },
    { ip: "172.16.100.129", label: "AP 29 - PROV ADMIN" },
    { ip: "172.16.100.130", label: "AP 30 - INT AUDIT" },
    { ip: "172.16.100.133", label: "AP 33 - ATTY CHARO" },
    { ip: "172.16.100.134", label: "AP 34 - RPOC" },
    { ip: "172.16.100.135", label: "AP 35 - Lobby 1F" },
    { ip: "172.16.100.136", label: "AP 36 - Chief Staff" },
    { ip: "172.16.100.137", label: "AP 37 - Conf Room" },
    { ip: "172.16.100.138", label: "AP 38 - Conf 2F" },
    { ip: "172.16.100.139", label: "AP 39 - Gov Office" },
    { ip: "172.16.100.140", label: "AP 40 - Lobby 2F" },
    { ip: "172.16.100.132_MB", label: "AP 32 - PROCUREMENT" },
  ],
  [
    { ip: "172.16.100.151", label: "PPDO AP Ctrl 2" },
    { ip: "172.16.100.200", label: "PPDO AP Ctrl 1" },
    { ip: "172.16.100.152", label: "PPDO AP1" },
    { ip: "172.16.100.153", label: "PPDO AP2" },
    { ip: "172.16.100.154", label: "PPDO AP3" },
    { ip: "172.16.100.155", label: "PPDO AP4" },
    { ip: "172.16.100.213", label: "PPDO AP9" },
  ],
];

function DevicePopup({ node, onClose, darkMode }) {
  if (!node) return null;
  const sc = node.status === 'up' ? '#22c55e' : node.status === 'down' ? '#ef4444' : '#eab308';
  const sl = node.status === 'up' ? 'ONLINE' : node.status === 'down' ? 'OFFLINE' : 'UNKNOWN';

  const t = darkMode ? {
    bg: '#1e293b', border: '#334155', text: '#e2e8f0',
    muted: '#64748b', inner: '#0f172a',
  } : {
    bg: 'rgba(255,255,255,0.92)', border: 'rgba(200,210,255,0.45)',
    text: '#2d3561', muted: '#8892b0', inner: 'rgba(255,255,255,0.5)',
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: darkMode ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.4)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <div style={{
        background: t.bg, borderRadius: 12, padding: 24,
        width: '100%', maxWidth: 380,
        border: '1px solid ' + t.border,
        boxShadow: darkMode ? 'none' : '0 24px 48px rgba(99,102,241,0.15)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <h3 style={{ color: darkMode ? '#e2e8f0' : '#2d3561', fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{node.label}</h3>
            <span style={{ background: sc + '20', color: sc, border: '1px solid ' + sc + '40', borderRadius: 6, padding: '2px 10px', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>● {sl}</span>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: t.muted, cursor: 'pointer', fontSize: 22 }}>×</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {[
            { label: 'IP Address', value: node.ip, mono: true },
            { label: 'Type', value: node.type },
            { label: 'Location', value: node.location },
            { label: 'Device Model', value: node.deviceName },
            { label: 'Connected To', value: node.connectedToName },
            { label: 'Remarks', value: node.remarks },
          ].map(function(field) {
            if (!field.value) return null;
            return (
              <div key={field.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid ' + (darkMode ? '#0f172a' : 'rgba(200,210,255,0.3)') }}>
                <span style={{ color: t.muted, fontSize: 12 }}>{field.label}</span>
                <span style={{ color: t.text, fontSize: 12, textAlign: 'right', fontFamily: field.mono ? 'monospace' : 'inherit' }}>{field.value}</span>
              </div>
            );
          })}
        </div>
        {node.ip && (
          <button
            onClick={function() { window.open('http://' + node.ip, '_blank'); }}
            style={{ marginTop: 16, width: '100%', background: '#0369a1', color: '#fff', border: 'none', borderRadius: 8, padding: '10px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
          >🌐 Open Device Admin Page</button>
        )}
      </div>
    </div>
  );
}

function EditPanel({ idfData, apColumns, vlanDeptData, allDevices, onSave, onClose }) {
  const [localIdf, setLocalIdf] = useState(JSON.parse(JSON.stringify(idfData)));
  const [localAp, setLocalAp] = useState(JSON.parse(JSON.stringify(apColumns)));
  const [localVlan, setLocalVlan] = useState(JSON.parse(JSON.stringify(vlanDeptData)));
  const [tab, setTab] = useState('idf');
  const [saving, setSaving] = useState(false);

  const inputStyle = { background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: '5px 8px', color: '#e2e8f0', fontSize: 12, outline: 'none' };

  const addIdf = function() { setLocalIdf([...localIdf, { ip: '', label: 'New Switch' }]); setLocalAp([...localAp, []]); setLocalVlan([...localVlan, { ip: '', label: 'New VLAN' }]); };
  const removeIdf = function(i) { if (!window.confirm('Remove column "' + localIdf[i].label + '" and all its devices?')) return; setLocalIdf(localIdf.filter(function(_, idx) { return idx !== i; })); setLocalAp(localAp.filter(function(_, idx) { return idx !== i; })); setLocalVlan(localVlan.filter(function(_, idx) { return idx !== i; })); };
  const updateIdf = function(i, field, val) { const n = [...localIdf]; n[i] = Object.assign({}, n[i], { [field]: val }); setLocalIdf(n); };
  const updateVlan = function(i, field, val) { const n = [...localVlan]; n[i] = Object.assign({}, n[i], { [field]: val }); setLocalVlan(n); };
  const addAp = function(colIdx) { setLocalAp(localAp.map(function(col, i) { return i === colIdx ? [...col, { ip: '', label: 'New Device' }] : col; })); };
  const removeAp = function(colIdx, apIdx) { setLocalAp(localAp.map(function(col, i) { return i === colIdx ? col.filter(function(_, j) { return j !== apIdx; }) : col; })); };
  const updateAp = function(colIdx, apIdx, field, val) { setLocalAp(localAp.map(function(col, i) { return i === colIdx ? col.map(function(ap, j) { return j === apIdx ? Object.assign({}, ap, { [field]: val }) : ap; }) : col; })); };
  const fillFromDevice = function(colIdx, apIdx, device) { updateAp(colIdx, apIdx, 'ip', device.ipAddress); updateAp(colIdx, apIdx, 'label', device.name); };
  const fillIdfFromDevice = function(i, device) { updateIdf(i, 'ip', device.ipAddress); updateIdf(i, 'label', device.name); };

  const handleSave = async function() {
    setSaving(true);
    try {
      await API.post('/diagram/layout', { idfData: localIdf, apColumns: localAp, vlanDeptData: localVlan });
      onSave(localIdf, localAp, localVlan);
      onClose();
    } catch (err) { alert('Error saving layout.'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500 }}>
      <div style={{ background: '#1e293b', borderRadius: 12, padding: 24, width: '95%', maxWidth: 780, maxHeight: '90vh', border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ color: '#38bdf8', fontSize: 16, fontWeight: 700 }}>✏️ Edit Network Diagram</h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 22 }}>×</button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {[{ key: 'idf', label: '🔌 IDF Switches' }, { key: 'vlan', label: '🔀 VLANs' }, { key: 'ap', label: '📶 Devices per Column' }].map(function(tabItem) {
            return (
              <button key={tabItem.key} onClick={function() { setTab(tabItem.key); }} style={{ background: tab === tabItem.key ? '#0369a1' : '#0f172a', color: tab === tabItem.key ? '#fff' : '#64748b', border: '1px solid ' + (tab === tabItem.key ? '#0369a1' : '#334155'), borderRadius: 8, padding: '7px 16px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>{tabItem.label}</button>
            );
          })}
        </div>
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
          {tab === 'idf' && (
            <div>
              <p style={{ color: '#64748b', fontSize: 12, marginBottom: 12 }}>Add, remove, or edit IDF Access Switch columns.</p>
              {localIdf.map(function(idf, i) {
                return (
                  <div key={i} style={{ background: '#0f172a', borderRadius: 8, padding: 12, marginBottom: 10, border: '1px solid #334155' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ color: '#38bdf8', fontSize: 12, fontWeight: 700 }}>Column {i + 1}</span>
                      <button onClick={function() { removeIdf(i); }} style={{ background: '#7f1d1d', color: '#fca5a5', border: 'none', borderRadius: 6, padding: '3px 10px', cursor: 'pointer', fontSize: 11 }}>Remove</button>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>Label</label>
                        <input style={Object.assign({}, inputStyle, { width: '100%' })} value={idf.label} onChange={function(e) { updateIdf(i, 'label', e.target.value); }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 150 }}>
                        <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>IP Address</label>
                        <input style={Object.assign({}, inputStyle, { width: '100%', fontFamily: 'monospace' })} value={idf.ip} onChange={function(e) { updateIdf(i, 'ip', e.target.value); }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>Or pick existing device</label>
                        <select style={Object.assign({}, inputStyle, { width: '100%', cursor: 'pointer' })} onChange={function(e) { const d = allDevices.find(function(dev) { return dev.id === parseInt(e.target.value); }); if (d) fillIdfFromDevice(i, d); }} defaultValue="">
                          <option value="" disabled>— Select device —</option>
                          {allDevices.filter(function(d) { return d.type === 'Switch'; }).map(function(d) { return <option key={d.id} value={d.id}>{d.name} ({d.ipAddress})</option>; })}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button onClick={addIdf} style={{ background: '#052e16', color: '#22c55e', border: '1px solid #22c55e40', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600, marginTop: 4 }}>+ Add IDF Column</button>
            </div>
          )}
          {tab === 'vlan' && (
            <div>
              <p style={{ color: '#64748b', fontSize: 12, marginBottom: 12 }}>Edit the VLAN shown under each IDF switch column.</p>
              {localVlan.map(function(v, i) {
                return (
                  <div key={i} style={{ background: '#0f172a', borderRadius: 8, padding: 12, marginBottom: 10, border: '1px solid #334155', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ color: '#475569', fontSize: 11, minWidth: 70 }}>Col {i + 1} — {localIdf[i] & localIdf[i].label || '?'}</span>
                    <div style={{ flex: 1, minWidth: 150 }}>
                      <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>VLAN Label</label>
                      <input style={Object.assign({}, inputStyle, { width: '100%' })} value={v.label} onChange={function(e) { updateVlan(i, 'label', e.target.value); }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 150 }}>
                      <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>VLAN IP</label>
                      <input style={Object.assign({}, inputStyle, { width: '100%', fontFamily: 'monospace' })} value={v.ip} onChange={function(e) { updateVlan(i, 'ip', e.target.value); }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {tab === 'ap' && (
            <div>
              <p style={{ color: '#64748b', fontSize: 12, marginBottom: 12 }}>Add or remove devices under each IDF column.</p>
              {localIdf.map(function(idf, colIdx) {
                return (
                  <div key={colIdx} style={{ background: '#0f172a', borderRadius: 8, padding: 12, marginBottom: 14, border: '1px solid #334155' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ color: '#38bdf8', fontSize: 12, fontWeight: 700 }}>🔌 {idf.label || 'Column ' + (colIdx + 1)}</span>
                      <button onClick={function() { addAp(colIdx); }} style={{ background: '#0369a1', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontSize: 11 }}>+ Add Device</button>
                    </div>
                    {(localAp[colIdx] || []).length === 0 && <p style={{ color: '#334155', fontSize: 12, textAlign: 'center', padding: '8px 0' }}>No devices. Click "+ Add Device".</p>}
                    {(localAp[colIdx] || []).map(function(ap, apIdx) {
                      return (
                        <div key={apIdx} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 8, flexWrap: 'wrap', paddingBottom: 8, borderBottom: '1px solid #1e293b' }}>
                          <div style={{ flex: 1, minWidth: 160 }}>
                            <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>Label</label>
                            <input style={Object.assign({}, inputStyle, { width: '100%' })} value={ap.label} onChange={function(e) { updateAp(colIdx, apIdx, 'label', e.target.value); }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 130 }}>
                            <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>IP Address</label>
                            <input style={Object.assign({}, inputStyle, { width: '100%', fontFamily: 'monospace' })} value={ap.ip} onChange={function(e) { updateAp(colIdx, apIdx, 'ip', e.target.value); }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 160 }}>
                            <label style={{ color: '#64748b', fontSize: 11, display: 'block', marginBottom: 3 }}>Or pick existing</label>
                            <select style={Object.assign({}, inputStyle, { width: '100%', cursor: 'pointer' })} onChange={function(e) { const d = allDevices.find(function(dev) { return dev.id === parseInt(e.target.value); }); if (d) fillFromDevice(colIdx, apIdx, d); }} defaultValue="">
                              <option value="" disabled>— Select —</option>
                              {allDevices.map(function(d) { return <option key={d.id} value={d.id}>{d.name} ({d.ipAddress})</option>; })}
                            </select>
                          </div>
                          <button onClick={function() { removeAp(colIdx, apIdx); }} style={{ background: '#7f1d1d', color: '#fca5a5', border: 'none', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 11, whiteSpace: 'nowrap' }}>Remove</button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ background: '#334155', color: '#e2e8f0', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ background: saving ? '#334155' : '#0369a1', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 700 }}>{saving ? '⏳ Saving...' : '💾 Save Layout'}</button>
        </div>
      </div>
    </div>
  );
}

function NetworkDiagram({ darkMode, notifications, unreadCount, markAllRead, clearNotifications }) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [idfData, setIdfData] = useState(DEFAULT_IDF);
  const [apColumns, setApColumns] = useState(DEFAULT_AP_COLUMNS);
  const [vlanDeptData, setVlanDeptData] = useState(DEFAULT_VLAN_DEPT);
  const [zoom, setZoom] = useState(1);

  // Theme matching Buildings.jsx light mode
  const th = darkMode ? {
    canvasBg: '#060e1a', canvasBorder: '#1e293b',
    headerBg: '#060e1a', headerBorder: '#1e293b',
    headerText: '#38bdf8', headerSub: '#475569',
    legendText: '#64748b', footerText: '#334155',
    line: '#334155', labelText: '#475569',
    nodeBgUp: '#052e16', nodeBgDown: '#2d0a0a', nodeBgUnk: '#0f172a',
    nodeBorderUp: '#22c55e', nodeBorderDown: '#ef4444', nodeBorderUnk: '#334155',
    nodeText: '#e2e8f0', nodeIp: '#64748b',
    grid: 'rgba(56, 189, 248, 0.04)',
  } : {
    canvasBg: 'rgba(255,255,255,0.65)', canvasBorder: 'rgba(200,210,255,0.45)',
    headerBg: 'rgba(255,255,255,0.85)', headerBorder: 'rgba(200,210,255,0.45)',
    headerText: '#6366f1', headerSub: '#8892b0',
    legendText: '#8892b0', footerText: '#a0aec0',
    line: 'rgba(200,210,255,0.6)', labelText: '#8892b0',
    nodeBgUp: '#f0fdf4', nodeBgDown: '#fef2f2', nodeBgUnk: 'rgba(255,255,255,0.8)',
    nodeBorderUp: '#22c55e', nodeBorderDown: '#ef4444', nodeBorderUnk: 'rgba(200,210,255,0.6)',
    nodeText: '#2d3561', nodeIp: '#8892b0',
    grid: 'rgba(99, 102, 241, 0.05)',
  };

  useEffect(function() {
    Promise.all([
      API.get('/devices'),
      API.get('/diagram/layout'),
    ]).then(function(results) {
      setDevices(results[0].data.data);
      if (results[1].data.data) {
        const layout = results[1].data.data;
        if (layout.idfData) setIdfData(layout.idfData);
        if (layout.apColumns) setApColumns(layout.apColumns);
        if (layout.vlanDeptData) setVlanDeptData(layout.vlanDeptData);
      }
    }).catch(console.error).finally(function() { setLoading(false); });
  }, []);

  const getDevice = function(ip) { return devices.find(function(d) { return d.ipAddress === ip; }); };
  const getStatus = function(ip) { const d = getDevice(ip); return d ? d.status : 'unknown'; };

  const nc = function(ip) {
    const s = getStatus(ip);
    return s === 'up' ? th.nodeBorderUp : s === 'down' ? th.nodeBorderDown : th.nodeBorderUnk;
  };
  const nb = function(ip) {
    const s = getStatus(ip);
    return s === 'up' ? th.nodeBgUp : s === 'down' ? th.nodeBgDown : th.nodeBgUnk;
  };

  const onNodeClick = function(label, ip, type) {
    const d = getDevice(ip);
    setSelectedNode({
      label, ip, type,
      status: d ? d.status : 'unknown',
      location: d & d.location || null,
      deviceName: d & d.deviceName || null,
      connectedToName: d & d.connectedToName || null,
      remarks: d & d.remarks || null,
    });
  };

  const Node = function(props) {
    const W = 110; const H = 52;
    const color = nc(props.ip);
    const bg = nb(props.ip);
    const l1 = props.label.length > 14 ? props.label.slice(0, 13) + '…' : props.label;
    return (
      <g onClick={function(e) { e.stopPropagation(); onNodeClick(props.label, props.ip, props.type); }} style={{ cursor: 'pointer' }}>
        <rect x={props.x} y={props.y} width={W} height={H} rx={5} fill={bg} stroke={color} strokeWidth={1.5} />
        <circle cx={props.x + W / 2} cy={props.y + 14} r={4} fill={color} />
        <text x={props.x + W / 2} y={props.y + 30} fill={th.nodeText} fontSize={8.5} fontWeight="600" fontFamily="Arial, sans-serif" textAnchor="middle">{l1}</text>
        <text x={props.x + W / 2} y={props.y + 43} fill={th.nodeIp} fontSize={7.5} fontFamily="monospace" textAnchor="middle">{props.ip}</text>
      </g>
    );
  };

  const VL = function(props) { return <line x1={props.x} y1={props.y1} x2={props.x} y2={props.y2} stroke={th.line} strokeWidth={1} />; };
  const HL = function(props) { return <line x1={props.x1} y1={props.y} x2={props.x2} y2={props.y} stroke={th.line} strokeWidth={1} />; };
  const Lbl = function(props) { return <text x={props.x} y={props.y} fill={th.labelText} fontSize={8} fontFamily="Arial, sans-serif" textAnchor="middle" fontWeight="600">{props.t}</text>; };

  if (loading) return <div style={{ color: th.legendText, padding: 40, textAlign: 'center' }}>Loading diagram...</div>;

  const NW = 110; const NH = 52; const NHW = NW / 2;
  const W = Math.max(1800, idfData.length * 145 + 80);
  const Y0 = 30; const Y1 = 140; const Y2 = 255;
  const Y3 = 370; const Y4 = 490; const Y5 = 610;
  const Y6 = 730; const ROW = 110;
  const CX = W / 2;
  const CORE_X = CX - NHW;

  const ispData = [
    { ip: '124.6.177.154', label: 'GLOBE' },
    { ip: '210.5.115.106', label: 'PLDT' },
    { ip: '10.2.47.1', label: 'DICT' },
  ];
  const ISP_GAP = 140;
  const ispXs = ispData.map(function(_, i) { return CX - ISP_GAP + i * ISP_GAP - NHW; });

  const vlanData = [
    { ip: '172.16.30.1', label: 'VIP_WIFI_VLAN' },
    { ip: '172.16.32.1', label: 'EMP_WIFI_VLAN' },
    { ip: '172.16.40.1', label: 'GUEST_WIFI_VLAN' },
    { ip: '172.16.50.1', label: 'SERVER_VLAN' },
  ];
  const VLAN_GAP = 130;
  const vlanXs = vlanData.map(function(_, i) { return CX - VLAN_GAP * 1.5 + i * VLAN_GAP - NHW; });

  const FW_X = CX - NHW;
  const PBX_X = CX - 230 - NHW;
  const IDF_COUNT = idfData.length;
  const IDF_MARGIN = 40;
  const IDF_SPACING = (W - IDF_MARGIN * 2 - NW) / Math.max(IDF_COUNT - 1, 1);
  const idfX = function(i) { return IDF_MARGIN + i * IDF_SPACING; };
  const idfCX = function(i) { return idfX(i) + NHW; };
  const maxRows = apColumns.length > 0 ? Math.max.apply(null, apColumns.map(function(c) { return c.length; })) : 0;
  const NEEDED_H = Y6 + maxRows * ROW + 60;
  const BUS_Y = Y3 + NH / 2;

  const currentHeight = Math.max(800, NEEDED_H);

  return (
    <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        .diagram-scroll::-webkit-scrollbar { width: 14px; height: 14px; }
        .diagram-scroll::-webkit-scrollbar-track { background: ${darkMode ? '#050a14' : 'rgba(0,0,0,0.02)'}; border-radius: 10px; }
        .diagram-scroll::-webkit-scrollbar-thumb { 
          background: ${darkMode ? '#1e3a5f' : 'rgba(99,102,241,0.2)'}; 
          border-radius: 10px; 
          border: 3px solid ${darkMode ? '#050a14' : 'transparent'};
          background-clip: padding-box;
        }
        .diagram-scroll::-webkit-scrollbar-thumb:hover { background: ${darkMode ? '#38bdf8' : 'rgba(99,102,241,0.4)'}; }
        .zoom-btn {
          width: 38px; height: 38px; border-radius: 12px; border: 1px solid ${th.headerBorder};
          background: ${th.headerBg}; color: ${th.headerText}; cursor: pointer;
          display: flex; alignItems: center; justifyContent: center; font-size: 18px; font-weight: bold;
          transition: all 0.2s; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .zoom-btn:hover { background: ${darkMode ? '#1e293b' : '#fff'}; transform: translateY(-2px); }
        .zoom-btn:active { transform: translateY(0); }
      `}</style>

      {selectedNode && <DevicePopup node={selectedNode} onClose={function() { setSelectedNode(null); }} darkMode={darkMode} />}
      {editMode && (
        <EditPanel
          idfData={idfData} apColumns={apColumns} vlanDeptData={vlanDeptData}
          allDevices={devices}
          onSave={function(newIdf, newAp, newVlan) { setIdfData(newIdf); setApColumns(newAp); setVlanDeptData(newVlan); }}
          onClose={function() { setEditMode(false); }}
        />
      )}

      {/* Floating sticky header */}
      <div style={{
        position: 'sticky', top: -24, zIndex: 50,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid ' + th.headerBorder,
        padding: '24px 0 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 12,
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <div>
          <h2 style={{ color: th.headerText, fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em', margin: 0 }}>
            Network Diagram
          </h2>
          <p style={{ color: th.headerSub, fontSize: 13, margin: '4px 0 0' }}>
            Interactive topology map of the Provincial Capitol network
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, marginRight: 8, padding: '6px 12px', background: darkMode ? 'rgba(30, 41, 59, 0.5)' : 'rgba(99, 102, 241, 0.05)', borderRadius: 10, border: '1px solid ' + (darkMode ? '#334155' : 'rgba(200, 210, 255, 0.3)') }}>
            {[
              { color: '#22c55e', label: 'Online' },
              { color: '#ef4444', label: 'Offline' },
              { color: '#94a3b8', label: 'Unknown' },
            ].map(function(item) {
              return (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                  <span style={{ color: th.legendText, fontSize: 11, fontWeight: 600 }}>{item.label}</span>
                </div>
              );
            })}
          </div>
          <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
          <button
            onClick={function() {
              const svg = document.querySelector('svg');
              if (!svg) return;
              // Clone the SVG to modify it for printing without affecting the UI
              const svgClone = svg.cloneNode(true);
              svgClone.setAttribute('preserveAspectRatio', 'none');
              const svgData = new XMLSerializer().serializeToString(svgClone);
              
              const pw = window.open('', '_blank');
              pw.document.write('<html><head><title>Network Diagram — NetMon PGC</title>');
              pw.document.write('<style>@page { size: A4 landscape; margin: 0; } body { margin: 0; padding: 0; background: #fff; width: 100vw; height: 100vh; overflow: hidden; } .diagram-container { width: 100%; height: 100%; } svg { width: 100% !important; height: 100% !important; display: block; }</style></head><body>');
              pw.document.write('<div class="diagram-container">' + svgData + '</div>');
              pw.document.write('</body></html>');
              pw.document.close();
              setTimeout(() => { pw.print(); }, 500);
            }}
            style={{
              background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)',
              color: darkMode ? '#a855f7' : '#7c3aed',
              border: '1px solid ' + (darkMode ? '#a855f740' : 'rgba(124, 58, 237, 0.3)'),
              borderRadius: 10, padding: '9px 16px',
              cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
            }}
          >🖨️ Print PDF</button>
          <button
            onClick={function() { setEditMode(true); }}
            style={{
              background: '#0369a1',
              color: '#fff',
              border: 'none',
              borderRadius: 10, padding: '9px 16px',
              cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(3,105,161,0.2)'
            }}
          >✏️ Edit Layout</button>
        </div>
      </div>

      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        {/* Zoom Controls Overlay */}
        <div style={{ position: 'absolute', bottom: 24, right: 30, zIndex: 100, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="zoom-btn" onClick={() => setZoom(z => Math.min(3, z + 0.1))} title="Zoom In">+</button>
          <button className="zoom-btn" style={{ fontSize: 11 }} onClick={() => setZoom(1)} title="Reset Zoom">{Math.round(zoom * 100)}%</button>
          <button className="zoom-btn" onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} title="Zoom Out">−</button>
        </div>

        {/* SVG Canvas Container */}
        <div 
          className="diagram-scroll"
          style={{
            background: th.canvasBg,
            backdropFilter: darkMode ? 'none' : 'blur(16px)',
            WebkitBackdropFilter: darkMode ? 'none' : 'blur(16px)',
            borderRadius: 16, border: '1px solid ' + th.canvasBorder,
            overflowX: 'auto', overflowY: 'auto', 
            height: '100%',
            boxShadow: darkMode ? 'none' : '0 12px 40px rgba(99,102,241,0.06)',
          }}
        >
          <svg 
            width={W * zoom} 
            height={currentHeight * zoom} 
            viewBox={`0 0 ${W} ${currentHeight}`}
            style={{ display: 'block', transition: 'width 0.2s, height 0.2s' }}
          >
            <defs>
              <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
                <path d="M 100 0 L 0 0 0 100" fill="none" stroke={th.grid} strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {ispData.map(function(isp, i) {
              return (
                <g key={isp.ip}>
                  <Node x={ispXs[i]} y={Y0} ip={isp.ip} label={isp.label} type="ISP" />
                  <VL x={ispXs[i] + NHW} y1={Y0 + NH} y2={Y1} />
                </g>
              );
            })}

            <Lbl x={CX} y={Y1 - 8} t="VLANs" />
            {vlanData.map(function(v, i) {
              return (
                <g key={v.ip}>
                  <Node x={vlanXs[i]} y={Y1} ip={v.ip} label={v.label} type="VLAN" />
                  <VL x={vlanXs[i] + NHW} y1={Y1 + NH} y2={Y2} />
                </g>
              );
            })}

            <Node x={PBX_X} y={Y2} ip="172.16.11.1" label="IP PBX" type="PBX" />
            <Node x={FW_X} y={Y2} ip="172.16.100.254" label="FIREWALL/SOPHOS" type="Firewall" />
            <HL x1={PBX_X + NW} x2={FW_X} y={Y2 + NH / 2} />
            <VL x={FW_X + NHW} y1={Y2 + NH} y2={Y3} />

            <Node x={CORE_X} y={Y3} ip="172.16.100.1" label="CORE SWITCH" type="Switch" />
            <HL x1={idfCX(0)} x2={idfCX(IDF_COUNT - 1)} y={BUS_Y} />
            <VL x={CX} y1={Y3 + NH} y2={BUS_Y} />

            <Lbl x={CX} y={Y4 - 10} t="ACCESS SWITCHES (IDF)" />
            {idfData.map(function(idf, i) {
              return (
                <g key={idf.ip + i}>
                  <VL x={idfCX(i)} y1={BUS_Y} y2={Y4} />
                  <Node x={idfX(i)} y={Y4} ip={idf.ip} label={idf.label} type="Switch" />
                </g>
              );
            })}

            {vlanDeptData.map(function(v, i) {
              return (
                <g key={v.ip + i}>
                  <VL x={idfCX(i)} y1={Y4 + NH} y2={Y5} />
                  <Node x={idfX(i)} y={Y5} ip={v.ip} label={v.label} type="VLAN" />
                </g>
              );
            })}

            {apColumns.map(function(aps, colIdx) {
              const cx = idfCX(colIdx);
              const x = idfX(colIdx);
              return (
                <g key={colIdx}>
                  {aps.length > 0 && <VL x={cx} y1={Y5 + NH} y2={Y6 + (aps.length - 1) * ROW + NH / 2} />}
                  {aps.map(function(ap, apIdx) {
                    const ay = Y6 + apIdx * ROW;
                    const acy = ay + NH / 2;
                    return (
                      <g key={ap.ip + apIdx}>
                        <HL x1={x} x2={cx} y={acy} />
                        <Node x={x} y={ay} ip={ap.ip} label={ap.label} type="Access Point" />
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <p style={{ color: th.footerText, fontSize: 11, marginTop: 12, textAlign: 'center', fontWeight: 500 }}>
        Use the 🖱️ Scrollbars or [+] [−] Zoom buttons to navigate • Click any device for details
      </p>
    </div>
  );
}

export default NetworkDiagram;