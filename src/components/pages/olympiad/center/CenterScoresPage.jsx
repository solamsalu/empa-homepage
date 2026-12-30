// import React, { useCallback, useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { Save } from 'lucide-react';
// import { apiRequest } from '../services/apiClient';
// import { useAuth } from '../context/AuthContext';
// import usePageMeta from '../hooks/usePageMeta';

// const cleanRoundLabel = (r) =>
//   `${r.year ? `${r.year} — ` : ''}Round ${r.round_number}: ${String(r.name || '').replace(/^Round \d+:\s*/i, '')} (${r.status})`;

// export default function CenterScoresPage({ centers = [], rounds = [] }) {
//   usePageMeta({ title: 'Inline Score Editor', noindex: true });
//   const { user } = useAuth();
//   const isSuper = user?.role === 'super_admin';

//   const [centerId, setCenterId] = useState(user?.centerId || centers[0]?.id || 1);
//   const [roundId, setRoundId] = useState('');
//   const [search, setSearch] = useState('');
//   const [roundInfo, setRoundInfo] = useState(null);
//   const [rows, setRows] = useState([]);
//   const [drafts, setDrafts] = useState({});
//   const [savingAll, setSavingAll] = useState(false);
//   const [msg, setMsg] = useState('');
//   const [loading, setLoading] = useState(false);

//   const [page, setPage] = useState(1);
//   const [pageInfo, setPageInfo] = useState({ total: 0, totalPages: 1 });

//   const validRounds = rounds.filter((r) => r.id != null);

//   useEffect(() => {
//     if (!roundId && validRounds.length) {
//       const openR = validRounds.find((r) => r.status === 'scoring_open') || validRounds[0];
//       setRoundId(String(openR.id));
//     }
//   }, [validRounds, roundId]);

//   const load = useCallback(() => {
//     if (!roundId) return;
//     const effectiveCenter = isSuper ? centerId : user?.centerId;
//     if (!effectiveCenter) return;
//     const qs = new URLSearchParams({ roundId, centerId: String(effectiveCenter) });
//     if (search.trim()) qs.set('search', search.trim());
//     setLoading(true);
//     apiRequest(`/center/scores?${qs.toString()}`)
//       .then((d) => {
//         setRoundInfo(d.round);
//         setRows(d.rows || []);
//       })
//       .catch((e) => setMsg(e.message))
//       .finally(() => setLoading(false));
//   }, [roundId, centerId, isSuper, user, search]);

//   useEffect(() => { load(); }, [load]);

//   const saveRow = async (row) => {
//     const d = drafts[row.registration_id] || {
//       raw_score: row.raw_score ?? '',
//       attendance_status: row.attendance_status || 'present',
//     };
//     try {
//       await apiRequest('/center/scores', {
//         method: 'PUT',
//         body: {
//           round_id: Number(roundId),
//           registration_id: row.registration_id,
//           raw_score: d.attendance_status === 'present' ? Number(d.raw_score) : null,
//           attendance_status: d.attendance_status,
//         },
//       });
//       setDrafts((p) => {
//         const next = { ...p };
//         delete next[row.registration_id];
//         return next;
//       });
//       setMsg(`Saved score for ${row.full_name} (${row.exam_id}).`);
//       load();
//     } catch (e) {
//       setMsg(`Blocked: ${e.message}`);
//     }
//   };

//   // Save ALL edited rows in ONE click using /center/bulk/scores/chunk
//   const dirtyIds = Object.keys(drafts);
//   const saveAllChanged = async () => {
//     if (!dirtyIds.length) return;
//     setSavingAll(true);
//     setMsg('');
//     try {
//       const effectiveCenter = isSuper ? centerId : user?.centerId;
//       const payloadRows = dirtyIds
//         .map((regId, idx) => {
//           const row = rows.find((r) => String(r.registration_id) === String(regId));
//           const d = drafts[regId];
//           if (!row || !d) return null;
//           return {
//             row_number: idx + 1,
//             exam_id: row.exam_id,
//             attendance_status: d.attendance_status || 'present',
//             raw_score: (d.attendance_status || 'present') === 'present' ? Number(d.raw_score) : null,
//           };
//         })
//         .filter(Boolean);

