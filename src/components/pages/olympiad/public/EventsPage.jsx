// import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
// import axios from 'axios';
// import { Calendar, MapPin, ExternalLink, Trash2, PlusCircle, Archive } from 'lucide-react';
// import { useAuth } from '../context/AuthContext';
// import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../../utils/constants';
// import AddOlympiadEvent from '../AddOlympiadEvent';
// import usePageMeta from '../hooks/usePageMeta';

// const resolveUrl = (url = '') =>
//   /^https?:\/\//i.test(url) ? url : `${STATIC_ASSETS_BASE_URL}${url}`;

// export default function EventsPage() {
//   usePageMeta({
//     title: 'Olympiad Events & Competitions',
//     description: 'Upcoming dates, locations, and past event archives for the Ethiopian National Mathematics Olympiad.',
//   });

//   const { user, authToken } = useAuth();
//   const isMainAdmin = user?.role === 'super_admin' || user?.role === 'center_admin';
  
//   const [events, setEvents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [notice, setNotice] = useState('');
//   const [showAddModal, setShowAddModal] = useState(false);

//   const fetchEvents = useCallback(async () => {
//     setLoading(true);
//     try {
//       const res = await axios.get(`${API_BASE_URL}/olympiad/events`);
//       const list = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.events || []);
//       setEvents(list);
//     } catch (_) {
//       setNotice('Could not load events right now.');
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => { fetchEvents(); }, [fetchEvents]);

//   const { upcomingEvents, pastEvents } = useMemo(() => ({
//     upcomingEvents: events.filter((e) => new Date(e.event_date) >= new Date()).sort((a, b) => new Date(a.event_date) - new Date(b.event_date)),
//     pastEvents: events.filter((e) => new Date(e.event_date) < new Date()).sort((a, b) => new Date(b.event_date) - new Date(a.event_date)),
//   }), [events]);

//   const handleDelete = async (id, title) => {
//     if (!window.confirm(`Delete event "${title}"?`)) return;
//     try {
//       await axios.delete(`${API_BASE_URL}/olympiad/events/${id}`, {
//           headers: { Authorization: `Bearer ${authToken}` },
//       });
//       setNotice(`Deleted "${title}".`);
//       fetchEvents();
//     } catch (_) {
//       setNotice('Failed to delete event.');
//     }
//   };

//   return (
//     <div className="bg-slate-50 min-h-[80vh] pb-16">
//       <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white py-12 px-4 shadow-inner">
//         <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6">
//           <div className="space-y-2 max-w-2xl">
//             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
//               <Calendar className="w-3.5 h-3.5" /> Official Competition Schedule
//             </div>
//             <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
//               Olympiad Events &amp; Archives
//             </h1>
//             <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
//               Explore upcoming examination dates, host locations, registration links, and archives of past results.
//             </p>
//           </div>
//           {isMainAdmin && (
//             <button
//               onClick={() => setShowAddModal(true)}
//               className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-enmo-gold text-enmo-navy text-sm font-bold shadow-lg hover:brightness-95 transition"
//             >
//               <PlusCircle className="w-4 h-4" /> Add New Event
//             </button>
//           )}
//         </div>
//       </section>

//       <div className="max-w-7xl mx-auto px-4 mt-8 space-y-12">
//         {notice && <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium">{notice}</div>}

