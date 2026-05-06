import React, { useEffect, useState, useRef, useCallback } from 'react';
import API from '../api';
import NotificationBell from '../components/NotificationBell';
import { socket } from '../App';

const EQUIPMENT_TYPES = ['Access Point', 'IDF Switch', 'Router', 'Firewall', 'Controller', 'CCTV', 'Work Station'];
const statusColor = s => s === 'up' ? '#22c55e' : s === 'down' ? '#ef4444' : '#eab308';
const statusLabel = s => s === 'up' ? 'ONLINE' : s === 'down' ? 'OFFLINE' : 'UNKNOWN';

// ─────────────────────────────────────────────────────────────
// All sub-components defined OUTSIDE Buildings to prevent
// React from treating them as new types on every render
// ─────────────────────────────────────────────────────────────

function BModal({ title, fields, onClose, onSave, t, inputStyle, btnPrimary, btnCancel }) {
  const [form, setForm] = useState(() =>
    fields.reduce((acc, f) => ({ ...acc, [f.name]: f.value || '' }), {})
  );
  return (
    <div style={{ position: 'fixed', inset: 0, background: t.modalBg, backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
      <div style={{ background: t.modalBoxBg, backdropFilter: t.modalBoxBlur, border: '1px solid ' + t.border, borderRadius: 16, padding: 28, boxShadow: t.modalBoxShadow, maxHeight: '90vh', overflowY: 'auto', width: '100%', maxWidth: 480 }}>
        <h3 style={{ color: t.accent, marginBottom: 20, fontSize: 16 }}>{title}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {fields.map(f => (
            <div key={f.name}>
              <label style={{ color: t.label, fontSize: 12, display: 'block', marginBottom: 4 }}>{f.label}</label>
              {f.type === 'select' ? (
                <select value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                  {(f.options || []).map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input style={inputStyle} value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })} placeholder={f.placeholder || ''} />
              )}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btnCancel}>Cancel</button>
          <button onClick={() => onSave(form)} style={btnPrimary}>Save</button>
        </div>
      </div>
    </div>
  );
}

function BCategoryManagerModal({ categories, onClose, onRefresh, t, inputStyle, btnPrimary, btnCancel }) {
  const [newCat, setNewCat] = useState('');
  const [saving, setSaving] = useState(false);

  const addCat = async () => {
    if (!newCat.trim()) return;
    setSaving(true);
    try { await API.post('/buildings/categories', { name: newCat.trim() }); onRefresh(); setNewCat(''); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const deleteCat = async (id, name) => {
    if (!window.confirm('Delete category "' + name + '"?')) return;
    try { await API.delete('/buildings/categories/' + id); onRefresh(); }
    catch (err) { alert('Error deleting category'); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: t.modalBg, backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300 }}>
      <div style={{ background: t.modalBoxBg, backdropFilter: t.modalBoxBlur, border: '1px solid ' + t.border, borderRadius: 16, padding: 28, boxShadow: t.modalBoxShadow, maxHeight: '90vh', overflowY: 'auto', width: '100%', maxWidth: 440 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ color: t.accent, fontSize: 16 }}>🏷️ Manage Categories</h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: t.muted, cursor: 'pointer', fontSize: 22 }}>×</button>
        </div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <input style={{ ...inputStyle, flex: 1 }} value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="New category name..." onKeyDown={e => { if (e.key === 'Enter') addCat(); }} />
          <button onClick={addCat} disabled={saving} style={{ ...btnPrimary, padding: '9px 16px', whiteSpace: 'nowrap' }}>{saving ? '...' : '+ Add'}</button>
        </div>
        {categories.length === 0 ? (
          <p style={{ color: t.hint, fontSize: 13, textAlign: 'center', padding: 20 }}>No categories yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {categories.map(cat => (
              <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: t.innerCard, borderRadius: 8, padding: '10px 14px', border: '1px solid ' + t.border }}>
                <span style={{ color: t.text, fontSize: 13, fontWeight: 600 }}>🏷️ {cat.name}</span>
                <button onClick={() => deleteCat(cat.id, cat.name)} style={{ background: '#7f1d1d', color: '#fca5a5', border: 'none', borderRadius: 6, padding: '3px 10px', cursor: 'pointer', fontSize: 11 }}>Remove</button>
              </div>
            ))}
          </div>
        )}
        <button onClick={onClose} style={{ ...btnCancel, width: '100%', marginTop: 20, textAlign: 'center' }}>Done</button>
      </div>
    </div>
  );
}