//       let committed = 0;
//       let totalErrors = [];
//       for (let i = 0; i < payloadRows.length; i += 500) {
//         const res = await apiRequest('/center/bulk/scores/chunk', {
//           method: 'POST',
//           body: {
//             round_id: Number(roundId),
//             university_center_id: isSuper ? Number(effectiveCenter) : undefined,
//             rows: payloadRows.slice(i, i + 500),
//           },
//         });
//         committed += res.committed || 0;
//         if (res.errors?.length) totalErrors = totalErrors.concat(res.errors);
//       }

//       setDrafts({});
//       setMsg(
//         totalErrors.length
//           ? `Saved ${committed} score(s), with ${totalErrors.length} rejected: ${totalErrors[0].error}`
//           : `Saved ${committed} score(s) at once!`
//       );
//       load();
//     } catch (e) {
//       setMsg(`Blocked: ${e.message}`);
//     } finally {
//       setSavingAll(false);
//     }
//   };

//   const isOpen = roundInfo?.status === 'scoring_open';

//   return (
//     <div className="enmo-container enmo-section space-y-5">
//       <div className="flex flex-wrap justify-between items-center gap-3">
//         <div>
//           <h1 className="text-2xl font-bold text-enmo-navy">Inline Score Editor</h1>
//           <p className="text-sm text-enmo-muted">Edit multiple scores below and click <strong>Save All Changed</strong> once.</p>
//         </div>
//         <div className="flex flex-wrap gap-2">
//           {isOpen && dirtyIds.length > 0 && (
//             <button
//               type="button"
//               disabled={savingAll}
//               onClick={saveAllChanged}
//               className="enmo-btn enmo-btn-gold"
//             >
//               <Save className="w-4 h-4 mr-1.5" />
//               {savingAll ? 'Saving All…' : `Save All Changed (${dirtyIds.length})`}
//             </button>
//           )}
//           <Link to="/olympiad/center/dashboard" className="enmo-btn enmo-btn-ghost">&larr; Back to Roster</Link>
//         </div>
//       </div>

//       {msg && <div className="enmo-banner enmo-banner-teal">{msg}</div>}
//       {roundInfo && !isOpen && (
//         <div className="enmo-banner enmo-banner-amber">
//          <p>This round is currently <strong>{roundInfo.status}</strong> — score edits are locked.</p> 
//         </div>
//       )}

//       <div className="bg-white border border-enmo-border rounded-xl p-4 flex flex-wrap gap-3">
//         {isSuper && centers.length > 0 && (
//           <select
//             className="min-h-[44px] rounded-lg border-enmo-border text-sm"
//             value={centerId}
//             onChange={(e) => { setCenterId(Number(e.target.value)); setDrafts({}); }}
//           >
//             {centers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
//           </select>
//         )}
//         <select
//           className="min-h-[44px] rounded-lg border-enmo-border text-sm"
//           value={roundId}
//           onChange={(e) => { setRoundId(e.target.value); setDrafts({}); }}
//         >
//           {validRounds.map((r) => (
//             <option key={r.id} value={r.id}>{cleanRoundLabel(r)}</option>
//           ))}
//         </select>
//         <input
//           type="text"
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           placeholder="Search Exam ID or name…"
//           className="flex-1 min-w-[200px] min-h-[44px] rounded-lg border-enmo-border text-sm"
//         />
//       </div>

