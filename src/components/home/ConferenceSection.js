// src/components/pages/home/ConferenceSection.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/constants';
import PrimaryButton from '../common/PrimaryButton';
import { ArrowRight, Calendar, Sparkles, Compass } from 'lucide-react';
import ConferenceCard, { ConferenceCardSkeleton } from '../common/ConferenceCard';

const ConferenceSection = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get(`${API_BASE_URL}/conferences`);
        const allList = Array.isArray(res.data) ? res.data : (res.data?.data || []);

        const now = new Date();
        now.setHours(0, 0, 0, 0);

        // Upcoming/ongoing events, soonest first, max 3
        const upcoming = allList
          .filter((ev) => {
            const evDate = new Date(ev.date || ev.start_date);
            return !Number.isNaN(evDate.getTime()) && evDate >= now;
          })
          .sort((a, b) => new Date(a.date || a.start_date) - new Date(b.date || b.start_date))
          .slice(0, 3);

        setEvents(upcoming);
      } catch (err) {
        console.error('Failed to load events for homepage:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Smart centered grid: adapts cleanly to 1, 2, or 3 cards with zero empty gap!
  const gridLayoutClass =
    events.length === 1
      ? 'grid-cols-1 max-w-md mx-auto'
      : events.length === 2
      ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="conferences-section"
      className="py-20 sm:py-24 bg-white border-t border-slate-200 font-sans relative overflow-hidden"
    >
      <div className="absolute -top-24 right-0 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-0 w-80 h-80 bg-amber-100/30 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Centered Header (matches Olympiad Section!) */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
            <Sparkles size={13} className="text-enmo-gold" />
            Scientific Gatherings &amp; Events
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy tracking-tight leading-tight">
            Upcoming Academic Conferences &amp; Lectures
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Join mathematicians, researchers, and students at our peer-reviewed national conferences, public lectures, and specialized seminars.
          </p>
        </div>

        {/* Dynamic Centered Cards Grid (1, 2, or 3 cards in one balanced row) */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2].map((i) => (
              <ConferenceCardSkeleton key={i} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="max-w-xl mx-auto py-14 px-6 bg-slate-50 rounded-3xl border border-dashed border-slate-300 text-center space-y-3">
            <div className="w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mx-auto text-slate-400 shadow-sm">
              <Calendar size={24} />
            </div>
            <h3 className="text-base font-bold text-enmo-navy">No Upcoming Events Scheduled</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Our upcoming conference calls and seminar schedules are currently being compiled by the program committee. Check back soon.
            </p>
          </div>
        ) : (
          <div className={`grid gap-8 items-stretch ${gridLayoutClass}`}>
            {events.map((ev) => (
              <ConferenceCard
                key={ev.conference_id || ev.id}
                conference={ev}
                onViewDetails={() => navigate(`/conferences/${ev.conference_id || ev.id}`)}
              />
            ))}
          </div>
        )}

        {/* Unified Action Row (matches Olympiad Section!) */}
        <div className="text-center flex flex-wrap items-center justify-center gap-3 pt-2">
          <PrimaryButton
            onClick={() => navigate('/conferences')}
            className="shadow-lg shadow-blue-600/10 px-7 py-3 text-xs sm:text-sm font-bold inline-flex items-center gap-2"
          >
            <Compass size={16} />
            <span>Explore Full Scientific Calendar</span>
            <ArrowRight size={15} />
          </PrimaryButton>
        </div>
      </div>
    </section>
  );
};

export default ConferenceSection;