import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Award, Trophy, Medal, Search, Printer, 
  School, MapPin, Sparkles, GraduationCap
} from 'lucide-react';
import { getManifest, getWinners } from '../services/staticData';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';

const MEDAL_CONFIG = {
  gold: {
    label: 'Gold Medalist',
    rankBadge: 'bg-gradient-to-r from-amber-400 to-amber-500 text-enmo-navy font-black shadow-md',
    cardBorder: 'border-amber-300 hover:border-amber-400 shadow-amber-500/10',
    cardBg: 'bg-gradient-to-b from-amber-50/50 via-white to-white',
    iconColor: 'text-amber-500',
    accentText: 'text-amber-700 font-extrabold',
  },
  silver: {
    label: 'Silver Medalist',
    rankBadge: 'bg-gradient-to-r from-slate-200 to-slate-400 text-slate-900 font-black shadow-md',
    cardBorder: 'border-slate-300 hover:border-slate-400 shadow-slate-500/10',
    cardBg: 'bg-gradient-to-b from-slate-50/70 via-white to-white',
    iconColor: 'text-slate-400',
    accentText: 'text-slate-700 font-extrabold',
  },
  bronze: {
    label: 'Bronze Medalist',
    rankBadge: 'bg-gradient-to-r from-amber-700 to-amber-900 text-white font-black shadow-md',
    cardBorder: 'border-amber-700/30 hover:border-amber-700/50 shadow-orange-500/10',
    cardBg: 'bg-gradient-to-b from-orange-50/40 via-white to-white',
    iconColor: 'text-amber-700',
    accentText: 'text-amber-800 font-extrabold',
  },
  honorable_mention: {
    label: 'Honorable Mention',
    rankBadge: 'bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold shadow-md',
    cardBorder: 'border-blue-200 hover:border-blue-300',
    cardBg: 'bg-gradient-to-b from-blue-50/30 via-white to-white',
    iconColor: 'text-blue-600',
    accentText: 'text-blue-700 font-bold',
  },
};

