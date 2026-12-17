// // src/components/common/ConferenceCard.js
// import React from 'react';
// import { formatBilingualTime, formatCleanDate } from '../../utils/ethiopianTimeHelper';
// import { 
//   MapPin, 
//   Calendar, 
//   ArrowRight, 
//   Award, 
//   Mic, 
//   BookOpen, 
//   Wrench, 
//   Globe, 
//   Clock 
// } from 'lucide-react';
// import { STATIC_ASSETS_BASE_URL } from '../../utils/constants';

// // Professional styling configuration per event type
// const EVENT_TYPE_THEME = {
//   annual_conference: {
//     label: 'Annual Conference',
//     badge: 'bg-blue-600 text-white border-blue-500 shadow-blue-500/20',
//     dotColor: 'bg-amber-300',
//     icon: <Award size={13} className="text-amber-200" />,
//     accentBorder: 'group-hover:border-blue-500/50'
//   },
//   public_lecture: {
//     label: 'Public Lecture',
//     badge: 'bg-purple-600 text-white border-purple-500 shadow-purple-500/20',
//     dotColor: 'bg-purple-200',
//     icon: <Mic size={13} className="text-purple-100" />,
//     accentBorder: 'group-hover:border-purple-500/50'
//   },
//   seminar: {
//     label: 'Research Seminar',
//     badge: 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/20',
//     dotColor: 'bg-emerald-200',
//     icon: <BookOpen size={13} className="text-emerald-100" />,
//     accentBorder: 'group-hover:border-emerald-500/50'
//   },
//   workshop: {
//     label: 'Interactive Workshop',
//     badge: 'bg-amber-600 text-white border-amber-500 shadow-amber-500/20',
//     dotColor: 'bg-amber-100',
//     icon: <Wrench size={13} className="text-amber-100" />,
//     accentBorder: 'group-hover:border-amber-500/50'
//   },
//   symposium: {
//     label: 'Academic Symposium',
//     badge: 'bg-teal-600 text-white border-teal-500 shadow-teal-500/20',
//     dotColor: 'bg-teal-200',
//     icon: <Globe size={13} className="text-teal-100" />,
//     accentBorder: 'group-hover:border-teal-500/50'
//   }
// };

// const cleanText = (str) => (str ? str.replace(/<[^>]*>?/gm, '').trim() : '');

// const ConferenceCard = ({ conference, onViewDetails }) => {
//   const rawType = conference.event_type || 'annual_conference';
//   const theme = EVENT_TYPE_THEME[rawType] || EVENT_TYPE_THEME.annual_conference;

//   // 🌟 1. USE THE ETHIOPIAN TIME HELPERS (FIXES THE TIME SHIFT) 🌟
//   const rawDate = conference.date || conference.start_date;
//   const formattedDate = formatCleanDate(rawDate);
//   const formattedTime = formatBilingualTime(rawDate); // e.g. "03:00 PM (9:00 ከሰዓት)"

//   const imageUrl = conference.images?.length > 0 
//     ? `${STATIC_ASSETS_BASE_URL}${conference.images[0].image_url}` 
//     : null;

//   const rawTitle = conference.title || 'Untitled Gathering';
//   const cleanTitle = cleanText(rawTitle);
//   const cleanDesc = cleanText(conference.description || '');

//   return (
//     <article 
//       onClick={onViewDetails}
//       className={`group bg-white rounded-[2rem] border border-slate-200/95 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer relative font-sans ${theme.accentBorder}`}
//     >
//       {/* 🌟 1. HERO COVER CONTAINER */}
//       <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
        
//         {/* Floating Category Pill */}
//         <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5">
//           <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-md backdrop-blur-md ${theme.badge}`}>
//             <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor} animate-pulse`} />
//             {theme.icon}
//             <span>{theme.label}</span>
//           </span>
//         </div>

//         {/* Live Status Indicator */}
//         <div className="absolute top-4 right-4 z-20">
//           <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900/80 text-amber-300 shadow-md border border-white/15 backdrop-blur-md">
//             Upcoming
//           </span>
//         </div>

