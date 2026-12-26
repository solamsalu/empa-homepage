// src/components/sections/CountersSection.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, CalendarCheck, FileText, Globe, TrendingUp } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import AnimatedCounter from '../common/AnimatedCounter';
import VisitorCounter from '../common/VisitorCounter';

const CountersSection = () => {
  const [stats, setStats] = useState({ members: 0, conferences: 0, journal_papers: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/statistics`);
        if (response.data?.success) {
          setStats(response.data.data);
        } else {
          throw new Error('Invalid data format from statistics API.');
        }
      } catch (err) {
        console.error('Error fetching statistics:', err);
        setError('Could not load impact numbers.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const counterCards = [
    {
      Icon: Users,
      value: stats.members,
      label: 'Active Members',
      sub: 'Mathematicians & educators',
      suffix: '+',
      iconCls: 'bg-blue-50 text-enmo-blue border-blue-100',
      accentCls: 'group-hover:border-t-enmo-blue',
    },
    {
      Icon: CalendarCheck,
      value: stats.conferences,
      label: 'Events Organized',
      sub: 'Conferences & lectures',
      suffix: '+',
      iconCls: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      accentCls: 'group-hover:border-t-emerald-600',
    },
    {
      Icon: FileText,
      value: stats.journal_papers,
      label: 'Research Publications',
      sub: 'Peer-reviewed articles',
      suffix: '+',
      iconCls: 'bg-purple-50 text-purple-700 border-purple-100',
      accentCls: 'group-hover:border-t-purple-600',
    },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] py-20 sm:py-24">
      {/* Subtle geometric dot grid & ambient glow */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-enmo-blue/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-1/4 w-96 h-96 bg-enmo-gold/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Flagship Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-amber-300 bg-enmo-gold/20 border border-amber-300/30">
            <TrendingUp size={13} />
            National Reach &amp; Growth
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Our Impact in Numbers
          </h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Quantifying our commitment to advancing mathematics across Ethiopia through community, events, and research.
          </p>
        </div>

        {/* 4 Elevated Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {counterCards.map(({ Icon, value, label, sub, suffix, iconCls, accentCls }) => (
            <div
              key={label}
              className={`group bg-white rounded-2xl p-7 shadow-xl border-t-4 border-t-transparent ${accentCls} hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center`}
            >
              <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mb-5 ${iconCls}`}>
                <Icon className="w-7 h-7" />
              </div>

              {isLoading ? (
                <div className="h-10 w-24 bg-slate-200 rounded-lg animate-pulse" />
              ) : error ? (
                <div className="text-rose-600 text-sm font-semibold">Unavailable</div>
              ) : (
                <div className="tabular-nums">
                  <AnimatedCounter value={value} suffix={suffix} />
                </div>
              )}

              <p className="mt-2 text-base font-bold text-enmo-navy">{label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
            </div>
          ))}

          {/* Live Visitor Counter Card */}
          <div className="group bg-white rounded-2xl p-7 shadow-xl border-t-4 border-t-transparent group-hover:border-t-enmo-gold hover:border-t-enmo-gold hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl border bg-amber-50 text-enmo-gold-text border-amber-200 flex items-center justify-center mb-5">
              <Globe className="w-7 h-7" />
            </div>
            <div className="tabular-nums">
              <VisitorCounter />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Worldwide readership</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CountersSection;