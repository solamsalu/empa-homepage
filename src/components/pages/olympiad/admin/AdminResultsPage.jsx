import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListChecks, ArrowLeft, Download } from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import usePageMeta from '../hooks/usePageMeta';

const safeCsv = (v) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

const BADGE_CLS = {
  qualified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  not_qualified: 'bg-slate-100 text-slate-600 border-slate-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  disqualified: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function AdminResultsPage() {
  usePageMeta({ title: 'Qualified & Results Lists', noindex: true });
  const { user } = useAuth();
  const isSuper = user?.role === 'super_admin';

  const [years, setYears] = useState([]);
  const [yearId, setYearId] = useState('');
  const [rounds, setRounds] = useState([]);
  const [roundId, setRoundId] = useState('');
  const [centers, setCenters] = useState([]);
  const [centerId, setCenterId] = useState('');
  const [status, setStatus] = useState('qualified');
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!isSuper) return;
    Promise.all([apiRequest('/admin/years'), apiRequest('/admin/centers')])
      .then(([yRes, cRes]) => {
        const yList = yRes.years || [];
        setYears(yList);
        setCenters(cRes.centers || []);
        const active = yList.find((y) => y.is_active) || yList[0];
        if (active) setYearId(String(active.id));
      })
      .catch((e) => setMsg(e.message));
  }, [isSuper]);

  useEffect(() => {
    if (!yearId || !isSuper) return;
    apiRequest(`/admin/rounds?yearId=${yearId}`)
      .then((rRes) => {
        const list = rRes.rounds || [];
        setRounds(list);
        if (list[0]?.id) setRoundId(String(list[0].id));
      })
      .catch((e) => setMsg(e.message));
  }, [yearId, isSuper]);

  const load = useCallback(() => {
    if (!roundId) return;
    const qs = new URLSearchParams({ roundId, status });
    if (centerId) qs.set('centerId', centerId);
    apiRequest(`/center/results?${qs.toString()}`)
      .then((d) => setRows(d.rows || []))
      .catch((e) => setMsg(e.message));
  }, [roundId, centerId, status]);

  useEffect(() => { load(); }, [load]);

  const exportCsv = async () => {
  try {
    const qs = new URLSearchParams({ roundId, status, export: '1' });
    if (centerId) qs.set('centerId', centerId);
    const res = await apiRequest(`/center/results?${qs.toString()}`);
    const exportRows = res.rows || rows;
    const cols = ['national_rank', 'center_rank', 'exam_id', 'full_name', 'grade', 'school_name', 'center_code', 'raw_score', 'percentile', 'attendance_status', 'qualification_status'];
    const csv = [cols.join(','), ...exportRows.map((r) => cols.map((c) => safeCsv(r[c])).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enmo-round-${roundId}-${status}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    setMsg(e.message);
  }
};

  return (
    <div className="bg-slate-50 min-h-[80vh] pb-16">
      {/* Executive Header Banner */}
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
              <ListChecks className="w-7 h-7 text-amber-400" />
              Round Results &amp; Qualifiers Roster
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Filter qualified, disqualified, and absent candidates per round and generate official seating lists.
            </p>
          </div>

          <button
            disabled={!rows.length}
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-enmo-gold text-enmo-navy text-xs sm:text-sm font-bold shadow-lg hover:brightness-105 transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Export CSV Roster ({rows.length})
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-6">
        {msg && <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">{msg}</div>}

        {/* Filter Toolbar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold" value={yearId} onChange={(e) => setYearId(e.target.value)}>
            {years.map((y) => <option key={y.id} value={y.id}>{y.year} &mdash; {y.title}</option>)}
          </select>
          <select className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold" value={roundId} onChange={(e) => setRoundId(e.target.value)}>
            {rounds.map((r) => <option key={r.id} value={r.id}>Round {r.round_number}: {String(r.name).replace(/^Round \d+:\s*/i, '')}</option>)}
          </select>
          <select className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold" value={centerId} onChange={(e) => setCenterId(e.target.value)}>
            <option value="">All Partner Universities</option>
            {centers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
          </select>
          <select className="min-h-[44px] rounded-xl border-slate-300 text-sm font-bold text-enmo-navy" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="qualified">Qualified Candidates Only</option>
            <option value="not_qualified">Not Qualified Candidates</option>
            <option value="all">All Participating Students</option>
            <option value="absent">Absent Only</option>
            <option value="disqualified">Disqualified Only</option>
          </select>
        </div>

        {rows.length >= 1000 && (
        <div className="enmo-banner enmo-banner-amber">
          Showing the top 1,000 rows. Filter by a specific <strong>University Center</strong> to inspect or export complete regional lists.
        </div>
      )}
        {/* Results Roster Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-enmo-navy font-bold text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4 text-center">Rank</th>
                <th className="p-4">Exam ID</th>
                <th className="p-4">Student Full Name</th>
                <th className="p-4">Host Campus</th>
                <th className="p-4 text-right">Score</th>
                <th className="p-4 text-center">Advancement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="p-10 text-center text-slate-400">No candidates match the selected criteria.</td></tr>
              ) : rows.map((r) => (
                <tr key={r.exam_id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4 text-center enmo-num font-bold text-slate-700">
                    {r.national_rank ? `#${r.national_rank}` : '—'}
                  </td>
                  <td className="p-4 font-enmo-mono font-bold text-xs text-enmo-navy">
                    {r.exam_id}
                  </td>
                  <td className="p-4 font-bold text-enmo-navy">
                    {r.full_name}
                  </td>
                  <td className="p-4 text-slate-600">
                    {r.center_code} <span className="text-xs text-slate-400">({r.center_name})</span>
                  </td>
                  <td className="p-4 text-right enmo-num font-black text-enmo-blue text-base">
                    {r.raw_score != null ? Number(r.raw_score).toFixed(2) : '—'}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize ${BADGE_CLS[r.qualification_status] || 'bg-slate-100 text-slate-700'}`}>
                      {r.qualification_status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}