//       <div className="bg-white border border-enmo-border rounded-xl overflow-auto">
//         <table className="w-full text-sm text-left">
//           <thead className="bg-slate-100 text-enmo-navy">
//             <tr>
//               <th className="p-3">Exam ID</th>
//               <th className="p-3">Student</th>
//               <th className="p-3">Attendance</th>
//               <th className="p-3">Score (Max {roundInfo?.max_score ?? 100})</th>
//               <th className="p-3">Row Action</th>
//             </tr>
//           </thead>
//           <tbody>
//             {loading ? (
//               <tr><td colSpan={5} className="p-6 text-center text-enmo-muted">Loading students…</td></tr>
//             ) : rows.length === 0 ? (
//               <tr><td colSpan={5} className="p-6 text-center text-enmo-muted">No students registered under this center for the selected round/year.</td></tr>
//             ) : rows.map((r) => {
//               const isDirty = Boolean(drafts[r.registration_id]);
//               const cur = drafts[r.registration_id] || {
//                 raw_score: r.raw_score ?? '',
//                 attendance_status: r.attendance_status || 'present',
//               };
//               return (
//                 <tr key={r.registration_id} className={`border-t border-slate-200 ${isDirty ? 'bg-amber-50/70' : ''}`}>
//                   <td className="p-3 font-enmo-mono">{r.exam_id}</td>
//                   <td className="p-3 font-semibold">{r.full_name}</td>
//                   <td className="p-3">
//                     <select
//                       disabled={!isOpen}
//                       className="rounded-lg border-enmo-border text-xs"
//                       value={cur.attendance_status}
//                       onChange={(e) => setDrafts((p) => ({ ...p, [r.registration_id]: { ...cur, attendance_status: e.target.value } }))}
//                     >
//                       <option value="present">present</option>
//                       <option value="absent">absent</option>
//                       <option value="disqualified">disqualified</option>
//                     </select>
//                   </td>
//                   <td className="p-3">
//                     <input
//                       disabled={!isOpen || cur.attendance_status !== 'present'}
//                       type="number"
//                       step="0.01"
//                       min="0"
//                       max={roundInfo?.max_score || 100}
//                       className="w-28 rounded-lg border-enmo-border text-sm enmo-num"
//                       value={cur.attendance_status === 'present' ? cur.raw_score : ''}
//                       onChange={(e) => setDrafts((p) => ({ ...p, [r.registration_id]: { ...cur, raw_score: e.target.value } }))}
//                     />
//                   </td>
//                   <td className="p-3">
//                     <button
//                       disabled={!isOpen}
//                       type="button"
//                       onClick={() => saveRow(r)}
//                       className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-enmo-blue text-white text-xs font-semibold disabled:opacity-40"
//                     >
//                       <Save className="w-3.5 h-3.5" /> {isDirty ? 'Save' : 'Saved'}
//                     </button>
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>

//       {isOpen && dirtyIds.length > 0 && (
//         <div className="flex justify-end">
//           <button
//             type="button"
//             disabled={savingAll}
//             onClick={saveAllChanged}
//             className="enmo-btn enmo-btn-gold"
//           >
//             <Save className="w-4 h-4 mr-1.5" />
//             {savingAll ? 'Saving All…' : `Save All Changed (${dirtyIds.length})`}
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }


import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save } from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import usePageMeta from '../hooks/usePageMeta';

const cleanRoundLabel = (r) =>
  `${r.year ? `${r.year} — ` : ''}Round ${r.round_number}: ${String(r.name || '').replace(/^Round \d+:\s*/i, '')} (${r.status})`;

