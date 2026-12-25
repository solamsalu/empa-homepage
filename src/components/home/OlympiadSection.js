
// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import PrimaryButton from '../common/PrimaryButton';
// import { ArrowRightIcon } from '../common/icons/ArrowRightIcon';
// import { CalendarIcon } from '../common/icons/CalendarIcon';
// import { LocationIcon } from '../common/icons/LocationIcon';
// import { BookOpenIcon } from '../common/icons/BookOpenIcon';
// import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../utils/constants';

// // 1. IMPORT THE NEW, PROFESSIONAL IMAGE COMPONENT
// import ImageContainer from '../common/ImageContainer';

// /**
//  * OlympiadSection Component
//  * Displays a curated section on the homepage with the next upcoming event,
//  * the most recent past event, and a static link to resources.
//  */
// const OlympiadSection = () => {
//     const navigate = useNavigate();

//     // State to hold the two specific events we want to display
//     const [upcomingEvent, setUpcomingEvent] = useState(null);
//     const [pastEvent, setPastEvent] = useState(null);
//     const [errorMessage, setErrorMessage] = useState('');
//     const [isLoading, setIsLoading] = useState(true);

//     useEffect(() => {
//         const fetchAndProcessEvents = async () => {
//             setIsLoading(true);
//             try {
//                 const response = await axios.get(`${API_BASE_URL}/olympiad/events`);
//                 const allEvents = response.data.data || [];

//                 const now = new Date();
//                 const upcoming = allEvents.filter(event => new Date(event.event_date) >= now);
//                 const past = allEvents.filter(event => new Date(event.event_date) < now);

//                 if (upcoming.length > 0) {
//                     setUpcomingEvent(upcoming.sort((a, b) => new Date(a.event_date) - new Date(b.event_date))[0]);
//                 }
//                 if (past.length > 0) {
//                     setPastEvent(past.sort((a, b) => new Date(b.event_date) - new Date(a.event_date))[0]);
//                 }

//             } catch (error) {
//                 console.error('Failed to fetch Olympiad events for homepage:', error.response?.data || error.message);
//                 setErrorMessage('Error loading latest Olympiad events.');
//             } finally {
//                 setIsLoading(false);
//             }
//         };

//         fetchAndProcessEvents();
//     }, []);

//     const handleNavigateToOlympiadPage = () => {
//         navigate('/olympiad');
//     };

//     // A reusable card component for displaying event info
//     const EventCard = ({ event, type }) => (
//         <div className="flex flex-col rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 ease-in-out overflow-hidden group">
            
//             {/* 2. USE THE IMAGECONTAINER FOR DYNAMIC EVENTS */}
//             {event.image_url && (
//                 <ImageContainer
//                     src={`${STATIC_ASSETS_BASE_URL}${event.image_url}`}
//                     alt={`Olympiad event: ${event.title}`}
//                     // The default aspect ratio is 'aspect-video' (16:9), which is perfect.
//                     // The component's internal styles handle object-fit and hover effects.
//                 />
//             )}

//             <div className="flex-1 bg-white p-6 flex flex-col justify-between">
//                 <div className="flex-1">
//                     <p className={`text-sm font-medium ${type === 'upcoming' ? 'text-blue-600' : 'text-purple-600'}`}>
//                         {type === 'upcoming' ? 'Next Upcoming Event' : 'Most Recent Past Event'}
//                     </p>
//                     <div onClick={handleNavigateToOlympiadPage} className="block mt-2 text-left cursor-pointer">
//                         <p className="text-xl font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">{event.title}</p>
//                         <div className="mt-3 text-base text-gray-600 prose max-w-none line-clamp-3" dangerouslySetInnerHTML={{ __html: event.description }}></div>
//                     </div>
//                 </div>
//                 <div className="mt-4 flex items-center text-sm text-gray-500">
//                     <CalendarIcon className="w-4 h-4 mr-1.5" />
//                     <span>{new Date(event.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
//                     {event.location && <><LocationIcon className="w-4 h-4 ml-4 mr-1.5" /><span>{event.location}</span></>}
//                 </div>
//             </div>
//         </div>
//     );

//     return (
//         <section id="olympiad-section" className="bg-gray-100 py-20 sm:py-28">
//             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                 <div className="text-center">
//                     <h2 className="text-3xl font-bold text-blue-900">National Mathematics Olympiad</h2>
//                     <p className="mt-4 text-lg text-gray-600">Discover upcoming competitions, past results, and preparation resources.</p>
//                 </div>

//                 {/* Grid for the three cards */}
//                 <div className="mt-16 grid gap-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
//                     {/* Box 1: Upcoming Event */}
//                     {isLoading ? (<div className="text-center p-6 bg-white rounded-lg shadow-md">Loading...</div>) 
//                      : upcomingEvent ? (<EventCard event={upcomingEvent} type="upcoming" />) 
//                      : (<div className="text-center p-6 bg-white rounded-lg shadow-md flex items-center justify-center">No upcoming event scheduled.</div>)
//                     }

