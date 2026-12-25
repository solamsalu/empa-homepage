import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, ArrowLeft, Lock, Unlock, Award, Radio, RefreshCw, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';
import useEscapeKey from '../hooks/useEscapeKey';

const cleanName = (r) =>
  `Round ${r.round_number}: ${String(r.name || '').replace(/^Round \d+:\s*/i, '')}`;

export default function AdminCyclesPage() {
  usePageMeta({ title: 'Cycle & Round Lifecycle', noindex: true });
  const [years, setYears] = useState([]);
  const [selectedYearId, setSelectedYearId] = useState('');
  const [rounds, setRounds] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [unlockModal, setUnlockModal] = useState(null);
  const [unlockReason, setUnlockReason] = useState('');
  const [waveModal, setWaveModal] = useState(null);
  const [waveEnabled, setWaveEnabled] = useState(false);
  const [centerWaves, setCenterWaves] = useState({});

  useEscapeKey(Boolean(unlockModal || waveModal), () => { setUnlockModal(null); setWaveModal(null); });

  const load = async (targetYearId) => {
    setLoading(true);
    try {
      const [yRes, cRes] = await Promise.all([apiRequest('/admin/years'), apiRequest('/admin/centers')]);
      const yList = yRes.years || [];
      setYears(yList);
      setCenters(cRes.centers || []);

      const yId = targetYearId || selectedYearId || yList.find((y) => y.is_active)?.id || yList[0]?.id;
      if (yId) {
        setSelectedYearId(String(yId));
        const rRes = await apiRequest(`/admin/rounds?yearId=${yId}`);
        setRounds(rRes.rounds || []);
      }
    } catch (err) {
      setNotice(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const transition = async (round, action, body = {}) => {
    if (['publish', 'unpublish'].includes(action) && !window.confirm(
      `Confirm recent mariadb-dump backup exists before "${action}" on ${cleanName(round)}?`
    )) return;
    try {
      const res = await apiRequest(`/admin/rounds/${round.id}/${action}`, { method: 'POST', body });
      setNotice(
        action === 'issue-certificates'
          ? `Issued ${res.issued ?? 0} certificate(s) for ${cleanName(round)}.`
          : `Success: "${action}" completed for ${cleanName(round)}.`
      );
      setUnlockModal(null);
      setUnlockReason('');
      load(selectedYearId);
    } catch (err) {
      setNotice(`Action blocked: ${err.message}`);
      load(selectedYearId);
    }
  };

  const openWaves = (round) => {
    let parsed = { enabled: false, centerWaves: {} };
    try { if (round.release_batch_rule) parsed = JSON.parse(round.release_batch_rule); } catch (_) {}
    setWaveEnabled(Boolean(parsed.enabled));
    setCenterWaves(parsed.centerWaves || {});
    setWaveModal(round);
  };

  const autoStagger = () => {
    const next = {};
    const base = Date.now();
    centers.forEach((c, idx) => {
      next[c.code] = new Date(base + idx * 30 * 60 * 1000).toISOString().slice(0, 16);
    });
    setWaveEnabled(true);
    setCenterWaves(next);
  };

  const saveWaves = async (e) => {
    e.preventDefault();
    const isoMap = {};
    Object.entries(centerWaves).forEach(([code, val]) => {
      if (val) isoMap[code] = new Date(val).toISOString();
    });
    try {
      await apiRequest(`/admin/rounds/${waveModal.id}/release-schedule`, {
        method: 'PATCH',
        body: { enabled: waveEnabled, centerWaves: isoMap },
      });
      setNotice(`Updated staggered release schedule for ${cleanName(waveModal)}.`);
      setWaveModal(null);
      load(selectedYearId);
    } catch (err) { setNotice(`Error: ${err.message}`); }
  };

  if (loading) return <PageSkeleton rows={4} />;

  return (
    <div className="bg-slate-50 min-h-[80vh] pb-16">
      {/* Executive Header Banner with Back Button */}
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
              <GitBranch className="w-7 h-7 text-amber-400" />
              Round Lifecycle &amp; Release Manager
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Control the competition progression: open scoring, freeze, compute SQL rankings, staggered release &amp; issue certificates.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-2.5 flex items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 pl-2">Edition:</span>
            <select
              className="min-h-[40px] rounded-xl bg-enmo-navy text-white border-white/30 text-xs font-bold focus:ring-amber-300 focus:border-amber-300"
              value={selectedYearId}
              onChange={(e) => load(e.target.value)}
            >
              {years.map((y) => (
                <option key={y.id} value={String(y.id)}>
                  {y.year} &mdash; {y.title} {y.is_active ? '★ Active' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-5">
        {notice && (
          <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium shadow-sm">
            {notice}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-enmo-navy font-bold text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4">Competition Round</th>
                <th className="p-4">Lifecycle State</th>
                <th className="p-4 text-center">Version</th>
                <th className="p-4 text-right pr-6">Stage Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rounds.map((r) => {
                const isLocked = r.status === 'locked';
                const isPub = r.status === 'published';
                return (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4">
                      <strong className="text-base text-enmo-navy block">{cleanName(r)}</strong>
                      <span className="text-xs text-slate-400">Max Score: {r.max_score} &middot; Cutoff: {r.cutoff_score ?? 'None set'}</span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isLocked ? 'bg-slate-200 text-slate-800' :
                        isPub ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                        r.status === 'scoring_open' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                        'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {isLocked ? <Lock className="w-3 h-3" /> : isPub ? <ShieldCheck className="w-3 h-3" /> : null}
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-center enmo-num font-mono text-xs font-bold text-slate-600">
                      v{r.data_version}
                    </td>
                    <td className="p-4 text-right pr-6">
                      <div className="flex flex-wrap justify-end gap-2">
                        {r.status === 'draft' && (
                          <button className="enmo-btn enmo-btn-primary text-xs" onClick={() => transition(r, 'open-scoring')}>
                            Open Scoring
                          </button>
                        )}
                        {r.status === 'scoring_open' && (
                          <button className="enmo-btn enmo-btn-primary text-xs" onClick={() => transition(r, 'close-scoring')}>
                            Freeze Scoring
                          </button>
                        )}
                        {r.status === 'scores_closed' && (
                          <button className="enmo-btn enmo-btn-gold text-xs" onClick={() => transition(r, 'publish')}>
                            Rank &amp; Publish
                          </button>
                        )}
                        {isPub && (
                          <>
                            <button className="enmo-btn enmo-btn-ghost text-xs" onClick={() => transition(r, 'unpublish')}>
                              Unpublish
                            </button>
                            <button className="enmo-btn enmo-btn-primary text-xs" onClick={() => transition(r, 'lock')}>
                              Lock Round
                            </button>
                          </>
                        )}
                        {isLocked && (
                          <button className="enmo-btn enmo-btn-ghost text-xs" onClick={() => setUnlockModal(r)}>
                            <Unlock className="w-3.5 h-3.5 mr-1" /> Audited Unlock…
                          </button>
                        )}
                        {['published', 'locked'].includes(r.status) && (
                          <button className="enmo-btn enmo-btn-gold text-xs" onClick={() => transition(r, 'issue-certificates')}>
                            <Award className="w-3.5 h-3.5 mr-1" /> Issue Certificates
                          </button>
                        )}
                        <button className="enmo-btn enmo-btn-ghost text-xs" onClick={() => openWaves(r)}>
                          <Radio className="w-3.5 h-3.5 mr-1" /> Staggered Release…
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audited Unlock Modal */}
      {unlockModal && (
        <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Audited Unlock">
          <form className="enmo-card max-w-md w-full space-y-3 shadow-2xl" onSubmit={(e) => { e.preventDefault(); transition(unlockModal, 'unlock', { reason: unlockReason }); }}>
            <h3 className="font-bold text-lg text-enmo-navy flex items-center gap-2">
              <Unlock className="w-5 h-5 text-amber-600" /> Audited Unlock &mdash; {cleanName(unlockModal)}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Unlocking a finalized round requires a recorded audit justification (minimum 15 characters). Your name, IP, and reason are permanently logged.
            </p>
            <textarea
              className="w-full rounded-xl border-slate-300 min-h-[100px] text-sm focus:ring-enmo-blue"
              required
              minLength={15}
              placeholder="e.g. Approved score correction for student appeal #12..."
              value={unlockReason}
              onChange={(e) => setUnlockReason(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" className="enmo-btn enmo-btn-ghost text-xs" onClick={() => setUnlockModal(null)}>Cancel</button>
              <button type="submit" className="enmo-btn enmo-btn-primary text-xs font-bold">Confirm Audited Unlock</button>
            </div>
          </form>
        </div>
      )}

      {/* Staggered Release Modal */}
      {waveModal && (
        <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Staggered Release">
          <form className="enmo-card max-w-2xl w-full space-y-4 max-h-[85vh] overflow-auto shadow-2xl" onSubmit={saveWaves}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-lg text-enmo-navy flex items-center gap-2">
                <Radio className="w-5 h-5 text-enmo-blue" /> Staggered Release &mdash; {cleanName(waveModal)}
              </h3>
              <button type="button" onClick={autoStagger} className="text-xs font-bold text-enmo-blue hover:underline inline-flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5" /> Auto-Stagger +30m per Center
              </button>
            </div>
            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <input type="checkbox" checked={waveEnabled} onChange={(e) => setWaveEnabled(e.target.checked)} className="rounded text-enmo-blue focus:ring-enmo-blue" />
              <span>Enable Staggered Result Release by University Center (smooths peak traffic surges)</span>
            </label>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {centers.map((c) => (
                <div key={c.code} className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2">
                  <span><strong>{c.code}</strong> &mdash; {c.name}</span>
                  <input
                    type="datetime-local"
                    disabled={!waveEnabled}
                    className="rounded-lg border-slate-300 text-xs disabled:opacity-50"
                    value={(centerWaves[c.code] || '').slice(0, 16)}
                    onChange={(e) => setCenterWaves((p) => ({ ...p, [c.code]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" className="enmo-btn enmo-btn-ghost text-xs" onClick={() => setWaveModal(null)}>Cancel</button>
              <button type="submit" className="enmo-btn enmo-btn-primary text-xs font-bold">Save Release Schedule</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}