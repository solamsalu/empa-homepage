import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/apiClient';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function AdminWinnersPage() {
  usePageMeta({ title: 'Promote Winners & Issue Certificates', noindex: true });
  const [years, setYears] = useState([]);
  const [yearId, setYearId] = useState('');
  const [rows, setRows] = useState([]);
  const [draft, setDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadCandidates = async (yId) => {
    setLoading(true);
    try {
      const d = await apiRequest(`/admin/winners/candidates?yearId=${yId}`);
      setRows(d.candidates || []);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiRequest('/admin/years')
      .then((d) => {
        const list = d.years || [];
        setYears(list);
        const active = list.find((y) => y.is_active) || list[0];
        if (active) {
          setYearId(String(active.id));
          loadCandidates(active.id);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => { setMsg(err.message); setLoading(false); });
  }, []);

  const promote = async () => {
    const awards = Object.entries(draft)
      .filter(([, tier]) => tier && tier !== 'none')
      .map(([regId, award_tier]) => {
        const r = rows.find((x) => String(x.registration_id) === regId);
        return { registration_id: Number(regId), award_tier, rank: r?.best_rank || null };
      });
    if (!awards.length) return;
    try {
      const res = await apiRequest('/admin/winners/promote', {
        method: 'POST',
        body: { olympiad_year_id: Number(yearId), awards },
      });
      setMsg(`Promoted ${awards.length} winner(s) and published Hall of Fame v${res.version}!`);
      setDraft({});
      loadCandidates(yearId);
    } catch (err) {
      setMsg(`Error: ${err.message}`);
    }
  };

  if (loading) return <PageSkeleton rows={6} />;

  return (
    <div className="enmo-container enmo-section space-y-4">
      <Link to="/olympiad/admin/overview" className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-white font-bold transition mb-1">
  <ArrowLeft className="w-3.5 h-3.5" /> Back to Super Admin Dashboard
</Link>
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h1 className="text-2xl font-bold text-enmo-navy">Promote Winners &amp; Issue Certificates</h1>
        <div className="flex flex-wrap gap-2 items-center">
          <select
            className="min-h-[44px] rounded-lg border-enmo-border text-sm"
            value={yearId}
            onChange={(e) => { setYearId(e.target.value); setDraft({}); loadCandidates(e.target.value); }}
          >
            {years.map((y) => <option key={y.id} value={String(y.id)}>{y.year} — {y.title}</option>)}
          </select>
          <button className="enmo-btn enmo-btn-gold" onClick={promote}>
            Save Selected Awards &amp; Publish
          </button>
        </div>
      </div>

      {msg && <div className="enmo-banner enmo-banner-teal">{msg}</div>}

      <div className="bg-white border border-enmo-border rounded-xl overflow-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-enmo-navy">
            <tr>
              <th className="p-3">Exam ID</th>
              <th className="p-3">Student</th>
              <th className="p-3 text-right">Top Score</th>
              <th className="p-3">Current Award</th>
              <th className="p-3">Assign Medal</th>
              <th className="p-3">Certificate Code</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6} className="p-4 text-center text-enmo-muted">No candidates found for this year.</td></tr>
            ) : rows.map((r) => (
              <tr key={r.registration_id} className="border-t border-slate-200">
                <td className="p-3 font-enmo-mono">{r.exam_id}</td>
                <td className="p-3 font-semibold">{r.full_name}</td>
                <td className="p-3 text-right enmo-num">{r.top_score ?? '—'}</td>
                <td className="p-3 capitalize">{r.final_award.replace('_', ' ')}</td>
                <td className="p-3">
                  <select
                    className="rounded-lg border-enmo-border text-sm"
                    value={draft[r.registration_id] ?? r.final_award}
                    onChange={(e) => setDraft((d) => ({ ...d, [r.registration_id]: e.target.value }))}
                  >
                    <option value="none">None</option>
                    <option value="gold">Gold Medalist</option>
                    <option value="silver">Silver Medalist</option>
                    <option value="bronze">Bronze Medalist</option>
                    <option value="honorable_mention">Honorable Mention</option>
                  </select>
                </td>
                <td className="p-3 font-enmo-mono text-xs">
                  {r.verification_code ? (
                    <Link to={`/olympiad/verify/${r.verification_code}`} className="text-enmo-blue underline">
                      {r.verification_code}
                    </Link>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
} 