import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BookOpen, ArrowRight, Sparkles } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import JournalCover from '../common/JournalCover';
import PrimaryButton from '../common/PrimaryButton';

const JournalSection = () => {
  const [latestEdition, setLatestEdition] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/journals`);
        const list = response.data?.data || response.data;
        if (Array.isArray(list) && list.length > 0) {
          setLatestEdition(list[0]);
        }
      } catch (error) {
        console.error('Failed to fetch latest journal:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLatest();
  }, []);

  if (loading) {
    return (
      <section className="bg-white py-20 px-4 border-t border-slate-200">
        <div className="max-w-6xl mx-auto h-80 rounded-3xl bg-slate-100 animate-pulse" />
      </section>
    );
  }

  if (!latestEdition) {
    return (
      <section className="bg-white py-20 text-center border-t border-slate-200">
        <p className="text-slate-500 text-sm">Journal publications coming soon.</p>
      </section>
    );
  }

  return (
    <section className="bg-white py-20 sm:py-24 border-t border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Unified Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
            <Sparkles size={13} className="text-enmo-gold" />
            JEMPA &middot; New Release
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy tracking-tight">
            Latest Journal Publication
          </h2>
        </div>

        {/* Framed Balanced Showcase Card (eliminates left-side blank gap!) */}
        <div className="bg-gradient-to-br from-slate-50 via-white to-blue-50/40 border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Visual Side (5 cols, centered with soft glow) */}
            <div className="lg:col-span-5 flex justify-center relative">
              <div className="absolute inset-0 bg-enmo-blue/10 rounded-full blur-3xl scale-75 pointer-events-none" />
              <div
                className="relative cursor-pointer transition-transform hover:scale-105 hover:-translate-y-1 duration-300"
                onClick={() => navigate(`/journals/edition/${latestEdition.id}`)}
              >
                <JournalCover edition={latestEdition} />
              </div>
            </div>

            {/* Editorial Content Side (7 cols) */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-enmo-navy/5 border border-enmo-navy/10 text-enmo-navy font-enmo-mono text-xs font-bold">
                Volume {latestEdition.volume_number} &middot; Issue {latestEdition.issue_number}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-enmo-navy leading-tight">
                {latestEdition.title}
              </h3>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Explore peer-reviewed mathematical research, theoretical breakthroughs, and applied studies in the newest volume of the Journal of the Ethiopian Mathematics Professionals Association (JEMPA).
              </p>

              <div className="pt-4 flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start">
                <PrimaryButton
                  onClick={() => navigate(`/journals/edition/${latestEdition.id}`)}
                  className="shadow-lg shadow-blue-600/10 px-7 py-3.5 text-sm font-bold"
                >
                  <span className="inline-flex items-center gap-2">
                    <BookOpen size={18} />
                    Read Latest Issue
                  </span>
                </PrimaryButton>

                <button
                  type="button"
                  onClick={() => navigate('/journals')}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-xl border border-slate-300 bg-white text-enmo-navy font-bold text-sm hover:bg-slate-50 hover:border-enmo-blue transition"
                >
                  <span>Browse Full Archive</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JournalSection;