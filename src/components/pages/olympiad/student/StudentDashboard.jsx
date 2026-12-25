import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, Award, Medal, Printer, Download, FileCheck, 
  HelpCircle, ArrowLeft, CheckCircle2, AlertCircle, Clock,
  School, MapPin, Sparkles, ShieldCheck, GraduationCap
} from 'lucide-react';
import { apiRequest } from '../services/apiClient';
import PrintableCertificate from '../components/PrintableCertificate';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';
import useEscapeKey from '../hooks/useEscapeKey';

const QUAL_META = {
  qualified: { 
    label: 'Qualified', 
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', 
    icon: CheckCircle2 
  },
  pending: { 
    label: 'Pending', 
    cls: 'bg-amber-50 text-amber-700 border-amber-200', 
    icon: Clock 
  },
  not_qualified: { 
    label: 'Completed', 
    cls: 'bg-slate-100 text-slate-600 border-slate-200', 
    icon: CheckCircle2 
  },
  disqualified: { 
    label: 'Disqualified', 
    cls: 'bg-rose-50 text-rose-700 border-rose-200', 
    icon: AlertCircle 
  },
};

const CERT_CONFIG = {
  gold: { label: 'Gold Medal Certificate', border: 'border-amber-400 bg-amber-50/40', badge: 'bg-amber-100 text-amber-800 border-amber-300', icon: Medal, iconColor: 'text-amber-500' },
  silver: { label: 'Silver Medal Certificate', border: 'border-slate-300 bg-slate-50/60', badge: 'bg-slate-200 text-slate-800 border-slate-300', icon: Medal, iconColor: 'text-slate-500' },
  bronze: { label: 'Bronze Medal Certificate', border: 'border-amber-700/40 bg-orange-50/30', badge: 'bg-orange-100 text-orange-800 border-orange-200', icon: Medal, iconColor: 'text-amber-700' },
  finalist: { label: 'National Finalist', border: 'border-indigo-300 bg-indigo-50/30', badge: 'bg-indigo-100 text-indigo-800 border-indigo-200', icon: Trophy, iconColor: 'text-indigo-600' },
  honorable_mention: { label: 'Honorable Mention', border: 'border-blue-200 bg-blue-50/30', badge: 'bg-blue-100 text-blue-800 border-blue-200', icon: Award, iconColor: 'text-blue-600' },
  round_qualifier: { label: 'Round Qualifier Certificate', border: 'border-emerald-200 bg-emerald-50/20', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: FileCheck, iconColor: 'text-emerald-600' },
  participation: { label: 'Participation Certificate', border: 'border-slate-200 bg-slate-50/30', badge: 'bg-slate-100 text-slate-700 border-slate-200', icon: FileCheck, iconColor: 'text-slate-500' },
};