//                     {/* Box 2: Past Event */}
//                     {isLoading ? (<div className="text-center p-6 bg-white rounded-lg shadow-md">Loading...</div>) 
//                      : pastEvent ? (<EventCard event={pastEvent} type="past" />) 
//                      : (<div className="text-center p-6 bg-white rounded-lg shadow-md flex items-center justify-center">No past events found.</div>)
//                     }

//                     {/* Box 3: Static Resources Card */}
//                     <div className="flex flex-col rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 ease-in-out overflow-hidden group">
                        
//                         {/* 3. USE THE IMAGECONTAINER FOR THE STATIC CARD */}
//                         <ImageContainer 
//                             src="/images/olympiad1.jpg" // A generic image for resources
//                             alt="Students studying mathematics"
//                         />

//                         <div className="flex-1 bg-white p-6 flex flex-col justify-between">
//                             <div className="flex-1">
//                                 <p className="text-sm font-medium text-green-600">Preparation & Archives</p>
//                                 <div onClick={handleNavigateToOlympiadPage} className="block mt-2 text-left cursor-pointer">
//                                     <p className="text-xl font-semibold text-gray-900 group-hover:text-green-700 transition-colors">Preparation Resources</p>
//                                     <p className="mt-3 text-base text-gray-600">Access past papers, practice problems, and recommended materials to prepare for the Olympiad.</p>
//                                 </div>
//                             </div>
//                             <div className="mt-4 flex items-center text-sm text-gray-500">
//                                 <BookOpenIcon className="w-4 h-4 mr-1.5" />
//                                 <span>Past Papers & Study Guides</span>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* "See All Olympiads" button */}
//                 <div className="text-center mt-16">
//                     <PrimaryButton onClick={handleNavigateToOlympiadPage}>
//                         Go to Full Olympiad Page <ArrowRightIcon />
//                     </PrimaryButton>
//                 </div>
//             </div>
//         </section>
//     );
// };

// export default OlympiadSection;


import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import PrimaryButton from '../common/PrimaryButton';
import { ArrowRightIcon } from '../common/icons/ArrowRightIcon';
import { CalendarIcon } from '../common/icons/CalendarIcon';
import { LocationIcon } from '../common/icons/LocationIcon';
import { BookOpenIcon } from '../common/icons/BookOpenIcon';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../utils/constants';
import ImageContainer from '../common/ImageContainer';

const CYCLE_LABEL = {
  upcoming: 'Upcoming Edition',
  registration_open: 'Registration Open',
  in_progress: 'In Progress',
  completed: 'Completed',
  archived: 'Archived',
};