//         {imageUrl ? (
//           <>
//             <img 
//               src={imageUrl} 
//               alt={cleanTitle} 
//               className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
//             />
//             <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
//           </>
//         ) : (
//           /* Prestigious Mathematical Canvas when no image is uploaded */
//           <div className="w-full h-full relative flex flex-col justify-between p-6 bg-gradient-to-br from-slate-900 via-[#0d233f] to-slate-950 text-white overflow-hidden">
//             <div className="absolute -right-2 -bottom-6 opacity-15 select-none pointer-events-none font-serif text-[120px] font-black leading-none text-white">
//               ∫dx
//             </div>
//             <div className="absolute left-6 top-10 opacity-10 select-none pointer-events-none font-serif text-[80px] font-black leading-none text-white">
//               ∑
//             </div>

//             <div 
//               className="absolute inset-0 opacity-[0.05] pointer-events-none" 
//               style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '16px 16px' }} 
//             />

//             <div className="relative z-10 pt-6">
//               <span className="text-[8px] font-black uppercase tracking-[0.25em] text-blue-300/80 block">
//                 Ethiopian Mathematical Professionals Association
//               </span>
//             </div>

//             <div className="relative z-10 border-l-2 border-amber-400 pl-3 my-auto">
//               <p className="text-xs font-serif italic text-amber-200 font-bold">
//                 EMPA Scientific Gathering
//               </p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* 🌟 2. CARD CONTENT BODY */}
//       <div className="p-6 sm:p-7 flex flex-col flex-grow justify-between space-y-4">
//         <div className="space-y-3">
          
//           {/* Main Title */}
//           <h3 
//             className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug tracking-tight"
//             title={cleanTitle}
//           >
//             {cleanTitle}
//           </h3>

//           {/* Location & Time Structured Capsule */}
//           <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100/80 space-y-2 text-xs text-slate-600 font-sans">
//             <p className="flex items-center gap-2 font-semibold text-slate-800">
//               <Calendar size={13} className="text-blue-600 shrink-0" />
//               <span>{formattedDate}</span>
//             </p>

//             {/* 🌟 DISPLAYS CLEAN BILINGUAL ETHIOPIAN TIME (NO MORE WRONG EAT HOURS) 🌟 */}
//             {formattedTime && (
//               <p className="flex items-center gap-2 font-medium text-slate-700">
//                 <Clock size={13} className="text-blue-500 shrink-0" />
//                 <span>{formattedTime}</span>
//               </p>
//             )}

//             <p className="flex items-center gap-2">
//               <MapPin size={13} className="text-rose-500 shrink-0" />
//               <span className="line-clamp-1 font-medium text-slate-600">
//                 {conference.location || conference.venue || 'Addis Ababa, Ethiopia'}
//               </span>
//             </p>
//           </div>

//           {/* Description Excerpt */}
//           {cleanDesc && (
//             <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed pt-0.5">
//               {cleanDesc}
//             </p>
//           )}
//         </div>

//         {/* 🌟 3. BOTTOM CTA BUTTON */}
//         <div className="pt-3 border-t border-slate-100 mt-auto">
//           <div className="w-full py-2.5 px-4 rounded-xl bg-slate-50 group-hover:bg-blue-600 text-slate-800 group-hover:text-white font-black text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-between border border-slate-200/80 group-hover:border-blue-600 shadow-sm">
//             <span>Explore Event & Schedule</span>
//             <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
//           </div>
//         </div>

//       </div>
//     </article>
//   );
// };

// export const ConferenceCardSkeleton = () => (
//   <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden flex flex-col h-full animate-pulse shadow-sm font-sans">
//     <div className="aspect-[16/10] w-full bg-slate-200" />
//     <div className="p-7 flex flex-col flex-grow justify-between space-y-5">
//       <div className="space-y-3.5">
//         <div className="h-6 bg-slate-200 rounded-xl w-3/4" />
//         <div className="h-16 bg-slate-200 rounded-2xl w-full" />
//         <div className="h-4 bg-slate-200 rounded-xl w-4/5" />
//       </div>
//       <div className="pt-4 border-t border-slate-100">
//         <div className="h-11 bg-slate-200 rounded-2xl w-full" />
//       </div>
//     </div>
//   </div>
// );

// export default ConferenceCard;









// // src/components/common/ConferenceCard.js
// import React from 'react';
// import { formatBilingualTime, formatCleanDate } from '../../utils/ethiopianTimeHelper';
// import { 
//   MapPin, 
//   Calendar, 
//   ArrowRight, 
//   Award, 
//   Mic, 
//   BookOpen, 
//   Wrench, 
//   Globe, 
//   Clock 
// } from 'lucide-react';
// import { STATIC_ASSETS_BASE_URL } from '../../utils/constants';