export default function WinnersPage() {
  usePageMeta({ 
    title: 'ENMO Hall of Fame', 
    description: 'Honoring Ethiopia’s Gold, Silver, and Bronze National Mathematics Medalists.' 
  });

  const [manifest, setManifest] = useState(null);
  const [year, setYear] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    getManifest()
      .then((m) => {
        setManifest(m);
        setYear(m.activeYear);
      })
      .catch(() => setError('Could not load Hall of Fame right now. Please tap Reload.'));
  }, []);

  useEffect(() => {
    if (!manifest || !year) return;
    const yr = manifest.years.find((y) => y.year === Number(year));
    if (!yr?.winnersVersion) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getWinners(year, yr.winnersVersion)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [manifest, year]);

  // Filter by Medal Tier and Search
  const filteredWinners = useMemo(() => {
    if (!data?.winners) return [];
    let list = data.winners;
    if (tierFilter !== 'all') {
      list = list.filter((w) => w.award_tier === tierFilter);
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (w) =>
          (w.full_name || '').toLowerCase().includes(q) ||
          (w.school_name || '').toLowerCase().includes(q) ||
          (w.university_center || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [data, tierFilter, query]);

  if (error) {
    return (
      <div className="enmo-container enmo-section">
        <div className="enmo-banner enmo-banner-amber" role="alert">
          <p>{error}</p>
          <button className="enmo-btn enmo-btn-primary w-fit" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </div>
    );
  }

  if (!manifest) return <PageSkeleton rows={6} />;

  return (
    <div className="bg-slate-50 min-h-[80vh] pb-16">
      
      {/* 1. ROYAL HERO HEADER */}
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white py-12 px-4 shadow-inner relative overflow-hidden">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> National Podium of Champions
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              ENMO Hall of Fame
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Celebrating Ethiopia&rsquo;s most brilliant high school problem-solvers. Honoring the Gold, Silver, and Bronze Medalists across all editions.
            </p>
          </div>

          <div className="flex items-center gap-3 print:hidden">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold backdrop-blur-sm transition-all shadow-sm"
            >
              <Printer className="w-4 h-4" /> Print Roll of Honor
            </button>
          </div>
        </div>
      </section>

      {/* 2. TOOLBAR: YEAR SELECTOR, MEDAL TABS, & SEARCH */}
      <div className="max-w-7xl mx-auto px-4 -mt-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4 print:hidden">
          
          <div className="flex flex-wrap items-center justify-between gap-4">
            
            {/* Edition Year Dropdown */}
            <div className="flex items-center gap-2 min-w-[240px]">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Olympiad:</span>
              <select
                className="flex-1 min-h-[44px] rounded-xl border-slate-300 text-sm font-bold text-enmo-navy focus:border-enmo-blue focus:ring-enmo-blue"
                value={year || ''}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {manifest.years.map((y) => (
                  <option key={y.year} value={y.year}>
                    {y.year} &mdash; {y.title}
                  </option>
                ))}
              </select>
            </div>

            {/* In-Memory Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search champions by student name, school, or campus..."
                className="w-full pl-10 pr-4 min-h-[44px] rounded-xl border-slate-300 text-xs focus:border-enmo-blue focus:ring-enmo-blue"
              />
            </div>
          </div>

          {/* Medal Tier Filter Tabs */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
            {[
              ['all', 'All Champions', Trophy],
              ['gold', 'Gold Medalists', Medal],
              ['silver', 'Silver Medalists', Medal],
              ['bronze', 'Bronze Medalists', Medal],
              ['honorable_mention', 'Honorable Mention', Award],
            ].map(([tier, label, Icon]) => {
              const active = tierFilter === tier;
              return (
                <button
                  key={tier}
                  onClick={() => setTierFilter(tier)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    active 
                      ? 'bg-enmo-navy text-white border-enmo-navy shadow-sm' 
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* 3. CHAMPIONS GRID */}
      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-6">

        {loading ? (
          <PageSkeleton rows={4} />
        ) : !data?.winners?.length ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-4 max-w-2xl mx-auto shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
              <Trophy className="w-8 h-8 animate-pulse" />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">{year} National Olympiad</span>
              <h2 className="text-2xl font-extrabold text-enmo-navy">Awards Forthcoming</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              Official Medalists and Honorable Mention recipients for the {year} cycle will be announced following the completion of the National Final round.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
              <span>Showing <strong>{filteredWinners.length}</strong> National Honorees</span>
              <span>Official EMPA Certified Awards</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWinners.map((w, i) => {
                const config = MEDAL_CONFIG[w.award_tier] || MEDAL_CONFIG.honorable_mention;
                return (
                  <motion.article
                    key={`${w.full_name}-${i}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                    className={`rounded-2xl border-2 ${config.cardBorder} ${config.cardBg} p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between gap-5 relative overflow-hidden group`}
                  >
                    {/* Top Tier Badge & Rank */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Medal className={`w-5 h-5 ${config.iconColor}`} />
                        <span className={`text-xs font-black uppercase tracking-wider ${config.accentText}`}>
                          {config.label}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs enmo-num ${config.rankBadge}`}>
                        Rank #{w.rank}
                      </span>
                    </div>

                    {/* Student Identity */}
                    <div className="space-y-1">
                      <h3 className="text-xl font-extrabold text-enmo-navy tracking-tight group-hover:text-enmo-blue transition-colors">
                        {w.full_name}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                        <School className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{w.school_name}</span>
                      </div>
                    </div>

                    {/* University Center & Grade Footer */}
                    <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-700">{w.university_center}</span>
                      </div>
                      <span className="enmo-num font-bold text-enmo-navy bg-white/80 border border-slate-200 px-2 py-0.5 rounded-md shadow-xs">
                        Grade {w.grade}
                      </span>
                    </div>

                    {/* Decorative Corner Shimmer */}
                    <div className="absolute top-0 right-0 w-16 h-16 bg-white/20 rounded-bl-full pointer-events-none" />
                  </motion.article>
                );
              })}
            </div>
          </>
        )}

      </div>

    </div>
  );
}