const OlympiadSection = () => {
  const navigate = useNavigate();

  const [upcomingEvent, setUpcomingEvent] = useState(null);
  const [pastEvent, setPastEvent] = useState(null);
  const [activeCycle, setActiveCycle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [evRes, manRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/olympiad/events`).catch(() => ({ data: { data: [] } })),
          fetch('/olympiad-data/manifest.json', { cache: 'no-cache' })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ]);

        const allEvents = Array.isArray(evRes.data) ? evRes.data : (evRes.data?.data || []);
        const now = new Date();
        const upcoming = allEvents.filter((ev) => new Date(ev.event_date) >= now);
        const past = allEvents.filter((ev) => new Date(ev.event_date) < now);

        if (upcoming.length > 0) {
          setUpcomingEvent(upcoming.sort((a, b) => new Date(a.event_date) - new Date(b.event_date))[0]);
        }
        if (past.length > 0) {
          setPastEvent(past.sort((a, b) => new Date(b.event_date) - new Date(a.event_date) || b.id - a.id)[0]);
        }
        if (manRes?.years?.length) {
          const active = manRes.years.find((y) => y.year === manRes.activeYear) || manRes.years[0];
          setActiveCycle(active);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const EventCard = ({ event, type }) => {
    const isUpcoming = type === 'upcoming';
    const targetUrl =
      event.results_link || event.resultsLink ||
      (isUpcoming ? (event.registration_link || event.registrationLink || '/olympiad/events') : '/olympiad/events');

    const handleCardClick = () => {
      if (/^https?:\/\//i.test(targetUrl)) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        navigate(targetUrl);
      }
    };

    return (
      <article
        onClick={handleCardClick}
        className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group cursor-pointer"
      >
        {event.image_url ? (
          <ImageContainer
            src={`${STATIC_ASSETS_BASE_URL}${event.image_url}`}
            alt={`Olympiad event: ${event.title}`}
          />
        ) : (
          <div className="aspect-video w-full bg-gradient-to-br from-[#061528] via-enmo-navy to-enmo-blue p-6 flex flex-col justify-between text-white relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-enmo-gold/25 text-amber-300 border border-amber-300/30">
                {event.type || (isUpcoming ? 'Upcoming' : 'Latest Update')}
              </span>
              <CalendarIcon className="w-6 h-6 text-white/40" />
            </div>
            <p className="text-lg font-extrabold leading-snug line-clamp-2 drop-shadow">
              {event.title}
            </p>
            <div className="absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-white/5 pointer-events-none" />
          </div>
        )}

        <div className="flex-1 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className={`text-xs font-bold uppercase tracking-wider ${isUpcoming ? 'text-enmo-blue' : 'text-purple-700'}`}>
              {isUpcoming ? 'Next Upcoming Event' : 'Most Recent Update'}
            </p>
            <h3 className="text-lg font-bold text-enmo-navy group-hover:text-enmo-blue transition-colors line-clamp-2">
              {event.title}
            </h3>
            <div
              className="text-sm text-slate-600 line-clamp-3 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: event.description || '' }}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                {new Date(event.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
              </span>
              {event.location && (
                <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
                  <LocationIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{event.location}</span>
                </span>
              )}
            </div>
            <span className="font-bold text-enmo-blue">View &rarr;</span>
          </div>
        </div>
      </article>
    );
  };

  const ActiveCycleCard = () => {
    const isRegOpen = activeCycle?.status === 'registration_open';
    return (
      <article
        onClick={() => navigate(isRegOpen ? '/olympiad/student/register' : '/olympiad/student/login')}
        className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group cursor-pointer"
      >
        <div className="aspect-video w-full bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] p-6 flex flex-col justify-between text-white relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-enmo-gold text-enmo-navy">
              {CYCLE_LABEL[activeCycle?.status] || 'ENMO Portal'}
            </span>
            <span className="font-enmo-mono text-sm font-bold text-amber-300">
              {activeCycle?.year || ''}
            </span>
          </div>
          <p className="text-lg font-extrabold leading-snug line-clamp-2">
            {activeCycle?.title || 'Ethiopian National Mathematics Olympiad'}
          </p>
          <div className="absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-amber-400/10 pointer-events-none" />
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">
              Active National Cycle
            </p>
            <h3 className="text-lg font-bold text-enmo-navy group-hover:text-enmo-blue transition-colors">
              {isRegOpen ? 'Student Registration Is Open' : 'Check Results & Certificates'}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isRegOpen
                ? 'Enroll online with your school and nearest partner university center to receive your unique Exam ID.'
                : 'Sign in with your Exam ID to check round scores, qualification status, and downloadable QR certificates.'}
            </p>
            {(activeCycle?.registration_opens_at || activeCycle?.registration_closes_at) && (
              <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                {activeCycle.registration_opens_at && (
                  <span>
                    <strong className="text-enmo-navy">Opens:</strong>{' '}
                    {new Date(activeCycle.registration_opens_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </span>
                )}
                {activeCycle.registration_closes_at && (
                  <span>
                    <strong className="text-enmo-navy">Closes:</strong>{' '}
                    {new Date(activeCycle.registration_closes_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-enmo-blue">
            <span>{isRegOpen ? 'Register Now' : 'Go to Student Portal'}</span>
            <span>&rarr;</span>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="olympiad-section" className="bg-slate-50 py-20 sm:py-24 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">
            Youth Excellence Program
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy">
            National Mathematics Olympiad
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Discover active competitions, official results, and free preparation resources nationwide.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3 items-stretch">
          {/* Card 1: Next Upcoming Event OR Live Active Cycle Dates */}
          {isLoading ? (
            <div className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
          ) : upcomingEvent ? (
            <EventCard event={upcomingEvent} type="upcoming" />
          ) : (
            <ActiveCycleCard />
          )}

          {/* Card 2: Most Recent Update / Past Event */}
          {isLoading ? (
            <div className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
          ) : pastEvent ? (
            <EventCard event={pastEvent} type="past" />
          ) : (
            <article
              onClick={() => navigate('/olympiad/top-scorers')}
              className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all p-8 items-center justify-center text-center gap-2 cursor-pointer"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-purple-700">Official Rankings</p>
              <h3 className="text-lg font-bold text-enmo-navy">View Top Scorers &amp; Winners</h3>
              <p className="text-sm text-slate-600">Browse published national, university center, and regional leaderboards.</p>
            </article>
          )}

          {/* Card 3: Free Preparation Resources */}
          <article
            onClick={() => navigate('/olympiad/resources')}
            className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group cursor-pointer"
          >
            <ImageContainer
              src="/images/olympiad1.jpg"
              alt="Students preparing for the National Mathematics Olympiad"
            />
            <div className="flex-1 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Free Preparation Library
                </p>
                <h3 className="text-lg font-bold text-enmo-navy group-hover:text-emerald-700 transition-colors">
                  Preparation Resources
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Download free past papers, practice problem sets, syllabi, and recommended study guides.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpenIcon className="w-4 h-4 text-emerald-600" />
                  Past Papers &amp; Study Guides
                </span>
                <span className="font-bold text-emerald-700">Browse &rarr;</span>
              </div>
            </div>
          </article>
        </div>

        <div className="text-center mt-14 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton onClick={() => navigate('/olympiad')}>
            Go to Full Olympiad Hub <ArrowRightIcon />
          </PrimaryButton>
          <button
            type="button"
            onClick={() => navigate('/olympiad/top-scorers')}
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-lg border border-enmo-border bg-white text-enmo-navy font-semibold text-sm hover:bg-slate-100 transition"
          >
            View Top Scorers
          </button>
        </div>
      </div>
    </section>
  );
};

export default OlympiadSection;