// // Professional styling configuration per event type
// const EVENT_TYPE_THEME = {
//   annual_conference: {
//     label: 'Annual Conference',
//     badge: 'bg-blue-600 text-white border-blue-500 shadow-blue-500/20',
//     dotColor: 'bg-amber-300',
//     icon: <Award size={13} className="text-amber-200" />,
//     accentBorder: 'group-hover:border-blue-500/50'
//   },
//   public_lecture: {
//     label: 'Public Lecture',
//     badge: 'bg-purple-600 text-white border-purple-500 shadow-purple-500/20',
//     dotColor: 'bg-purple-200',
//     icon: <Mic size={13} className="text-purple-100" />,
//     accentBorder: 'group-hover:border-purple-500/50'
//   },
//   seminar: {
//     label: 'Research Seminar',
//     badge: 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/20',
//     dotColor: 'bg-emerald-200',
//     icon: <BookOpen size={13} className="text-emerald-100" />,
//     accentBorder: 'group-hover:border-emerald-500/50'
//   },
//   workshop: {
//     label: 'Interactive Workshop',
//     badge: 'bg-amber-600 text-white border-amber-500 shadow-amber-500/20',
//     dotColor: 'bg-amber-100',
//     icon: <Wrench size={13} className="text-amber-100" />,
//     accentBorder: 'group-hover:border-amber-500/50'
//   },
//   symposium: {
//     label: 'Academic Symposium',
//     badge: 'bg-teal-600 text-white border-teal-500 shadow-teal-500/20',
//     dotColor: 'bg-teal-200',
//     icon: <Globe size={13} className="text-teal-100" />,
//     accentBorder: 'group-hover:border-teal-500/50'
//   }
// };

// const cleanText = (str) => (str ? str.replace(/<[^>]*>?/gm, '').trim() : '');

// const ConferenceCard = ({ conference, onViewDetails }) => {
//   const rawType = conference.event_type || 'annual_conference';
//   const theme = EVENT_TYPE_THEME[rawType] || EVENT_TYPE_THEME.annual_conference;

//   // 🌟 DYNAMIC STATUS CALCULATOR 🌟
//   const now = new Date();
//   now.setHours(0, 0, 0, 0);

//   const startDateObj = new Date(conference.date || conference.start_date);
//   const endDateObj = new Date(conference.end_date || conference.date || conference.start_date);

//   let statusLabel = 'Upcoming';
//   let statusBadgeStyle = 'bg-slate-900/85 text-amber-300 border-white/15';

//   if (!isNaN(startDateObj.getTime()) && !isNaN(endDateObj.getTime())) {
//     startDateObj.setHours(0, 0, 0, 0);
//     endDateObj.setHours(23, 59, 59, 999);

//     if (now > endDateObj) {
//       statusLabel = 'Past Event';
//       statusBadgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';
//     } else if (now >= startDateObj && now <= endDateObj) {
//       statusLabel = 'Ongoing Now';
//       statusBadgeStyle = 'bg-emerald-600 text-white border-emerald-400 animate-pulse';
//     } else {
//       statusLabel = 'Upcoming';
//       statusBadgeStyle = 'bg-slate-900/85 text-amber-300 border-white/15';
//     }
//   }

//   // Bilingual Ethiopian Time formatting
//   const rawDate = conference.date || conference.start_date;
//   const formattedDate = formatCleanDate(rawDate);
//   const formattedTime = formatBilingualTime(rawDate); // e.g. "03:00 PM (9:00 ከሰዓት)"

//   const imageUrl = conference.images?.length > 0 
//     ? `${STATIC_ASSETS_BASE_URL}${conference.images[0].image_url}` 
//     : null;

//   const rawTitle = conference.title || 'Untitled Gathering';
//   const cleanTitle = cleanText(rawTitle);
//   const cleanDesc = cleanText(conference.description || '');

//   return (
//     <article 
//       onClick={onViewDetails}
//       className={`group bg-white rounded-[2rem] border border-slate-200/95 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer relative font-sans ${theme.accentBorder}`}
//     >
//       {/* 🌟 1. HERO COVER CONTAINER */}
//       <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
        
//         {/* Floating Category Pill */}
//         <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5">
//           <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-md backdrop-blur-md ${theme.badge}`}>
//             <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor} animate-pulse`} />
//             {theme.icon}
//             <span>{theme.label}</span>
//           </span>
//         </div>

