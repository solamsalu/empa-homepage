import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/apiClient';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';
import PasswordInput from '../components/PasswordInput';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function AdminCentersPage() {
  usePageMeta({ title: 'Centers & Center Admins', noindex: true });
  const [centers, setCenters] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [centerFilter, setCenterFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const [newCenter, setNewCenter] = useState({ code: '', name: '', region: '', city: '', contact_email: '' });
  const [newAdmin, setNewAdmin] = useState({ email: '', phone: '', password: '', university_center_id: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, aRes] = await Promise.all([apiRequest('/admin/centers'), apiRequest('/admin/center-admins')]);
      const cList = cRes.centers || [];
      setCenters(cList);
      setAdmins(aRes.admins || []);
      if (cList[0]?.id && !newAdmin.university_center_id) {
        setNewAdmin((a) => ({ ...a, university_center_id: String(cList[0].id) }));
      }
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addCenter = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/centers', { method: 'POST', body: newCenter });
      setNewCenter({ code: '', name: '', region: '', city: '', contact_email: '' });
      setMsg('University Center added and overview.json updated.');
      load();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const addAdmin = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/center-admins', {
        method: 'POST',
        body: { ...newAdmin, university_center_id: Number(newAdmin.university_center_id) },
      });
      setNewAdmin((a) => ({ ...a, email: '', phone: '', password: '' }));
      setMsg('Center Admin account created successfully!');
      load();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const toggleCenter = async (c) => {
    try {
      await apiRequest(`/admin/centers/${c.id}`, {
        method: 'PATCH',
        body: { is_active: !c.is_active },
      });
      setMsg(`${c.name} is now ${!c.is_active ? 'Active' : 'Disabled'}.`);
      load();
    } catch (err) {
      setMsg(err.message);
    }
  };

  if (loading) return <PageSkeleton rows={5} />;

  const regions = [...new Set(centers.map((c) => c.region))].sort();
  const visibleCenters = centers.filter((c) => {
    const q = centerFilter.trim().toLowerCase();
    return !q || c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || (c.region || '').toLowerCase().includes(q);
  });

  return (
    <div className="enmo-container enmo-section space-y-6">
      <Link to="/olympiad/admin/overview" className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-white font-bold transition mb-1">
  <ArrowLeft className="w-3.5 h-3.5" /> Back to Super Admin Dashboard
</Link>
      <h1 className="text-2xl font-bold text-enmo-navy">University Centers &amp; Center Admins</h1>
      {msg && <div className="enmo-banner enmo-banner-teal">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={addCenter} className="enmo-card space-y-3">
          <h2 className="font-bold text-enmo-navy text-lg">Add Partner University Center</h2>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Code (e.g., HU)" className="min-h-[44px] rounded-lg border-enmo-border uppercase" value={newCenter.code} onChange={(e) => setNewCenter({ ...newCenter, code: e.target.value })} />
            <input required placeholder="City (e.g., Hawassa)" className="min-h-[44px] rounded-lg border-enmo-border" value={newCenter.city} onChange={(e) => setNewCenter({ ...newCenter, city: e.target.value })} />
          </div>
          <input required placeholder="University Name" className="min-h-[44px] rounded-lg border-enmo-border" value={newCenter.name} onChange={(e) => setNewCenter({ ...newCenter, name: e.target.value })} />
          <input required placeholder="Region (e.g., Sidama)" className="min-h-[44px] rounded-lg border-enmo-border" value={newCenter.region} onChange={(e) => setNewCenter({ ...newCenter, region: e.target.value })} />
          <input type="email" placeholder="Contact Email (Optional)" className="min-h-[44px] rounded-lg border-enmo-border" value={newCenter.contact_email} onChange={(e) => setNewCenter({ ...newCenter, contact_email: e.target.value })} />
          <button type="submit" className="enmo-btn enmo-btn-primary w-fit">Add Center</button>
        </form>

        <form onSubmit={addAdmin} className="enmo-card space-y-3">
          <h2 className="font-bold text-enmo-navy text-lg">Create Center Admin Account</h2>
          <select required className="min-h-[44px] rounded-lg border-enmo-border" value={newAdmin.university_center_id} onChange={(e) => setNewAdmin({ ...newAdmin, university_center_id: e.target.value })}>
            {regions.map((rg) => (
              <optgroup key={rg} label={rg}>
                {centers.filter((c) => c.region === rg).map((c) => (
                  <option key={c.id} value={String(c.id)}>{c.name} ({c.code})</option>
                ))}
              </optgroup>
            ))}
          </select>
          <input required type="email" placeholder="Admin Email (e.g., aau.admin@eth-math.org)" className="min-h-[44px] rounded-lg border-enmo-border" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} />
          <input type="tel" placeholder="Phone (Optional)" className="min-h-[44px] rounded-lg border-enmo-border" value={newAdmin.phone} onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })} />
          <PasswordInput required minLength={8} placeholder="Initial Password (min 8 chars)" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} />
          <button type="submit" className="enmo-btn enmo-btn-gold w-fit">Create Center Admin</button>
        </form>
      </div>

      {/* Center Admin Accounts */}
      <div className="bg-white border border-enmo-border rounded-xl overflow-auto">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-bold text-enmo-navy">Center Admin Accounts ({admins.length})</h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-enmo-navy">
            <tr><th className="p-3">Email</th><th className="p-3">Assigned Center</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody>
            {admins.length === 0 ? (
              <tr><td colSpan={3} className="p-4 text-center text-enmo-muted">No Center Admin accounts created yet.</td></tr>
            ) : admins.map((a) => (
              <tr key={a.id} className="border-t border-slate-200">
                <td className="p-3 font-semibold">{a.email}</td>
                <td className="p-3">{a.center_name} ({a.center_code})</td>
                <td className="p-3"><span className="enmo-pill enmo-pill-qualified">{a.is_active ? 'Active' : 'Disabled'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Partner Universities Directory (Search + Enable/Disable for 40+ centers) */}
      <div className="bg-white border border-enmo-border rounded-xl overflow-auto">
        <div className="p-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
          <h2 className="font-bold text-enmo-navy">Partner Universities Directory ({centers.length})</h2>
          <input
            type="text"
            placeholder="Filter by code, name, or region…"
            className="min-h-[38px] rounded-lg border-enmo-border text-sm min-w-[240px]"
            value={centerFilter}
            onChange={(e) => setCenterFilter(e.target.value)}
          />
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-enmo-navy">
            <tr><th className="p-3">Code</th><th className="p-3">University Name</th><th className="p-3">Region / City</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
          </thead>
          <tbody>
            {visibleCenters.map((c) => (
              <tr key={c.id} className="border-t border-slate-200">
                <td className="p-3 font-enmo-mono font-bold">{c.code}</td>
                <td className="p-3 font-semibold">{c.name}</td>
                <td className="p-3 text-enmo-muted">{c.region} &middot; {c.city}</td>
                <td className="p-3">
                  <span className={`enmo-pill ${c.is_active ? 'enmo-pill-qualified' : 'enmo-pill-neutral'}`}>
                    {c.is_active ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="p-3">
                  <button type="button" className="enmo-btn enmo-btn-ghost text-xs" onClick={() => toggleCenter(c)}>
                    {c.is_active ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}