export default function StudentDashboard() {
  usePageMeta({ title: 'My Student Dashboard', noindex: true });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [certView, setCertView] = useState(null);
  const [appealTarget, setAppealTarget] = useState(null);
  const [appealReason, setAppealReason] = useState('');
  const [appealMsg, setAppealMsg] = useState('');

  useEscapeKey(Boolean(appealTarget), () => setAppealTarget(null));

  useEffect(() => {
    apiRequest('/student/me/dashboard')
      .then(setData)
      .catch((e) => setError(e.message || 'Could not load your dashboard.'));
  }, []);

  const openPrintableCert = async (certId) => {
    const payload = await apiRequest(`/student/me/certificates/${certId}`);
    setCertView(payload);
  };

  const downloadWinnerPdf = async (certId) => {
    const res = await apiRequest(`/student/me/certificates/${certId}/pdf`, { raw: true });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ENMO-Certificate-${certId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const submitAppeal = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/student/me/appeals', {
        method: 'POST',
        body: { round_id: appealTarget.round_id, score_id: appealTarget.score_id, reason: appealReason },
      });
      setAppealMsg('Your review request has been submitted to the EMPA Committee.');
      setAppealTarget(null);
      setAppealReason('');
    } catch (err) {
      setAppealMsg(err.message);
    }
  };

  const cleanRoundTitle = (r) => {
    if (!r) return '';
    return String(r.round_name || '').replace(/^Round \d+:\s*/i, '');
  };

  if (error) {
    return (
      <div className="enmo-container enmo-section">
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
          {error}
        </div>
      </div>
    );
  }

  if (!data) return <PageSkeleton rows={5} />;

  if (certView) {
    return (
      <div className="enmo-container enmo-section space-y-4">
        <div className="enmo-no-print flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <button 
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-enmo-navy transition"
            onClick={() => setCertView(null)}
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <button 
            className="enmo-btn enmo-btn-primary text-xs font-bold" 
            onClick={() => window.print()}
          >
            <Printer className="w-4 h-4 mr-1.5" /> Save as PDF / Print Certificate
          </button>
        </div>
        <PrintableCertificate cert={certView} />
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[85vh] pb-16">
      
      {/* 1. TOP HEADER BANNER */}
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white pt-10 pb-16 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Official Competition Portal
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Student Results &amp; Awards Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Personal score card, round qualification statuses, and official QR-verified certificates.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 -mt-8 space-y-8">

        {/* 2. OFFICIAL DIGITAL EXAM ID CREDENTIAL CARD */}
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-4 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-enmo-gold-text">
                  Official Student Credential
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" /> Active Participant
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-enmo-navy tracking-tight">
                {data.student.full_name}
              </h2>
              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs sm:text-sm text-slate-600 font-medium">
                <span className="inline-flex items-center gap-1.5 text-enmo-navy font-bold">
                  <GraduationCap className="w-4 h-4 text-enmo-blue" /> Grade {data.registration.grade}
                </span>
                <span>&middot;</span>
                <span className="inline-flex items-center gap-1.5">
                  <School className="w-4 h-4 text-slate-400" /> {data.registration.school_name}
                </span>
                <span>&middot;</span>
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <MapPin className="w-4 h-4 text-slate-400" /> {data.registration.university_center_name}
                </span>
              </div>
            </div>

            {/* Exam ID Badge & Action */}
            <div className="flex flex-col sm:items-end gap-2.5">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-left sm:text-right shadow-inner">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Exam Identification</span>
                <span className="font-enmo-mono text-xl sm:text-2xl font-black text-enmo-navy enmo-num tracking-tight block">
                  {data.registration.exam_id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-enmo-navy font-bold text-xs transition"
              >
                <Printer className="w-3.5 h-3.5" /> Print Exam ID Card
              </button>
            </div>
          </div>
          
          {/* Subtle Decorative Background Seal */}
          <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-slate-50 pointer-events-none -z-0" />
        </div>

        {/* Staggered Release Notice */}
        {data.staggeredHold && (
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm space-y-1 shadow-sm">
            <strong className="block font-bold">Scheduled Result Release Active:</strong>
            <p className="text-xs text-amber-800 leading-relaxed">
              Results for {data.registration.university_center_name} ({data.staggeredHold.roundName}) are scheduled to unlock at{' '}
              <strong>{new Date(data.staggeredHold.opensAt).toLocaleString()}</strong>. Public Top Scorers are already live.
            </p>
          </div>
        )}

        {/* Appeal Confirmation Banner */}
        {appealMsg && (
          <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium">
            {appealMsg}
          </div>
        )}

        {/* 3. ROUND-BY-ROUND RESULTS GRID */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-xl font-bold text-enmo-navy">Round-by-Round Results</h3>
              <p className="text-xs text-slate-500">Grades, national percentiles, and advancement thresholds.</p>
            </div>
            <span className="text-xs font-semibold text-slate-400 enmo-num">{data.rounds.length} Stages</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.rounds.map((r) => {
              const meta = QUAL_META[r.qualification_status] || QUAL_META.pending;
              const MetaIcon = meta.icon;
              return (
                <article
                  key={r.round_id}
                  className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-7 h-7 rounded-lg bg-enmo-navy text-white text-xs font-bold flex items-center justify-center enmo-num">
                        R{r.round_number}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.cls}`}>
                        <MetaIcon className="w-3 h-3" /> {meta.label}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-enmo-navy leading-snug">
                      {cleanRoundTitle(r)}
                    </h4>

                    {/* Numeric Score */}
                    <div className="pt-2">
                      <p className="text-3xl font-black text-enmo-navy enmo-num leading-none">
                        {r.raw_score != null ? Number(r.raw_score).toFixed(2) : '—'}
                      </p>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Out of {Number(r.max_score).toFixed(0)} Points
                      </span>
                    </div>
                  </div>

                  {/* Ranking chips & appeal link */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    {r.national_rank != null ? (
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-600 font-semibold enmo-num">
                        <span>National: <strong className="text-enmo-navy">#{r.national_rank}</strong></span>
                        <span>Center: <strong className="text-enmo-blue">#{r.center_rank}</strong></span>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">Ranking in calculation</p>
                    )}

                    {r.score_id && (
                      <button
                        type="button"
                        className="text-[11px] font-bold text-enmo-blue hover:underline inline-flex items-center gap-1 text-left pt-1"
                        onClick={() => setAppealTarget(r)}
                      >
                        <HelpCircle className="w-3 h-3" /> Report Score Issue
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* 4. MY CERTIFICATES SECTION */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-xl font-bold text-enmo-navy">My Official Certificates</h3>
              <p className="text-xs text-slate-500">Cryptographically verifiable credentials with public QR validation.</p>
            </div>
            <span className="text-xs font-semibold text-slate-400 enmo-num">{data.certificates?.length || 0} Issued</span>
          </div>

          {(!data.certificates || data.certificates.length === 0) ? (
            <div className="bg-white border-2 border-dashed border-slate-300 rounded-3xl p-10 text-center space-y-2">
              <FileCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="font-bold text-slate-700">No Certificates Issued Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Official certificates are issued upon the publication and conclusion of each round.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.certificates.map((c) => {
                const config = CERT_CONFIG[c.certificate_type] || CERT_CONFIG.participation;
                const CertIcon = config.icon;
                const isWinnerTier = ['gold', 'silver', 'bronze', 'finalist', 'honorable_mention'].includes(c.certificate_type);

                return (
                  <motion.article
                    key={c.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-2xl border-2 ${config.border} p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 bg-white`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                          <CertIcon className={`w-5 h-5 ${config.iconColor}`} />
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${config.badge}`}>
                          {config.label}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Verification Serial</span>
                        <span className="font-enmo-mono text-xs font-bold text-enmo-navy">{c.verification_code}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openPrintableCert(c.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-enmo-navy text-white text-xs font-bold hover:bg-enmo-blue transition shadow-sm"
                      >
                        <Printer className="w-3.5 h-3.5" /> Open / Print (A4)
                      </button>

                      {isWinnerTier && (
                        <button
                          type="button"
                          onClick={() => downloadWinnerPdf(c.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-enmo-gold text-enmo-navy text-xs font-extrabold hover:brightness-95 transition shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" /> Official PDF
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Appeal Submission Modal */}
      {appealTarget && (
        <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Score Review Request">
          <form onSubmit={submitAppeal} className="enmo-card max-w-lg w-full space-y-4 shadow-2xl">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="font-bold text-lg text-enmo-navy">
                Score Review Request &mdash; Round {appealTarget.round_number}
              </h3>
              <p className="text-xs text-slate-500">
                Explain your specific clerical, school, or scoring grievance for review by the EMPA Committee.
              </p>
            </div>
            <textarea
              className="w-full rounded-xl border-slate-300 min-h-[110px] text-sm focus:ring-enmo-blue"
              required
              minLength={10}
              placeholder="Describe the discrepancy clearly (e.g. My problem #3 points were calculated as 5 instead of 15)..."
              value={appealReason}
              onChange={(e) => setAppealReason(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                className="enmo-btn enmo-btn-ghost text-xs"
                onClick={() => setAppealTarget(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="enmo-btn enmo-btn-primary text-xs font-bold"
              >
                Submit Review Request
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}