//         {/* 🌟 DYNAMIC STATUS INDICATOR (Top Right) */}
//         <div className="absolute top-4 right-4 z-20">
//           <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md border backdrop-blur-md ${statusBadgeStyle}`}>
//             {statusLabel}
//           </span>
//         </div>

//         {imageUrl ? (
//           <>
//             <img 
//               src={imageUrl} 
//               alt={cleanTitle} 
//               className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
//             />
//             <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
//           </>
//         ) : (
//           /* Prestigious Mathematical Canvas when no image is uploaded */
//           <div className="w-full h-full relative flex flex-col justify-between p-6 bg-gradient-to-br from-slate-900 via-[#0d233f] to-slate-950 text-white overflow-hidden">
//             <div className="absolute -right-2 -bottom-6 opacity-15 select-none pointer-events-none font-serif text-[120px] font-black leading-none text-white">
//               ∫dx
//             </div>
//             <div className="absolute left-6 top-10 opacity-10 select-none pointer-events-none font-serif text-[80px] font-black leading-none text-white">
//               ∑
//             </div>

//             <div 
//               className="absolute inset-0 opacity-[0.05] pointer-events-none" 
//               style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '16px 16px' }} 
//             />

//             <div className="relative z-10 pt-6">
//               <span className="text-[8px] font-black uppercase tracking-[0.25em] text-blue-300/80 block">
//                 Ethiopian Mathematics Professionals Association
//               </span>
//             </div>

//             <div className="relative z-10 border-l-2 border-amber-400 pl-3 my-auto">
//               <p className="text-xs font-serif italic text-amber-200 font-bold">
//                 EMPA Scientific Gathering
//               </p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* 🌟 2. CARD CONTENT BODY */}
//       <div className="p-6 sm:p-7 flex flex-col flex-grow justify-between space-y-4">
//         <div className="space-y-3">
          
//           {/* Main Title */}
//           <h3 
//             className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug tracking-tight"
//             title={cleanTitle}
//           >
//             {cleanTitle}
//           </h3>

//           {/* Location & Time Structured Capsule */}
//           <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100/80 space-y-2 text-xs text-slate-600 font-sans">
//             <p className="flex items-center gap-2 font-semibold text-slate-800">
//               <Calendar size={13} className="text-blue-600 shrink-0" />
//               <span>{formattedDate}</span>
//             </p>

//             {formattedTime && (
//               <p className="flex items-center gap-2 font-medium text-slate-700">
//                 <Clock size={13} className="text-blue-500 shrink-0" />
//                 <span>{formattedTime}</span>
//               </p>
//             )}

//             <p className="flex items-center gap-2">
//               <MapPin size={13} className="text-rose-500 shrink-0" />
//               <span className="line-clamp-1 font-medium text-slate-600">
//                 {conference.location || conference.venue || 'Addis Ababa, Ethiopia'}
//               </span>
//             </p>
//           </div>

//           {/* Description Excerpt */}
//           {cleanDesc && (
//             <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed pt-0.5">
//               {cleanDesc}
//             </p>
//           )}
//         </div>

//         {/* 🌟 3. BOTTOM CTA BUTTON */}
//         <div className="pt-3 border-t border-slate-100 mt-auto">
//           <div className="w-full py-2.5 px-4 rounded-xl bg-slate-50 group-hover:bg-blue-600 text-slate-800 group-hover:text-white font-black text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-between border border-slate-200/80 group-hover:border-blue-600 shadow-sm">
//             <span>Explore Event & Schedule</span>
//             <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
//           </div>
//         </div>

//       </div>
//     </article>
//   );
// };

// export const ConferenceCardSkeleton = () => (
//   <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden flex flex-col h-full animate-pulse shadow-sm font-sans">
//     <div className="aspect-[16/10] w-full bg-slate-200" />
//     <div className="p-7 flex flex-col flex-grow justify-between space-y-5">
//       <div className="space-y-3.5">
//         <div className="h-6 bg-slate-200 rounded-xl w-3/4" />
//         <div className="h-16 bg-slate-200 rounded-2xl w-full" />
//         <div className="h-4 bg-slate-200 rounded-xl w-4/5" />
//       </div>
//       <div className="pt-4 border-t border-slate-100">
//         <div className="h-11 bg-slate-200 rounded-2xl w-full" />
//       </div>
//     </div>
//   </div>
// );