//         {loading ? (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {[1, 2].map((i) => <div key={i} className="h-64 rounded-2xl bg-slate-200 animate-pulse" />)}
//           </div>
//         ) : (
//           <>
//             <div className="space-y-4">
//               <h2 className="text-2xl font-bold text-enmo-navy pb-2 border-b border-slate-200">Upcoming Events</h2>
//               {upcomingEvents.length === 0 ? (
//                 <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-10 text-center text-slate-500">
//                   <Calendar className="w-8 h-8 mx-auto text-slate-300 mb-2" />
//                   <p className="font-semibold">No upcoming events scheduled right now. Check back soon!</p>
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   {upcomingEvents.map((ev) => (
//                     <article key={ev.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
//                       {ev.image_url && (
//                         <img src={resolveUrl(ev.image_url)} alt={ev.title} loading="lazy" className="w-full h-52 object-cover bg-slate-100" />
//                       )}
//                       <div className="p-6 flex-1 flex flex-col gap-2">
//                         <p className="text-xs font-bold uppercase text-enmo-gold-text">
//                           {new Date(ev.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
//                         </p>
//                         <h3 className="text-xl font-bold text-enmo-navy">{ev.title}</h3>
//                         <p className="inline-flex items-center gap-1.5 text-sm text-slate-500">
//                           <MapPin className="w-4 h-4" />{ev.location}
//                         </p>
//                         <div className="prose prose-sm text-slate-600 line-clamp-3 mt-1" dangerouslySetInnerHTML={{ __html: ev.description }} />
//                         <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2">
//                           <div className="flex gap-2">
//                             {ev.registrationLink && (
//                               <a href={ev.registrationLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-enmo-blue text-white text-xs font-semibold">
//                                 Register <ExternalLink className="w-3 h-3" />
//                               </a>
//                             )}
//                             {ev.resultsLink && (
//                               <a href={ev.resultsLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-blue-50 text-enmo-blue text-xs font-semibold">
//                                 Results <ExternalLink className="w-3 h-3" />
//                               </a>
//                             )}
//                           </div>
//                           {isMainAdmin && (
//                             <button onClick={() => handleDelete(ev.id, ev.title)} className="p-2 rounded-lg text-red-600 hover:bg-red-50" aria-label="Delete event">
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </article>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <div className="space-y-4 pt-6">
//               <h2 className="text-2xl font-bold text-enmo-navy pb-2 border-b border-slate-200">Past Event Archives</h2>
//               {pastEvents.length === 0 ? (
//                 <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-10 text-center text-slate-500">
//                   <Archive className="w-8 h-8 mx-auto text-slate-300 mb-2" />
//                   <p className="font-semibold">No past event archives recorded yet.</p>
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   {pastEvents.map((ev) => (
//                     <article key={ev.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden opacity-90 hover:opacity-100 transition-opacity flex flex-col">
//                       {ev.image_url && (
//                         <img src={resolveUrl(ev.image_url)} alt={ev.title} loading="lazy" className="w-full h-48 object-cover bg-slate-100 grayscale-[25%]" />
//                       )}
//                       <div className="p-6 flex-1 flex flex-col gap-2">
//                         <p className="text-xs font-bold uppercase text-slate-400">
//                           {new Date(ev.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} (Completed)
//                         </p>
//                         <h3 className="text-xl font-bold text-enmo-navy">{ev.title}</h3>
//                         <p className="inline-flex items-center gap-1.5 text-sm text-slate-500">
//                           <MapPin className="w-4 h-4" />{ev.location}
//                         </p>
//                         <div className="prose prose-sm text-slate-600 line-clamp-3 mt-1" dangerouslySetInnerHTML={{ __html: ev.description }} />
//                         <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2">
//                           {ev.resultsLink && (
//                             <a href={ev.resultsLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-blue-50 text-enmo-blue text-xs font-semibold">
//                               View Results &amp; Reports <ExternalLink className="w-3 h-3" />
//                             </a>
//                           )}
//                           {isMainAdmin && (
//                             <button onClick={() => handleDelete(ev.id, ev.title)} className="p-2 rounded-lg text-red-600 hover:bg-red-50" aria-label="Delete event">
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </article>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </>
//         )}
//       </div>

//       {showAddModal && isMainAdmin && (
//         <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Add Event">
//           <div className="enmo-card max-w-lg w-full space-y-4 shadow-2xl relative">
//             <AddOlympiadEvent onActionComplete={(m) => { setNotice(m); setShowAddModal(false); fetchEvents(); }} />
//             <button type="button" onClick={() => setShowAddModal(false)} className="enmo-btn enmo-btn-ghost w-full">Cancel</button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Calendar, MapPin, ExternalLink, Trash2, PlusCircle, Archive,
  Trophy, Award, Megaphone, ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getManifest } from '../services/staticData';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../../utils/constants';
import AddOlympiadEvent from '../AddOlympiadEvent';
import usePageMeta from '../hooks/usePageMeta';

const resolveUrl = (url = '') =>
  /^https?:\/\//i.test(url) ? url : `${STATIC_ASSETS_BASE_URL}${url}`;

const BANNER_STYLE = {
  Results: { grad: 'from-[#0B2545] via-[#0F4C5C] to-teal-700', Icon: Trophy, badge: 'bg-teal-400/20 text-teal-200 border-teal-300/30' },
  Awards:  { grad: 'from-[#0B2545] via-[#5C4308] to-amber-700', Icon: Award,  badge: 'bg-amber-400/20 text-amber-200 border-amber-300/30' },
  default: { grad: 'from-[#061528] via-enmo-navy to-enmo-blue', Icon: Calendar, badge: 'bg-enmo-gold/20 text-amber-300 border-amber-300/30' },
};

function SmartActionLink({ href, className, children }) {
  if (!href) return null;
  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children} <ExternalLink className="w-3 h-3" />
      </a>
    );
  }
  return <Link to={href} className={className}>{children} <ArrowRight className="w-3 h-3" /></Link>;
}

function EventCard({ ev, isPast, isAdmin, onDelete }) {
  const regUrl = ev.registration_link || ev.registrationLink;
  const resUrl = ev.results_link || ev.resultsLink;
  const style = BANNER_STYLE[ev.type] || BANNER_STYLE.default;
  const BannerIcon = style.Icon;

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col">
      {ev.image_url ? (
        <img
          src={resolveUrl(ev.image_url)}
          alt={ev.title}
          loading="lazy"
          className={`w-full h-48 object-cover bg-slate-100 ${isPast ? 'grayscale-[15%]' : ''}`}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
      ) : (
        <div className={`w-full h-36 bg-gradient-to-br ${style.grad} p-5 flex flex-col justify-between text-white relative overflow-hidden`}>
          <div className="flex items-center justify-between">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${style.badge}`}>
              {ev.type || 'Olympiad'}
            </span>
            <BannerIcon className="w-6 h-6 text-white/35" />
          </div>
          <p className="text-xs font-semibold text-white/85">
            {new Date(ev.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/5 pointer-events-none" />
        </div>
      )}

      <div className="p-6 flex-1 flex flex-col gap-2">
        <p className={`text-xs font-bold uppercase ${isPast ? 'text-slate-400' : 'text-enmo-gold-text'}`}>
          {new Date(ev.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          {isPast ? ' · Completed' : ''}
        </p>
        <h3 className="text-lg font-bold text-enmo-navy leading-snug">{ev.title}</h3>
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="w-3.5 h-3.5 shrink-0" />{ev.location}
        </p>
        <div className="prose prose-sm text-slate-600 line-clamp-3 mt-1" dangerouslySetInnerHTML={{ __html: ev.description || '' }} />

        <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {!isPast && (
              <SmartActionLink href={regUrl} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-enmo-gold text-enmo-navy text-xs font-bold hover:brightness-95">
                Register
              </SmartActionLink>
            )}
            <SmartActionLink href={resUrl} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-enmo-blue text-white text-xs font-semibold hover:bg-enmo-blue-hover">
              {ev.type === 'Awards' ? 'View Winners' : 'View Results'}
            </SmartActionLink>
          </div>
          {isAdmin && (
            <button onClick={() => onDelete(ev.id, ev.title)} className="p-2 rounded-lg text-red-600 hover:bg-red-50" aria-label="Delete event">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function EventsPage() {
  usePageMeta({
    title: 'Olympiad Events & Live Updates',
    description: 'Upcoming dates, live round announcements, and archives for the Ethiopian National Mathematics Olympiad.',
  });

  const { user, getToken, authToken } = useAuth();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  const [events, setEvents] = useState([]);
  const [activeCycle, setActiveCycle] = useState(null);
  const [typeFilter, setTypeFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const [res, man] = await Promise.all([
        axios.get(`${API_BASE_URL}/olympiad/events`),
        getManifest().catch(() => null),
      ]);
      const list = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.events || []);
      setEvents(list);
      if (man?.years?.length) {
        setActiveCycle(man.years.find((y) => y.year === man.activeYear) || man.years[0]);
      }
    } catch (_) {
      setNotice('Could not load events right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const hasCycleDates = Boolean(
    activeCycle &&
    (activeCycle.registration_opens_at || activeCycle.registration_closes_at) &&
    (!activeCycle.registration_closes_at || new Date(activeCycle.registration_closes_at).getTime() >= Date.now())
  );

  const { upcomingEvents, latestUpdates, archiveEvents } = useMemo(() => {
    const filtered = typeFilter === 'All'
      ? events
      : events.filter((e) => (e.type || 'Olympiad').toLowerCase() === typeFilter.toLowerCase());

    const now = Date.now();
    const upcoming = filtered
      .filter((e) => new Date(e.event_date).getTime() >= now)
      .sort((a, b) => new Date(a.event_date) - new Date(b.event_date));

    const pastSorted = filtered
      .filter((e) => new Date(e.event_date).getTime() < now)
      .sort((a, b) => new Date(b.event_date) - new Date(a.event_date) || b.id - a.id);

    return {
      upcomingEvents: upcoming,
      latestUpdates: pastSorted.slice(0, 3),
      archiveEvents: pastSorted.slice(3),
    };
  }, [events, typeFilter]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete event "${title}"?`)) return;
    try {
      const token = getToken ? getToken() : authToken;
      await axios.delete(`${API_BASE_URL}/olympiad/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotice(`Deleted "${title}".`);
      fetchEvents();
    } catch (_) {
      setNotice('Failed to delete event.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] pb-16">
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white py-12 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" /> Official Schedule &amp; Announcements
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Olympiad Events &amp; Live Updates
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Track upcoming exam dates, registration windows, live round milestones, and official results announcements.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-enmo-gold text-enmo-navy text-sm font-extrabold shadow-xl hover:brightness-105 transition"
            >
              <PlusCircle className="w-5 h-5" /> Add Upcoming Event
            </button>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-12">
        {notice && <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium">{notice}</div>}

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Olympiad', 'Results', 'Awards'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition ${
                typeFilter === t
                  ? 'bg-enmo-navy text-white border-enmo-navy shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <div key={i} className="h-64 rounded-2xl bg-slate-200 animate-pulse" />)}
          </div>
        ) : (
          <>
            {/* 1. UPCOMING COMPETITIONS & ACTIVE CYCLE DATES */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                <Calendar className="w-5 h-5 text-enmo-blue" />
                <h2 className="text-2xl font-bold text-enmo-navy">Upcoming Competitions &amp; Deadlines</h2>
              </div>

              {hasCycleDates && (
                <div className="bg-gradient-to-br from-[#061528] via-enmo-navy to-enmo-blue text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-wrap items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <span className="inline-flex px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-enmo-gold text-enmo-navy">
                      {activeCycle.status === 'registration_open' ? 'Registration Open' : 'Upcoming Cycle'}
                    </span>
                    <h3 className="text-2xl font-extrabold">{activeCycle.year} &mdash; {activeCycle.title}</h3>
                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs sm:text-sm text-slate-200">
                      {activeCycle.registration_opens_at && (
                        <span>
                          <strong className="text-amber-300">Starts:</strong>{' '}
                          {new Date(activeCycle.registration_opens_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                      )}
                      {activeCycle.registration_closes_at && (
                        <span>
                          <strong className="text-amber-300">Ends:</strong>{' '}
                          {new Date(activeCycle.registration_closes_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link
                    to={activeCycle.status === 'registration_open' ? '/olympiad/student/register' : '/olympiad'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-enmo-gold text-enmo-navy font-extrabold text-sm hover:brightness-95 shadow-lg"
                  >
                    {activeCycle.status === 'registration_open' ? 'Register Now' : 'View Cycle'} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}

              {upcomingEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingEvents.map((ev) => (
                    <EventCard key={ev.id} ev={ev} isPast={false} isAdmin={isAdmin} onDelete={handleDelete} />
                  ))}
                </div>
              ) : !hasCycleDates ? (
                <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-8 text-center text-slate-500">
                  <p className="font-semibold text-sm">
                    No future exam dates posted yet — add upcoming exam dates, training camps, or award ceremonies using &ldquo;Add Upcoming Event&rdquo;.
                  </p>
                </div>
              ) : null}
            </div>

            {/* 2. LATEST UPDATES & ANNOUNCEMENTS */}
            {latestUpdates.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                  <Megaphone className="w-5 h-5 text-enmo-gold-text" />
                  <h2 className="text-2xl font-bold text-enmo-navy">Latest Updates &amp; Announcements</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {latestUpdates.map((ev) => (
                    <EventCard key={ev.id} ev={ev} isPast={false} isAdmin={isAdmin} onDelete={handleDelete} />
                  ))}
                </div>
              </div>
            )}

            {/* 3. PAST EVENT ARCHIVES */}
            {archiveEvents.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                  <Archive className="w-5 h-5 text-slate-400" />
                  <h2 className="text-2xl font-bold text-enmo-navy">Past Event Archives</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {archiveEvents.map((ev) => (
                    <EventCard key={ev.id} ev={ev} isPast={true} isAdmin={isAdmin} onDelete={handleDelete} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showAddModal && isAdmin && (
        <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Add Event">
          <div className="enmo-card max-w-lg w-full space-y-4 shadow-2xl relative max-h-[90vh] overflow-auto">
            <AddOlympiadEvent onActionComplete={(m) => { setNotice(m); setShowAddModal(false); fetchEvents(); }} />
            <button type="button" onClick={() => setShowAddModal(false)} className="enmo-btn enmo-btn-ghost w-full">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}