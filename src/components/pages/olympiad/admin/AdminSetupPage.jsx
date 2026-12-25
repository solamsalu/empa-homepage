import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCog, ArrowLeft, PlusCircle, Save } from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';

const toLocalInput = (val) => (val ? String(val).replace(' ', 'T').slice(0, 16) : '');
const toMysqlUtc = (val) => (val ? new Date(val).toISOString().slice(0, 19).replace('T', ' ') : null);

export default function AdminSetupPage() {
  usePageMeta({ title: 'Years & Rounds Setup', noindex: true });
  const [years, setYears] = useState([]);
  const [rounds, setRounds] = useState([]);
  const [selectedYearId, setSelectedYearId] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const [newYear, setNewYear] = useState({
    year: 2027,
    edition_number: 4,
    title: '4th Ethiopian National Mathematics Olympiad',
    status: 'registration_open',
    registration_opens_at: '',
    registration_closes_at: '',
    round_count: 4,
    is_active: true,
  });
  const [newRound, setNewRound] = useState({ round_number: 5, name: '', max_score: 100, cutoff_score: '' });
  const [cutoffs, setCutoffs] = useState({});
  const [roundDates, setRoundDates] = useState({});
  const [yearDates, setYearDates] = useState({});

  const load = async (targetYearId) => {
    setLoading(true);
    try {
      const yRes = await apiRequest('/admin/years');
      const yList = yRes.years || [];
      setYears(yList);
      const yId = targetYearId || selectedYearId || yList.find((y) => y.is_active)?.id || yList[0]?.id;
      if (yId) {
        setSelectedYearId(String(yId));
        const rRes = await apiRequest(`/admin/rounds?yearId=${yId}`);
        setRounds(rRes.rounds || []);
      }
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onCreateYear = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await apiRequest('/admin/years', {
        method: 'POST',
        body: {
          ...newYear,
          registration_opens_at: toMysqlUtc(newYear.registration_opens_at),
          registration_closes_at: toMysqlUtc(newYear.registration_closes_at),
        },
      });
      setMsg(`Created ${newYear.year} cycle and refreshed manifest.json!`);
      load(res.id);
    } catch (err) {
      setMsg(err.message);
    }
  };

  const updateYearField = async (id, patch) => {
    try {
      await apiRequest(`/admin/years/${id}`, { method: 'PATCH', body: patch });
      setMsg('Cycle updated and manifest.json rebuilt.');
      load(selectedYearId);
    } catch (err) {
      setMsg(err.message);
    }
  };

  const saveYearDates = (y) => {
    const d = yearDates[y.id] || {};
    updateYearField(y.id, {
      registration_opens_at: toMysqlUtc(d.opens ?? y.registration_opens_at),
      registration_closes_at: toMysqlUtc(d.closes ?? y.registration_closes_at),
    });
  };

  const onAddRound = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/rounds', {
        method: 'POST',
        body: { ...newRound, olympiad_year_id: Number(selectedYearId) },
      });
      setNewRound({ round_number: Number(newRound.round_number) + 1, name: '', max_score: 100, cutoff_score: '' });
      setMsg('New round added.');
      load(selectedYearId);
    } catch (err) {
      setMsg(err.message);
    }
  };

  const saveRoundSettings = async (r) => {
    try {
      const rawCutoff = cutoffs[r.id] !== undefined ? cutoffs[r.id] : (r.cutoff_score ?? '');
      const rawDate = roundDates[r.id] !== undefined ? roundDates[r.id] : toLocalInput(r.exam_date);
      await apiRequest(`/admin/rounds/${r.id}`, {
        method: 'PATCH',
        body: {
          cutoff_score: rawCutoff === '' ? null : Number(rawCutoff),
          exam_date: rawDate ? toMysqlUtc(rawDate) : null,
        },
      });
      setMsg(`Saved exam date & cutoff for Round ${r.round_number}!`);
      load(selectedYearId);
    } catch (err) {
      setMsg(err.message);
    }
  };

  if (loading) return <PageSkeleton rows={5} />;

  const activeYearObj = years.find((y) => String(y.id) === String(selectedYearId));

  return (
    <div className="bg-slate-50 min-h-[85vh] pb-16">
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white py-10 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <Link
              to="/olympiad/admin/overview"
              className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-white font-bold transition mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Super Admin Dashboard
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
              <CalendarCog className="w-7 h-7 text-amber-400" />
              Years, Rounds &amp; Cutoff Configuration
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Manage annual Olympiad editions, registration windows, round exam dates, and qualification cutoffs.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-8">
        {msg && <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium shadow-sm">{msg}</div>}

        {/* Create New Olympiad Year Card */}
        <form onSubmit={onCreateYear} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-enmo-navy text-xl">Create New Olympiad Year</h2>
              <p className="text-xs text-slate-500">Initialize a new competition cycle with automatic round scaffolding.</p>
            </div>
            <span className="w-8 h-8 rounded-full bg-enmo-navy/5 text-enmo-navy flex items-center justify-center">
              <PlusCircle className="w-5 h-5" />
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Calendar Year *</span>
              <input required type="number" className="min-h-[44px] rounded-xl border-slate-300 text-sm" value={newYear.year} onChange={(e) => setNewYear({ ...newYear, year: Number(e.target.value) })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Edition Number *</span>
              <input required type="number" className="min-h-[44px] rounded-xl border-slate-300 text-sm" value={newYear.edition_number} onChange={(e) => setNewYear({ ...newYear, edition_number: Number(e.target.value) })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Initial Rounds (4–6+) *</span>
              <input required type="number" min={1} max={8} className="min-h-[44px] rounded-xl border-slate-300 text-sm" value={newYear.round_count} onChange={(e) => setNewYear({ ...newYear, round_count: Number(e.target.value) })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Initial Status *</span>
              <select className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold capitalize" value={newYear.status} onChange={(e) => setNewYear({ ...newYear, status: e.target.value })}>
                <option value="upcoming">upcoming</option>
                <option value="registration_open">registration_open</option>
                <option value="in_progress">in_progress</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Official Edition Title *</span>
              <input required type="text" className="min-h-[44px] rounded-xl border-slate-300 text-sm" value={newYear.title} onChange={(e) => setNewYear({ ...newYear, title: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Registration Opens (Optional)</span>
              <input type="datetime-local" className="min-h-[44px] rounded-xl border-slate-300 text-xs" value={newYear.registration_opens_at || ''} onChange={(e) => setNewYear({ ...newYear, registration_opens_at: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Registration Closes (Optional)</span>
              <input type="datetime-local" className="min-h-[44px] rounded-xl border-slate-300 text-xs" value={newYear.registration_closes_at || ''} onChange={(e) => setNewYear({ ...newYear, registration_closes_at: e.target.value })} />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800">
              <input type="checkbox" checked={newYear.is_active} onChange={(e) => setNewYear({ ...newYear, is_active: e.target.checked })} className="rounded text-enmo-blue focus:ring-enmo-blue" />
              <span>Set as active public Olympiad cycle</span>
            </label>
            <button type="submit" className="enmo-btn enmo-btn-gold text-xs font-bold">Create Cycle &amp; Scaffolding</button>
          </div>
        </form>

        {/* Existing Years Table */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <h2 className="font-bold text-lg text-enmo-navy">Olympiad Editions Directory ({years.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-enmo-navy font-bold text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-4">Year</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Lifecycle State</th>
                  <th className="p-4">Opens / Closes</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {years.map((y) => {
                  const cur = yearDates[y.id] || {};
                  return (
                    <tr key={y.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-black text-base text-enmo-navy enmo-num">{y.year}</td>
                      <td className="p-4 font-semibold text-slate-800">{y.title}</td>
                      <td className="p-4">
                        <select className="rounded-lg border-slate-300 text-xs font-bold capitalize" value={y.status} onChange={(e) => updateYearField(y.id, { status: e.target.value })}>
                          {['upcoming', 'registration_open', 'in_progress', 'completed', 'archived'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                        </select>
                      </td>
                      <td className="p-4 space-y-1">
                        <input type="datetime-local" className="block w-48 rounded-lg border-slate-300 text-[11px]" value={cur.opens ?? toLocalInput(y.registration_opens_at)} onChange={(e) => setYearDates({ ...yearDates, [y.id]: { ...cur, opens: e.target.value } })} />
                        <input type="datetime-local" className="block w-48 rounded-lg border-slate-300 text-[11px]" value={cur.closes ?? toLocalInput(y.registration_closes_at)} onChange={(e) => setYearDates({ ...yearDates, [y.id]: { ...cur, closes: e.target.value } })} />
                      </td>
                      <td className="p-4 text-center">
                        {y.is_active ? <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Active</span> : <span className="text-slate-400 text-xs">—</span>}
                      </td>
                      <td className="p-4 text-right pr-6">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button className="enmo-btn enmo-btn-ghost text-xs" onClick={() => saveYearDates(y)}><Save className="w-3.5 h-3.5 mr-1" /> Save Dates</button>
                          <button className="enmo-btn enmo-btn-ghost text-xs" onClick={() => load(y.id)}>View Rounds</button>
                          {!y.is_active && <button className="enmo-btn enmo-btn-primary text-xs" onClick={() => updateYearField(y.id, { is_active: true })}>Set Active</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rounds, Exam Dates & Cutoffs */}
        <div className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-extrabold text-enmo-navy">
              Rounds, Exam Dates &amp; Cutoffs &mdash; {activeYearObj ? `${activeYearObj.year} (${activeYearObj.title})` : `Year ID ${selectedYearId}`}
            </h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-enmo-navy font-bold text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-4">Round</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Exam Date</th>
                  <th className="p-4">Cutoff Score</th>
                  <th className="p-4 text-right pr-6">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rounds.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-bold text-enmo-navy">
                      Round {r.round_number}: {String(r.name).replace(/^Round \d+:\s*/i, '')}
                    </td>
                    <td className="p-4">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 capitalize">
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      <input
                        type="datetime-local"
                        disabled={r.status === 'locked'}
                        className="rounded-xl border-slate-300 text-xs disabled:opacity-50"
                        value={roundDates[r.id] !== undefined ? roundDates[r.id] : toLocalInput(r.exam_date)}
                        onChange={(e) => setRoundDates({ ...roundDates, [r.id]: e.target.value })}
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        step="0.01"
                        placeholder="None"
                        disabled={r.status === 'locked'}
                        className="w-28 rounded-xl border-slate-300 text-sm enmo-num font-bold disabled:opacity-50"
                        value={cutoffs[r.id] !== undefined ? cutoffs[r.id] : (r.cutoff_score ?? '')}
                        onChange={(e) => setCutoffs({ ...cutoffs, [r.id]: e.target.value })}
                      />
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button
                        className="enmo-btn enmo-btn-ghost text-xs"
                        disabled={r.status === 'locked'}
                        onClick={() => saveRoundSettings(r)}
                      >
                        <Save className="w-3.5 h-3.5 mr-1" /> Save
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={onAddRound} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3.5 items-end">
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span>Round Number</span>
              <input required type="number" className="min-h-[42px] rounded-xl border-slate-300 text-sm" value={newRound.round_number} onChange={(e) => setNewRound({ ...newRound, round_number: Number(e.target.value) })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700 sm:col-span-2">
              <span>Round Name</span>
              <input required type="text" placeholder="e.g. Team Selection Test 1" className="min-h-[42px] rounded-xl border-slate-300 text-sm" value={newRound.name} onChange={(e) => setNewRound({ ...newRound, name: e.target.value })} />
            </label>
            <button type="submit" className="enmo-btn enmo-btn-primary text-xs font-bold">Add Round</button>
          </form>
        </div>
      </div>
    </div>
  );
}