// export default ConferenceCard;





// src/components/common/ConferenceCard.js
import React, { useState } from 'react';
import { formatBilingualTime, formatCleanDate } from '../../utils/ethiopianTimeHelper';
import { 
  MapPin, 
  Calendar, 
  ArrowRight, 
  Award, 
  Mic, 
  BookOpen, 
  Wrench, 
  Globe, 
  Clock 
} from 'lucide-react';
import { resolveAssetUrl, truncateHTML } from '../../utils/constants';

// Professional styling configuration per event type
const EVENT_TYPE_THEME = {
  annual_conference: {
    label: 'Annual Conference',
    badge: 'bg-blue-600 text-white border-blue-500 shadow-blue-500/20',
    dotColor: 'bg-amber-300',
    icon: <Award size={13} className="text-amber-200" />,
    accentBorder: 'group-hover:border-blue-500/50'
  },
  public_lecture: {
    label: 'Public Lecture',
    badge: 'bg-purple-600 text-white border-purple-500 shadow-purple-500/20',
    dotColor: 'bg-purple-200',
    icon: <Mic size={13} className="text-purple-100" />,
    accentBorder: 'group-hover:border-purple-500/50'
  },
  seminar: {
    label: 'Research Seminar',
    badge: 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/20',
    dotColor: 'bg-emerald-200',
    icon: <BookOpen size={13} className="text-emerald-100" />,
    accentBorder: 'group-hover:border-emerald-500/50'
  },
  workshop: {
    label: 'Interactive Workshop',
    badge: 'bg-amber-600 text-white border-amber-500 shadow-amber-500/20',
    dotColor: 'bg-amber-100',
    icon: <Wrench size={13} className="text-amber-100" />,
    accentBorder: 'group-hover:border-amber-500/50'
  },
  symposium: {
    label: 'Academic Symposium',
    badge: 'bg-teal-600 text-white border-teal-500 shadow-teal-500/20',
    dotColor: 'bg-teal-200',
    icon: <Globe size={13} className="text-teal-100" />,
    accentBorder: 'group-hover:border-teal-500/50'
  }
};

// Strips both raw tags and escaped HTML entities (&lt;p&gt;)
const cleanText = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&lt;[^&]*&gt;/gi, ' ')
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
};

