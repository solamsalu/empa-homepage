import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareWarning, ArrowLeft, CheckCircle2, Clock, XCircle, Shield } from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';

export default function AdminAppealsPage() {
  usePageMeta({ title: 'Student Appeals & Reviews', noindex: true });
  const [appeals, setAppeals] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    apiRequest('/admin/appeals').then((d) => setAppeals(d.appeals || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const updateAppeal = async (id, status) => {
    try {
      await apiRequest(`/admin/appeals/${id}`, { method: 'PATCH', body: { status, resolution_note: notes[id] || '' } });
      setMsg(`Appeal #${id} status updated to ${status}.`);
      load();
    } catch (err) { setMsg(err.message); }
  };

  if (loading) return <PageSkeleton rows={4} />;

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
              <MessageSquareWarning className="w-7 h-7 text-amber-400" />
              Student Appeals &amp; Score Reviews
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Adjudicate grievances submitted by students regarding clerical calculations, school spelling, or problem grading.
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase bg-white/10 text-amber-300 border border-white/20">
            {appeals.length} Total Submissions
          </span>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-4">
        {msg && <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium shadow-sm">{msg}</div>}

        {appeals.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center text-slate-400">
            No score verification requests have been submitted by students.
          </div>
        ) : appeals.map((a) => (
          <article key={a.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3 hover:border-slate-300 transition-colors">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
              <div>
                <strong className="text-lg text-enmo-navy font-bold">{a.full_name}</strong>{' '}
                <span className="font-enmo-mono text-xs text-slate-500 font-semibold">({a.exam_id})</span>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                a.status === 'resolved_updated' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                a.status === 'under_review' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                a.status === 'rejected' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {a.status.replace('_', ' ')}
              </span>
            </div>

            <div className="flex flex-wrap gap-x-4 text-xs text-slate-500 font-medium">
              <span>Round {a.round_number} ({a.round_name})</span>
              <span>&middot;</span>
              <span>Center: <strong>{a.center_code}</strong></span>
              <span>&middot;</span>
              <span>Score on Record: <strong className="text-enmo-navy">{a.raw_score ?? 'None'}</strong></span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm leading-relaxed">
              <strong className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Student Statement:</strong>
              {a.reason}
            </div>

            <div className="flex flex-wrap gap-2 items-center pt-2">
              <input
                type="text"
                placeholder="Type resolution rationale..."
                className="flex-1 min-w-[220px] min-h-[40px] rounded-xl border-slate-300 text-xs focus:ring-enmo-blue"
                value={notes[a.id] ?? a.resolution_note ?? ''}
                onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })}
              />
              <button className="enmo-btn enmo-btn-ghost text-xs" onClick={() => updateAppeal(a.id, 'under_review')}>
                <Clock className="w-3.5 h-3.5 mr-1" /> Mark Reviewing
              </button>
              <button className="enmo-btn enmo-btn-primary text-xs font-bold" onClick={() => updateAppeal(a.id, 'resolved_updated')}>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve &amp; Resolve
              </button>
              <button className="enmo-btn enmo-btn-ghost text-xs text-rose-600 hover:bg-rose-50" onClick={() => updateAppeal(a.id, 'rejected')}>
                <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