function BEmployeeDetailModal({ employee, onClose, onEdit, onDelete, t, darkMode, btnPrimary, btnCancel }) {
  const color = employee.ipAddress ? (employee.deviceStatus === 'up' ? '#22c55e' : '#ef4444') : t.muted;
  const label = employee.ipAddress ? (employee.deviceStatus === 'up' ? 'ONLINE' : 'OFFLINE') : 'NO IP';
  return (
    <div style={{ position: 'fixed', inset: 0, background: t.modalBg, backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300 }}>
      <div style={{ background: t.modalBoxBg, backdropFilter: t.modalBoxBlur, border: '1px solid ' + t.border, borderRadius: 16, padding: 28, boxShadow: t.modalBoxShadow, maxHeight: '90vh', overflowY: 'auto', width: '100%', maxWidth: 440 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h3 style={{ color: t.accent, fontSize: 16, marginBottom: 6 }}>Employee Details</h3>
            <span style={{ background: color + '15', color, border: '1px solid ' + color + '30', borderRadius: 6, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>● {label}</span>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: t.muted, cursor: 'pointer', fontSize: 20 }}>×</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Full Name', value: employee.fullName, icon: '👤' },
            { label: 'Position', value: employee.position, icon: '💼' },
            { label: 'Employee ID', value: employee.employeeId, icon: '🪪' },
            { label: 'IP Address', value: employee.ipAddress, icon: '🌐', mono: true },
            { label: 'Email', value: employee.email, icon: '📧' },
            { label: 'Contact Number', value: employee.contactNumber, icon: '📞' },
            { label: 'MAC Address', value: employee.macAddress, icon: '🖧', mono: true },
            { label: 'Switch Post', value: employee.switchPost, icon: '🔌' },
          ].map(({ label: lbl, value, icon, mono }) => (
            <div key={lbl} style={{ background: t.innerCard, borderRadius: 10, padding: '10px 14px', border: '1px solid ' + t.border }}>
              <p style={{ color: t.muted, fontSize: 11, marginBottom: 3 }}>{icon} {lbl}</p>
              <p style={{ color: value ? t.text : t.hint, fontSize: 14, fontFamily: mono ? 'monospace' : 'inherit' }}>{value || '—'}</p>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={onEdit} style={{ ...btnPrimary, flex: 1, padding: '9px 0' }}>Edit</button>
          <button onClick={onDelete} style={{ background: darkMode ? '#7f1d1d' : '#fee2e2', color: darkMode ? '#fca5a5' : '#dc2626', border: 'none', borderRadius: 8, padding: '9px 0', cursor: 'pointer', fontSize: 13, flex: 1 }}>Delete</button>
          <button onClick={onClose} style={{ ...btnCancel, flex: 1, padding: '9px 0' }}>Close</button>
        </div>
      </div>
    </div>
  );
}

function BOfficePage({ office, building, onBack, onRefresh, notifications, unreadCount, markAllRead, clearNotifications, darkMode, t, inputStyle, btnPrimary, btnCancel }) {
  const [employees, setEmployees] = useState(office.employees || []);
  const [officeModal, setOfficeModal] = useState(null);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const handleEmpStatus = data => {
      setEmployees(prev => prev.map(e => e.id === data.id ? { ...e, deviceStatus: data.status } : e));
      setSelectedEmp(prev => prev && prev.id === data.id ? { ...prev, deviceStatus: data.status } : prev);
    };
    socket.on('employee_status_changed', handleEmpStatus);
    return () => socket.off('employee_status_changed', handleEmpStatus);
  }, []);

  const fetchEmployees = async () => {
    try { const res = await API.get('/buildings/offices/' + office.id + '/employees'); setEmployees(res.data.data); }
    catch (err) { console.error(err); }
  };

  const empFields = data => [
    { name: 'fullName', label: 'Full Name *', value: data?.fullName || '', placeholder: 'Juan dela Cruz' },
    { name: 'position', label: 'Position', value: data?.position || '', placeholder: 'Administrative Officer' },
    { name: 'employeeId', label: 'Employee ID', value: data?.employeeId || '', placeholder: 'EMP-001' },
    { name: 'ipAddress', label: 'IP Address', value: data?.ipAddress || '', placeholder: '172.16.x.x' },
    { name: 'email', label: 'Email', value: data?.email || '', placeholder: 'juan@cagayan.gov.ph' },
    { name: 'contactNumber', label: 'Contact Number', value: data?.contactNumber || '' },
    { name: 'macAddress', label: 'MAC Address', value: data?.macAddress || '' },
    { name: 'switchPost', label: 'Switch Post', value: data?.switchPost || '' },
  ];

  const handleAdd = async form => {
    if (!form.fullName) { alert('Full name required.'); return; }
    try { await API.post('/buildings/offices/' + office.id + '/employees', form); fetchEmployees(); onRefresh(); setOfficeModal(null); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const handleEdit = async form => {
    try { await API.put('/buildings/employees/' + officeModal.data.id, form); fetchEmployees(); onRefresh(); setOfficeModal(null); setSelectedEmp(null); }
    catch (err) { alert('Error editing employee'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this employee?')) return;
    try { await API.delete('/buildings/employees/' + id); fetchEmployees(); onRefresh(); setSelectedEmp(null); }
    catch (err) { alert('Error deleting employee'); }
  };

  const filtered = employees.filter(e => {
    const q = search.toLowerCase();
    return (e.fullName || '').toLowerCase().includes(q) || (e.position || '').toLowerCase().includes(q) || (e.employeeId || '').toLowerCase().includes(q);
  });

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      {officeModal?.type === 'addEmployee' && <BModal title="Add Employee" fields={empFields(null)} onClose={() => setOfficeModal(null)} onSave={handleAdd} t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />}
      {officeModal?.type === 'editEmployee' && <BModal title="Edit Employee" fields={empFields(officeModal.data)} onClose={() => setOfficeModal(null)} onSave={handleEdit} t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />}
      {selectedEmp && (
        <BEmployeeDetailModal
          employee={selectedEmp}
          onClose={() => setSelectedEmp(null)}
          onEdit={() => { setOfficeModal({ type: 'editEmployee', data: selectedEmp }); setSelectedEmp(null); }}
          onDelete={() => handleDelete(selectedEmp.id)}
          t={t} darkMode={darkMode} btnPrimary={btnPrimary} btnCancel={btnCancel}
        />
      )}

      <div style={{ position: 'sticky', top: -24, zIndex: 40, background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderBottom: '1px solid ' + t.border, padding: '24px 0 10px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginRight: -32, paddingRight: 32, marginLeft: -32, paddingLeft: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={onBack} style={{ background: darkMode ? 'transparent' : 'rgba(255,255,255,0.65)', border: '1px solid ' + t.border, borderRadius: 10, padding: '6px 14px', color: darkMode ? '#94a3b8' : t.accent, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <span style={{ color: t.hint, fontSize: 13 }}>🏢 {building.name} → 🏛️ {office.name}</span>
        </div>
        <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
      </div>

      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: t.accent, fontSize: 22, fontWeight: 700 }}>🏛️ {office.name}</h2>
        {office.floor && <p style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{office.floor}</p>}
        <p style={{ color: t.hint, fontSize: 13, marginTop: 4 }}>{employees.length} employee{employees.length !== 1 ? 's' : ''}</p>
        {office.ipAddress && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginTop: 10, background: t.innerCard, border: '1px solid ' + t.border, borderRadius: 10, padding: '8px 14px' }}>
            <span style={{ color: t.muted, fontSize: 12 }}>Server / AP:</span>
            <span onClick={() => window.open('http://' + office.ipAddress, '_blank')} style={{ color: t.accent, fontSize: 12, fontFamily: 'monospace', cursor: 'pointer', textDecoration: 'underline' }}>{office.ipAddress}</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: statusColor(office.deviceStatus), background: statusColor(office.deviceStatus) + '15', borderRadius: 4, padding: '2px 8px' }}>
              ● {office.deviceStatus === 'up' ? 'ONLINE' : office.deviceStatus === 'down' ? 'OFFLINE' : 'UNKNOWN'}
            </span>
          </div>
        )}
      </div>

      <div style={{ background: t.card, backdropFilter: darkMode ? 'none' : 'blur(16px)', WebkitBackdropFilter: darkMode ? 'none' : 'blur(16px)', border: '1px solid ' + t.border, borderRadius: 14, boxShadow: t.shadow, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <h3 style={{ color: t.text, fontSize: 15 }}>👥 Employees</h3>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputStyle, width: 200, padding: '7px 12px' }} />
            <button onClick={() => setOfficeModal({ type: 'addEmployee' })} style={{ ...btnPrimary, padding: '8px 16px' }}>+ Add Employee</button>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ fontSize: 28, marginBottom: 8 }}>👥</p>
            <p style={{ color: t.hint, fontSize: 14 }}>{search ? 'No match.' : 'No employees yet.'}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {filtered.map(emp => {
              const color = emp.ipAddress ? (emp.deviceStatus === 'up' ? '#22c55e' : '#ef4444') : t.muted;
              const lbl = emp.ipAddress ? (emp.deviceStatus === 'up' ? 'ONLINE' : 'OFFLINE') : 'NO IP';
              return (
                <div key={emp.id} onClick={() => setSelectedEmp(emp)}
                  style={{ background: t.innerCard, border: '1px solid ' + (emp.ipAddress ? color + '40' : t.border), borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'all 0.18s', position: 'relative' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = emp.ipAddress ? color + '40' : t.border; e.currentTarget.style.transform = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: '50%', background: color }} />
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: t.card, border: '1px solid ' + t.border, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 10 }}>👤</div>
                  <p style={{ color: t.text, fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{emp.fullName}</p>
                  <p style={{ color: t.muted, fontSize: 12, marginBottom: 4 }}>{emp.position || '—'}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                    <span style={{ color, fontSize: 10, fontWeight: 700, letterSpacing: 0.5 }}>● {lbl}</span>
                    {emp.ipAddress && <span style={{ color: t.hint, fontSize: 10, fontFamily: 'monospace' }}>{emp.ipAddress}</span>}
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

function BBuildingDetail({ building, onBack, onRefresh, notifications, unreadCount, markAllRead, clearNotifications, darkMode, t, inputStyle, btnPrimary, btnCancel, btnEdit, btnDelete }) {
  const [bModal, setBModal] = useState(null);
  const [selectedOffice, setSelectedOffice] = useState(null);

  const handleAddOffice = async form => { try { await API.post('/buildings/' + building.id + '/offices', form); onRefresh(); setBModal(null); } catch (err) { alert(err.response?.data?.message || 'Error'); } };
  const handleEditOffice = async form => { try { await API.put('/buildings/offices/' + bModal.data.id, form); onRefresh(); setBModal(null); } catch (err) { alert('Error'); } };
  const handleDeleteOffice = async (id, name) => { if (!window.confirm('Delete "' + name + '"?')) return; try { await API.delete('/buildings/offices/' + id); onRefresh(); } catch (err) { alert('Error'); } };
  const handleAddEq = async form => { try { await API.post('/buildings/' + building.id + '/equipment', form); onRefresh(); setBModal(null); } catch (err) { alert('Error'); } };
  const handleEditEq = async form => { try { await API.put('/buildings/equipment/' + bModal.data.id, form); onRefresh(); setBModal(null); } catch (err) { alert('Error'); } };
  const handleDeleteEq = async (id, name) => { if (!window.confirm('Delete "' + name + '"?')) return; try { await API.delete('/buildings/equipment/' + id); onRefresh(); } catch (err) { alert('Error'); } };

  const sharedOfficeProps = { darkMode, t, inputStyle, btnPrimary, btnCancel, notifications, unreadCount, markAllRead, clearNotifications };

  if (selectedOffice) {
    const updated = building.offices.find(o => o.id === selectedOffice.id) || selectedOffice;
    return <BOfficePage office={updated} building={building} onBack={() => setSelectedOffice(null)} onRefresh={onRefresh} {...sharedOfficeProps} />;
  }

  const aps    = building.equipment.filter(e => e.type === 'Access Point');
  const idfs   = building.equipment.filter(e => e.type === 'IDF Switch');
  const others = building.equipment.filter(e => e.type !== 'Access Point' && e.type !== 'IDF Switch');

  const EqRow = ({ eq }) => (
    <div style={{ background: t.innerCard, border: '1px solid ' + statusColor(eq.status) + '40', borderRadius: 10, padding: '12px 14px', minWidth: 200 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <p style={{ color: t.text, fontSize: 13, fontWeight: 600 }}>{eq.name}</p>
        <span style={{ fontSize: 10, fontWeight: 700, color: statusColor(eq.status), background: statusColor(eq.status) + '15', borderRadius: 4, padding: '2px 6px' }}>{statusLabel(eq.status)}</span>
      </div>
      {eq.ipAddress && <span onClick={() => window.open('http://' + eq.ipAddress, '_blank')} style={{ color: t.accent, fontSize: 12, cursor: 'pointer', textDecoration: 'underline' }}>{eq.ipAddress}</span>}
      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        <button onClick={() => setBModal({ type: 'editEquipment', data: eq })} style={btnEdit}>Edit</button>
        <button onClick={() => handleDeleteEq(eq.id, eq.name)} style={btnDelete}>Delete</button>
      </div>
    </div>
  );

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      {bModal?.type === 'addOffice'     && <BModal title="Add Office"     fields={[{ name: 'name', label: 'Office Name *', placeholder: 'Finance Office' }, { name: 'floor', label: 'Floor', placeholder: '2nd Floor' }, { name: 'ipAddress', label: 'Server / AP IP', placeholder: '172.16.100.108' }]} onClose={() => setBModal(null)} onSave={handleAddOffice} t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />}
      {bModal?.type === 'editOffice'    && <BModal title="Edit Office"    fields={[{ name: 'name', label: 'Office Name *', value: bModal.data.name }, { name: 'floor', label: 'Floor', value: bModal.data.floor || '' }, { name: 'ipAddress', label: 'Server / AP IP', value: bModal.data.ipAddress || '' }]} onClose={() => setBModal(null)} onSave={handleEditOffice} t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />}
      {bModal?.type === 'addEquipment'  && <BModal title="Add Equipment"  fields={[{ name: 'name', label: 'Equipment Name *', placeholder: 'AP 1 - Lobby' }, { name: 'type', label: 'Type *', type: 'select', options: EQUIPMENT_TYPES, value: EQUIPMENT_TYPES[0] }, { name: 'ipAddress', label: 'IP Address' }]} onClose={() => setBModal(null)} onSave={handleAddEq} t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />}
      {bModal?.type === 'editEquipment' && <BModal title="Edit Equipment" fields={[{ name: 'name', label: 'Equipment Name *', value: bModal.data.name }, { name: 'type', label: 'Type *', type: 'select', options: EQUIPMENT_TYPES, value: bModal.data.type }, { name: 'ipAddress', label: 'IP Address', value: bModal.data.ipAddress || '' }]} onClose={() => setBModal(null)} onSave={handleEditEq} t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />}

      <div style={{ position: 'sticky', top: -24, zIndex: 40, background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderBottom: '1px solid ' + t.border, padding: '24px 0 10px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginRight: -32, paddingRight: 32, marginLeft: -32, paddingLeft: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={onBack} style={{ background: darkMode ? 'transparent' : 'rgba(255,255,255,0.65)', border: '1px solid ' + t.border, borderRadius: 10, padding: '6px 14px', color: darkMode ? '#94a3b8' : t.accent, cursor: 'pointer', fontSize: 13 }}>← Back</button>
          <div>
            <h2 style={{ color: t.accent, fontSize: 22, fontWeight: 700 }}>🏢 {building.name}</h2>
            {building.location && <p style={{ color: t.muted, fontSize: 13 }}>{building.location}</p>}
          </div>
        </div>
        <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
      </div>

      {/* Equipment */}
      <div style={{ background: t.card, backdropFilter: darkMode ? 'none' : 'blur(16px)', border: '1px solid ' + t.border, borderRadius: 14, boxShadow: t.shadow, padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ color: t.text, fontSize: 15 }}>📡 Network Equipment</h3>
          <button onClick={() => setBModal({ type: 'addEquipment' })} style={{ ...btnPrimary, padding: '7px 14px' }}>+ Add Equipment</button>
        </div>
        {building.equipment.length === 0 ? <p style={{ color: t.hint, fontSize: 13 }}>No equipment yet.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {aps.length > 0 && <div><p style={{ color: t.accent, fontSize: 11, fontWeight: 700, marginBottom: 10, letterSpacing: 1 }}>ACCESS POINTS ({aps.length})</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{aps.map(eq => <EqRow key={eq.id} eq={eq} />)}</div></div>}
            {idfs.length > 0 && <div><p style={{ color: '#a855f7', fontSize: 11, fontWeight: 700, marginBottom: 10, letterSpacing: 1 }}>IDF SWITCHES ({idfs.length})</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{idfs.map(eq => <EqRow key={eq.id} eq={eq} />)}</div></div>}
            {others.length > 0 && <div><p style={{ color: t.muted, fontSize: 11, fontWeight: 700, marginBottom: 10, letterSpacing: 1 }}>OTHER ({others.length})</p><div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{others.map(eq => <EqRow key={eq.id} eq={eq} />)}</div></div>}
          </div>
        )}
      </div>

      {/* Offices */}
      <div style={{ background: t.card, backdropFilter: darkMode ? 'none' : 'blur(16px)', border: '1px solid ' + t.border, borderRadius: 14, boxShadow: t.shadow, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ color: t.text, fontSize: 15 }}>🏛️ Offices</h3>
          <button onClick={() => setBModal({ type: 'addOffice' })} style={{ ...btnPrimary, padding: '7px 14px' }}>+ Add Office</button>
        </div>
        {building.offices.length === 0 ? <p style={{ color: t.hint, fontSize: 13 }}>No offices yet.</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
            {building.offices.map(office => (
              <div key={office.id}
                style={{ background: t.innerCard, border: '1px solid ' + t.border, borderRadius: 12, padding: '14px 16px', cursor: 'pointer', transition: 'all 0.18s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = t.hoverBorder; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.transform = 'none'; }}
              >
                <div onClick={() => setSelectedOffice(office)}>
                  <p style={{ color: t.text, fontSize: 14, fontWeight: 600, marginBottom: 4 }}>🏛️ {office.name}</p>
                  {office.floor && <p style={{ color: t.muted, fontSize: 12, marginBottom: 6 }}>{office.floor}</p>}
                  <p style={{ color: t.hint, fontSize: 12, marginBottom: 6 }}>👥 {office.employees?.length || 0} employee{(office.employees?.length || 0) !== 1 ? 's' : ''}</p>
                  {office.ipAddress && (
                    <p style={{ color: t.accent, fontSize: 11, fontFamily: 'monospace', marginBottom: 4 }}>
                      🌐 {office.ipAddress}
                      <span style={{ marginLeft: 6, fontSize: 10, color: statusColor(office.deviceStatus) }}>● {office.deviceStatus === 'up' ? 'ONLINE' : office.deviceStatus === 'down' ? 'OFFLINE' : 'UNKNOWN'}</span>
                    </p>
                  )}
                  <p style={{ color: t.accent, fontSize: 11, marginTop: 4 }}>Click to view →</p>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }} onClick={e => e.stopPropagation()}>
                  <button onClick={() => setBModal({ type: 'editOffice', data: office })} style={{ ...btnEdit, flex: 1, padding: '5px 0' }}>Edit</button>
                  <button onClick={() => handleDeleteOffice(office.id, office.name)} style={{ ...btnDelete, flex: 1, padding: '5px 0' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN Buildings component
// ─────────────────────────────────────────────────────────────
function Buildings({ darkMode, notifications, unreadCount, markAllRead, clearNotifications }) {
  const t = darkMode ? {
    bg: '#1e293b', border: '#334155', text: '#e2e8f0',
    muted: '#64748b', hint: '#475569', input: '#0f172a',
    accent: '#38bdf8', card: '#1e293b', innerCard: '#0f172a',
    shadow: 'none', modalBg: 'rgba(0,0,0,0.75)', label: '#94a3b8', hoverBorder: '#38bdf8',
    modalBoxBg: '#1e293b', modalBoxBlur: 'none', modalBoxShadow: 'none',
  } : {
    bg: 'rgba(255,255,255,0.65)', border: 'rgba(200,210,255,0.45)',
    text: '#2d3561', muted: '#8892b0', hint: '#a0aec0',
    input: 'rgba(255,255,255,0.8)', accent: '#6366f1',
    card: 'rgba(255,255,255,0.65)', innerCard: 'rgba(255,255,255,0.5)',
    shadow: '0 4px 20px rgba(99,102,241,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
    modalBg: 'rgba(0,0,0,0.5)', label: '#8892b0', hoverBorder: '#6366f1',
    modalBoxBg: 'rgba(255,255,255,0.92)', modalBoxBlur: 'blur(20px)',
    modalBoxShadow: '0 24px 48px rgba(99,102,241,0.15)',
  };

  const inputStyle = { background: t.input, backdropFilter: darkMode ? 'none' : 'blur(10px)', border: '1px solid ' + t.border, borderRadius: 8, padding: '8px 12px', color: t.text, fontSize: 13, width: '100%', outline: 'none' };
  const btnPrimary = { background: '#0369a1', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600 };
  const btnCancel  = { background: darkMode ? '#334155' : 'rgba(99,102,241,0.08)', color: darkMode ? '#e2e8f0' : t.accent, border: '1px solid ' + t.border, borderRadius: 10, padding: '9px 20px', cursor: 'pointer', fontSize: 13 };
  const btnEdit    = { background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11 };
  const btnDelete  = { background: darkMode ? '#7f1d1d' : '#fee2e2', color: darkMode ? '#fca5a5' : '#dc2626', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11 };

  const [buildings, setBuildings]             = useState([]);
  const [categories, setCategories]           = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [modal, setModal]                     = useState(null);
  const [filterCategory, setFilterCategory]   = useState('All');
  const [search, setSearch]                   = useState('');

  // Real-time status updates
  useEffect(() => {
    const handleStatusChange = (data) => {
      const updateBuildingsList = (prev) => {
        return prev.map(b => {
          let buildingUpdated = false;
          const newB = { ...b };

          if (data.type === 'office') {
            newB.offices = b.offices.map(o => {
              if (o.id === data.id) {
                buildingUpdated = true;
                return { ...o, deviceStatus: data.status };
              }
              return o;
            });
          } else if (data.type === 'equipment') {
            newB.equipment = b.equipment.map(e => {
              if (e.id === data.id) {
                buildingUpdated = true;
                return { ...e, status: data.status };
              }
              return e;
            });
          } else if (data.type === 'employee') {
            newB.offices = b.offices.map(o => {
              let officeUpdated = false;
              const newEmployees = o.employees.map(e => {
                if (e.id === data.id) {
                  buildingUpdated = true;
                  officeUpdated = true;
                  return { ...e, deviceStatus: data.status };
                }
                return e;
              });
              return officeUpdated ? { ...o, employees: newEmployees } : o;
            });
          }

          return buildingUpdated ? newB : b;
        });
      };

      setBuildings(updateBuildingsList);
      setSelectedBuilding(prev => {
        if (!prev) return null;
        // Find the updated building in the new state
        // This is a bit tricky with functional updates, so we'll use a more direct approach
        // if we were in the updateBuildingsList function, but here we can just update it
        // since we are already updating the main buildings list.
        // Actually, it's safer to just let the child components use the data from props if possible,
        // but here selectedBuilding is a separate state.
        return updateBuildingsList([prev])[0];
      });
    };

    socket.on('employee_status_changed', handleStatusChange);
    socket.on('office_status_changed', handleStatusChange);
    socket.on('equipment_status_changed', handleStatusChange);
    socket.on('device_status_changed', handleStatusChange);

    return () => {
      socket.off('employee_status_changed', handleStatusChange);
      socket.off('office_status_changed', handleStatusChange);
      socket.off('equipment_status_changed', handleStatusChange);
      socket.off('device_status_changed', handleStatusChange);
    };
  }, []);

  // Use ref to avoid stale closure without adding selectedBuilding as dependency
  const selectedBuildingRef = useRef(null);
  selectedBuildingRef.current = selectedBuilding;

  const fetchAll = useCallback(async () => {
    try {
      const [bRes, cRes] = await Promise.all([API.get('/buildings'), API.get('/buildings/categories')]);
      setBuildings(bRes.data.data);
      setCategories(cRes.data.data);
      const cur = selectedBuildingRef.current;
      if (cur) {
        const u = bRes.data.data.find(b => b.id === cur.id);
        if (u) setSelectedBuilding(u);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []); // no deps — uses ref

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const sharedProps = { darkMode, t, inputStyle, btnPrimary, btnCancel, btnEdit, btnDelete, notifications, unreadCount, markAllRead, clearNotifications };

  if (loading) return <div style={{ color: t.muted, padding: 40, textAlign: 'center' }}>Loading...</div>;

  if (selectedBuilding) {
    return (
      <BBuildingDetail
        building={selectedBuilding}
        onBack={() => setSelectedBuilding(null)}
        onRefresh={fetchAll}
        {...sharedProps}
      />
    );
  }

  const catOptions = ['All', 'Capitol Grounds', ...categories.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => c.name)];

  const buildingFields = [
    { name: 'name', label: 'Building Name *', placeholder: 'e.g. Main Building' },
    { name: 'location', label: 'Location / Description', placeholder: 'e.g. Capitol Compound' },
    { name: 'category', label: 'Category', type: 'select', options: ['Capitol Grounds', ...categories.map(c => c.name)], value: 'Capitol Grounds' },
  ];

  const filteredBuildings = buildings.filter(b => {
    const matchCat = filterCategory === 'All' || (filterCategory === 'Capitol Grounds' ? !b.category : b.category === filterCategory);
    const matchSearch = b.name.toLowerCase().includes(search.toLowerCase()) || (b.location || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const renderGrid = list => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
      {list.map(building => (
        <div key={building.id}
          onClick={() => setSelectedBuilding(building)}
          style={{ background: t.card, backdropFilter: darkMode ? 'none' : 'blur(16px)', WebkitBackdropFilter: darkMode ? 'none' : 'blur(16px)', border: '1px solid ' + t.border, borderRadius: 14, boxShadow: t.shadow, padding: 20, cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = t.hoverBorder; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 32px ' + t.accent + '18'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = t.shadow; }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 28 }}>🏢</span>
            {building.category && (
              <span style={{ background: t.accent + '15', color: t.accent, border: '1px solid ' + t.accent + '30', borderRadius: 6, padding: '2px 8px', fontSize: 10, fontWeight: 600 }}>🏷️ {building.category}</span>
            )}
          </div>
          <h3 style={{ color: t.text, fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{building.name}</h3>
          {building.location && <p style={{ color: t.muted, fontSize: 12, marginBottom: 12 }}>{building.location}</p>}
          <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
            {[
              { label: '📡 ' + building.equipment.filter(e => e.type === 'Access Point').length, color: t.accent, border: t.accent + '30' },
              { label: '🔌 ' + building.equipment.filter(e => e.type === 'IDF Switch').length, color: '#a855f7', border: '#a855f730' },
              { label: '🏛️ ' + building.offices.length, color: '#22c55e', border: '#22c55e30' },
            ].map(item => (
              <span key={item.label} style={{ background: t.innerCard, border: '1px solid ' + item.border, borderRadius: 6, padding: '3px 8px', color: item.color, fontSize: 10 }}>{item.label}</span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setModal({ type: 'editBuilding', data: building })} style={{ ...btnEdit, flex: 1, padding: '5px 0', borderRadius: 8, fontSize: 12 }}>Edit</button>
            <button onClick={() => { if (!window.confirm('Delete "' + building.name + '" and all its contents?')) return; API.delete('/buildings/' + building.id).then(fetchAll).catch(() => alert('Error')); }} style={{ ...btnDelete, flex: 1, padding: '5px 0', borderRadius: 8, fontSize: 12 }}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      <style>{'@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}'}</style>

      {modal?.type === 'addBuilding' && (
        <BModal title="Add Building" fields={buildingFields} onClose={() => setModal(null)}
          onSave={form => { API.post('/buildings', { ...form, category: form.category === 'Capitol Grounds' ? null : form.category }).then(fetchAll).then(() => setModal(null)).catch(err => alert(err.response?.data?.message || 'Error')); }}
          t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />
      )}
      {modal?.type === 'editBuilding' && (
        <BModal title="Edit Building" fields={[
          { name: 'name', label: 'Building Name *', value: modal.data.name },
          { name: 'location', label: 'Location', value: modal.data.location || '' },
          { name: 'category', label: 'Category', type: 'select', options: ['Capitol Grounds', ...categories.map(c => c.name)], value: modal.data.category || 'Capitol Grounds' },
        ]} onClose={() => setModal(null)}
          onSave={form => { API.put('/buildings/' + modal.data.id, { ...form, category: form.category === 'Capitol Grounds' ? null : form.category }).then(fetchAll).then(() => setModal(null)).catch(() => alert('Error')); }}
          t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />
      )}
      {modal?.type === 'categories' && (
        <BCategoryManagerModal categories={categories} onClose={() => setModal(null)} onRefresh={fetchAll} t={t} inputStyle={inputStyle} btnPrimary={btnPrimary} btnCancel={btnCancel} />
      )}

      {/* Sticky header */}
      <div style={{
        position: 'sticky', top: -24, zIndex: 40,
        background: darkMode ? 'rgba(6, 14, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid ' + t.border,
        padding: '24px 0 16px', marginBottom: 20,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: 10,
        marginRight: -32, paddingRight: 32,
        marginLeft: -32, paddingLeft: 32,
      }}>
        <div>
          <h2 style={{ color: t.accent, fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em' }}>Buildings & Offices</h2>
          <p style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>Inventory of monitored locations and personnel</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <NotificationBell notifications={notifications} unreadCount={unreadCount} markAllRead={markAllRead} clearNotifications={clearNotifications} darkMode={darkMode} />
          <button onClick={() => setModal({ type: 'categories' })} style={{ background: darkMode ? '#1e293b' : 'rgba(255,255,255,0.65)', color: t.accent, border: '1px solid ' + t.border, borderRadius: 10, padding: '10px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            🏷️ Categories
          </button>
          <button onClick={() => setModal({ type: 'addBuilding' })} style={{ ...btnPrimary, padding: '10px 18px', fontSize: 14 }}>+ Add Building</button>
        </div>
      </div>

      {/* Filter pills + search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {catOptions.map(cat => {
            const count = cat === 'All' ? buildings.length : (cat === 'Capitol Grounds' ? buildings.filter(b => !b.category).length : buildings.filter(b => b.category === cat).length);
            const active = filterCategory === cat;
            return (
              <button key={cat} onClick={() => setFilterCategory(cat)}
                style={{ background: active ? '#0369a1' : (darkMode ? '#0f172a' : 'rgba(255,255,255,0.65)'), color: active ? '#fff' : t.muted, border: '1px solid ' + (active ? '#0369a1' : t.border), borderRadius: 20, padding: '5px 14px', cursor: 'pointer', fontSize: 12, fontWeight: active ? 600 : 400, transition: 'all 0.15s' }}>
                {cat} <span style={{ fontSize: 10, opacity: 0.7 }}>({count})</span>
              </button>
            );
          })}
        </div>
        <input type="text" placeholder="Search buildings..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ ...inputStyle, maxWidth: 300, padding: '10px 16px', borderRadius: 12 }} />
      </div>

      {/* Grouped or filtered */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {filterCategory === 'All' ? (
          [{ id: 'none', name: 'Capitol Grounds' }, ...categories.slice().sort((a, b) => a.name.localeCompare(b.name))].map(cat => {
            const list = buildings.filter(b =>
              (cat.id === 'none' ? !b.category : b.category === cat.name) &&
              (b.name.toLowerCase().includes(search.toLowerCase()) || (b.location || '').toLowerCase().includes(search.toLowerCase()))
            );
            if (list.length === 0) return null;
            return (
              <div key={cat.id || cat.name}>
                <h3 style={{ color: t.text, fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: t.accent }}>🏷️</span> {cat.name}
                  <span style={{ color: t.hint, fontSize: 13, fontWeight: 400 }}>({list.length})</span>
                </h3>
                {renderGrid(list)}
              </div>
            );
          })
        ) : (
          filteredBuildings.length === 0 ? (
            <div style={{ background: t.card, border: '1px solid ' + t.border, borderRadius: 14, padding: 60, textAlign: 'center' }}>
              <p style={{ fontSize: 36, marginBottom: 8 }}>🏢</p>
              <p style={{ color: t.muted, fontSize: 15 }}>No buildings found.</p>
            </div>
          ) : renderGrid(filteredBuildings)
        )}
      </div>
    </div>
  );
}

export default Buildings;