const ConferenceCard = ({ conference, onViewDetails }) => {
  const [imageError, setImageError] = useState(false);
  const rawType = conference.event_type || 'annual_conference';
  const theme = EVENT_TYPE_THEME[rawType] || EVENT_TYPE_THEME.annual_conference;

  // 🌟 DYNAMIC STATUS CALCULATOR
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const startDateObj = new Date(conference.date || conference.start_date);
  const endDateObj = new Date(conference.end_date || conference.date || conference.start_date);

  let statusLabel = 'Upcoming';
  let statusBadgeStyle = 'bg-slate-900/85 text-amber-300 border-white/15';

  if (!isNaN(startDateObj.getTime()) && !isNaN(endDateObj.getTime())) {
    startDateObj.setHours(0, 0, 0, 0);
    endDateObj.setHours(23, 59, 59, 999);

    if (now > endDateObj) {
      statusLabel = 'Past Event';
      statusBadgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';
    } else if (now >= startDateObj && now <= endDateObj) {
      statusLabel = 'Ongoing Now';
      statusBadgeStyle = 'bg-emerald-600 text-white border-emerald-400 animate-pulse';
    } else {
      statusLabel = 'Upcoming';
      statusBadgeStyle = 'bg-slate-900/85 text-amber-300 border-white/15';
    }
  }

  // Bilingual Ethiopian Time formatting
  const rawDate = conference.date || conference.start_date;
  const formattedDate = formatCleanDate(rawDate);
  const formattedTime = formatBilingualTime(rawDate);

  // 🌟 ROBUST IMAGE RESOLVER (Checks images array, image_url, and banner_image_url)
  const rawImagePath = 
    conference.image_url || 
    conference.banner_image_url || 
    (conference.images?.length > 0 ? conference.images[0].image_url : null);

  const imageUrl = rawImagePath ? resolveAssetUrl(rawImagePath) : null;

  const rawTitle = conference.title || 'Untitled Gathering';
  const cleanTitle = cleanText(rawTitle);
  const cleanDesc = truncateHTML(conference.description || '', 130);

  return (
    <article 
      onClick={onViewDetails}
      className={`group bg-white rounded-[2rem] border border-slate-200/95 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer relative font-sans ${theme.accentBorder}`}
    >
      {/* 🌟 1. HERO COVER CONTAINER */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
        
        {/* Floating Category Pill */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-md backdrop-blur-md ${theme.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor} animate-pulse`} />
            {theme.icon}
            <span>{theme.label}</span>
          </span>
        </div>

        {/* Dynamic Status Indicator */}
        <div className="absolute top-4 right-4 z-20">
          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md border backdrop-blur-md ${statusBadgeStyle}`}>
            {statusLabel}
          </span>
        </div>

        {imageUrl && !imageError ? (
          <>
            <img 
              src={imageUrl} 
              alt={cleanTitle} 
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
          </>
        ) : (
          /* Prestigious Mathematical Canvas when no image is uploaded */
          <div className="w-full h-full relative flex flex-col justify-between p-6 bg-gradient-to-br from-slate-900 via-[#0d233f] to-slate-950 text-white overflow-hidden">
            <div className="absolute -right-2 -bottom-6 opacity-15 select-none pointer-events-none font-serif text-[120px] font-black leading-none text-white">
              ∫dx
            </div>
            <div className="absolute left-6 top-10 opacity-10 select-none pointer-events-none font-serif text-[80px] font-black leading-none text-white">
              ∑
            </div>

            <div 
              className="absolute inset-0 opacity-[0.05] pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '16px 16px' }} 
            />

            <div className="relative z-10 pt-6">
              <span className="text-[8px] font-black uppercase tracking-[0.25em] text-blue-300/80 block">
                Ethiopian Mathematics Professionals Association
              </span>
            </div>

            <div className="relative z-10 border-l-2 border-amber-400 pl-3 my-auto">
              <p className="text-xs font-serif italic text-amber-200 font-bold">
                EMPA Scientific Gathering
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 🌟 2. CARD CONTENT BODY */}
      <div className="p-6 sm:p-7 flex flex-col flex-grow justify-between space-y-4">
        <div className="space-y-3">
          
          {/* Main Title */}
          <h3 
            className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug tracking-tight"
            title={cleanTitle}
          >
            {cleanTitle}
          </h3>

          {/* Location & Time Structured Capsule */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100/80 space-y-2 text-xs text-slate-600 font-sans">
            <p className="flex items-center gap-2 font-semibold text-slate-800">
              <Calendar size={13} className="text-blue-600 shrink-0" />
              <span>{formattedDate}</span>
            </p>

            {formattedTime && (
              <p className="flex items-center gap-2 font-medium text-slate-700">
                <Clock size={13} className="text-blue-500 shrink-0" />
                <span>{formattedTime}</span>
              </p>
            )}

            <p className="flex items-center gap-2">
              <MapPin size={13} className="text-rose-500 shrink-0" />
              <span className="line-clamp-1 font-medium text-slate-600">
                {conference.location || conference.venue || 'Addis Ababa, Ethiopia'}
              </span>
            </p>
          </div>

          {/* Description Excerpt (Clean text, no &lt;p&gt;) */}
          {cleanDesc && (
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed pt-0.5">
              {cleanDesc}
            </p>
          )}
        </div>

        {/* 🌟 3. BOTTOM CTA BUTTON */}
        <div className="pt-3 border-t border-slate-100 mt-auto">
          <div className="w-full py-2.5 px-4 rounded-xl bg-slate-50 group-hover:bg-blue-600 text-slate-800 group-hover:text-white font-black text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-between border border-slate-200/80 group-hover:border-blue-600 shadow-sm">
            <span>Explore Event &amp; Schedule</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>
    </article>
  );
};

export const ConferenceCardSkeleton = () => (
  <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden flex flex-col h-full animate-pulse shadow-sm font-sans">
    <div className="aspect-[16/10] w-full bg-slate-200" />
    <div className="p-7 flex flex-col flex-grow justify-between space-y-5">
      <div className="space-y-3.5">
        <div className="h-6 bg-slate-200 rounded-xl w-3/4" />
        <div className="h-16 bg-slate-200 rounded-2xl w-full" />
        <div className="h-4 bg-slate-200 rounded-xl w-4/5" />
      </div>
      <div className="pt-4 border-t border-slate-100">
        <div className="h-11 bg-slate-200 rounded-2xl w-full" />
      </div>
    </div>
  </div>
);

export default ConferenceCard;