export default function CenterScoresPage({ centers = [], rounds = [] }) {
  usePageMeta({ title: 'Inline Score Editor', noindex: true });
  const { user } = useAuth();
  const isSuper = user?.role === 'super_admin';

  const [centerId, setCenterId] = useState(user?.centerId || centers[0]?.id || 1);
  const [roundId, setRoundId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState({ total: 0, totalPages: 1 });
  const [roundInfo, setRoundInfo] = useState(null);
  const [rows, setRows] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [savingAll, setSavingAll] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validRounds = rounds.filter((r) => r.id != null);

  useEffect(() => {
    if (!roundId && validRounds.length) {
      const openR = validRounds.find((r) => r.status === 'scoring_open') || validRounds[0];
      setRoundId(String(openR.id));
    }
  }, [validRounds, roundId]);

  const load = useCallback(() => {
    if (!roundId) return;
    const effectiveCenter = isSuper ? centerId : user?.centerId;
    if (!effectiveCenter) return;
    const qs = new URLSearchParams({
      roundId,
      centerId: String(effectiveCenter),
      page: String(page),
      limit: '50',
    });
    if (search.trim()) qs.set('search', search.trim());
    setLoading(true);
    apiRequest(`/center/scores?${qs.toString()}`)
      .then((d) => {
        setRoundInfo(d.round);
        setRows(d.rows || []);
        setPageInfo({
          total: d.total ?? d.rows?.length ?? 0,
          totalPages: d.totalPages || 1,
        });
      })
      .catch((e) => setMsg(e.message))
      .finally(() => setLoading(false));
  }, [roundId, centerId, isSuper, user, search, page]);

  useEffect(() => { load(); }, [load]);

  const dirtyIds = Object.keys(drafts);

  const changePage = (nextPage) => {
    if (dirtyIds.length > 0 && !window.confirm('You have unsaved score changes on this page. Discard them and switch pages?')) {
      return;
    }
    setDrafts({});
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveRow = async (row) => {
    const d = drafts[row.registration_id] || {
      raw_score: row.raw_score ?? '',
      attendance_status: row.attendance_status || 'present',
    };
    try {
      await apiRequest('/center/scores', {
        method: 'PUT',
        body: {
          round_id: Number(roundId),
          registration_id: row.registration_id,
          raw_score: d.attendance_status === 'present' ? Number(d.raw_score) : null,
          attendance_status: d.attendance_status,
        },
      });
      setDrafts((p) => {
        const next = { ...p };
        delete next[row.registration_id];
        return next;
      });
      setMsg(`Saved score for ${row.full_name} (${row.exam_id}).`);
      load();
    } catch (e) {
      setMsg(`Blocked: ${e.message}`);
    }
  };

  const saveAllChanged = async () => {
    if (!dirtyIds.length) return;
    setSavingAll(true);
    setMsg('');
    try {
      const effectiveCenter = isSuper ? centerId : user?.centerId;
      const payloadRows = dirtyIds
        .map((regId, idx) => {
          const row = rows.find((r) => String(r.registration_id) === String(regId));
          const d = drafts[regId];
          if (!row || !d) return null;
          return {
            row_number: idx + 1,
            exam_id: row.exam_id,
            attendance_status: d.attendance_status || 'present',
            raw_score: (d.attendance_status || 'present') === 'present' ? Number(d.raw_score) : null,
          };
        })
        .filter(Boolean);

      let committed = 0;
      let totalErrors = [];
      for (let i = 0; i < payloadRows.length; i += 500) {
        const res = await apiRequest('/center/bulk/scores/chunk', {
          method: 'POST',
          body: {
            round_id: Number(roundId),
            university_center_id: isSuper ? Number(effectiveCenter) : undefined,
            rows: payloadRows.slice(i, i + 500),
          },
        });
        committed += res.committed || 0;
        if (res.errors?.length) totalErrors = totalErrors.concat(res.errors);
      }

      setDrafts({});
      setMsg(
        totalErrors.length
          ? `Saved ${committed} score(s), with ${totalErrors.length} rejected: ${totalErrors[0].error}`
          : `Saved ${committed} score(s) at once!`
      );
      load();
    } catch (e) {
      setMsg(`Blocked: ${e.message}`);
    } finally {
      setSavingAll(false);
    }
  };

  const isOpen = roundInfo?.status === 'scoring_open';

  return (
    <div className="enmo-container enmo-section space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-enmo-navy">Inline Score Editor</h1>
          <p className="text-sm text-enmo-muted">
            Edit multiple scores below and click <strong>Save All Changed</strong> once.{' '}
            <span className="enmo-num font-semibold text-enmo-navy">
              ({pageInfo.total} eligible students)
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isOpen && dirtyIds.length > 0 && (
            <button type="button" disabled={savingAll} onClick={saveAllChanged} className="enmo-btn enmo-btn-gold">
              <Save className="w-4 h-4 mr-1.5" />
              {savingAll ? 'Saving All…' : `Save All Changed (${dirtyIds.length})`}
            </button>
          )}
          <Link to="/olympiad/center/dashboard" className="enmo-btn enmo-btn-ghost">&larr; Back to Roster</Link>
        </div>
      </div>

      {msg && <div className="enmo-banner enmo-banner-teal">{msg}</div>}
      {roundInfo && !isOpen && (
        <div className="enmo-banner enmo-banner-amber">
          This round is currently <strong>{roundInfo.status}</strong> — score edits are locked.
        </div>
      )}

      <div className="bg-white border border-enmo-border rounded-xl p-4 flex flex-wrap gap-3">
        {isSuper && centers.length > 0 && (
          <select
            className="min-h-[44px] rounded-lg border-enmo-border text-sm"
            value={centerId}
            onChange={(e) => { setCenterId(Number(e.target.value)); setDrafts({}); setPage(1); }}
          >
            {centers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
          </select>
        )}
        <select
          className="min-h-[44px] rounded-lg border-enmo-border text-sm"
          value={roundId}
          onChange={(e) => { setRoundId(e.target.value); setDrafts({}); setPage(1); }}
        >
          {validRounds.map((r) => (
            <option key={r.id} value={r.id}>{cleanRoundLabel(r)}</option>
          ))}
        </select>
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search Exam ID or name…"
          className="flex-1 min-w-[200px] min-h-[44px] rounded-lg border-enmo-border text-sm"
        />
      </div>

      <div className="bg-white border border-enmo-border rounded-xl overflow-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-enmo-navy">
            <tr>
              <th className="p-3">Exam ID</th>
              <th className="p-3">Student</th>
              <th className="p-3">Attendance</th>
              <th className="p-3">Score (Max {roundInfo?.max_score ?? 100})</th>
              <th className="p-3">Row Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-6 text-center text-enmo-muted">Loading students…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-enmo-muted">No students registered under this center for the selected round/year.</td></tr>
            ) : rows.map((r) => {
              const isDirty = Boolean(drafts[r.registration_id]);
              const cur = drafts[r.registration_id] || {
                raw_score: r.raw_score ?? '',
                attendance_status: r.attendance_status || 'present',
              };
              return (
                <tr key={r.registration_id} className={`border-t border-slate-200 ${isDirty ? 'bg-amber-50/70' : ''}`}>
                  <td className="p-3 font-enmo-mono">{r.exam_id}</td>
                  <td className="p-3 font-semibold">{r.full_name}</td>
                  <td className="p-3">
                    <select
                      disabled={!isOpen}
                      className="rounded-lg border-enmo-border text-xs"
                      value={cur.attendance_status}
                      onChange={(e) => setDrafts((p) => ({ ...p, [r.registration_id]: { ...cur, attendance_status: e.target.value } }))}
                    >
                      <option value="present">present</option>
                      <option value="absent">absent</option>
                      <option value="disqualified">disqualified</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <input
                      disabled={!isOpen || cur.attendance_status !== 'present'}
                      type="number"
                      step="0.01"
                      min="0"
                      max={roundInfo?.max_score || 100}
                      className="w-28 rounded-lg border-enmo-border text-sm enmo-num"
                      value={cur.attendance_status === 'present' ? cur.raw_score : ''}
                      onChange={(e) => setDrafts((p) => ({ ...p, [r.registration_id]: { ...cur, raw_score: e.target.value } }))}
                    />
                  </td>
                  <td className="p-3">
                    <button
                      disabled={!isOpen}
                      type="button"
                      onClick={() => saveRow(r)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-enmo-blue text-white text-xs font-semibold disabled:opacity-40"
                    >
                      <Save className="w-3.5 h-3.5" /> {isDirty ? 'Save' : 'Saved'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="enmo-btn enmo-btn-ghost"
          disabled={page <= 1}
          onClick={() => changePage(page - 1)}
        >
          &larr; Previous
        </button>
        <span className="text-xs font-semibold text-enmo-muted enmo-num">
          Page {page} of {pageInfo.totalPages} &middot; Total: {pageInfo.total} students
        </span>
        <div className="flex gap-2">
          {isOpen && dirtyIds.length > 0 && (
            <button type="button" disabled={savingAll} onClick={saveAllChanged} className="enmo-btn enmo-btn-gold">
              <Save className="w-4 h-4 mr-1.5" />
              {savingAll ? 'Saving…' : `Save All (${dirtyIds.length})`}
            </button>
          )}
          <button
            type="button"
            className="enmo-btn enmo-btn-ghost"
            disabled={page >= pageInfo.totalPages}
            onClick={() => changePage(page + 1)}
          >
            Next &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}