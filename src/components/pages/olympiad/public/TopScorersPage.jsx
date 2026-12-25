import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Trophy, Search, Award, Printer, Shield, 
  MapPin, School, ArrowUpDown, Clock
} from 'lucide-react';
import { getManifest, getYearOverview, getLeaderboardPage } from '../services/staticData';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';

export default function TopScorersPage() {
  usePageMeta({
    title: 'Official Top Scorers',
    description: 'Published round leaderboards for the Ethiopian National Mathematics Olympiad.',
  });

  const [params, setParams] = useSearchParams();
  const [manifest, setManifest] = useState(null);
  const [overview, setOverview] = useState(null);
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');
  const [localSearch, setLocalSearch] = useState('');

  const year = Number(params.get('year')) || manifest?.activeYear;
  const roundNum = Number(params.get('round')) || 1;
  const scope = params.get('scope') || 'national';
  const code = params.get('code') || '';
  const grade = params.get('grade') || 'all';
  const page = Number(params.get('page')) || 1;

  const updateParam = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    setParams(next, { replace: true });
  };

  useEffect(() => {
    getManifest().then(setManifest).catch(() => setErrMsg('Could not load competition index.'));
  }, []);

  useEffect(() => {
    if (!year) return;
    getYearOverview(year).then(setOverview).catch(() => setErrMsg('Could not load year details.'));
  }, [year]);

  const activeRound = useMemo(
    () => overview?.rounds.find((r) => r.round_number === roundNum),
    [overview, roundNum]
  );

  const regions = useMemo(
    () => [...new Set((overview?.centers || []).map((c) => c.region))].sort(),
    [overview]
  );

  useEffect(() => {
    if (!activeRound || !year) return;
    // Allow both published AND locked rounds to be viewed publicly!
    if (!['published', 'locked'].includes(activeRound.status) || !activeRound.data_version) {
      setBoard(null);
      setLoading(false);
      return;
    }
    if (scope !== 'national' && !code) return;

    let alive = true;
    setLoading(true);
    setErrMsg('');
    getLeaderboardPage({
      year,
      roundNumber: roundNum,
      dataVersion: activeRound.data_version,
      scope,
      code,
      page,
    })
      .then((d) => { if (alive) setBoard(d); })
      .catch(() => { if (alive) { setBoard(null); setErrMsg('Leaderboard file is being prepared or is not yet available.'); } })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [year, roundNum, activeRound, scope, code, page]);

  // Clean Round Name helper to prevent "Round 1: Round 1:..." double prefix
  const cleanRoundName = (r) => {
    if (!r) return '';
    const stripped = r.name.replace(/^Round \d+:\s*/i, '');
    return `Round ${r.round_number}: ${stripped}`;
  };

  // Live in-memory search across the current page rows
  const visibleRows = useMemo(() => {
    if (!board?.rows) return [];
    let list = board.rows;
    if (grade !== 'all') {
      list = list.filter((r) => String(r.grade) === grade);
    }
    if (localSearch.trim()) {
      const q = localSearch.trim().toLowerCase();
      list = list.filter(
        (r) =>
          (r.full_name || '').toLowerCase().includes(q) ||
          (r.school_name || '').toLowerCase().includes(q) ||
          (r.university_center || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [board, grade, localSearch]);

  if (!manifest) return <PageSkeleton rows={8} />;

  return (
    <div className="bg-slate-50 min-h-[80vh] pb-16">
      
      {/* 1. PRESTIGIOUS LEADERBOARD HERO HEADER */}
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white py-12 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5" /> Official Competition Leaderboard
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              National Olympiad Top Scorers
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Official merit-based rankings verified by the EMPA Scientific Committee. Public fields strictly protect student privacy.
            </p>
          </div>

          <div className="flex items-center gap-3 print:hidden">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold backdrop-blur-sm transition-all"
            >
              <Printer className="w-4 h-4" /> Print Leaderboard
            </button>
          </div>
        </div>
      </section>

      {/* 2. FILTER TOOLBAR & LIVE SEARCH */}
      <div className="max-w-7xl mx-auto px-4 -mt-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4 print:hidden">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Year Selector */}
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span className="uppercase tracking-wider text-[11px] text-slate-500">Olympiad Edition</span>
              <select
                className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold focus:border-enmo-blue focus:ring-enmo-blue"
                value={year || ''}
                onChange={(e) => updateParam({ year: e.target.value, round: 1, page: 1 })}
              >
                {manifest.years.map((y) => (
                  <option key={y.year} value={y.year}>{y.year} &mdash; {y.title}</option>
                ))}
              </select>
            </label>

            {/* Round Selector (Double Name Fixed!) */}
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span className="uppercase tracking-wider text-[11px] text-slate-500">Competition Round</span>
              <select
                className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold focus:border-enmo-blue focus:ring-enmo-blue"
                value={roundNum}
                onChange={(e) => updateParam({ round: e.target.value, page: 1 })}
              >
                {(overview?.rounds || []).map((r) => (
                  <option key={r.round_number} value={r.round_number}>
                    {cleanRoundName(r)} {['published','locked'].includes(r.status) ? '' : `(${r.status.replace('_',' ')})`}
                  </option>
                ))}
              </select>
            </label>

            {/* Scope Toggle */}
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span className="uppercase tracking-wider text-[11px] text-slate-500">Leaderboard Scope</span>
              <select
                className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold focus:border-enmo-blue focus:ring-enmo-blue"
                value={scope}
                onChange={(e) => {
                  const s = e.target.value;
                  const def =
                    s === 'center' ? overview?.centers?.[0]?.code || ''
                    : s === 'region' ? regions[0] || ''
                    : '';
                  updateParam({ scope: s, code: def, page: 1 });
                }}
              >
                <option value="national">National Top Scorers</option>
                <option value="center">By University Center</option>
                <option value="region">By Region / Gov. Level</option>
              </select>
            </label>

            {/* Dynamic Center/Region Filter */}
            {scope === 'center' && (
              <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
                <span className="uppercase tracking-wider text-[11px] text-slate-500">University Campus</span>
                <select
                  className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold focus:border-enmo-blue focus:ring-enmo-blue"
                  value={code}
                  onChange={(e) => updateParam({ code: e.target.value, page: 1 })}
                >
                  {(overview?.centers || []).map((c) => (
                    <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                  ))}
                </select>
              </label>
            )}

            {scope === 'region' && (
              <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
                <span className="uppercase tracking-wider text-[11px] text-slate-500">Region</span>
                <select
                  className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold focus:border-enmo-blue focus:ring-enmo-blue"
                  value={code}
                  onChange={(e) => updateParam({ code: e.target.value, page: 1 })}
                >
                  {regions.map((rg) => <option key={rg} value={rg}>{rg}</option>)}
                </select>
              </label>
            )}

            {/* Grade Filter */}
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
              <span className="uppercase tracking-wider text-[11px] text-slate-500">Grade Level</span>
              <select
                className="min-h-[44px] rounded-xl border-slate-300 text-sm font-semibold focus:border-enmo-blue focus:ring-enmo-blue"
                value={grade}
                onChange={(e) => updateParam({ grade: e.target.value })}
              >
                <option value="all">All Grades (9&ndash;12)</option>
                {[9, 10, 11, 12].map((g) => <option key={g} value={String(g)}>Grade {g}</option>)}
              </select>
            </label>
          </div>

          {/* Quick-Search Row within the Page */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Quick-filter by student name or school on this page..."
                className="w-full pl-10 pr-3 min-h-[40px] rounded-xl border-slate-300 text-xs focus:border-enmo-blue focus:ring-enmo-blue"
              />
            </div>
            {board && (
              <span className="text-xs text-slate-500 font-medium enmo-num">
                Showing <strong>{visibleRows.length}</strong> student results &middot; Updated {board.generatedAt ? new Date(board.generatedAt).toLocaleDateString() : 'recently'}
              </span>
            )}
          </div>

        </div>
      </div>

      {/* 3. CONTENT AREA */}
      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-6">

        {loading ? (
          <PageSkeleton rows={7} />
        ) : errMsg ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center space-y-2">
            <Trophy className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-enmo-navy">Leaderboard Notice</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">{errMsg}</p>
          </div>
        ) : !board ? (
          /* PRESTIGIOUS UNPUBLISHED / IN-PROGRESS CARD */
          <div className="bg-white border border-slate-200 rounded-3xl p-10 sm:p-14 text-center space-y-4 shadow-sm max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-enmo-gold-text flex items-center justify-center mx-auto shadow-sm">
              <Clock className="w-8 h-8 animate-pulse" />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">
                {cleanRoundName(activeRound)}
              </span>
              <h2 className="text-2xl font-extrabold text-enmo-navy">Results Being Prepared</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
              Examination scores for this round are currently being verified by the partner university centers and EMPA committee. 
              Official Top Scorers will be published here upon completion.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200 uppercase tracking-wider">
                Current Status: {activeRound?.status?.replace('_', ' ') || 'Draft'}
              </span>
            </div>
          </div>
        ) : (
          <>
            {/* DESKTOP PODIUM TABLE */}
            <div className="hidden md:block bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100/80 border-b border-slate-200 text-enmo-navy font-bold text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4 text-center w-24">Rank</th>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">School</th>
                    <th className="p-4">Host Center</th>
                    <th className="p-4 text-center">Grade</th>
                    <th className="p-4 text-right pr-6">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRows.map((row) => {
                    const isGold = row.rank === 1;
                    const isSilver = row.rank === 2;
                    const isBronze = row.rank === 3;
                    return (
                      <tr 
                        key={`${row.rank}-${row.full_name}`}
                        className={`transition-colors hover:bg-blue-50/40 ${
                          isGold ? 'bg-amber-50/40 font-semibold' : isSilver ? 'bg-slate-50/60' : isBronze ? 'bg-orange-50/30' : ''
                        }`}
                      >
                        {/* PODIUM MEDAL RANK BADGES */}
                        <td className="p-4 text-center">
                          {isGold ? (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-enmo-navy font-black shadow-sm text-xs enmo-num">
                              1
                            </span>
                          ) : isSilver ? (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800 font-black shadow-sm text-xs enmo-num">
                              2
                            </span>
                          ) : isBronze ? (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-700 to-amber-900 text-white font-black shadow-sm text-xs enmo-num">
                              3
                            </span>
                          ) : (
                            <span className="font-bold text-slate-600 enmo-num text-xs">
                              #{row.rank}
                            </span>
                          )}
                        </td>

                        <td className="p-4 font-bold text-enmo-navy">
                          {row.full_name}
                        </td>

                        <td className="p-4 text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <School className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-xs">{row.school_name}</span>
                          </div>
                        </td>

                        <td className="p-4 text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{row.university_center}</span>
                            <span className="text-xs text-slate-400">({row.region})</span>
                          </div>
                        </td>

                        <td className="p-4 text-center enmo-num font-medium text-slate-700">
                          Grade {row.grade}
                        </td>

                        <td className="p-4 text-right pr-6 font-extrabold text-base text-enmo-blue enmo-num">
                          {Number(row.score).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE PODIUM CARDS (ZERO HORIZONTAL SCROLL) */}
            <div className="flex flex-col gap-3 md:hidden">
              {visibleRows.map((row) => {
                const isGold = row.rank === 1;
                const isSilver = row.rank === 2;
                const isBronze = row.rank === 3;
                return (
                  <div
                    key={`${row.rank}-${row.full_name}`}
                    className={`p-4 rounded-2xl border bg-white shadow-sm flex items-center justify-between gap-3 ${
                      isGold ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {isGold ? (
                        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-enmo-navy font-black flex items-center justify-center text-sm shadow">1</span>
                      ) : isSilver ? (
                        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800 font-black flex items-center justify-center text-sm shadow">2</span>
                      ) : isBronze ? (
                        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-700 to-amber-900 text-white font-black flex items-center justify-center text-sm shadow">3</span>
                      ) : (
                        <span className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs enmo-num">#{row.rank}</span>
                      )}
                      <div>
                        <strong className="block text-sm text-enmo-navy">{row.full_name}</strong>
                        <p className="text-xs text-slate-500">{row.school_name}</p>
                        <p className="text-[11px] text-slate-400">{row.university_center} &middot; Grade {row.grade}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block text-lg font-black text-enmo-blue enmo-num">{Number(row.score).toFixed(2)}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-400">Score</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* PAGINATION CONTROLS */}
            <div className="flex flex-wrap justify-between items-center gap-3 pt-2 print:hidden">
              <button
                className="enmo-btn enmo-btn-ghost text-xs"
                disabled={page <= 1}
                onClick={() => updateParam({ page: page - 1 })}
              >
                &larr; Previous Page
              </button>
              <span className="text-xs text-slate-500 font-semibold enmo-num">
                Page {page} of {board.totalPages || 1}
              </span>
              <button
                className="enmo-btn enmo-btn-ghost text-xs"
                disabled={page >= (board.totalPages || 1)}
                onClick={() => updateParam({ page: page + 1 })}
              >
                Next Page &rarr;
              </button>
            </div>

            {/* PRIVACY MANDATE DISCLAIMER */}
            <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 text-xs leading-relaxed flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-enmo-blue shrink-0" />
              <span>
                <strong>Privacy Policy:</strong> To protect student privacy, personal Exam IDs, dates of birth, phone numbers, and email addresses are never disclosed publicly. Students may access their full score breakdown and certificates by signing in to their personal portal.
              </span>
            </div>

          </>
        )}

      </div>

    </div>
  );
}