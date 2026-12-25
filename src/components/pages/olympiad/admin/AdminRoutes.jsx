import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import {
  Users, Building2, ClipboardCheck, AlertCircle, CalendarCog, ShieldCheck,
  GitBranch, ListChecks, Award, MessageSquareWarning, UserCheck, UploadCloud,
  ArrowRight, Sparkles, ExternalLink, Search,
} from 'lucide-react';
import ProtectedRoute from '../components/ProtectedRoute';
import { apiRequest } from '../services/apiClient';
import AdminSetupPage from './AdminSetupPage';
import AdminCentersPage from './AdminCentersPage';
import AdminCyclesPage from './AdminCyclesPage';
import AdminResultsPage from './AdminResultsPage';
import AdminWinnersPage from './AdminWinnersPage';
import AdminAppealsPage from './AdminAppealsPage';

function AdminOverview() {
  const [kpi, setKpi] = useState(null);
  const [showAllCtrs, setShowAllCtrs] = useState(false);
  const [ctrSearch, setCtrSearch] = useState('');

  useEffect(() => {
    apiRequest('/admin/analytics/summary').then(setKpi).catch(() => {});
  }, []);

  const cards = [
    {
      title: 'Years & Rounds Setup',
      to: '/olympiad/admin/setup',
      desc: 'Create new Olympiad years (2027+), configure 4–6+ rounds, set dates & cutoffs.',
      icon: CalendarCog,
      tone: 'bg-blue-50 text-enmo-blue',
    },
    {
      title: 'Centers & Center Admins',
      to: '/olympiad/admin/centers',
      desc: 'Add partner universities and create center-scoped coordinator logins.',
      icon: Building2,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      title: 'Round Lifecycle Manager',
      to: '/olympiad/admin/cycles',
      desc: 'Open/freeze scoring, compute SQL ranks, staggered release, publish/lock & certs.',
      icon: GitBranch,
      tone: 'bg-amber-50 text-enmo-gold-text',
    },
    {
      title: 'Qualified & Results Lists',
      to: '/olympiad/admin/results',
      desc: 'Filter Qualified, Not Qualified, Absent & Disqualified students and export CSV.',
      icon: ListChecks,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Promote Winners & Certs',
      to: '/olympiad/admin/winners',
      desc: 'Award Gold, Silver, Bronze & HM and generate QR-verified certificates.',
      icon: Award,
      tone: 'bg-amber-100/70 text-amber-800',
    },
    {
      title: 'Student Appeals',
      to: '/olympiad/admin/appeals',
      desc: 'Review and resolve score verification requests submitted by students.',
      icon: MessageSquareWarning,
      tone: 'bg-rose-50 text-rose-700',
    },
    {
      title: 'Center Students & Reset Codes',
      to: '/olympiad/center/dashboard',
      desc: 'Search students, enroll 1 student, edit scores, or re-issue 8-char activation codes.',
      icon: UserCheck,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      title: 'Center Bulk Uploader',
      to: '/olympiad/center/bulk-upload',
      desc: 'Upload student enrollments or pre-filled round scores in 500-row batches.',
      icon: UploadCloud,
      tone: 'bg-slate-100 text-enmo-navy',
    },
  ];

  const kpiItems = kpi?.totals
    ? [
        { label: 'Registered Students', val: kpi.totals.registrations ?? 0, icon: Users, tone: 'bg-blue-50 text-enmo-blue' },
        { label: 'Active University Centers', val: kpi.totals.centers ?? 0, icon: Building2, tone: 'bg-indigo-50 text-indigo-700' },
        { label: 'Scores Uploaded', val: kpi.totals.scoresUploaded ?? 0, icon: ClipboardCheck, tone: 'bg-emerald-50 text-emerald-700' },
        { label: 'Open Student Appeals', val: kpi.totals.openAppeals ?? 0, icon: AlertCircle, tone: 'bg-amber-50 text-enmo-gold-text' },
      ]
    : [];

  const filteredCenters = (kpi?.byCenter || []).filter((c) => {
    const q = ctrSearch.trim().toLowerCase();
    return !q || c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || (c.region || '').toLowerCase().includes(q);
  });
  const visibleCenters = ctrSearch.trim() || showAllCtrs ? filteredCenters : filteredCenters.slice(0, 8);
  const maxReg = Math.max(1, ...(kpi?.byCenter || []).map((x) => Number(x.registered)));

  return (
    <div className="bg-slate-50 min-h-[80vh] pb-16">
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white pt-10 pb-16 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" /> National Control Center
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              National Olympiad Super Admin
            </h1>
            {kpi?.activeYear && (
              <p className="inline-flex items-center gap-2 text-sm text-slate-200">
                <Sparkles className="w-4 h-4 text-amber-300" />
                Active Cycle: <strong className="text-white">{kpi.activeYear.year} &mdash; {kpi.activeYear.title}</strong>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-white/15 text-amber-300 border border-white/20">
                  {kpi.activeYear.status.replace('_', ' ')}
                </span>
              </p>
            )}
          </div>

          <Link
            to="/olympiad"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold backdrop-blur-sm transition"
          >
            View Public Hub <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 space-y-8">
        {kpiItems.length > 0 && (
          <div className="-mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiItems.map(({ label, val, icon: Icon, tone }) => (
              <div key={label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-md flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 truncate">{label}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-enmo-navy enmo-num leading-tight">{val}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {kpi?.byCenter?.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="font-bold text-lg text-enmo-navy">Registrations &amp; Scoring by University Center</h2>
                  <span className="text-xs text-slate-500 font-semibold">{kpi.byCenter.length} Active Centers</span>
                </div>
                <div className="relative min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={ctrSearch}
                    onChange={(e) => setCtrSearch(e.target.value)}
                    placeholder="Filter center or region…"
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {visibleCenters.map((c) => {
                  const pct = Math.round((Number(c.registered) / maxReg) * 100);
                  return (
                    <div key={c.code} className="text-xs space-y-1.5">
                      <div className="flex justify-between font-semibold text-slate-700">
                        <span>
                          <span className="inline-block w-12 font-enmo-mono font-bold text-enmo-navy">{c.code}</span>
                          {c.name}
                        </span>
                        <span className="enmo-num text-slate-600">
                          <strong className="text-enmo-navy">{c.registered}</strong> registered &middot;{' '}
                          <strong className="text-enmo-blue">{c.scores_uploaded}</strong> scores
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-enmo-navy to-enmo-blue rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {!ctrSearch.trim() && filteredCenters.length > 8 && (
                <div className="pt-2 border-t border-slate-100 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllCtrs((v) => !v)}
                    className="text-xs font-bold text-enmo-blue hover:underline"
                  >
                    {showAllCtrs ? 'Show Top 8 Centers' : `Show All ${filteredCenters.length} Centers`}
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
              <div>
                <h2 className="font-bold text-base text-enmo-navy border-b border-slate-100 pb-2 mb-3">
                  Participants by Grade
                </h2>
                <div className="space-y-2 text-sm">
                  {(kpi.byGrade || []).map((g) => (
                    <div key={g.grade} className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg">
                      <span className="font-medium text-slate-700">Grade {g.grade}</span>
                      <strong className="enmo-num text-enmo-navy">{g.cnt}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-bold text-base text-enmo-navy border-b border-slate-100 pb-2 mb-3">
                  Gender &amp; School Review
                </h2>
                <div className="space-y-2 text-sm">
                  {(kpi.byGender || []).map((g) => (
                    <div key={g.gender} className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg">
                      <span className="capitalize font-medium text-slate-700">
                        {g.gender === 'M' ? 'Male' : g.gender === 'F' ? 'Female' : g.gender}
                      </span>
                      <strong className="enmo-num text-enmo-navy">{g.cnt}</strong>
                    </div>
                  ))}
                  <div className="flex justify-between items-center bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2 rounded-lg">
                    <span className="font-semibold text-xs">Schools needing review</span>
                    <strong className="enmo-num">{kpi.totals.schoolsNeedReview || 0}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-enmo-navy">Competition Management Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cards.map(({ title, to, desc, icon: Icon, tone }) => (
              <Link
                key={title}
                to={to}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-enmo-blue hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 group"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <strong className="block text-base text-enmo-navy group-hover:text-enmo-blue transition-colors">
                      {title}
                    </strong>
                    <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-enmo-blue mt-auto">
                  Open Tool <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminRoutes() {
  return (
    <ProtectedRoute roles={['super_admin']}>
      <Routes>
        <Route path="overview" element={<AdminOverview />} />
        <Route path="setup" element={<AdminSetupPage />} />
        <Route path="centers" element={<AdminCentersPage />} />
        <Route path="cycles" element={<AdminCyclesPage />} />
        <Route path="results" element={<AdminResultsPage />} />
        <Route path="winners" element={<AdminWinnersPage />} />
        <Route path="appeals" element={<AdminAppealsPage />} />
        <Route path="*" element={<Navigate to="/olympiad/admin/overview" replace />} />
      </Routes>
    </ProtectedRoute>
  );
}