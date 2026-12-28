// // src/components/pages/conferences/ConferenceScheduleView.js
// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import {
//   Calendar,
//   MapPin,
//   Clock,
//   User,
//   Search,
//   ChevronDown,
//   CalendarPlus,
//   Quote,
//   ChevronLeft,
//   ChevronRight,
//   Printer,
//   BookOpen,
//   Sparkles,
//   Layers,
//   Bell,
//   ArrowUpRight,
//   Library,
//   Building2
// } from 'lucide-react';
// import { API_BASE_URL } from '../../../utils/constants';
// import LatexRenderer from '../../common/LatexRenderer';
// import CitationModal from './common/CitationModal';
// import { formatBilingualTime } from '../../../utils/ethiopianTimeHelper';

// const cleanHtml = (text) => (text ? text.replace(/<[^>]*>?/gm, '').trim() : '');

// const cleanRoleSuffix = (name) => {
//   if (!name) return '';
//   return name
//     .replace(/\(.*?\)/g, '')
//     .replace(/\b(Scientific Program Committee Chair|Program Committee Chair|Committee Chair|Program Chair|President|EMPA)\b/gi, '')
//     .replace(/\s+/g, ' ')
//     .trim();
// };

// // Cross-browser safe date parser (prevents Invalid Date on Safari/iOS)
// const safeParseDate = (val) => {
//   if (!val || (typeof val !== 'string' && !(val instanceof Date))) return null;
//   if (typeof val === 'string' && val.startsWith('0000')) return null;
//   const normalized = typeof val === 'string' ? val.trim().replace(' ', 'T') : val;
//   const d = new Date(normalized);
//   if (isNaN(d.getTime()) || d.getFullYear() < 1978) return null;
//   return d;
// };

// // Safe formatter for **bold** and *italic* text in welcome letters (zero XSS risk)
// const renderFormattedMessage = (text) => {
//   if (!text) return null;
//   const parts = String(text).split(/(\*\*.*?\*\*|\*[^*]+\*)/g);
//   return parts.map((part, idx) => {
//     if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
//       return (
//         <strong key={idx} className="font-bold text-[#081529]">
//           {part.slice(2, -2)}
//         </strong>
//       );
//     }
//     if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
//       return (
//         <em key={idx} className="italic">
//           {part.slice(1, -1)}
//         </em>
//       );
//     }
//     return <React.Fragment key={idx}>{part}</React.Fragment>;
//   });
// };

// const ConferenceScheduleView = ({ conferenceId, onBack }) => {
//   const navigate = useNavigate();

//   const [activeConferences, setActiveConferences] = useState([]);
//   const [pastConferences, setPastConferences] = useState([]);
//   const [selectedConfId, setSelectedConfId] = useState('');
//   const [schedule, setSchedule] = useState([]);
//   const [conferenceInfo, setConferenceInfo] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [isPrinting, setIsPrinting] = useState(false);
//   const [search, setSearch] = useState('');
//   const [archiveSearch, setArchiveSearch] = useState('');
//   const [selectedTrack, setSelectedTrack] = useState('all');
//   const [expandedPaperId, setExpandedPaperId] = useState(null);
//   const [citingPaper, setCitingPaper] = useState(null);
//   const [hostLogoFailed, setHostLogoFailed] = useState(false);

//   const [currentPage, setCurrentPage] = useState(1);
//   const itemsPerPage = 8;

//   const openPastConferenceResource = (confObj) => {
//     if (!confObj) return;

//     const directUrl = confObj.proceedings_pdf_url || confObj.resource_url;
//     if (directUrl && /^https?:\/\//i.test(directUrl)) {
//       window.open(directUrl, '_blank', 'noopener,noreferrer');
//       return;
//     }
//     if (directUrl && directUrl.startsWith('/')) {
//       navigate(directUrl);
//       return;
//     }

//     const queryTerm = encodeURIComponent(confObj.acronym || confObj.title || '');
//     navigate(`/resources?conference=${confObj.id}&search=${queryTerm}`);
//   };

//   // 1. Fetch official conferences and classify into Current/Upcoming vs. Concluded
//   useEffect(() => {
//     const fetchOfficialConferences = async () => {
//       try {
//         const res = await axios.get(`${API_BASE_URL}/conference-papers/public/events`);
//         const allConfs = res.data.data || [];

//         const todayStart = new Date();
//         todayStart.setHours(0, 0, 0, 0);

//         const parseEndOfDay = (val) => {
//           const d = safeParseDate(val);
//           if (!d) return null;
//           d.setHours(23, 59, 59, 999);
//           return d;
//         };

//         const activeOrUpcoming = [];
//         const concluded = [];

//         allConfs.forEach((c) => {
//           const status = (c.status || '').toLowerCase().trim();
//           const isExplicitlyPast = ['completed', 'concluded', 'past', 'archived'].includes(status);

//           if (isExplicitlyPast) {
//             concluded.push(c);
//             return;
//           }

//           const candidateDates = [
//             c.end_date,
//             c.start_date,
//             c.conference_date,
//             c.event_date,
//             c.submission_end_date,
//             c.submission_start_date,
//             c.paper_submission_end,
//             c.paper_submission_start
//           ]
//             .map(parseEndOfDay)
//             .filter(Boolean);

//           const hasFutureOrCurrentDate =
//             candidateDates.length === 0 || candidateDates.some((d) => d >= todayStart);

//           if (hasFutureOrCurrentDate) {
//             activeOrUpcoming.push(c);
//           } else {
//             concluded.push(c);
//           }
//         });

//         activeOrUpcoming.sort((a, b) => {
//           const da = parseEndOfDay(a.start_date || a.conference_date || a.submission_start_date);
//           const db = parseEndOfDay(b.start_date || b.conference_date || b.submission_start_date);
//           if (!da && !db) return 0;
//           if (!da) return 1;
//           if (!db) return -1;
//           return da - db;
//         });

//         concluded.sort((a, b) => {
//           const da = parseEndOfDay(a.end_date || a.start_date || a.conference_date);
//           const db = parseEndOfDay(b.end_date || b.start_date || b.conference_date);
//           return (db ? db.getTime() : 0) - (da ? da.getTime() : 0);
//         });

//         setActiveConferences(activeOrUpcoming);
//         setPastConferences(concluded);

//         if (
//           conferenceId &&
//           activeOrUpcoming.some((c) => c.id?.toString() === conferenceId.toString())
//         ) {
//           setSelectedConfId(conferenceId.toString());
//         } else if (activeOrUpcoming.length > 0) {
//           setSelectedConfId(activeOrUpcoming[0].id.toString());
//         } else {
//           setSelectedConfId('');
//           setConferenceInfo(null);
//           setSchedule([]);
//           setLoading(false);
//         }
//       } catch (err) {
//         console.error('Failed to load official conferences:', err);
//         setLoading(false);
//       }
//     };
//     fetchOfficialConferences();
//   }, [conferenceId]);

//   // 2. Fetch Program Timetable ONLY for the selected active/upcoming conference
//   useEffect(() => {
//     const fetchProgramAndInfo = async () => {
//       if (!selectedConfId) {
//         setSchedule([]);
//         setConferenceInfo(null);
//         setLoading(false);
//         return;
//       }

//       setLoading(true);

//       const matched = activeConferences.find(
//         (c) => c.id?.toString() === selectedConfId.toString()
//       );
//       if (matched) setConferenceInfo(matched);

//       try {
//         const resProg = await axios.get(
//           `${API_BASE_URL}/conference-papers/public/program/${selectedConfId}`
//         );
//         setSchedule(resProg.data.data || []);
//         if (resProg.data.conference) {
//           setConferenceInfo(resProg.data.conference);
//         }
//       } catch (err) {
//         console.error('Failed to load schedule:', err);
//         setSchedule([]);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchProgramAndInfo();
//   }, [selectedConfId, activeConferences]);

//   const handleConferenceSelectChange = (value) => {
//     if (value.startsWith('past:')) {
//       const pastId = value.replace('past:', '');
//       const pastConf = pastConferences.find((c) => c.id?.toString() === pastId);
//       openPastConferenceResource(pastConf);
//       return;
//     }

//     setSelectedConfId(value);
//     setCurrentPage(1);
//     setSelectedTrack('all');
//   };

//   const generateGoogleCalendarUrl = (item) => {
//     const startTime = safeParseDate(item.session_time);
//     if (!startTime) return '#';
//     const endTime = new Date(startTime.getTime() + (item.duration_minutes || 45) * 60 * 1000);
//     const toGCalDate = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
//     const title = encodeURIComponent(`[EMPA] ${cleanHtml(item.title)}`);
//     const details = encodeURIComponent(
//       `Speaker/Presenter: ${item.presenter_name}\nAbstract:\n${cleanHtml(item.abstract || '')}`
//     );
//     const location = encodeURIComponent(item.room || 'Main Auditorium');
//     return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${toGCalDate(
//       startTime
//     )}/${toGCalDate(endTime)}&details=${details}&location=${location}`;
//   };

//   const filteredSchedule = schedule.filter((item) => {
//     const q = search.toLowerCase();
//     const matchesSearch =
//       cleanHtml(item.title).toLowerCase().includes(q) ||
//       (item.presenter_name && item.presenter_name.toLowerCase().includes(q)) ||
//       (item.authors_list && item.authors_list.toLowerCase().includes(q));
//     const matchesTrack =
//       selectedTrack === 'all' || (item.track_name || 'General') === selectedTrack;
//     return matchesSearch && matchesTrack;
//   });

//   const filteredPastConferences = pastConferences.filter((pc) => {
//     const q = archiveSearch.toLowerCase().trim();
//     if (!q) return true;
//     return (
//       (pc.title && pc.title.toLowerCase().includes(q)) ||
//       (pc.acronym && pc.acronym.toLowerCase().includes(q)) ||
//       (pc.theme && pc.theme.toLowerCase().includes(q)) ||
//       (pc.host_institution && pc.host_institution.toLowerCase().includes(q)) ||
//       (pc.location && pc.location.toLowerCase().includes(q))
//     );
//   });

//   const totalPages = Math.ceil(filteredSchedule.length / itemsPerPage) || 1;
//   const paginatedItems = filteredSchedule.slice(
//     (currentPage - 1) * itemsPerPage,
//     currentPage * itemsPerPage
//   );

//   const groupedByDate = paginatedItems.reduce((acc, curr) => {
//     const parsedDate = safeParseDate(curr.session_time);
//     const dateKey = parsedDate
//       ? parsedDate.toLocaleDateString('en-US', {
//           weekday: 'long',
//           month: 'long',
//           day: 'numeric',
//           year: 'numeric'
//         })
//       : 'Program Sessions';
//     if (!acc[dateKey]) acc[dateKey] = [];
//     acc[dateKey].push(curr);
//     return acc;
//   }, {});

//   const printGroupedByDate = filteredSchedule.reduce((acc, curr) => {
//     const parsedDate = safeParseDate(curr.session_time);
//     const dateKey = parsedDate
//       ? parsedDate.toLocaleDateString('en-US', {
//           weekday: 'long',
//           month: 'long',
//           day: 'numeric',
//           year: 'numeric'
//         })
//       : 'Program Sessions';
//     if (!acc[dateKey]) acc[dateKey] = [];
//     acc[dateKey].push(curr);
//     return acc;
//   }, {});

//   const tracks = ['all', ...new Set(schedule.map((s) => s.track_name || 'General').filter(Boolean))];

//   const rawConfTitle =
//     conferenceInfo?.title || 'Annual National Conference on Mathematical Sciences';
//   const confTitle = /^\d+$/.test(rawConfTitle.trim())
//     ? `The ${rawConfTitle} Annual National Conference on Mathematical Sciences`
//     : rawConfTitle;
//   const confAcronym = conferenceInfo?.acronym || 'EMPA-2026';
//   const confTheme =
//     conferenceInfo?.theme || 'Frontiers in Pure, Applied & Computational Mathematics';

//   // Clean Venue Resolution (Avoids "Wolkite, Ethiopia, Addis Ababa" duplication)
//   const rawVenue = (conferenceInfo?.venue || conferenceInfo?.location || '').trim();
//   const rawCity = (conferenceInfo?.city || '').trim();
//   const confVenue = (() => {
//     if (rawVenue && rawCity) {
//       if (
//         rawVenue.toLowerCase().includes(rawCity.toLowerCase()) ||
//         rawVenue.includes(',') ||
//         rawVenue.toLowerCase().includes('ethiopia')
//       ) {
//         return rawVenue;
//       }
//       return `${rawVenue}, ${rawCity}`;
//     }
//     return rawVenue || rawCity || 'Addis Ababa University';
//   })();

//   const confHost = conferenceInfo?.host_institution || 'Addis Ababa University (AAU)';

//   const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
//   const rawHostLogo =
//     conferenceInfo?.host_logo_url ||
//     conferenceInfo?.logo_url ||
//     conferenceInfo?.university_logo ||
//     '';

//   const resolvedHostLogoUrl = (() => {
//     if (!rawHostLogo) return '';
//     if (/^https?:\/\/|^data:|^blob:/i.test(rawHostLogo)) return rawHostLogo;

//     const normalizedPath = (rawHostLogo.startsWith('/') ? rawHostLogo : `/${rawHostLogo}`).replace(
//       /^\/image\//i,
//       '/images/'
//     );

//     if (/^\/images\//i.test(normalizedPath)) {
//       return `${window.location.origin}${process.env.PUBLIC_URL || ''}${normalizedPath}`;
//     }

//     return `${backendOrigin}${normalizedPath}`;
//   })();

//   useEffect(() => {
//     setHostLogoFailed(false);
//   }, [resolvedHostLogoUrl]);

//   const empaLogoUrl = `${window.location.origin}${process.env.PUBLIC_URL || ''}/images/empa_logo.jpg`;

//   const hostInitials =
//     confHost
//       .replace(/\(.*?\)/g, '')
//       .trim()
//       .split(/\s+/)
//       .filter((w) => /^[A-Z]/.test(w))
//       .slice(0, 3)
//       .map((w) => w[0])
//       .join('') || 'HOST';

//   const renderHostLogo = (sizeClass = 'w-14 h-14', darkBg = false) => {
//     if (resolvedHostLogoUrl && !hostLogoFailed) {
//       return (
//         <div
//           className={`${sizeClass} rounded-2xl bg-white p-1.5 flex items-center justify-center overflow-hidden shadow-md shrink-0`}
//         >
//           <img
//             src={resolvedHostLogoUrl}
//             alt={`${confHost} Logo`}
//             onError={() => setHostLogoFailed(true)}
//             className="max-h-full max-w-full w-auto h-auto object-contain"
//           />
//         </div>
//       );
//     }
//     return (
//       <div
//         className={`${sizeClass} rounded-2xl flex items-center justify-center text-[9pt] font-black shadow-md shrink-0 ${
//           darkBg
//             ? 'bg-white/15 text-white border border-white/25'
//             : 'bg-[#081529] text-white'
//         }`}
//       >
//         {hostInitials}
//       </div>
//     );
//   };

//   const renderEmpaLogo = (sizeClass = 'w-14 h-14') => (
//     <div
//       className={`${sizeClass} rounded-2xl bg-white p-1.5 flex items-center justify-center overflow-hidden shadow-md shrink-0`}
//     >
//       <img
//         src={empaLogoUrl}
//         alt="EMPA Official Logo"
//         className="max-h-full max-w-full w-auto h-auto object-contain"
//       />
//     </div>
//   );

//   const confSponsors =
//     conferenceInfo?.sponsors_text ||
//     'Ministry of Innovation & Technology (MInT) • African Mathematical Union (AMU) • International Centre for Theoretical Physics (ICTP)';

//   const cleanPresidentName = cleanRoleSuffix(
//     conferenceInfo?.signatory_president_name || 'Samuel Asefa Fufa (PhD)'
//   );
//   const cleanChairName = cleanRoleSuffix(
//     conferenceInfo?.signatory_chair_name || 'Dr. Tilahun Abebe'
//   );

//   // Welcome Messages: Uses DB values if set in Admin Dashboard, otherwise falls back cleanly to real Wolkite/EMPA texts
//   const welcomeMessages = {
//     empaPresident:
//       conferenceInfo?.empa_president_message ||
//       `Dear Colleagues and Students,

// On behalf of the Ethiopian Mathematics Professionals’ Association (EMPA) and myself, I warmly congratulate the Department of Mathematics at Wolkite University on celebrating fifteen remarkable years of achievement.

// The Department is one of EMPA’s most valued partners and Olympiad centers. Through its proactive leadership—including hosting mathematics competitions and participating in our 8th and 9th Annual Conferences as well as the 2nd and 3rd National Mathematics Olympiads—it has consistently helped turn shared initiatives into reality. EMPA is especially proud that Wolkite University is co-organizing the **10th Annual Conference on Mathematics and Mathematics Education** and the **4th Ethiopian National Mathematics Olympiad** in 2019 E.C., placing the University at the heart of Ethiopia’s mathematical community. Thus, EMPA is deeply grateful to the University leadership and the Department for this commitment.

// We value the Department’s ongoing dedication to advancing mathematics education, fostering rigorous scientific inquiry, and nurturing the next generation of mathematicians, educators, and innovators. As you look ahead, we encourage the Department to build on this strong foundation by deepening interdisciplinary research, embracing computational and emerging technologies, and expanding international partnerships. With sustained commitment, we are confident the Department is well positioned to become an internationally recognized center of excellence in mathematical research and technological advancement.

// With warm congratulations,
// **Samuel Asefa Fufa (PhD)**
// President, Ethiopian Mathematics Professionals’ Association (EMPA)
// Addis Ababa, Ethiopia`,

//     hostPresident:
//       conferenceInfo?.host_president_message ||
//       `On behalf of Wolkite University and on my own behalf, I would like to extend a warm welcome and heartfelt gratitude to the Department of Mathematics, the Ethiopian Mathematics Professionals Association (EMPA), and the entire WKU community as we prepare to host this prestigious gathering under the inspiring grand theme: *“Mathematics Lights the Way.”*

// Our university is proud to be one of the vibrant third-generation higher education institutions in Ethiopia, actively expanding both its undergraduate and postgraduate programs in regular and continuing education across various colleges and schools. Within the College of Natural and Computational Sciences, the Department of Mathematics stands as a foundational pillar essential to the advancement of modern science, engineering, data-driven technologies, and quantitative reasoning.

// This upcoming gathering holds special significance for our institution, as it coincides with a historic milestone: **Honoring 15 Years of Growth and Achievement of the Department of Mathematics at Wolkite University (2012–2027)**. Since its establishment in 2012, the department has grown remarkably. A cornerstone of this growth is the active implementation of its revised Outcome-Based Education curriculum, rolled out in the 2025/26 Academic Year, which equips our students with specialized, real-world skills in Applied Mathematics.

// International conferences and national olympiads provide invaluable platforms to reflect on scientific progress, encourage young mathematical talent, present groundbreaking research, and build collaborative bridges. In today's rapidly evolving world, mathematical science underpins every major technological and socio-economic breakthrough. Therefore, I am confident that the discussions generated during this grand event will illuminate solutions for national and global development demands.

// I extend my sincere appreciation to the CNCS Dean, the Head and staff of the Department of Mathematics, the organizing committees, and EMPA for their vital collaboration. I wish all participants, delegates, and young Olympiad competitors a fruitful, inspiring exchange of ideas and a pleasant stay at Wolkite University.

// — **Abdelmuhsin Hassen Alajib (PhD)**
// President, Wolkite University`,

//     hostVp:
//       conferenceInfo?.host_vp_message ||
//       `Dear Members of EMPA, Honored Guests, Fellow Scholars, and WKU Community,

// It is a deep personal and professional honor to welcome you to Wolkite University for this Conference and the Ethiopian National Mathematics Olympiad, organized under the grand theme: *“Mathematics Lights the Way.”*

// As both a faculty member of the Department of Mathematics and an active member of EMPA, this gathering holds immense meaning for me. It marks a proud moment as we celebrate **15 Years of Growth and Achievement (2012–2027)** of our department. Over the past decade and a half, our department has transitioned toward high-impact research. Following the rollout of our revised **OBE curriculum in the 2025/26 Academic Year**, our academic focus centers firmly on **Applied Mathematics (Financial Mathematics, Optimization, and Computational Modeling)** to address complex industrial, economic, and technological challenges.

// Professional platforms like EMPA, together with national olympiads, play a transformative role: inspiring early interest in STEM, advancing teaching methodologies, establishing modern computational research labs, and fostering collaborative research across borders. As our theme asserts, mathematics truly lights the path forward for sustainable technological advancement and scientific innovation.

// I extend my heartfelt gratitude to WKU management, the EMPA executive committee, the CNCS Dean, and the organizing committee for bringing this event to fruition. I wish researchers and Olympiad participants a fruitful and memorable experience.

// — **Yohannes Gebru Aemro (PhD)**
// Vice President for Research and Technology Transfer, Wolkite University`,

//     dean:
//       conferenceInfo?.dean_message ||
//       `On behalf of the College of Natural and Computational Sciences (CNCS), it gives me great joy to welcome you all to Wolkite University, held in collaboration with **EMPA** under the theme *“Mathematics Lights the Way.”*

// The College of Natural and Computational Sciences was launched during Wolkite University’s establishment in 2012. Over the past 15 years (2012–2027), CNCS has expanded significantly, now encompassing seven active departments offering diverse undergraduate and postgraduate programs.

// As we celebrate **15 Years of Academic Growth of the Department of Mathematics**, we celebrate one of our foundational pillars. The active implementation of the department’s revised **Outcome-Based Education (OBE) curriculum**, introduced in the 2025/26 Academic Year with a strong focus on **Applied Mathematics (Financial Mathematics, Optimization, and Computational Modeling)**, demonstrates our commitment to delivering industry-relevant, practical scientific education.

// I wish all researchers, delegates, and young Olympiad participants an engaging, inspiring exchange of mathematical knowledge.

// — **Sebsib Muanenda (Assistant Professor)**
// Dean, College of Natural and Computational Sciences, Wolkite University`,

//     deptHead:
//       conferenceInfo?.dept_head_message ||
//       `Your Excellencies Wolkite University Officials, Executive Members of EMPA, CNCS Dean, Distinguished Guests, Olympiad Contestants, and Students,

// On behalf of the Department of Mathematics, it is my absolute privilege to welcome you to Wolkite University under the theme: *“Mathematics Lights the Way.”*

// This event is the crown jewel of our **15th Anniversary Celebrations (2012–2027)**. Since launching in 2012 as a pioneer department, we have grown into a center of academic excellence. To meet modern developmental demands, we are currently implementing our revised **Outcome-Based Education (OBE) curriculum**, introduced in the 2025/26 Academic Year. This curriculum centers our focus on **Applied Mathematics—specifically Financial Mathematics, Optimization, and Computational Modeling**.

// To support this practical curriculum, our department—with the strong backing of WKU leadership and the CNCS Dean’s Office—continues to expand its computational facilities, research labs, and academic partnerships.

// We are excited to host international scholars alongside Ethiopia’s brightest young mathematical minds competing in the National Mathematics Olympiad. We look forward to engaging in rich scientific dialogues and building strong research collaborations with you all.

// Welcome to Wolkite University once again!

// — **Yetneberk Kuma Feyissa (PhD)**
// Head, Department of Mathematics, Wolkite University`,

//     coordinator:
//       conferenceInfo?.coordinator_message ||
//       `Dear Keynote Speakers, Peer Reviewers, Contributors, and Olympiad Contestants,

// As Chair of the Scientific Program Committee and Conference Coordinator, it is a distinct honor to welcome you to this landmark scientific assembly. Organizing both our national research conference and the Ethiopian National Mathematical Olympiad requires sustained coordination across universities, scientific referees, and institutional partners.

// All contributed manuscripts included in this monograph have undergone rigorous double-blind peer review across Pure Mathematics, Applied Modeling, Computational Science & AI, and Mathematics Education. We extend our profound appreciation to all reviewers, session chairs, and local organizers at **${confHost}** whose dedication ensured a seamless scholarly experience.

// Wishing everyone productive mathematical deliberations and lasting collaborations!

// — **${cleanChairName}**
// Chair, Scientific Program Committee & Conference Coordinator`
//   };

//   const importantUpdates = conferenceInfo?.important_updates?.trim() || '';

//   const startDateParsed = safeParseDate(conferenceInfo?.start_date);
//   const endDateParsed = safeParseDate(conferenceInfo?.end_date);
//   const confYear = startDateParsed ? startDateParsed.getFullYear() : new Date().getFullYear();

//   const confDateRange = startDateParsed
//     ? `${startDateParsed.toLocaleDateString('en-US', {
//         month: 'long',
//         day: 'numeric',
//         year: 'numeric'
//       })}${
//         endDateParsed && conferenceInfo.end_date !== conferenceInfo.start_date
//           ? ` – ${endDateParsed.toLocaleDateString('en-US', {
//               month: 'long',
//               day: 'numeric',
//               year: 'numeric'
//             })}`
//           : ''
//       }`
//     : `${confYear}`;

//   const isLocalhost =
//     window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
//   const publicOrigin = isLocalhost ? 'https://www.eth-math.org' : window.location.origin;

//   const liveProceedingsUrl = `${publicOrigin}/conferences${
//     selectedConfId ? `?conference=${selectedConfId}` : ''
//   }`;

//   const backCoverQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&color=081529&data=${encodeURIComponent(
//     liveProceedingsUrl
//   )}`;

//   const keynotes = schedule.filter(
//     (s) => s.item_type === 'special' && ['keynote', 'plenary'].includes(s.presentation_type)
//   );
//   const panels = schedule.filter(
//     (s) => s.item_type === 'special' && s.presentation_type === 'panel'
//   );
//   const oralPapers = schedule.filter((s) => s.item_type === 'paper' || !s.item_type);

//   let sectionCounter = 3;
//   const scheduleSecNum = String(++sectionCounter).padStart(2, '0');
//   const keynoteSecNum = keynotes.length > 0 ? String(++sectionCounter).padStart(2, '0') : null;
//   const panelSecNum = panels.length > 0 ? String(++sectionCounter).padStart(2, '0') : null;
//   const papersSecNum = String(++sectionCounter).padStart(2, '0');

//   // Helper to render consistent Header & Footer on Welcome Message A4 Sheets
//   const renderSheetHeader = (sectionNum, sectionHeading, isContinuation = false) => (
//     <div className="relative z-10 flex items-end justify-between border-b-2 border-[#081529] pb-2">
//       <div className="flex items-baseline gap-3">
//         <span className="cert-mono text-[11pt] font-black text-amber-600">{sectionNum}</span>
//         <h2 className="text-[13pt] font-black uppercase tracking-tight text-[#081529]">
//           {sectionHeading} {isContinuation && <span className="text-[9pt] text-slate-400 font-bold ml-1">(Continued)</span>}
//         </h2>
//       </div>
//       <span className="cert-mono text-[7.5pt] font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded">
//         {confAcronym} • {confYear}
//       </span>
//     </div>
//   );

//   const renderSheetFooter = (pageLabel) => (
//     <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
//       <span className="font-bold text-[#081529] truncate max-w-[140mm]">{confTitle.toUpperCase()}</span>
//       <span className="font-bold text-[#081529] shrink-0">{pageLabel}</span>
//     </div>
//   );

//   // CHROME-SAFE ISOLATED IFRAME PRINT HANDLER (Prevents empty pages in Google Chrome)
//   const handlePrint = () => {
//     const bookNode = document.getElementById('academic-book-of-abstracts');
//     if (!bookNode || isPrinting) return;

//     setIsPrinting(true);
//     const safeAcronym = confAcronym.replace(/[\\/:*?"<>|]/g, '').trim();
//     const desiredFilename = `${safeAcronym} - Official Program & Book of Abstracts`;
//     const originalTitle = document.title;

//     document.title = desiredFilename;

//     const clonedBook = bookNode.cloneNode(true);
//     clonedBook.style.display = 'block';

//     clonedBook.querySelectorAll('img').forEach((img) => {
//       const srcAttr = img.getAttribute('src');
//       if (srcAttr && srcAttr.startsWith('/')) {
//         img.setAttribute('src', `${window.location.origin}${srcAttr}`);
//       }
//     });

//     const iframe = document.createElement('iframe');
//     iframe.style.position = 'fixed';
//     iframe.style.right = '0';
//     iframe.style.bottom = '0';
//     iframe.style.width = '0';
//     iframe.style.height = '0';
//     iframe.style.border = '0';
//     document.body.appendChild(iframe);

//     const doc = iframe.contentWindow.document;
//     const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
//       .map((el) => el.outerHTML)
//       .join('\n');

//     doc.open();
//     doc.write(`
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <base href="${window.location.origin}/" />
//           <title>${desiredFilename}</title>
//           ${styles}
//           <style>
//             @page {
//               size: A4 portrait;
//               margin: 0mm !important;
//             }
//             * {
//               -webkit-print-color-adjust: exact !important;
//               print-color-adjust: exact !important;
//               box-sizing: border-box !important;
//             }
//             html, body {
//               width: 210mm !important;
//               height: auto !important;
//               margin: 0 !important;
//               padding: 0 !important;
//               background: #ffffff !important;
//               font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
//             }
//             #academic-book-of-abstracts {
//               display: block !important;
//               position: relative !important;
//               left: 0 !important;
//               top: 0 !important;
//               margin: 0 !important;
//               padding: 0 !important;
//               width: 210mm !important;
//               background: #ffffff !important;
//               color: #0f172a;
//               font-size: 9.5pt;
//               line-height: 1.45;
//             }
//             #academic-book-of-abstracts .cert-amharic {
//               font-family: 'Noto Sans Ethiopic', 'Nyala', sans-serif !important;
//             }
//             #academic-book-of-abstracts .cert-serif {
//               font-family: 'EB Garamond', 'Georgia', 'Times New Roman', serif !important;
//             }
//             #academic-book-of-abstracts .cert-mono {
//               font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
//               font-variant-numeric: tabular-nums !important;
//             }
//             .a4-cover {
//               width: 210mm !important;
//               height: 297mm !important;
//               min-height: 297mm !important;
//               max-height: 297mm !important;
//               margin: 0 !important;
//               padding: 15mm 16mm !important;
//               display: grid !important;
//               grid-template-rows: auto 1fr auto !important;
//               align-items: center !important;
//               overflow: hidden !important;
//               position: relative !important;
//               background-color: #081529 !important;
//               color: #ffffff !important;
//               page-break-after: always !important;
//               break-after: page !important;
//             }
//             .a4-back-cover {
//               width: 210mm !important;
//               height: 297mm !important;
//               min-height: 297mm !important;
//               max-height: 297mm !important;
//               margin: 0 !important;
//               padding: 15mm 18mm !important;
//               display: grid !important;
//               grid-template-rows: auto 1fr auto !important;
//               overflow: hidden !important;
//               position: relative !important;
//               background-color: #081529 !important;
//               color: #ffffff !important;
//               page-break-before: always !important;
//               break-before: page !important;
//             }
//             .a4-sheet {
//               width: 210mm !important;
//               height: 297mm !important;
//               min-height: 297mm !important;
//               max-height: 297mm !important;
//               margin: 0 !important;
//               padding: 14mm 16mm !important;
//               page-break-after: always !important;
//               break-after: page !important;
//               overflow: hidden !important;
//               position: relative !important;
//               background: radial-gradient(circle at 88% 12%, #ffffff 0%, #fcfbf7 62%, #f5f2e9 100%) !important;
//             }
//             .a4-flow-sheet {
//               width: 210mm !important;
//               min-height: 297mm !important;
//               margin: 0 !important;
//               padding: 14mm 16mm !important;
//               display: flex !important;
//               flex-direction: column !important;
//               justify-content: space-between !important;
//               background-color: #fcfbf7 !important;
//             }
//             .avoid-break {
//               break-inside: avoid !important;
//               page-break-inside: avoid !important;
//             }
//             thead {
//               display: table-header-group;
//             }
//             tr {
//               break-inside: avoid;
//               page-break-inside: avoid;
//             }
//           </style>
//         </head>
//         <body>
//           ${clonedBook.outerHTML}
//         </body>
//       </html>
//     `);
//     doc.close();

//     const cleanup = () => {
//       document.title = originalTitle;
//       setIsPrinting(false);
//       if (document.body.contains(iframe)) {
//         document.body.removeChild(iframe);
//       }
//     };

//     iframe.onload = async () => {
//       const iframeImgs = Array.from(doc.querySelectorAll('img'));
//       await Promise.all(
//         iframeImgs.map((img) => {
//           if (img.complete && img.naturalWidth > 0) return Promise.resolve();
//           return new Promise((resolve) => {
//             img.onload = resolve;
//             img.onerror = () => {
//               img.style.display = 'none';
//               resolve();
//             };
//             setTimeout(resolve, 2500);
//           });
//         })
//       );

//       setTimeout(() => {
//         iframe.contentWindow.focus();
//         iframe.contentWindow.onafterprint = cleanup;
//         iframe.contentWindow.print();
//         setTimeout(cleanup, 2500);
//       }, 250);
//     };
//   };

//   return (
//     <div className="space-y-6 font-sans">
//       {/* =========================================================================
//           MODE A: ACTIVE OR UPCOMING CONFERENCE HERO HEADER
//           ========================================================================= */}
//       {activeConferences.length > 0 && conferenceInfo && (
//         <div className="no-print relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081529] via-[#0f294a] to-[#0a1d36] text-white p-6 md:p-8 shadow-xl border border-slate-800">
//           <div
//             aria-hidden="true"
//             className="pointer-events-none select-none absolute -right-6 -bottom-6 text-white/[0.04] font-serif italic text-7xl md:text-8xl tracking-tight"
//           >
//             ∫<sub className="text-4xl">Ω</sub> ∇u·∇v dx = λ∫<sub className="text-4xl">Ω</sub> uv dx
//           </div>

//           <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
//             <div className="space-y-2.5 max-w-2xl">
//               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[11px] font-black uppercase tracking-widest">
//                 <Sparkles size={13} />
//                 <span>{confAcronym} • Scientific Program &amp; Book of Abstracts</span>
//               </div>

//               <h2 className="text-xl md:text-2xl font-black tracking-tight text-white leading-snug">
//                 {confTitle}
//               </h2>

//               <p className="text-xs md:text-sm text-slate-300 font-serif italic">{confTheme}</p>

//               <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-slate-300 font-medium">
//                 <span className="inline-flex items-center gap-1.5">
//                   <Calendar size={14} className="text-amber-400" />
//                   {confDateRange}
//                 </span>
//                 <span className="inline-flex items-center gap-1.5">
//                   <MapPin size={14} className="text-cyan-400" />
//                   {confVenue}
//                 </span>
//                 <span className="inline-flex items-center gap-1.5">
//                   <BookOpen size={14} className="text-amber-400" />
//                   Host: {confHost}
//                 </span>
//               </div>
//             </div>

//             <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
//               <div className="grid grid-cols-3 gap-2 text-center">
//                 <div className="px-3.5 py-2 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
//                   <span className="block text-base font-black text-amber-300">
//                     {keynotes.length}
//                   </span>
//                   <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
//                     Keynotes
//                   </span>
//                 </div>
//                 <div className="px-3.5 py-2 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
//                   <span className="block text-base font-black text-white">{oralPapers.length}</span>
//                   <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
//                     Papers
//                   </span>
//                 </div>
//                 <div className="px-3.5 py-2 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
//                   <span className="block text-base font-black text-cyan-300">
//                     {Math.max(tracks.length - 1, 1)}
//                   </span>
//                   <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
//                     Tracks
//                   </span>
//                 </div>
//               </div>

//               {schedule.length > 0 && (
//                 <button
//                   onClick={handlePrint}
//                   disabled={isPrinting}
//                   className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-300 text-[#081529] rounded-2xl text-xs font-black uppercase tracking-wider transition shadow-lg active:scale-95 disabled:opacity-60"
//                 >
//                   <Printer size={15} />
//                   <span>{isPrinting ? 'Preparing PDF...' : 'Export Book of Abstracts (A4 PDF)'}</span>
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* =========================================================================
//           MODE B: OFF-SEASON PROCEEDINGS ARCHIVE HERO (WHEN NO ACTIVE CONFERENCE)
//           ========================================================================= */}
//       {!loading && activeConferences.length === 0 && (
//         <div className="no-print relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081529] via-[#0f294a] to-[#0a1d36] text-white p-6 md:p-8 shadow-xl border border-slate-800">
//           <div
//             aria-hidden="true"
//             className="pointer-events-none select-none absolute -right-4 -bottom-6 text-white/[0.04] font-serif italic text-7xl md:text-8xl tracking-tight"
//           >
//             ∑ H<sup className="text-4xl">n</sup>(M; ℝ)
//           </div>

//           <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
//             <div className="space-y-2.5 max-w-2xl">
//               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[11px] font-black uppercase tracking-widest">
//                 <Library size={13} />
//                 <span>EMPA Archival Monograph Series</span>
//               </div>

//               <h2 className="text-xl md:text-2xl font-black tracking-tight text-white leading-snug">
//                 Symposium Proceedings &amp; Books of Abstracts
//               </h2>

//               <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
//                 No live conference timetable is currently in session. Finalized Books of Abstracts
//                 and peer-reviewed proceedings from concluded EMPA annual conferences are permanently
//                 archived in the Resources repository below.
//               </p>
//             </div>

//             <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
//               <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
//                 <span className="block text-lg font-black text-amber-300">
//                   {pastConferences.length}
//                 </span>
//                 <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
//                   Archived Editions
//                 </span>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => navigate('/resources')}
//                 className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-amber-400 hover:bg-amber-300 text-[#081529] rounded-2xl text-xs font-black uppercase tracking-wider transition shadow-lg active:scale-95"
//               >
//                 <BookOpen size={15} />
//                 <span>Open Full Resources Library</span>
//                 <ArrowUpRight size={15} />
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* WEB IMPORTANT SYMPOSIUM UPDATES BANNER */}
//       {activeConferences.length > 0 && importantUpdates && (
//         <div className="no-print rounded-2xl bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 p-4 flex items-start gap-3 shadow-xs">
//           <div className="p-2 rounded-xl bg-amber-400/20 text-amber-800 shrink-0 mt-0.5">
//             <Bell size={16} />
//           </div>
//           <div className="space-y-0.5">
//             <span className="text-[10px] font-black uppercase tracking-widest text-amber-800 block">
//               Important Symposium Notice • {confAcronym}
//             </span>
//             <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
//               {importantUpdates}
//             </p>
//           </div>
//         </div>
//       )}

//       {/* WEB FILTER & CONFERENCE SELECTOR BAR */}
//       <div className="no-print bg-white p-4 md:p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
//         <div className="flex flex-wrap items-center gap-2.5">
//           <div className="p-2 rounded-xl bg-[#081529]/5 text-[#081529]">
//             <Calendar size={18} />
//           </div>
//           <select
//             value={selectedConfId}
//             onChange={(e) => handleConferenceSelectChange(e.target.value)}
//             className="bg-slate-50 border border-slate-300 text-slate-900 p-2.5 rounded-xl text-xs font-bold outline-none shadow-sm min-w-[280px] focus:ring-2 focus:ring-[#081529]"
//           >
//             {activeConferences.length === 0 && (
//               <option value="">Select a Concluded Conference Volume...</option>
//             )}

//             {activeConferences.length > 0 && (
//               <optgroup label="Current & Upcoming Programs">
//                 {activeConferences.map((c) => (
//                   <option key={c.id} value={c.id}>
//                     {c.title}
//                   </option>
//                 ))}
//               </optgroup>
//             )}

//             {pastConferences.length > 0 && (
//               <optgroup label="Concluded Conferences (Book of Abstracts in Resources)">
//                 {pastConferences.map((c) => (
//                   <option key={`past-${c.id}`} value={`past:${c.id}`}>
//                     {c.title} — Open Book of Abstracts ↗
//                   </option>
//                 ))}
//               </optgroup>
//             )}
//           </select>
//         </div>

//         {activeConferences.length > 0 && schedule.length > 0 ? (
//           <>
//             <div className="relative flex-grow max-w-md">
//               <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
//               <input
//                 type="text"
//                 placeholder="Search keynotes, authors, theorems, topics..."
//                 value={search}
//                 onChange={(e) => {
//                   setSearch(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#081529] outline-none"
//               />
//             </div>

//             <div className="flex items-center gap-2">
//               <Layers size={15} className="text-slate-400 hidden sm:block" />
//               <select
//                 value={selectedTrack}
//                 onChange={(e) => {
//                   setSelectedTrack(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-[#081529]"
//               >
//                 {tracks.map((t) => (
//                   <option key={t} value={t}>
//                     {t === 'all' ? 'All Sessions & Tracks' : t}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </>
//         ) : (
//           <div className="relative flex-grow max-w-md">
//             <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
//             <input
//               type="text"
//               placeholder="Filter past conferences by year, host university, or theme..."
//               value={archiveSearch}
//               onChange={(e) => setArchiveSearch(e.target.value)}
//               className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#081529] outline-none"
//             />
//           </div>
//         )}
//       </div>

//       {/* =========================================================================
//           MAIN CONTENT: ACTIVE TIMETABLE OR EDITORIAL ARCHIVE CARDS
//           ========================================================================= */}
//       {loading ? (
//         <div className="no-print py-24 text-center text-slate-400 font-bold text-xs uppercase tracking-widest animate-pulse">
//           Compiling Scientific Program...
//         </div>
//       ) : activeConferences.length > 0 && schedule.length > 0 ? (
//         <div className="no-print space-y-8">
//           {Object.entries(groupedByDate).map(([dateLabel, items]) => (
//             <div key={dateLabel} className="space-y-4">
//               <div className="flex items-center gap-2.5 border-b-2 border-[#081529]/15 pb-2.5">
//                 <span className="p-1.5 rounded-lg bg-[#081529] text-amber-300">
//                   <Calendar size={15} />
//                 </span>
//                 <h3 className="text-sm font-black uppercase tracking-wider text-[#081529]">
//                   {dateLabel}
//                 </h3>
//                 <span className="text-xs text-slate-500 font-bold ml-auto bg-slate-100 px-2.5 py-0.5 rounded-full">
//                   {items.length} Sessions
//                 </span>
//               </div>

//               <div className="grid gap-3.5">
//                 {items.map((item) => {
//                   const isExpanded = expandedPaperId === item.id;
//                   const sessionTime = item.session_time
//                     ? formatBilingualTime(item.session_time)
//                     : 'Time TBA';
//                   const isKeynote =
//                     item.item_type === 'special' &&
//                     ['keynote', 'plenary'].includes(item.presentation_type);

//                   return (
//                     <div
//                       key={`${item.item_type || 'paper'}-${item.id}`}
//                       className={`bg-white rounded-2xl border p-5 shadow-sm transition ${
//                         isKeynote
//                           ? 'border-l-4 border-l-amber-500 border-amber-300 bg-gradient-to-r from-amber-50/40 to-white'
//                           : 'border-l-4 border-l-[#081529] border-slate-200 hover:border-slate-300 hover:shadow-md'
//                       }`}
//                     >
//                       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//                         <div className="space-y-2 flex-grow">
//                           <div className="flex flex-wrap items-center gap-2">
//                             <span className="flex items-center gap-1 text-[11px] font-bold text-[#081529] bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200">
//                               <Clock size={12} className="text-amber-600" /> {sessionTime}
//                             </span>
//                             <span className="flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-50 px-2.5 py-0.5 rounded-lg border border-slate-200">
//                               <MapPin size={12} className="text-[#081529]" />{' '}
//                               {item.room || 'Main Hall'}
//                             </span>
//                             <span
//                               className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${
//                                 isKeynote
//                                   ? 'bg-amber-100 text-amber-900 border-amber-300'
//                                   : 'bg-[#081529]/5 text-[#081529] border-[#081529]/15'
//                               }`}
//                             >
//                               {item.presentation_type || 'Oral'}
//                             </span>
//                             {item.track_name && (
//                               <span className="text-[10px] font-semibold text-slate-500">
//                                 • {item.track_name}
//                               </span>
//                             )}
//                           </div>

//                           <h4 className="text-base font-bold text-slate-900 leading-snug">
//                             <LatexRenderer content={cleanHtml(item.title)} />
//                           </h4>

//                           <p className="text-xs text-slate-600 flex items-center gap-1.5">
//                             <User size={13} className="text-slate-400 shrink-0" />
//                             <span className="font-semibold text-slate-700">
//                               {item.presenter_name || item.authors_list}{' '}
//                               {item.speaker_affiliation ? `(${item.speaker_affiliation})` : ''}
//                             </span>
//                           </p>
//                         </div>

//                         <div className="flex items-center gap-2 shrink-0">
//                           {item.session_time && (
//                             <a
//                               href={generateGoogleCalendarUrl(item)}
//                               target="_blank"
//                               rel="noreferrer"
//                               className="flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#081529] bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border transition"
//                             >
//                               <CalendarPlus size={13} className="text-[#081529]" />
//                               <span>Calendar</span>
//                             </a>
//                           )}
//                           {item.item_type === 'paper' && (
//                             <button
//                               onClick={() => setCitingPaper(item)}
//                               className="flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#081529] bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border transition"
//                             >
//                               <Quote size={13} className="text-amber-600" />
//                               <span>Cite</span>
//                             </button>
//                           )}
//                           {item.abstract && (
//                             <button
//                               onClick={() => setExpandedPaperId(isExpanded ? null : item.id)}
//                               className="flex items-center gap-1 text-xs font-bold text-[#081529] bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border transition"
//                             >
//                               <span>Abstract</span>
//                               <ChevronDown
//                                 size={14}
//                                 className={`transform transition duration-200 ${
//                                   isExpanded ? 'rotate-180' : ''
//                                 }`}
//                               />
//                             </button>
//                           )}
//                         </div>
//                       </div>

//                       {isExpanded && item.abstract && (
//                         <div className="mt-4 pt-4 border-t border-slate-200/80 bg-[#f8fafc] p-4 rounded-xl text-xs text-slate-800 leading-relaxed font-serif">
//                           <LatexRenderer content={cleanHtml(item.abstract)} />
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           ))}

//           {totalPages > 1 && (
//             <div className="flex justify-between items-center pt-6 border-t border-slate-200">
//               <span className="text-xs text-slate-500 font-bold">
//                 Page {currentPage} of {totalPages}
//               </span>
//               <div className="flex items-center gap-2">
//                 <button
//                   disabled={currentPage === 1}
//                   onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//                   className="p-2 border bg-white rounded-xl disabled:opacity-30 hover:bg-slate-50"
//                 >
//                   <ChevronLeft size={16} />
//                 </button>
//                 <button
//                   disabled={currentPage >= totalPages}
//                   onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
//                   className="p-2 border bg-white rounded-xl disabled:opacity-30 hover:bg-slate-50"
//                 >
//                   <ChevronRight size={16} />
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         <>
//           {activeConferences.length > 0 && schedule.length === 0 && (
//             <div className="no-print bg-white rounded-3xl p-10 text-center border border-dashed border-slate-200 space-y-2">
//               <Calendar className="mx-auto h-10 w-10 text-slate-300" />
//               <h3 className="text-base font-bold text-slate-800">No Timetable Scheduled Yet</h3>
//               <p className="text-xs text-slate-500 max-w-md mx-auto">
//                 The Scientific Committee has not yet published session times and rooms for{' '}
//                 <strong>{confTitle}</strong>. You can explore concluded symposium proceedings below.
//               </p>
//             </div>
//           )}

//           {/* Previous Conferences / Proceedings Archive */}
//           <div className="no-print space-y-5 pt-2">
//             {activeConferences.length > 0 && (
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
//                 <div>
//                   <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 block">
//                     EMPA Archival Monograph Series
//                   </span>
//                   <h3 className="text-lg font-black text-[#081529]">
//                     Previous Conferences &amp; Books of Abstracts ({pastConferences.length})
//                   </h3>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => navigate('/resources')}
//                   className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#081529] hover:bg-slate-800 text-amber-300 rounded-xl text-xs font-black uppercase tracking-wider transition shrink-0"
//                 >
//                   <BookOpen size={14} />
//                   <span>Open Full Resources Library</span>
//                   <ArrowUpRight size={14} />
//                 </button>
//               </div>
//             )}

//             {filteredPastConferences.length === 0 ? (
//               <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-200 space-y-2">
//                 <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
//                 <h3 className="text-base font-bold text-slate-800">No Concluded Conferences Yet</h3>
//                 <p className="text-xs text-slate-500 max-w-sm mx-auto">
//                   Concluded conferences and their finalized Books of Abstracts will appear here
//                   automatically once their end dates pass.
//                 </p>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 {filteredPastConferences.map((pc) => {
//                   const startD = safeParseDate(pc.start_date);
//                   const endD = safeParseDate(pc.end_date);
//                   const year = startD ? startD.getFullYear() : endD ? endD.getFullYear() : '';
//                   const dateSummary = startD
//                     ? startD.toLocaleDateString('en-US', {
//                         month: 'long',
//                         day: 'numeric',
//                         year: 'numeric'
//                       })
//                     : year || 'Concluded Symposium';
//                   const venueLabel =
//                     [pc.venue || pc.location, pc.city].filter(Boolean).join(', ') ||
//                     pc.host_institution ||
//                     'Ethiopia';

//                   return (
//                     <div
//                       key={pc.id}
//                       onClick={() => openPastConferenceResource(pc)}
//                       className="group cursor-pointer bg-white rounded-3xl border border-slate-200/90 border-l-4 border-l-[#081529] hover:border-l-amber-500 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between gap-5"
//                     >
//                       <div className="space-y-3">
//                         <div className="flex items-center justify-between gap-2">
//                           <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#081529] text-amber-300 text-[10px] font-black uppercase tracking-widest">
//                             {pc.acronym || `EMPA ${year}`}
//                           </span>
//                           <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
//                             Proceedings Monograph
//                           </span>
//                         </div>

//                         <h3 className="text-lg font-black text-slate-900 group-hover:text-[#081529] leading-snug transition-colors">
//                           {pc.title}
//                         </h3>

//                         {pc.theme && (
//                           <p className="text-xs text-slate-600 font-serif italic line-clamp-2">
//                             &ldquo;{pc.theme}&rdquo;
//                           </p>
//                         )}

//                         <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
//                           <div className="flex items-center gap-2">
//                             <Calendar size={13} className="text-amber-600 shrink-0" />
//                             <span className="font-semibold">{dateSummary}</span>
//                           </div>
//                           {pc.host_institution && (
//                             <div className="flex items-center gap-2">
//                               <Building2 size={13} className="text-[#081529] shrink-0" />
//                               <span className="font-medium">{pc.host_institution}</span>
//                             </div>
//                           )}
//                           <div className="flex items-center gap-2">
//                             <MapPin size={13} className="text-slate-400 shrink-0" />
//                             <span>{venueLabel}</span>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
//                         <span className="text-[11px] font-bold text-slate-400">
//                           Archived in Resources
//                         </span>
//                         <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-50 group-hover:bg-[#081529] text-[#081529] group-hover:text-amber-300 border border-slate-200 group-hover:border-[#081529] text-xs font-black uppercase tracking-wider transition-all">
//                           <BookOpen size={13} />
//                           <span>Book of Abstracts</span>
//                           <ArrowUpRight size={14} />
//                         </span>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </div>
//         </>
//       )}

//       {/* =========================================================================
//           A4 PRINT & PDF MONOGRAPH (HIDDEN ON SCREEN, ISOLATED IFRAME FOR CHROME)
//           ========================================================================= */}
//       {activeConferences.length > 0 && conferenceInfo && (
//         <div
//           id="academic-book-of-abstracts"
//           style={{ display: 'none' }}
//           className="font-sans text-slate-900 bg-white !m-0 !p-0"
//         >
//           {/* FRONT COVER */}
//           <div className="a4-cover">
//             <div className="pointer-events-none absolute inset-[6mm] border border-amber-400/35 z-10" />

//             <svg
//               aria-hidden="true"
//               viewBox="0 0 800 1120"
//               className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.15]"
//             >
//               <defs>
//                 <pattern id="mathGrid" width="64" height="64" patternUnits="userSpaceOnUse">
//                   <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#38bdf8" strokeWidth="0.55" />
//                 </pattern>
//               </defs>
//               <rect width="800" height="1120" fill="url(#mathGrid)" />
//               <circle cx="655" cy="260" r="245" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
//               <circle
//                 cx="655"
//                 cy="260"
//                 r="175"
//                 fill="none"
//                 stroke="#38bdf8"
//                 strokeWidth="1.1"
//                 strokeDasharray="6 5"
//               />
//               <circle cx="655" cy="260" r="105" fill="none" stroke="#fbbf24" strokeWidth="0.9" />
//               <path
//                 d="M 410 260 Q 655 395 900 260"
//                 fill="none"
//                 stroke="#38bdf8"
//                 strokeWidth="1.1"
//               />
//               <path
//                 d="M 655 15 Q 520 260 655 505"
//                 fill="none"
//                 stroke="#fbbf24"
//                 strokeWidth="1.1"
//               />
//               <path
//                 d="M 110 880 A 230 230 0 0 1 340 650 A 142 142 0 0 1 482 792 A 88 88 0 0 1 394 880 A 54 54 0 0 1 340 826"
//                 fill="none"
//                 stroke="#38bdf8"
//                 strokeWidth="1.4"
//               />
//             </svg>

//             <div
//               style={{
//                 position: 'absolute',
//                 left: 0,
//                 top: 0,
//                 bottom: 0,
//                 width: '5mm',
//                 background: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 55%, #38bdf8 100%)'
//               }}
//             />

//             {/* ROW 1: TOP MASTHEAD */}
//             <div className="relative z-10 w-full flex items-center justify-between gap-4 border-b border-white/15 pb-4">
//               <div className="flex items-center gap-4 min-w-0">
//                 {renderEmpaLogo('w-16 h-16')}
//                 <div className="space-y-0.5 min-w-0">
//                   <span className="cert-amharic text-[10.5pt] font-bold tracking-[0.04em] text-amber-300 block">
//                     የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
//                   </span>
//                   <span className="text-[8.5pt] font-black uppercase tracking-[0.14em] text-white block">
//                     Ethiopian Mathematics Professionals Association
//                   </span>
//                   <span className="cert-mono text-[7pt] tracking-widest text-cyan-300 uppercase block">
//                     EST. 1978 • ADDIS ABABA, ETHIOPIA
//                   </span>
//                 </div>
//               </div>

//               <div className="shrink-0 flex items-center gap-3 bg-white/10 border border-white/20 px-3.5 py-2.5 rounded-2xl">
//                 {renderHostLogo('w-16 h-16', true)}
//                 <div className="text-right cert-mono text-[8pt] leading-tight">
//                   <span className="block font-bold text-amber-300">{confAcronym}</span>
//                   <span className="text-cyan-300">PROCEEDINGS • {confYear}</span>
//                 </div>
//               </div>
//             </div>

//             {/* ROW 2: EDITORIAL TITLE BLOCK */}
//             <div className="relative z-10 w-full space-y-5 pr-4">
//               <div className="inline-block px-3.5 py-1.5 rounded-full bg-amber-400 text-[#081529] text-[7.8pt] font-black uppercase tracking-[0.22em]">
//                 Official Program &amp; Book of Abstracts
//               </div>

//               <h1 className="text-[26pt] font-black uppercase tracking-tight leading-[1.14] text-white">
//                 {confTitle}
//               </h1>

//               <div className="flex items-center gap-2.5">
//                 <span className="h-[2px] w-20 bg-amber-400" />
//                 <span className="h-2 w-2 rotate-45 bg-cyan-400" />
//                 <span className="h-[2px] w-10 bg-cyan-400/60" />
//               </div>

//               <p className="cert-serif italic text-[12.5pt] text-slate-200 leading-relaxed max-w-lg">
//                 &ldquo;{confTheme}&rdquo;
//               </p>

//               <div className="pt-2 cert-serif italic text-[10.5pt] text-cyan-300 tracking-wide">
//                 <span className="not-italic font-normal text-[12.5pt] mr-0.5">∫</span>
//                 <sub className="not-italic text-[7.5pt] mr-1">Ω</sub>
//                 ∇<i>u</i> · ∇<i>v</i> d<i>x</i> = <span className="not-italic">λ</span>{' '}
//                 <span className="not-italic font-normal text-[12.5pt] mx-0.5">∫</span>
//                 <sub className="not-italic text-[7.5pt] mr-1">Ω</sub>
//                 <i>u v</i> d<i>x</i>
//                 <span className="mx-4 text-amber-400/50 not-italic">•</span>
//                 <span className="not-italic">dim</span> <i>H</i>
//                 <sup className="text-[7.5pt]"><i>i</i></sup>(Ω) = <span className="not-italic">∞</span>
//               </div>
//             </div>

//             {/* ROW 3: BOTTOM METADATA & COLOPHON */}
//             <div className="relative z-10 w-full space-y-3">
//               <div className="grid grid-cols-3 gap-4 border-t border-b border-white/20 py-3.5 text-left">
//                 <div>
//                   <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block mb-1">
//                     Symposium Dates
//                   </span>
//                   <span className="text-[8.5pt] font-bold text-white leading-snug block">
//                     {confDateRange}
//                   </span>
//                 </div>
//                 <div className="border-l border-white/15 pl-3.5">
//                   <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-cyan-300 block mb-1">
//                     Conference Venue
//                   </span>
//                   <span className="text-[8.5pt] font-bold text-white leading-snug block">
//                     {confVenue}
//                   </span>
//                 </div>
//                 <div className="border-l border-white/15 pl-3.5">
//                   <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block mb-1">
//                     Host Institution
//                   </span>
//                   <span className="text-[8.5pt] font-bold text-white leading-snug block">
//                     {confHost}
//                   </span>
//                 </div>
//               </div>

//               <div className="flex items-center justify-between text-[8pt] text-slate-300">
//                 <span>
//                   Edited by the{' '}
//                   <strong className="text-white">Scientific Sub-Committee of EMPA</strong>
//                 </span>
//                 <span className="cert-mono text-amber-300 font-bold">www.eth-math.org</span>
//               </div>
//             </div>
//           </div>

//           {/* PAGE ii: INSIDE COVER & ARCHIVAL COLOPHON */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 flex items-center justify-between border-b border-slate-300 pb-3">
//               <span className="cert-mono text-[7.5pt] font-bold uppercase tracking-widest text-slate-500">
//                 {confAcronym} • ARCHIVAL PUBLICATION RECORD
//               </span>
//               <span className="cert-mono text-[7.5pt] font-bold text-[#081529]">PAGE ii</span>
//             </div>

//             <div className="relative z-10 my-auto space-y-6 max-w-xl mx-auto">
//               <div className="flex items-center justify-center gap-5 pb-2">
//                 <div className="flex items-center gap-3.5 bg-white border border-slate-200 px-4 py-3 rounded-2xl shadow-2xs">
//                   {renderEmpaLogo('w-14 h-14')}
//                   <div>
//                     <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-700 block">
//                       Published By
//                     </span>
//                     <span className="text-[8.5pt] font-extrabold text-[#081529]">
//                       Ethiopian Mathematics Professionals Association
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-3.5 bg-white border border-slate-200 px-4 py-3 rounded-2xl shadow-2xs">
//                   {renderHostLogo('w-14 h-14', false)}
//                   <div>
//                     <span className="text-[6.5pt] font-black uppercase tracking-widest text-[#0284c7] block">
//                       In Partnership With
//                     </span>
//                     <span className="text-[8.5pt] font-extrabold text-[#081529]">{confHost}</span>
//                   </div>
//                 </div>
//               </div>

//               <div className="bg-white border border-slate-200 border-l-4 border-l-[#081529] rounded-2xl p-6 space-y-4 shadow-2xs">
//                 <h2 className="text-[11pt] font-black uppercase tracking-wider text-[#081529] border-b border-slate-200 pb-2">
//                   Bibliographic &amp; Editorial Cataloging Data
//                 </h2>

//                 <div className="space-y-2.5 text-[8.8pt] text-slate-700">
//                   <p>
//                     <strong className="text-[#081529]">Official Title:</strong> {confTitle} —
//                     Official Program &amp; Book of Abstracts ({confAcronym})
//                   </p>
//                   <p>
//                     <strong className="text-[#081529]">Symposium Theme:</strong>{' '}
//                     <em className="cert-serif">&ldquo;{confTheme}&rdquo;</em>
//                   </p>
//                   <p>
//                     <strong className="text-[#081529]">Editorial Board:</strong> EMPA Scientific
//                     Program Sub-Committee ({cleanChairName}, Chair)
//                   </p>
//                   <p>
//                     <strong className="text-[#081529]">Host Institution &amp; Venue:</strong>{' '}
//                     {confHost} • {confVenue} ({confDateRange})
//                   </p>
//                   <p>
//                     <strong className="text-[#081529]">Recommended Citation:</strong>{' '}
//                     <span className="cert-mono text-[8pt] text-slate-600">
//                       Author(s), &ldquo;Paper Title,&rdquo; In: Proceedings of the {confTitle} (
//                       {confAcronym}), EMPA, Addis Ababa, Ethiopia, {confYear}.
//                     </span>
//                   </p>
//                 </div>
//               </div>

//               <div className="bg-slate-100/80 border border-slate-200 rounded-xl p-4 text-[8.2pt] text-slate-600 leading-relaxed cert-serif">
//                 <strong className="font-sans text-[7.5pt] uppercase tracking-wider text-[#081529] block mb-1">
//                   Peer-Review &amp; Academic Integrity Notice
//                 </strong>
//                 All contributed oral presentations and plenary abstracts compiled in this volume have
//                 undergone formal peer evaluation by the Scientific Program Sub-Committee of the
//                 Ethiopian Mathematics Professionals Association. Responsibility for the mathematical
//                 results and opinions expressed rests with the respective authors.
//               </div>
//             </div>

//             <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
//               <span>© {confYear} ETHIOPIAN MATHEMATICS PROFESSIONALS ASSOCIATION</span>
//               <span>ADDIS ABABA, ETHIOPIA</span>
//             </div>
//           </div>

//           {/* PAGE iii: FORMAL HALF-TITLE & DEDICATION PAGE */}
//           <div className="a4-sheet flex flex-col justify-between text-center">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/20" />
//             <div className="pointer-events-none absolute inset-[6.5mm] border border-amber-500/45" />

//             <div className="relative z-10 pt-4">
//               <span className="cert-mono text-[7.5pt] font-bold uppercase tracking-[0.25em] text-slate-400">
//                 {confAcronym} • {confYear}
//               </span>
//             </div>

//             <div className="relative z-10 my-auto space-y-6 px-8">
//               <div className="flex items-center justify-center gap-6">
//                 {renderEmpaLogo('w-20 h-20')}
//                 <span className="h-12 w-[1px] bg-slate-300" />
//                 {renderHostLogo('w-20 h-20', false)}
//               </div>

//               <div className="space-y-1">
//                 <span className="cert-amharic text-[11pt] font-bold text-[#081529] tracking-[0.04em] block">
//                   የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
//                 </span>
//                 <p className="text-[9.5pt] font-black uppercase tracking-[0.18em] text-[#081529]">
//                   Ethiopian Mathematics Professionals Association
//                 </p>
//                 <p className="text-[8pt] font-bold uppercase tracking-[0.16em] text-amber-700">
//                   In Academic Partnership with {confHost}
//                 </p>
//               </div>

//               <div className="flex items-center justify-center gap-2">
//                 <span className="h-[1.5px] w-20 bg-amber-500" />
//                 <span className="h-2 w-2 rotate-45 bg-[#081529]" />
//                 <span className="h-[1.5px] w-20 bg-amber-500" />
//               </div>

//               <div className="space-y-3 max-w-xl mx-auto">
//                 <span className="inline-block px-3.5 py-1 rounded-full bg-[#081529] text-amber-300 text-[7pt] font-black uppercase tracking-[0.22em]">
//                   Official Proceedings Monograph
//                 </span>
//                 <h1 className="text-[22pt] font-black uppercase tracking-tight text-[#081529] leading-snug">
//                   {confTitle}
//                 </h1>
//                 <p className="cert-serif italic text-[12pt] text-slate-700">
//                   &ldquo;{confTheme}&rdquo;
//                 </p>
//               </div>

//               <div className="pt-4 max-w-md mx-auto border-t border-slate-200 space-y-1 text-[8.5pt] text-slate-600">
//                 <p className="font-bold text-[#081529]">{confVenue}</p>
//                 <p>{confDateRange}</p>
//               </div>
//             </div>

//             <div className="relative z-10 pb-2 text-[7.5pt] cert-mono text-slate-500">
//               PAGE iii • OFFICIAL SCIENTIFIC PROCEEDINGS
//             </div>
//           </div>

//           {/* PAGE 01: CONTENTS & FRONT MATTER */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 space-y-7">
//               <div className="flex items-end justify-between border-b-2 border-[#081529] pb-3">
//                 <div>
//                   <span className="text-[8pt] font-black uppercase tracking-[0.25em] text-amber-700 block">
//                     Proceedings Directory
//                   </span>
//                   <h2 className="text-[18pt] font-black uppercase tracking-tight text-[#081529]">
//                     Contents
//                   </h2>
//                 </div>
//                 <span className="cert-mono text-[8.5pt] font-bold text-[#081529] bg-slate-200/70 px-2.5 py-0.5 rounded">
//                   {confAcronym} • {confYear}
//                 </span>
//               </div>

//               <div className="grid grid-cols-12 gap-8 pt-2">
//                 <div className="col-span-4 space-y-3 border-r border-slate-200 pr-5">
//                   <span className="text-[8pt] font-black uppercase tracking-widest text-[#081529] block">
//                     About This Volume
//                   </span>
//                   <p className="cert-serif text-[9.2pt] text-slate-700 leading-relaxed">
//                     This monograph compiles the official scientific timetable, keynote lectures,
//                     plenary panels, and peer-reviewed abstracts presented at the{' '}
//                     <strong className="text-[#081529]">{confTitle}</strong>.
//                   </p>
//                   <div className="pt-2 space-y-1.5 text-[8.5pt]">
//                     <div className="flex justify-between py-1 border-b border-slate-200">
//                       <span className="text-slate-600">Keynote Talks</span>
//                       <span className="cert-mono font-bold text-[#081529]">{keynotes.length}</span>
//                     </div>
//                     <div className="flex justify-between py-1 border-b border-slate-200">
//                       <span className="text-slate-600">Contributed Papers</span>
//                       <span className="cert-mono font-bold text-[#081529]">{oralPapers.length}</span>
//                     </div>
//                     <div className="flex justify-between py-1 border-b border-slate-200">
//                       <span className="text-slate-600">Scientific Tracks</span>
//                       <span className="cert-mono font-bold text-[#081529]">
//                         {Math.max(tracks.length - 1, 1)}
//                       </span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-span-8 space-y-6">
//                   <div>
//                     <span className="text-[8pt] font-black uppercase tracking-[0.2em] text-amber-700 block mb-3">
//                       Part I • Institutional Overview
//                     </span>
//                     <div className="space-y-3 text-[9.5pt]">
//                       <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
//                         <span className="flex-1">
//                           <strong className="cert-mono text-amber-700 mr-2">01</strong>
//                           Conference Sponsors &amp; Institutional Partners
//                         </span>
//                         <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
//                           p. 02
//                         </span>
//                       </div>
//                       <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
//                         <span className="flex-1">
//                           <strong className="cert-mono text-amber-700 mr-2">02</strong>
//                           Executive, Scientific &amp; National Olympiad Committees
//                         </span>
//                         <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
//                           p. 02
//                         </span>
//                       </div>
//                       <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
//                         <span className="flex-1">
//                           <strong className="cert-mono text-amber-700 mr-2">03</strong>
//                           Institutional, Presidential &amp; Chair Welcome Messages
//                         </span>
//                         <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
//                           pp. 03–06
//                         </span>
//                       </div>
//                     </div>
//                   </div>

//                   <div>
//                     <span className="text-[8pt] font-black uppercase tracking-[0.2em] text-[#0284c7] block mb-3">
//                       Part II • Scientific Program &amp; Abstracts
//                     </span>
//                     <div className="space-y-3 text-[9.5pt]">
//                       <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
//                         <span className="flex-1">
//                           <strong className="cert-mono text-[#0284c7] mr-2">{scheduleSecNum}</strong>
//                           Chronological Program &amp; Parallel Session Timetable
//                         </span>
//                         <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
//                           p. 07
//                         </span>
//                       </div>

//                       {keynoteSecNum && (
//                         <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
//                           <span className="flex-1">
//                             <strong className="cert-mono text-[#0284c7] mr-2">
//                               {keynoteSecNum}
//                             </strong>
//                             Keynote Addresses &amp; Plenary Lectures
//                           </span>
//                           <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
//                             p. 08
//                           </span>
//                         </div>
//                       )}

//                       {panelSecNum && (
//                         <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
//                           <span className="flex-1">
//                             <strong className="cert-mono text-[#0284c7] mr-2">{panelSecNum}</strong>
//                             Plenary Panel Discussions
//                           </span>
//                           <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
//                             p. 08
//                           </span>
//                         </div>
//                       )}

//                       <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
//                         <span className="flex-1">
//                           <strong className="cert-mono text-[#0284c7] mr-2">{papersSecNum}</strong>
//                           Contributed Oral Presentations &amp; Peer-Reviewed Abstracts
//                         </span>
//                         <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
//                           p. 08+
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
//               <span className="font-bold text-[#081529]">
//                 ETHIOPIAN MATHEMATICS PROFESSIONALS ASSOCIATION
//               </span>
//               <span className="font-bold text-[#081529]">PAGE 01</span>
//             </div>
//           </div>

//           {/* PAGE 02: SPONSORS & COMMITTEES */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 space-y-6">
//               <div className="space-y-3">
//                 <div className="flex items-baseline gap-3 border-b-2 border-[#081529] pb-2">
//                   <span className="cert-mono text-[11pt] font-black text-amber-600">01</span>
//                   <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#081529]">
//                     Sponsors &amp; Institutional Partners
//                   </h2>
//                 </div>

//                 <div className="grid grid-cols-3 gap-3">
//                   <div className="col-span-3 p-3.5 rounded-xl bg-[#081529] text-white flex items-center justify-between gap-4 border-l-4 border-l-amber-400">
//                     <div>
//                       <span className="text-[7.5pt] font-black uppercase tracking-[0.2em] text-amber-300 block">
//                         Principal Patrons &amp; Sponsors
//                       </span>
//                       <p className="text-[9.5pt] font-bold mt-0.5 leading-snug">{confSponsors}</p>
//                     </div>
//                     <span className="px-2.5 py-1 rounded bg-amber-400/20 border border-amber-400/40 text-amber-300 cert-mono text-[7.2pt] font-bold shrink-0">
//                       PATRON TIER
//                     </span>
//                   </div>

//                   <div className="col-span-2 p-3 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#0284c7]">
//                     <span className="text-[7.5pt] font-black uppercase tracking-widest text-[#081529] block">
//                       Academic &amp; International Partners
//                     </span>
//                     <p className="cert-serif text-[9pt] text-slate-800 mt-1 leading-snug">
//                       African Mathematical Union (AMU) • International Centre for Theoretical
//                       Physics (ICTP) • {confHost}
//                     </p>
//                   </div>

//                   <div className="col-span-1 p-3 rounded-xl bg-white border border-slate-200">
//                     <span className="text-[7.5pt] font-black uppercase tracking-widest text-slate-500 block">
//                       Supporting Partners
//                     </span>
//                     <p className="cert-serif text-[8.5pt] text-slate-700 mt-1 leading-snug">
//                       Commercial Bank of Ethiopia (CBE) • Regional Societies
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <div className="space-y-3">
//                 <div className="flex items-baseline gap-3 border-b-2 border-[#081529] pb-2">
//                   <span className="cert-mono text-[11pt] font-black text-amber-600">02</span>
//                   <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#081529]">
//                     Executive, Scientific &amp; National Committees
//                   </h2>
//                 </div>

//                 <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 pt-1 text-[9pt]">
//                   <div className="border-t-2 border-[#081529] pt-2">
//                     <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#081529]">
//                       EMPA Executive Committee
//                     </h3>
//                     <ul className="mt-1.5 space-y-1 cert-serif text-slate-800">
//                       <li>
//                         <strong>{cleanPresidentName}</strong> — President
//                       </li>
//                       <li>
//                         <strong>Dr. Tilahun Abebe</strong> — Vice President
//                       </li>
//                       <li>
//                         <strong>Dr. Endalcachew Chekole</strong> — Secretary General
//                       </li>
//                     </ul>
//                   </div>

//                   <div className="border-t-2 border-amber-500 pt-2">
//                     <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#081529]">
//                       Scientific Program Sub-Committee
//                     </h3>
//                     <p className="mt-1.5 cert-serif text-slate-800 leading-relaxed">
//                       <strong>{cleanChairName}</strong> (Chair) &amp; Thematic Track Review
//                       Panelists across Analysis, Algebra, Differential Equations, Optimization &amp;
//                       Data Science.
//                     </p>
//                   </div>

//                   <div className="border-t border-slate-300 pt-2">
//                     <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#081529]">
//                       Local Organizing Committee
//                     </h3>
//                     <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
//                       Chaired by <strong>{confHost}</strong> Department of Mathematics Faculty &amp;
//                       EMPA Secretariat Staff.
//                     </p>
//                   </div>

//                   <div className="border-t border-slate-300 pt-2">
//                     <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#081529]">
//                       International Advisory Board
//                     </h3>
//                     <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
//                       Distinguished scholars across African, European, and international
//                       mathematical research institutes.
//                     </p>
//                   </div>

//                   <div className="border-t border-slate-300 pt-2">
//                     <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#081529]">
//                       Olympiad Operation National Team
//                     </h3>
//                     <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
//                       Coordinating regional and national mathematics competitions for secondary and
//                       university students.
//                     </p>
//                   </div>

//                   <div className="border-t border-slate-300 pt-2">
//                     <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#081529]">
//                       Olympiad Technical Jury
//                     </h3>
//                     <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
//                       Problem proposers, jury members, and evaluators for the Ethiopian National
//                       Math Olympiad.
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
//               <span className="font-bold text-[#081529]">{confTitle.toUpperCase()}</span>
//               <span className="font-bold text-[#081529]">PAGE 02</span>
//             </div>
//           </div>

//           {/* =========================================================================
//               SECTION 03: WELCOME MESSAGES (PROPERLY PAGINATED ACROSS PAGES 03–06)
//               ========================================================================= */}

//           {/* PAGE 03: EMPA PRESIDENT & CONFERENCE CHAIR */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 space-y-4">
//               {renderSheetHeader('03', 'Institutional & Presidential Welcome Messages', false)}

//               {/* Card 1: EMPA President */}
//               <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-amber-500 space-y-2 shadow-2xs">
//                 <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
//                   <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#081529]">
//                     EMPA President’s Welcome Address
//                   </h3>
//                   <span className="cert-mono text-[8pt] font-bold text-amber-700">
//                     {cleanPresidentName}
//                   </span>
//                 </div>
//                 <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.46] whitespace-pre-line text-justify">
//                   {renderFormattedMessage(welcomeMessages.empaPresident)}
//                 </p>
//               </div>

//               {/* Card 2: Conference Chair & Coordinator */}
//               <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#0284c7] space-y-2 shadow-2xs">
//                 <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
//                   <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#081529]">
//                     Message from Scientific Program Chair &amp; Coordinator
//                   </h3>
//                   <span className="cert-mono text-[8pt] font-bold text-[#0284c7]">
//                     {cleanChairName}
//                   </span>
//                 </div>
//                 <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.46] whitespace-pre-line text-justify">
//                   {renderFormattedMessage(welcomeMessages.coordinator)}
//                 </p>
//               </div>
//             </div>

//             {renderSheetFooter('PAGE 03')}
//           </div>

//           {/* PAGE 04: HOST UNIVERSITY PRESIDENT + MILESTONE CALLOUT */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 space-y-5">
//               {renderSheetHeader('03', 'Host University Opening Speech', true)}

//               {/* Card: Host University President */}
//               <div className="p-5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#081529] space-y-2.5 shadow-2xs">
//                 <div className="flex justify-between items-baseline border-b border-slate-100 pb-2">
//                   <h3 className="text-[9.5pt] font-black uppercase tracking-wide text-[#081529]">
//                     Opening Speech by Host University President
//                   </h3>
//                   <span className="cert-mono text-[8pt] font-bold text-[#0284c7]">
//                     {confHost}
//                   </span>
//                 </div>
//                 <p className="cert-serif text-[9.5pt] text-slate-800 leading-[1.55] whitespace-pre-line text-justify">
//                   {renderFormattedMessage(welcomeMessages.hostPresident)}
//                 </p>
//               </div>

//               {/* Milestone Visual Highlight Box */}
//               <div className="rounded-xl bg-[#081529] text-white p-4 border-l-4 border-l-amber-400 flex items-center justify-between gap-4">
//                 <div className="space-y-1">
//                   <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block">
//                     Historic Institutional Milestone • 2012 – 2027
//                   </span>
//                   <p className="text-[9pt] font-bold text-white leading-snug">
//                     Celebrating 15 Years of Mathematical Excellence &amp; Outcome-Based Education (OBE) Innovation at {confHost}
//                   </p>
//                 </div>
//                 <span className="cert-mono text-[11pt] font-black text-amber-300 bg-white/10 px-3 py-1.5 rounded-lg border border-amber-400/30 shrink-0">
//                   15 YRS
//                 </span>
//               </div>
//             </div>

//             {renderSheetFooter('PAGE 04')}
//           </div>

//           {/* PAGE 05: RESEARCH & TECH TRANSFER VP + CNCS DEAN */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 space-y-4">
//               {renderSheetHeader('03', 'University Leadership & Academic Dean Messages', true)}

//               {/* Card: Research & Technology Transfer VP */}
//               <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-cyan-600 space-y-2 shadow-2xs">
//                 <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
//                   <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#081529]">
//                     Message by Vice President for Research &amp; Technology Transfer
//                   </h3>
//                   <span className="cert-mono text-[8pt] font-bold text-slate-600">
//                     {confHost}
//                   </span>
//                 </div>
//                 <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.45] whitespace-pre-line text-justify">
//                   {renderFormattedMessage(welcomeMessages.hostVp)}
//                 </p>
//               </div>

//               {/* Card: CNCS Dean */}
//               <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-emerald-600 space-y-2 shadow-2xs">
//                 <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
//                   <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#081529]">
//                     Message by Dean, College of Natural &amp; Computational Sciences
//                   </h3>
//                   <span className="cert-mono text-[8pt] font-bold text-emerald-700">
//                     {confHost}
//                   </span>
//                 </div>
//                 <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.45] whitespace-pre-line text-justify">
//                   {renderFormattedMessage(welcomeMessages.dean)}
//                 </p>
//               </div>
//             </div>

//             {renderSheetFooter('PAGE 05')}
//           </div>

//           {/* PAGE 06: HEAD OF MATHEMATICS DEPARTMENT + SYMPOSIUM LOGISTICS */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 space-y-5">
//               {renderSheetHeader('03', 'Departmental Address & Symposium Guidelines', true)}

//               {/* Card: Head, Department of Mathematics */}
//               <div className="p-5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-indigo-600 space-y-2.5 shadow-2xs">
//                 <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
//                   <h3 className="text-[9.2pt] font-black uppercase tracking-wide text-[#081529]">
//                     Message by Head, Department of Mathematics
//                   </h3>
//                   <span className="cert-mono text-[8pt] font-bold text-indigo-700">
//                     {confHost}
//                   </span>
//                 </div>
//                 <p className="cert-serif text-[9.3pt] text-slate-800 leading-[1.52] whitespace-pre-line text-justify">
//                   {renderFormattedMessage(welcomeMessages.deptHead)}
//                 </p>
//               </div>

//               {/* Symposium Hospitality & Proceedings Indexing Box */}
//               <div className="p-4 rounded-xl bg-slate-100/90 border border-slate-200 space-y-2">
//                 <span className="text-[7.5pt] font-black uppercase tracking-widest text-[#081529] block">
//                   Delegate Information &amp; Proceedings Publication
//                 </span>
//                 <p className="cert-serif text-[8.8pt] text-slate-700 leading-relaxed">
//                   All accepted oral presenters receive an official A4 Certificate of Presentation with a
//                   verifiable digital key. Selected full manuscripts presented during the symposium are
//                   invited for fast-track peer review and publication in the{' '}
//                   <strong>Journal of the Ethiopian Mathematics Professionals Association (JEMPA)</strong>{' '}
//                   at <span className="cert-mono text-[8pt] text-[#0284c7]">www.eth-math.org/journals</span>.
//                 </p>
//               </div>
//             </div>

//             {renderSheetFooter('PAGE 06')}
//           </div>

//           {/* =========================================================================
//               SECTION 04: CHRONOLOGICAL TIMETABLE WITH 4 DEDICATED PARALLEL COLUMNS
//               ========================================================================= */}
//           <div className="a4-sheet flex flex-col justify-between">
//             <div className="pointer-events-none absolute inset-[5mm] border border-[#081529]/15" />

//             <div className="relative z-10 space-y-3.5">
//               <div className="flex items-end justify-between border-b-2 border-[#081529] pb-2">
//                 <div className="flex items-baseline gap-3">
//                   <span className="cert-mono text-[11pt] font-black text-[#0284c7]">
//                     {scheduleSecNum}
//                   </span>
//                   <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#081529]">
//                     Scientific Program &amp; Parallel Timetable
//                   </h2>
//                 </div>
//                 <span className="cert-mono text-[8pt] font-bold text-slate-500">
//                   LOCAL TIME (EAT)
//                 </span>
//               </div>

//               {importantUpdates && (
//                 <div className="rounded-xl bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 p-3 text-[8.5pt] text-slate-800">
//                   <span className="text-[7pt] font-black uppercase tracking-widest text-amber-800 block mb-0.5">
//                     Important Symposium Notice
//                   </span>
//                   <p className="cert-serif leading-snug whitespace-pre-line">{importantUpdates}</p>
//                 </div>
//               )}

//                             {Object.entries(printGroupedByDate).map(([dateLabel, items]) => (
//                 <div key={`print-toc-${dateLabel}`} className="space-y-1.5 pt-1 avoid-break">
//                   <div className="bg-[#081529] text-white px-3 py-1.5 text-[9pt] font-bold flex justify-between items-center rounded-t">
//                     <span>{dateLabel}</span>
//                     <span className="cert-mono text-amber-300 text-[7.5pt] uppercase">
//                       {items.length} {items.length === 1 ? 'Session' : 'Sessions'}
//                     </span>
//                   </div>

//                   {/* 4 DEDICATED COLUMNS FOR PARALLEL SESSIONS */}
//                   <table className="w-full text-left border-collapse text-[8.2pt] border border-slate-300 bg-white">
//                     <thead className="border-b border-slate-300 uppercase cert-mono text-[6.8pt] text-slate-500 bg-slate-100">
//                       <tr>
//                         <th className="py-1.5 px-2 w-16 border-r border-slate-200">Time</th>
//                         <th className="py-1.5 px-2 w-24 border-r border-slate-200">Room / Hall</th>
//                         <th className="py-1.5 px-2 w-28 border-r border-slate-200">Track / Section</th>
//                         <th className="py-1.5 px-2">Presentation Title &amp; Presenter</th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-slate-200">
//                       {items.map((p) => {
//                         const t = safeParseDate(p.session_time);
//                         return (
//                           <tr key={`print-row-${p.item_type || 'paper'}-${p.id}`}>
//                             <td className="py-1.5 px-2 cert-mono font-bold text-[#081529] whitespace-nowrap align-top border-r border-slate-200">
//                               {t
//                                 ? t.toLocaleTimeString([], {
//                                   hour: '2-digit',
//                                   minute: '2-digit'
//                                 })
//                                 : 'TBA'}
//                             </td>
//                             <td className="py-1.5 px-2 font-semibold text-slate-800 align-top border-r border-slate-200 bg-amber-50/30">
//                               {p.room || 'Main Hall'}
//                             </td>
//                             <td className="py-1.5 px-2 font-bold text-[#0284c7] align-top border-r border-slate-200">
//                               {p.track_name || p.presentation_type || 'General'}
//                             </td>
//                             <td className="py-1.5 px-2 align-top">
//                               <span className="font-bold block text-slate-900 leading-snug">
//                                 <LatexRenderer content={cleanHtml(p.title)} />
//                               </span>
//                               <span className="cert-serif italic text-slate-600 text-[8pt]">
//                                 {p.presenter_name || p.authors_list}{' '}
//                                 {p.speaker_affiliation ? `(${p.speaker_affiliation})` : ''}
//                               </span>
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               ))}
//             </div>

//             <div className="border-t border-slate-300 pt-2.5 mt-4 flex justify-between text-[7.5pt] cert-mono text-slate-500">
//               <span className="font-bold text-[#081529]">{confTitle.toUpperCase()}</span>
//               <span className="font-bold text-[#081529]">SECTION {scheduleSecNum} • TIMETABLE</span>
//             </div>
//           </div>

//           {/* SECTION 05+: KEYNOTES & BOOK OF ABSTRACTS */}
//           <div className="a4-flow-sheet">
//             <div className="space-y-6">
//               {keynotes.length > 0 && (
//                 <div className="space-y-3.5">
//                   <div className="flex items-baseline gap-3 border-b-2 border-[#081529] pb-2">
//                     <span className="cert-mono text-[11pt] font-black text-[#0284c7]">
//                       {keynoteSecNum}
//                     </span>
//                     <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#081529]">
//                       Keynote &amp; Plenary Lectures
//                     </h2>
//                   </div>

//                   {keynotes.map((k, i) => {
//                     const kt = safeParseDate(k.session_time);
//                     return (
//                       <div
//                         key={`keynote-${k.id}`}
//                         className="avoid-break grid grid-cols-12 gap-4 p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-amber-500"
//                       >
//                         <div className="col-span-3 border-r border-slate-200 pr-3 space-y-1 cert-mono text-[7.5pt]">
//                           <span className="inline-block px-2 py-0.5 rounded bg-amber-400 text-[#081529] font-black">
//                             KN-{String(i + 1).padStart(2, '0')}
//                           </span>
//                           <div className="text-slate-700 font-bold pt-1">
//                             {kt
//                               ? kt.toLocaleTimeString([], {
//                                 hour: '2-digit',
//                                 minute: '2-digit'
//                               })
//                               : 'TBA'}
//                           </div>
//                           <div className="text-slate-500">{k.room || 'Main Hall'}</div>
//                         </div>

//                         <div className="col-span-9 space-y-1.5">
//                           <h3 className="text-[10.5pt] font-extrabold text-[#081529] leading-snug">
//                             <LatexRenderer content={cleanHtml(k.title)} />
//                           </h3>
//                           <p className="text-[8.5pt] font-bold text-amber-800">
//                             {k.presenter_name}{' '}
//                             {k.speaker_affiliation ? `— ${k.speaker_affiliation}` : ''}
//                           </p>
//                           {k.abstract && (
//                             <div className="cert-serif text-[9.2pt] text-slate-700 leading-relaxed text-justify pt-1">
//                               <LatexRenderer content={cleanHtml(k.abstract)} />
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}

//               {panels.length > 0 && (
//                 <div className="space-y-3">
//                   <div className="flex items-baseline gap-3 border-b-2 border-[#081529] pb-2">
//                     <span className="cert-mono text-[11pt] font-black text-[#0284c7]">
//                       {panelSecNum}
//                     </span>
//                     <h3 className="text-[14pt] font-black uppercase tracking-tight text-[#081529]">
//                       Plenary Panel Discussions
//                     </h3>
//                   </div>
//                   {panels.map((p, i) => (
//                     <div
//                       key={`panel-${p.id}`}
//                       className="avoid-break p-3.5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#081529] space-y-1"
//                     >
//                       <span className="cert-mono text-[7.5pt] font-bold text-[#081529]">
//                         PL-{String(i + 1).padStart(2, '0')}
//                       </span>
//                       <h4 className="text-[10pt] font-bold text-[#081529]">
//                         <LatexRenderer content={cleanHtml(p.title)} />
//                       </h4>
//                       <p className="text-[8.5pt] font-semibold text-slate-600">
//                         Moderator: {p.presenter_name}
//                       </p>
//                       {p.abstract && (
//                         <p className="cert-serif text-[9.2pt] text-slate-700 leading-relaxed">
//                           <LatexRenderer content={cleanHtml(p.abstract)} />
//                         </p>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}

//               <div className="space-y-3.5 pt-1">
//                 <div className="flex items-baseline gap-3 border-b-2 border-[#081529] pb-2">
//                   <span className="cert-mono text-[11pt] font-black text-[#0284c7]">
//                     {papersSecNum}
//                   </span>
//                   <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#081529]">
//                     Contributed Oral Presentations &amp; Abstracts
//                   </h2>
//                 </div>

//                 {oralPapers.map((paper, idx) => {
//                   const pt = safeParseDate(paper.session_time);
//                   return (
//                     <div
//                       key={`oral-${paper.id}`}
//                       className="avoid-break grid grid-cols-12 gap-4 p-3.5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-amber-500"
//                     >
//                       <div className="col-span-3 border-r border-slate-200 pr-3 space-y-1 cert-mono text-[7.5pt]">
//                         <span className="inline-block px-2 py-0.5 rounded bg-[#081529] text-amber-300 font-bold">
//                           OP-{String(idx + 1).padStart(2, '0')}
//                         </span>
//                         <div className="text-slate-800 font-bold pt-1">
//                           {pt
//                             ? pt.toLocaleTimeString([], {
//                               hour: '2-digit',
//                               minute: '2-digit'
//                             })
//                             : 'TBA'}
//                         </div>
//                         <div className="text-slate-500">{paper.room || 'Main Hall'}</div>
//                         <div className="text-[#0284c7] font-bold pt-1 leading-tight">
//                           {paper.track_name || 'General Mathematics'}
//                         </div>
//                         <div className="text-slate-400">
//                           REF: CONF-{String(paper.id || 1000 + idx).padStart(4, '0')}
//                         </div>
//                       </div>

//                       <div className="col-span-9 space-y-1.5">
//                         <h4 className="text-[10.5pt] font-extrabold text-[#081529] leading-snug">
//                           <LatexRenderer content={cleanHtml(paper.title)} />
//                         </h4>
//                         <p className="text-[8.5pt] font-semibold text-slate-700">
//                           {paper.authors_list || paper.presenter_name}
//                         </p>
//                         {paper.abstract && (
//                           <div className="cert-serif text-[9.2pt] text-slate-800 leading-[1.52] text-justify pt-1 border-t border-slate-100">
//                             <LatexRenderer content={cleanHtml(paper.abstract)} />
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>

//             <div className="pt-6 text-center text-[8pt] text-slate-500 border-t-2 border-[#081529] space-y-1 avoid-break">
//               <p className="font-black uppercase tracking-[0.2em] text-[#081529]">
//                 Ethiopian Mathematics Professionals Association (EMPA)
//               </p>
//               <p className="cert-mono">www.eth-math.org • conference@eth-math.org</p>
//             </div>
//           </div>

//           {/* BACK COVER */}
//           <div className="a4-back-cover">
//             <div className="pointer-events-none absolute inset-[6mm] border border-amber-400/35 z-10" />

//             <div
//               style={{
//                 position: 'absolute',
//                 right: 0,
//                 top: 0,
//                 bottom: 0,
//                 width: '5mm',
//                 background: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 55%, #38bdf8 100%)'
//               }}
//             />

//             <svg
//               aria-hidden="true"
//               viewBox="0 0 800 1120"
//               className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.12]"
//             >
//               <circle cx="160" cy="860" r="220" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
//               <circle
//                 cx="160"
//                 cy="860"
//                 r="155"
//                 fill="none"
//                 stroke="#38bdf8"
//                 strokeWidth="1"
//                 strokeDasharray="6 5"
//               />
//               <circle cx="160" cy="860" r="90" fill="none" stroke="#fbbf24" strokeWidth="0.9" />
//             </svg>

//             <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-5">
//               <div className="flex items-center gap-3.5">
//                 {renderEmpaLogo('w-14 h-14')}
//                 <div>
//                   <span className="cert-amharic text-[10pt] font-bold text-amber-300 tracking-[0.04em] block">
//                     የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
//                   </span>
//                   <span className="text-[8.5pt] font-black uppercase tracking-[0.16em] text-white block">
//                     Ethiopian Mathematics Professionals Association
//                   </span>
//                 </div>
//               </div>
//               <div className="flex items-center gap-3">
//                 {renderHostLogo('w-14 h-14', true)}
//                 <span className="cert-mono text-[7.5pt] px-3 py-1 rounded-full bg-white/10 border border-white/20 text-amber-300 font-bold">
//                   ARCHIVAL MONOGRAPH • {confYear}
//                 </span>
//               </div>
//             </div>

//             <div className="relative z-10 my-auto space-y-6">
//               <div className="space-y-2.5 max-w-xl">
//                 <span className="text-[7.5pt] font-black uppercase tracking-[0.22em] text-cyan-300 block">
//                   About the Association
//                 </span>
//                 <h2 className="text-[16pt] font-black uppercase tracking-tight text-white">
//                   Advancing Mathematical Sciences in Ethiopia Since 1978
//                 </h2>
//                 <p className="cert-serif text-[10pt] text-slate-300 leading-relaxed">
//                   Founded in 1978, the Ethiopian Mathematics Professionals Association (EMPA) is
//                   the premier national scholarly society dedicated to promoting mathematical
//                   research, university-industry modeling, mathematics education, and the Ethiopian
//                   National Mathematics Olympiad.
//                 </p>
//               </div>

//               <div className="grid grid-cols-2 gap-4 bg-white/5 border border-white/15 rounded-2xl p-5 text-[8.2pt]">
//                 <div className="space-y-2">
//                   <div>
//                     <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-300 block">
//                       Volume Title
//                     </span>
//                     <span className="font-bold text-white">
//                       {confTitle} — Official Program &amp; Book of Abstracts
//                     </span>
//                   </div>
//                   <div>
//                     <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-300 block">
//                       Editorial Board
//                     </span>
//                     <span className="text-slate-200">
//                       EMPA Scientific Program Sub-Committee ({cleanChairName}, Chair)
//                     </span>
//                   </div>
//                   <div>
//                     <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-300 block">
//                       Host &amp; Venue
//                     </span>
//                     <span className="text-slate-200">
//                       {confHost} • {confVenue}
//                     </span>
//                   </div>
//                 </div>

//                 <div className="space-y-2 border-l border-white/15 pl-4">
//                   <div>
//                     <span className="text-[6.5pt] font-black uppercase tracking-widest text-cyan-300 block">
//                       Principal Patrons &amp; Sponsors
//                     </span>
//                     <span className="text-slate-200 leading-snug block">{confSponsors}</span>
//                   </div>
//                   <div>
//                     <span className="text-[6.5pt] font-black uppercase tracking-widest text-cyan-300 block">
//                       Citation &amp; Open Access
//                     </span>
//                     <span className="cert-mono text-[7.5pt] text-slate-300 block">
//                       In Proceedings of {confAcronym}, EMPA, Addis Ababa, {confYear}.
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex items-center justify-between gap-4 bg-white/10 border border-amber-400/35 rounded-2xl p-4">
//                 <div className="space-y-1">
//                   <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block">
//                     Live Conference Portal &amp; Credential Verification
//                   </span>
//                   <p className="text-[8.5pt] text-slate-200 leading-snug">
//                     Visit the official EMPA digital portal for live schedules, digital abstracts,
//                     and presenter certificate verification:
//                   </p>
//                   <span className="cert-mono text-[7.8pt] font-bold text-cyan-300 block pt-0.5 break-all">
//                     {liveProceedingsUrl}
//                   </span>
//                 </div>
//                 {backCoverQrUrl && (
//                   <img
//                     src={backCoverQrUrl}
//                     alt={`Open ${confAcronym} Digital Portal`}
//                     onError={(e) => {
//                       e.currentTarget.style.display = 'none';
//                     }}
//                     className="w-[21mm] h-[21mm] rounded-xl bg-white p-1 shrink-0"
//                   />
//                 )}
//               </div>
//             </div>

//             <div className="relative z-10 border-t border-white/20 pt-4 flex items-end justify-between text-[7.8pt] text-slate-300">
//               <div className="space-y-0.5">
//                 <span className="font-black uppercase tracking-wider text-white block">
//                   EMPA National Secretariat
//                 </span>
//                 <span className="block">
//                   Department of Mathematics Building, Addis Ababa University • Addis Ababa, Ethiopia
//                 </span>
//                 <span className="cert-mono text-amber-300 block">
//                   Email: conference@eth-math.org • Web: www.eth-math.org
//                 </span>
//               </div>

//               <div className="text-right cert-serif italic text-[10pt] text-cyan-300">
//                 <span>
//                   <i>e</i>
//                   <sup className="not-italic text-[7pt]">iπ</sup> +{' '}
//                   <span className="not-italic">1 = 0</span>
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {citingPaper && <CitationModal paper={citingPaper} onClose={() => setCitingPaper(null)} />}
//     </div>
//   );
// };

// export default ConferenceScheduleView;





// src/components/pages/conferences/ConferenceScheduleView.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Clock,
  User,
  Search,
  ChevronDown,
  CalendarPlus,
  Quote,
  ChevronLeft,
  ChevronRight,
  Printer,
  BookOpen,
  Sparkles,
  Layers,
  Bell,
  ArrowUpRight,
  Library,
  Building2
} from 'lucide-react';
import { API_BASE_URL } from '../../../utils/constants';
import LatexRenderer from '../../common/LatexRenderer';
import CitationModal from './common/CitationModal';
import { formatBilingualTime } from '../../../utils/ethiopianTimeHelper';

const cleanHtml = (text) => (text ? text.replace(/<[^>]*>?/gm, '').trim() : '');

const cleanRoleSuffix = (name) => {
  if (!name) return '';
  return name
    .replace(/\(.*?\)/g, '')
    .replace(/\b(Scientific Program Committee Chair|Program Committee Chair|Committee Chair|Program Chair|President|EMPA)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
};

// Clean Venue Resolution (Avoids "Wolkite, Ethiopia, Wolkite" duplication)
const resolveCleanVenue = (venue, location, city, fallback = 'Addis Ababa University') => {
  const rawVenue = (venue || location || '').trim();
  const rawCity = (city || '').trim();
  if (rawVenue && rawCity) {
    if (
      rawVenue.toLowerCase().includes(rawCity.toLowerCase()) ||
      rawVenue.includes(',') ||
      rawVenue.toLowerCase().includes('ethiopia')
    ) {
      return rawVenue;
    }
    return `${rawVenue}, ${rawCity}`;
  }
  return rawVenue || rawCity || fallback;
};

// Cross-browser safe date parser (prevents Invalid Date on Safari/iOS)
const safeParseDate = (val) => {
  if (!val || (typeof val !== 'string' && !(val instanceof Date))) return null;
  if (typeof val === 'string' && val.startsWith('0000')) return null;
  const normalized = typeof val === 'string' ? val.trim().replace(' ', 'T') : val;
  const d = new Date(normalized);
  if (isNaN(d.getTime()) || d.getFullYear() < 1978) return null;
  return d;
};

// Safe formatter for **bold** and *italic* text in welcome letters (zero XSS risk)
const renderFormattedMessage = (text) => {
  if (!text) return null;
  const parts = String(text).split(/(\*\*.*?\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#061528]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const ConferenceScheduleView = ({ conferenceId }) => {
  const navigate = useNavigate();

  const [activeConferences, setActiveConferences] = useState([]);
  const [pastConferences, setPastConferences] = useState([]);
  const [selectedConfId, setSelectedConfId] = useState('');
  const [schedule, setSchedule] = useState([]);
  const [conferenceInfo, setConferenceInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);
  const [search, setSearch] = useState('');
  const [archiveSearch, setArchiveSearch] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('all');
  const [expandedPaperId, setExpandedPaperId] = useState(null);
  const [citingPaper, setCitingPaper] = useState(null);
  const [hostLogoFailed, setHostLogoFailed] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const openPastConferenceResource = (confObj) => {
    if (!confObj) return;

    const directUrl = confObj.proceedings_pdf_url || confObj.resource_url;
    if (directUrl && /^https?:\/\//i.test(directUrl)) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (directUrl && directUrl.startsWith('/')) {
      navigate(directUrl);
      return;
    }

    const queryTerm = encodeURIComponent(confObj.acronym || confObj.title || '');
    navigate(`/resources?conference=${confObj.id}&search=${queryTerm}`);
  };

  // 1. Fetch official conferences and classify into Current/Upcoming vs. Concluded
  useEffect(() => {
    const fetchOfficialConferences = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/conference-papers/public/events`);
        const allConfs = res.data.data || [];

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const parseEndOfDay = (val) => {
          const d = safeParseDate(val);
          if (!d) return null;
          d.setHours(23, 59, 59, 999);
          return d;
        };

        const activeOrUpcoming = [];
        const concluded = [];

        allConfs.forEach((c) => {
          const status = (c.status || '').toLowerCase().trim();
          const isExplicitlyPast = ['completed', 'concluded', 'past', 'archived'].includes(status);

          if (isExplicitlyPast) {
            concluded.push(c);
            return;
          }

          const candidateDates = [
            c.end_date,
            c.start_date,
            c.conference_date,
            c.event_date,
            c.submission_end_date,
            c.submission_start_date,
            c.paper_submission_end,
            c.paper_submission_start
          ]
            .map(parseEndOfDay)
            .filter(Boolean);

          const hasFutureOrCurrentDate =
            candidateDates.length === 0 || candidateDates.some((d) => d >= todayStart);

          if (hasFutureOrCurrentDate) {
            activeOrUpcoming.push(c);
          } else {
            concluded.push(c);
          }
        });

        activeOrUpcoming.sort((a, b) => {
          const da = parseEndOfDay(a.start_date || a.conference_date || a.submission_start_date);
          const db = parseEndOfDay(b.start_date || b.conference_date || b.submission_start_date);
          if (!da && !db) return 0;
          if (!da) return 1;
          if (!db) return -1;
          return da - db;
        });

        concluded.sort((a, b) => {
          const da = parseEndOfDay(a.end_date || a.start_date || a.conference_date);
          const db = parseEndOfDay(b.end_date || b.start_date || b.conference_date);
          return (db ? db.getTime() : 0) - (da ? da.getTime() : 0);
        });

        setActiveConferences(activeOrUpcoming);
        setPastConferences(concluded);

        if (
          conferenceId &&
          activeOrUpcoming.some((c) => c.id?.toString() === conferenceId.toString())
        ) {
          setSelectedConfId(conferenceId.toString());
        } else if (activeOrUpcoming.length > 0) {
          setSelectedConfId(activeOrUpcoming[0].id.toString());
        } else {
          setSelectedConfId('');
          setConferenceInfo(null);
          setSchedule([]);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load official conferences:', err);
        setLoading(false);
      }
    };
    fetchOfficialConferences();
  }, [conferenceId]);

  // 2. Fetch Program Timetable ONLY for the selected active/upcoming conference
  useEffect(() => {
    const fetchProgramAndInfo = async () => {
      if (!selectedConfId) {
        setSchedule([]);
        setConferenceInfo(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      const matched = activeConferences.find(
        (c) => c.id?.toString() === selectedConfId.toString()
      );
      if (matched) setConferenceInfo(matched);

      try {
        const resProg = await axios.get(
          `${API_BASE_URL}/conference-papers/public/program/${selectedConfId}`
        );
        setSchedule(resProg.data.data || []);
        if (resProg.data.conference) {
          setConferenceInfo(resProg.data.conference);
        }
      } catch (err) {
        console.error('Failed to load schedule:', err);
        setSchedule([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProgramAndInfo();
  }, [selectedConfId, activeConferences]);

  const handleConferenceSelectChange = (value) => {
    if (value.startsWith('past:')) {
      const pastId = value.replace('past:', '');
      const pastConf = pastConferences.find((c) => c.id?.toString() === pastId);
      openPastConferenceResource(pastConf);
      return;
    }

    setSelectedConfId(value);
    setCurrentPage(1);
    setSelectedTrack('all');
  };

  const generateGoogleCalendarUrl = (item) => {
    const startTime = safeParseDate(item.session_time);
    if (!startTime) return '#';
    const endTime = new Date(startTime.getTime() + (item.duration_minutes || 45) * 60 * 1000);
    const toGCalDate = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const title = encodeURIComponent(`[EMPA] ${cleanHtml(item.title)}`);
    const details = encodeURIComponent(
      `Speaker/Presenter: ${item.presenter_name}\nAbstract:\n${cleanHtml(item.abstract || '')}`
    );
    const location = encodeURIComponent(item.room || 'Main Auditorium');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${toGCalDate(
      startTime
    )}/${toGCalDate(endTime)}&details=${details}&location=${location}`;
  };

  const filteredSchedule = schedule.filter((item) => {
    const q = search.toLowerCase();
    const matchesSearch =
      cleanHtml(item.title).toLowerCase().includes(q) ||
      (item.presenter_name && item.presenter_name.toLowerCase().includes(q)) ||
      (item.authors_list && item.authors_list.toLowerCase().includes(q));
    const matchesTrack =
      selectedTrack === 'all' || (item.track_name || 'General') === selectedTrack;
    return matchesSearch && matchesTrack;
  });

  const filteredPastConferences = pastConferences.filter((pc) => {
    const q = archiveSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (pc.title && pc.title.toLowerCase().includes(q)) ||
      (pc.acronym && pc.acronym.toLowerCase().includes(q)) ||
      (pc.theme && pc.theme.toLowerCase().includes(q)) ||
      (pc.host_institution && pc.host_institution.toLowerCase().includes(q)) ||
      (pc.location && pc.location.toLowerCase().includes(q))
    );
  });

  const totalPages = Math.ceil(filteredSchedule.length / itemsPerPage) || 1;
  const paginatedItems = filteredSchedule.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const groupedByDate = paginatedItems.reduce((acc, curr) => {
    const parsedDate = safeParseDate(curr.session_time);
    const dateKey = parsedDate
      ? parsedDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        })
      : 'Program Sessions';
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(curr);
    return acc;
  }, {});

  const printGroupedByDate = filteredSchedule.reduce((acc, curr) => {
    const parsedDate = safeParseDate(curr.session_time);
    const dateKey = parsedDate
      ? parsedDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        })
      : 'Program Sessions';
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(curr);
    return acc;
  }, {});

  const tracks = ['all', ...new Set(schedule.map((s) => s.track_name || 'General').filter(Boolean))];

  const startDateParsed = safeParseDate(conferenceInfo?.start_date);
  const endDateParsed = safeParseDate(conferenceInfo?.end_date);
  const confYear = startDateParsed ? startDateParsed.getFullYear() : new Date().getFullYear();

  const rawConfTitle =
    conferenceInfo?.title || 'Annual National Conference on Mathematical Sciences';
  const confTitle = /^\d+$/.test(rawConfTitle.trim())
    ? `The ${rawConfTitle} Annual National Conference on Mathematical Sciences`
    : rawConfTitle;
  const confAcronym = conferenceInfo?.acronym || `EMPA-${confYear}`;
  const confTheme =
    conferenceInfo?.theme || 'Frontiers in Pure, Applied & Computational Mathematics';

  const confVenue = resolveCleanVenue(
    conferenceInfo?.venue,
    conferenceInfo?.location,
    conferenceInfo?.city,
    'Addis Ababa University'
  );

  const confHost = conferenceInfo?.host_institution || 'Addis Ababa University (AAU)';

  const backendOrigin = API_BASE_URL.replace(/\/api(\/v\d+)?\/?$/i, '');
  const rawHostLogo =
    conferenceInfo?.host_logo_url ||
    conferenceInfo?.logo_url ||
    conferenceInfo?.university_logo ||
    '';

  const resolvedHostLogoUrl = (() => {
    if (!rawHostLogo) return '';
    if (/^https?:\/\/|^data:|^blob:/i.test(rawHostLogo)) return rawHostLogo;

    const normalizedPath = (rawHostLogo.startsWith('/') ? rawHostLogo : `/${rawHostLogo}`).replace(
      /^\/image\//i,
      '/images/'
    );

    if (/^\/images\//i.test(normalizedPath)) {
      return `${window.location.origin}${process.env.PUBLIC_URL || ''}${normalizedPath}`;
    }

    return `${backendOrigin}${normalizedPath}`;
  })();

  useEffect(() => {
    setHostLogoFailed(false);
  }, [resolvedHostLogoUrl]);

  const empaLogoUrl = `${window.location.origin}${process.env.PUBLIC_URL || ''}/images/empa_logo.jpg`;

  const hostInitials =
    confHost
      .replace(/\(.*?\)/g, '')
      .trim()
      .split(/\s+/)
      .filter((w) => /^[A-Z]/.test(w))
      .slice(0, 3)
      .map((w) => w[0])
      .join('') || 'HOST';

  const renderHostLogo = (sizeClass = 'w-14 h-14', darkBg = false) => {
    if (resolvedHostLogoUrl && !hostLogoFailed) {
      return (
        <div
          className={`${sizeClass} rounded-2xl bg-white p-1.5 flex items-center justify-center overflow-hidden shadow-md shrink-0`}
        >
          <img
            src={resolvedHostLogoUrl}
            alt={`${confHost} Logo`}
            onError={() => setHostLogoFailed(true)}
            className="max-h-full max-w-full w-auto h-auto object-contain"
          />
        </div>
      );
    }
    return (
      <div
        className={`${sizeClass} rounded-2xl flex items-center justify-center text-[9pt] font-black shadow-md shrink-0 ${
          darkBg
            ? 'bg-white/15 text-white border border-white/25'
            : 'bg-[#061528] text-white'
        }`}
      >
        {hostInitials}
      </div>
    );
  };

  const renderEmpaLogo = (sizeClass = 'w-14 h-14') => (
    <div
      className={`${sizeClass} rounded-2xl bg-white p-1.5 flex items-center justify-center overflow-hidden shadow-md shrink-0`}
    >
      <img
        src={empaLogoUrl}
        alt="EMPA Official Logo"
        className="max-h-full max-w-full w-auto h-auto object-contain"
      />
    </div>
  );

  const confSponsors =
    conferenceInfo?.sponsors_text ||
    'Ministry of Innovation & Technology (MInT) • African Mathematical Union (AMU) • International Centre for Theoretical Physics (ICTP)';

  const cleanPresidentName = cleanRoleSuffix(
    conferenceInfo?.signatory_president_name || 'Samuel Asefa Fufa (PhD)'
  );
  const cleanChairName = cleanRoleSuffix(
    conferenceInfo?.signatory_chair_name || 'Dr. Tilahun Abebe'
  );

  // Welcome Messages: Uses DB values if set in Admin Dashboard, otherwise falls back cleanly to official EMPA/WKU texts
  const welcomeMessages = {
    empaPresident:
      conferenceInfo?.empa_president_message ||
      `Dear Colleagues and Students,

On behalf of the Ethiopian Mathematics Professionals’ Association (EMPA) and myself, I warmly congratulate the Department of Mathematics at Wolkite University on celebrating fifteen remarkable years of achievement.

The Department is one of EMPA’s most valued partners and Olympiad centers. Through its proactive leadership—including hosting mathematics competitions and participating in our 8th and 9th Annual Conferences as well as the 2nd and 3rd National Mathematics Olympiads—it has consistently helped turn shared initiatives into reality. EMPA is especially proud that Wolkite University is co-organizing the **10th Annual Conference on Mathematics and Mathematics Education** and the **4th Ethiopian National Mathematics Olympiad** in 2019 E.C., placing the University at the heart of Ethiopia’s mathematical community. Thus, EMPA is deeply grateful to the University leadership and the Department for this commitment.

We value the Department’s ongoing dedication to advancing mathematics education, fostering rigorous scientific inquiry, and nurturing the next generation of mathematicians, educators, and innovators. As you look ahead, we encourage the Department to build on this strong foundation by deepening interdisciplinary research, embracing computational and emerging technologies, and expanding international partnerships. With sustained commitment, we are confident the Department is well positioned to become an internationally recognized center of excellence in mathematical research and technological advancement.

With warm congratulations,
**Samuel Asefa Fufa (PhD)**
President, Ethiopian Mathematics Professionals’ Association (EMPA)
Addis Ababa, Ethiopia`,

    hostPresident:
      conferenceInfo?.host_president_message ||
      `On behalf of Wolkite University and on my own behalf, I would like to extend a warm welcome and heartfelt gratitude to the Department of Mathematics, the Ethiopian Mathematics Professionals Association (EMPA), and the entire WKU community as we prepare to host this prestigious gathering under the inspiring grand theme: *“Mathematics Lights the Way.”*

Our university is proud to be one of the vibrant third-generation higher education institutions in Ethiopia, actively expanding both its undergraduate and postgraduate programs in regular and continuing education across various colleges and schools. Within the College of Natural and Computational Sciences, the Department of Mathematics stands as a foundational pillar essential to the advancement of modern science, engineering, data-driven technologies, and quantitative reasoning.

This upcoming gathering holds special significance for our institution, as it coincides with a historic milestone: **Honoring 15 Years of Growth and Achievement of the Department of Mathematics at Wolkite University (2012–2027)**. Since its establishment in 2012, the department has grown remarkably. A cornerstone of this growth is the active implementation of its revised Outcome-Based Education curriculum, rolled out in the 2025/26 Academic Year, which equips our students with specialized, real-world skills in Applied Mathematics.

International conferences and national olympiads provide invaluable platforms to reflect on scientific progress, encourage young mathematical talent, present groundbreaking research, and build collaborative bridges. In today's rapidly evolving world, mathematical science underpins every major technological and socio-economic breakthrough. Therefore, I am confident that the discussions generated during this grand event will illuminate solutions for national and global development demands.

I extend my sincere appreciation to the CNCS Dean, the Head and staff of the Department of Mathematics, the organizing committees, and EMPA for their vital collaboration. I wish all participants, delegates, and young Olympiad competitors a fruitful, inspiring exchange of ideas and a pleasant stay at Wolkite University.

— **Abdelmuhsin Hassen Alajib (PhD)**
President, Wolkite University`,

    hostVp:
      conferenceInfo?.host_vp_message ||
      `Dear Members of EMPA, Honored Guests, Fellow Scholars, and WKU Community,

It is a deep personal and professional honor to welcome you to Wolkite University for this Conference and the Ethiopian National Mathematics Olympiad, organized under the grand theme: *“Mathematics Lights the Way.”*

As both a faculty member of the Department of Mathematics and an active member of EMPA, this gathering holds immense meaning for me. It marks a proud moment as we celebrate **15 Years of Growth and Achievement (2012–2027)** of our department. Over the past decade and a half, our department has transitioned toward high-impact research. Following the rollout of our revised **OBE curriculum in the 2025/26 Academic Year**, our academic focus centers firmly on **Applied Mathematics (Financial Mathematics, Optimization, and Computational Modeling)** to address complex industrial, economic, and technological challenges.

Professional platforms like EMPA, together with national olympiads, play a transformative role: inspiring early interest in STEM, advancing teaching methodologies, establishing modern computational research labs, and fostering collaborative research across borders. As our theme asserts, mathematics truly lights the path forward for sustainable technological advancement and scientific innovation.

I extend my heartfelt gratitude to WKU management, the EMPA executive committee, the CNCS Dean, and the organizing committee for bringing this event to fruition. I wish researchers and Olympiad participants a fruitful and memorable experience.

— **Yohannes Gebru Aemro (PhD)**
Vice President for Research and Technology Transfer, Wolkite University`,

    dean:
      conferenceInfo?.dean_message ||
      `On behalf of the College of Natural and Computational Sciences (CNCS), it gives me great joy to welcome you all to Wolkite University, held in collaboration with **EMPA** under the theme *“Mathematics Lights the Way.”*

The College of Natural and Computational Sciences was launched during Wolkite University’s establishment in 2012. Over the past 15 years (2012–2027), CNCS has expanded significantly, now encompassing seven active departments offering diverse undergraduate and postgraduate programs.

As we celebrate **15 Years of Academic Growth of the Department of Mathematics**, we celebrate one of our foundational pillars. The active implementation of the department’s revised **Outcome-Based Education (OBE) curriculum**, introduced in the 2025/26 Academic Year with a strong focus on **Applied Mathematics (Financial Mathematics, Optimization, and Computational Modeling)**, demonstrates our commitment to delivering industry-relevant, practical scientific education.

I wish all researchers, delegates, and young Olympiad participants an engaging, inspiring exchange of mathematical knowledge.

— **Sebsib Muanenda (Assistant Professor)**
Dean, College of Natural and Computational Sciences, Wolkite University`,

    deptHead:
      conferenceInfo?.dept_head_message ||
      `Your Excellencies Wolkite University Officials, Executive Members of EMPA, CNCS Dean, Distinguished Guests, Olympiad Contestants, and Students,

On behalf of the Department of Mathematics, it is my absolute privilege to welcome you to Wolkite University under the theme: *“Mathematics Lights the Way.”*

This event is the crown jewel of our **15th Anniversary Celebrations (2012–2027)**. Since launching in 2012 as a pioneer department, we have grown into a center of academic excellence. To meet modern developmental demands, we are currently implementing our revised **Outcome-Based Education (OBE) curriculum**, introduced in the 2025/26 Academic Year. This curriculum centers our focus on **Applied Mathematics—specifically Financial Mathematics, Optimization, and Computational Modeling**.

To support this practical curriculum, our department—with the strong backing of WKU leadership and the CNCS Dean’s Office—continues to expand its computational facilities, research labs, and academic partnerships.

We are excited to host international scholars alongside Ethiopia’s brightest young mathematical minds competing in the National Mathematics Olympiad. We look forward to engaging in rich scientific dialogues and building strong research collaborations with you all.

Welcome to Wolkite University once again!

— **Yetneberk Kuma Feyissa (PhD)**
Head, Department of Mathematics, Wolkite University`,

    coordinator:
      conferenceInfo?.coordinator_message ||
      `Dear Keynote Speakers, Peer Reviewers, Contributors, and Olympiad Contestants,

As Chair of the Scientific Program Committee and Conference Coordinator, it is a distinct honor to welcome you to this landmark scientific assembly. Organizing both our national research conference and the Ethiopian National Mathematical Olympiad requires sustained coordination across universities, scientific referees, and institutional partners.

All contributed manuscripts included in this monograph have undergone rigorous double-blind peer review across Pure Mathematics, Applied Modeling, Computational Science & AI, and Mathematics Education. We extend our profound appreciation to all reviewers, session chairs, and local organizers at **${confHost}** whose dedication ensured a seamless scholarly experience.

Wishing everyone productive mathematical deliberations and lasting collaborations!

— **${cleanChairName}**
Chair, Scientific Program Committee & Conference Coordinator`
  };

  const importantUpdates = conferenceInfo?.important_updates?.trim() || '';

  const confDateRange = startDateParsed
    ? `${startDateParsed.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })}${
        endDateParsed && conferenceInfo.end_date !== conferenceInfo.start_date
          ? ` – ${endDateParsed.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}`
          : ''
      }`
    : `${confYear}`;

  const isLocalhost =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const publicOrigin = isLocalhost ? 'https://www.eth-math.org' : window.location.origin;

  const liveProceedingsUrl = `${publicOrigin}/conferences${
    selectedConfId ? `?conference=${selectedConfId}` : ''
  }`;

  const backCoverQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&color=061528&data=${encodeURIComponent(
    liveProceedingsUrl
  )}`;

  const keynotes = schedule.filter(
    (s) => s.item_type === 'special' && ['keynote', 'plenary'].includes(s.presentation_type)
  );
  const panels = schedule.filter(
    (s) => s.item_type === 'special' && s.presentation_type === 'panel'
  );
  const oralPapers = schedule.filter((s) => s.item_type === 'paper' || !s.item_type);

  let sectionCounter = 3;
  const scheduleSecNum = String(++sectionCounter).padStart(2, '0');
  const keynoteSecNum = keynotes.length > 0 ? String(++sectionCounter).padStart(2, '0') : null;
  const panelSecNum = panels.length > 0 ? String(++sectionCounter).padStart(2, '0') : null;
  const papersSecNum = String(++sectionCounter).padStart(2, '0');

  // Helper to render consistent Header & Footer on Welcome Message A4 Sheets
  const renderSheetHeader = (sectionNum, sectionHeading, isContinuation = false) => (
    <div className="relative z-10 flex items-end justify-between border-b-2 border-[#061528] pb-2">
      <div className="flex items-baseline gap-3">
        <span className="cert-mono text-[11pt] font-black text-[#C69214]">{sectionNum}</span>
        <h2 className="text-[13pt] font-black uppercase tracking-tight text-[#061528]">
          {sectionHeading}{' '}
          {isContinuation && (
            <span className="text-[9pt] text-slate-400 font-bold ml-1">(Continued)</span>
          )}
        </h2>
      </div>
      <span className="cert-mono text-[7.5pt] font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded">
        {confAcronym} • {confYear}
      </span>
    </div>
  );

  const renderSheetFooter = (pageLabel) => (
    <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
      <span className="font-bold text-[#061528] truncate max-w-[140mm]">
        {confTitle.toUpperCase()}
      </span>
      <span className="font-bold text-[#061528] shrink-0">{pageLabel}</span>
    </div>
  );

  // CHROME-SAFE ISOLATED IFRAME PRINT HANDLER (Prevents empty pages in Google Chrome)
  const handlePrint = () => {
    const bookNode = document.getElementById('academic-book-of-abstracts');
    if (!bookNode || isPrinting) return;

    setIsPrinting(true);
    const safeAcronym = confAcronym.replace(/[\\/:*?"<>|]/g, '').trim();
    const desiredFilename = `${safeAcronym} - Official Program & Book of Abstracts`;
    const originalTitle = document.title;

    document.title = desiredFilename;

    const clonedBook = bookNode.cloneNode(true);
    clonedBook.style.display = 'block';

    clonedBook.querySelectorAll('img').forEach((img) => {
      const srcAttr = img.getAttribute('src');
      if (srcAttr && srcAttr.startsWith('/')) {
        img.setAttribute('src', `${window.location.origin}${srcAttr}`);
      }
    });

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map((el) => el.outerHTML)
      .join('\n');

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <base href="${window.location.origin}/" />
          <title>${desiredFilename}</title>
          ${styles}
          <style>
            @page {
              size: A4 portrait;
              margin: 0mm !important;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            html, body {
              width: 210mm !important;
              height: auto !important;
              margin: 0 !important;
              padding: 0 !important;
              background: #ffffff !important;
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
            }
            #academic-book-of-abstracts {
              display: block !important;
              position: relative !important;
              left: 0 !important;
              top: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              width: 210mm !important;
              background: #ffffff !important;
              color: #0f172a;
              font-size: 9.5pt;
              line-height: 1.45;
            }
            #academic-book-of-abstracts .cert-amharic {
              font-family: 'Noto Sans Ethiopic', 'Nyala', sans-serif !important;
            }
            #academic-book-of-abstracts .cert-serif {
              font-family: 'EB Garamond', 'Georgia', 'Times New Roman', serif !important;
            }
            #academic-book-of-abstracts .cert-mono {
              font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
              font-variant-numeric: tabular-nums !important;
            }
            .a4-cover {
              width: 210mm !important;
              height: 297mm !important;
              min-height: 297mm !important;
              max-height: 297mm !important;
              margin: 0 !important;
              padding: 15mm 16mm !important;
              display: grid !important;
              grid-template-rows: auto 1fr auto !important;
              align-items: center !important;
              overflow: hidden !important;
              position: relative !important;
              background-color: #061528 !important;
              color: #ffffff !important;
              page-break-after: always !important;
              break-after: page !important;
            }
            .a4-back-cover {
              width: 210mm !important;
              height: 297mm !important;
              min-height: 297mm !important;
              max-height: 297mm !important;
              margin: 0 !important;
              padding: 15mm 18mm !important;
              display: grid !important;
              grid-template-rows: auto 1fr auto !important;
              overflow: hidden !important;
              position: relative !important;
              background-color: #061528 !important;
              color: #ffffff !important;
              page-break-before: always !important;
              break-before: page !important;
            }
            .a4-sheet {
              width: 210mm !important;
              height: 297mm !important;
              min-height: 297mm !important;
              max-height: 297mm !important;
              margin: 0 !important;
              padding: 14mm 16mm !important;
              page-break-after: always !important;
              break-after: page !important;
              overflow: hidden !important;
              position: relative !important;
              background: radial-gradient(circle at 88% 12%, #ffffff 0%, #fcfbf7 62%, #f5f2e9 100%) !important;
            }
            .a4-flow-sheet {
              width: 210mm !important;
              min-height: 297mm !important;
              margin: 0 !important;
              padding: 14mm 16mm !important;
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
              background-color: #fcfbf7 !important;
            }
            .a4-break-after {
              page-break-after: always !important;
              break-after: page !important;
            }
            .avoid-break {
              break-inside: avoid !important;
              page-break-inside: avoid !important;
            }
            thead {
              display: table-header-group;
            }
            tr {
              break-inside: avoid;
              page-break-inside: avoid;
            }
          </style>
        </head>
        <body>
          ${clonedBook.outerHTML}
        </body>
      </html>
    `);
    doc.close();

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.title = originalTitle;
      setIsPrinting(false);
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    };

    iframe.onload = async () => {
      const iframeImgs = Array.from(doc.querySelectorAll('img'));
      await Promise.all(
        iframeImgs.map((img) => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = () => {
              img.style.display = 'none';
              resolve();
            };
            setTimeout(resolve, 2500);
          });
        })
      );

      setTimeout(() => {
        if (!iframe.contentWindow) {
          cleanup();
          return;
        }
        iframe.contentWindow.focus();
        iframe.contentWindow.onafterprint = cleanup;
        iframe.contentWindow.print();
        setTimeout(cleanup, 60000);
      }, 250);
    };
  };

  return (
    <div className="space-y-6 font-sans">
      {/* =========================================================================
          MODE A: ACTIVE OR UPCOMING CONFERENCE HERO HEADER (DARK SECTION)
          ========================================================================= */}
      {activeConferences.length > 0 && conferenceInfo && (
        <div className="no-print relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] text-white p-6 md:p-8 shadow-xl border border-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-6 -bottom-6 text-white/[0.04] font-serif italic text-7xl md:text-8xl tracking-tight"
          >
            ∫<sub className="text-4xl">Ω</sub> ∇u·∇v dx = λ∫<sub className="text-4xl">Ω</sub> uv dx
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C69214]/15 border border-[#C69214]/35 text-[#F2C94C] text-[11px] font-mono font-semibold uppercase tracking-widest">
                <Sparkles size={13} />
                <span>{confAcronym} • Scientific Program &amp; Book of Abstracts</span>
              </div>

              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-white leading-snug">
                {confTitle}
              </h2>

              <p className="text-xs md:text-sm text-slate-200 font-serif italic">{confTheme}</p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-slate-300 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#F2C94C]" />
                  {confDateRange}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-sky-300" />
                  {confVenue}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen size={14} className="text-[#F2C94C]" />
                  Host: {confHost}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <span className="block text-base font-mono font-bold text-[#F2C94C]">
                    {keynotes.length}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
                    Keynotes
                  </span>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <span className="block text-base font-mono font-bold text-white">
                    {oralPapers.length}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
                    Papers
                  </span>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <span className="block text-base font-mono font-bold text-sky-300">
                    {Math.max(tracks.length - 1, 1)}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
                    Tracks
                  </span>
                </div>
              </div>

              {schedule.length > 0 && (
                <button
                  onClick={handlePrint}
                  disabled={isPrinting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C69214] hover:bg-[#b08010] text-[#061528] rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow-lg active:scale-[0.99] disabled:opacity-60"
                >
                  <Printer size={15} />
                  <span>{isPrinting ? 'Preparing PDF...' : 'Export Book of Abstracts (A4 PDF)'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODE B: OFF-SEASON PROCEEDINGS ARCHIVE HERO (WHEN NO ACTIVE CONFERENCE)
          ========================================================================= */}
      {!loading && activeConferences.length === 0 && (
        <div className="no-print relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] text-white p-6 md:p-8 shadow-xl border border-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-4 -bottom-6 text-white/[0.04] font-serif italic text-7xl md:text-8xl tracking-tight"
          >
            ∑ H<sup className="text-4xl">n</sup>(M; ℝ)
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C69214]/15 border border-[#C69214]/35 text-[#F2C94C] text-[11px] font-mono font-semibold uppercase tracking-widest">
                <Library size={13} />
                <span>EMPA Archival Monograph Series</span>
              </div>

              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-white leading-snug">
                Symposium Proceedings &amp; Books of Abstracts
              </h2>

              <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                No live conference timetable is currently in session. Finalized Books of Abstracts
                and peer-reviewed proceedings from concluded EMPA annual conferences are permanently
                archived in the Resources repository below.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
                <span className="block text-lg font-mono font-bold text-[#F2C94C]">
                  {pastConferences.length}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
                  Archived Editions
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/resources')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C69214] hover:bg-[#b08010] text-[#061528] rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow-lg active:scale-[0.99]"
              >
                <BookOpen size={15} />
                <span>Open Full Resources Library</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WEB IMPORTANT SYMPOSIUM UPDATES BANNER */}
      {activeConferences.length > 0 && importantUpdates && (
        <div className="no-print rounded-2xl bg-amber-50/70 border border-[#C69214]/40 border-l-4 border-l-[#C69214] p-4 flex items-start gap-3 shadow-xs">
          <div className="p-2 rounded-xl bg-[#C69214]/15 text-[#9a6f0a] shrink-0 mt-0.5">
            <Bell size={16} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#9a6f0a] block">
              Important Symposium Notice • {confAcronym}
            </span>
            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
              {importantUpdates}
            </p>
          </div>
        </div>
      )}

      {/* WEB FILTER & CONFERENCE SELECTOR BAR */}
      <div className="no-print bg-white p-4 md:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#0B2545]/5 text-[#134074]">
            <Calendar size={18} />
          </div>
          <select
            value={selectedConfId}
            onChange={(e) => handleConferenceSelectChange(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-[#0B2545] p-2.5 rounded-xl text-xs font-bold outline-none shadow-xs min-w-[280px] focus:ring-2 focus:ring-[#134074]"
          >
            {activeConferences.length === 0 && (
              <option value="">Select a Concluded Conference Volume...</option>
            )}

            {activeConferences.length > 0 && (
              <optgroup label="Current & Upcoming Programs">
                {activeConferences.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </optgroup>
            )}

            {pastConferences.length > 0 && (
              <optgroup label="Concluded Conferences (Book of Abstracts in Resources)">
                {pastConferences.map((c) => (
                  <option key={`past-${c.id}`} value={`past:${c.id}`}>
                    {c.title} — Open Book of Abstracts ↗
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        {activeConferences.length > 0 && schedule.length > 0 ? (
          <>
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search keynotes, authors, theorems, topics..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-[#134074] outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Layers size={15} className="text-slate-400 hidden sm:block" />
              <select
                value={selectedTrack}
                onChange={(e) => {
                  setSelectedTrack(e.target.value);
                  setCurrentPage(1);
                }}
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-[#0B2545] outline-none focus:ring-2 focus:ring-[#134074]"
              >
                {tracks.map((t) => (
                  <option key={t} value={t}>
                    {t === 'all' ? 'All Sessions & Tracks' : t}
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <div className="relative flex-grow max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Filter past conferences by year, host university, or theme..."
              value={archiveSearch}
              onChange={(e) => setArchiveSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-[#134074] outline-none"
            />
          </div>
        )}
      </div>

      {/* =========================================================================
          MAIN CONTENT: ACTIVE TIMETABLE OR EDITORIAL ARCHIVE CARDS
          ========================================================================= */}
      {loading ? (
        <div className="no-print py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-500">
            <Clock size={14} className="animate-spin text-[#C69214]" />
            Compiling Scientific Program...
          </div>
        </div>
      ) : activeConferences.length > 0 && schedule.length > 0 ? (
        <div className="no-print space-y-8">
          {Object.entries(groupedByDate).map(([dateLabel, items]) => (
            <div key={dateLabel} className="space-y-4">
              <div className="flex items-center gap-2.5 border-b-2 border-[#0B2545]/15 pb-2.5">
                <span className="p-1.5 rounded-lg bg-[#0B2545] text-[#F2C94C]">
                  <Calendar size={15} />
                </span>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B2545]">
                  {dateLabel}
                </h3>
                <span className="text-xs font-mono text-slate-600 font-semibold ml-auto bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                  {items.length} Sessions
                </span>
              </div>

              <div className="grid gap-3.5">
                {items.map((item) => {
                  const isExpanded = expandedPaperId === item.id;
                  const sessionTime = item.session_time
                    ? formatBilingualTime(item.session_time)
                    : 'Time TBA';
                  const isKeynote =
                    item.item_type === 'special' &&
                    ['keynote', 'plenary'].includes(item.presentation_type);

                  return (
                    <div
                      key={`${item.item_type || 'paper'}-${item.id}`}
                      className={`bg-white rounded-2xl border p-5 shadow-xs transition ${
                        isKeynote
                          ? 'border-l-4 border-l-[#C69214] border-amber-200 bg-gradient-to-r from-amber-50/40 to-white'
                          : 'border-l-4 border-l-[#134074] border-slate-200 hover:border-slate-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2 flex-grow">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-[#0B2545] bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200">
                              <Clock size={12} className="text-[#C69214]" /> {sessionTime}
                            </span>
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-50 px-2.5 py-0.5 rounded-lg border border-slate-200">
                              <MapPin size={12} className="text-[#134074]" />{' '}
                              {item.room || 'Main Hall'}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${
                                isKeynote
                                  ? 'bg-[#C69214]/15 text-[#8a6307] border-[#C69214]/35'
                                  : 'bg-[#0B2545]/5 text-[#0B2545] border-[#0B2545]/15'
                              }`}
                            >
                              {item.presentation_type || 'Oral'}
                            </span>
                            {item.track_name && (
                              <span className="text-[11px] font-semibold text-slate-500">
                                • {item.track_name}
                              </span>
                            )}
                          </div>

                          <h4 className="text-base font-bold text-[#061528] leading-snug">
                            <LatexRenderer content={cleanHtml(item.title)} />
                          </h4>

                          <p className="text-xs text-slate-600 flex items-center gap-1.5">
                            <User size={13} className="text-slate-400 shrink-0" />
                            <span className="font-semibold text-slate-700">
                              {item.presenter_name || item.authors_list}{' '}
                              {item.speaker_affiliation ? `(${item.speaker_affiliation})` : ''}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.session_time && (
                            <a
                              href={generateGoogleCalendarUrl(item)}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#0B2545] bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 transition"
                            >
                              <CalendarPlus size={13} className="text-[#134074]" />
                              <span>Calendar</span>
                            </a>
                          )}
                          {item.item_type === 'paper' && (
                            <button
                              onClick={() => setCitingPaper(item)}
                              className="flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#0B2545] bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 transition"
                            >
                              <Quote size={13} className="text-[#C69214]" />
                              <span>Cite</span>
                            </button>
                          )}
                          {item.abstract && (
                            <button
                              onClick={() => setExpandedPaperId(isExpanded ? null : item.id)}
                              className="flex items-center gap-1 text-xs font-bold text-[#0B2545] bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 transition"
                            >
                              <span>Abstract</span>
                              <ChevronDown
                                size={14}
                                className={`transform transition duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}
                        </div>
                      </div>

                      {isExpanded && item.abstract && (
                        <div className="mt-4 pt-4 border-t border-slate-200/80 bg-slate-50 p-4 rounded-xl text-xs text-slate-800 leading-relaxed font-serif">
                          <LatexRenderer content={cleanHtml(item.abstract)} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="flex justify-between items-center pt-6 border-t border-slate-200">
              <span className="text-xs font-mono text-slate-500 font-bold">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  className="p-2 border border-slate-200 bg-white rounded-xl disabled:opacity-30 hover:bg-slate-50 text-[#0B2545]"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  className="p-2 border border-slate-200 bg-white rounded-xl disabled:opacity-30 hover:bg-slate-50 text-[#0B2545]"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {activeConferences.length > 0 && schedule.length === 0 && (
            <div className="no-print bg-white rounded-2xl p-10 text-center border border-dashed border-slate-300 space-y-2">
              <Calendar className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="text-base font-bold text-[#0B2545]">No Timetable Scheduled Yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                The Scientific Committee has not yet published session times and rooms for{' '}
                <strong className="text-[#0B2545]">{confTitle}</strong>. You can explore concluded
                symposium proceedings below.
              </p>
            </div>
          )}

          {/* Previous Conferences / Proceedings Archive */}
          <div className="no-print space-y-5 pt-2">
            {activeConferences.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C69214] block">
                    EMPA Archival Monograph Series
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0B2545]">
                    Previous Conferences &amp; Books of Abstracts ({pastConferences.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#061528] hover:bg-[#134074] text-[#F2C94C] rounded-xl text-xs font-extrabold uppercase tracking-wider transition shrink-0"
                >
                  <BookOpen size={14} />
                  <span>Open Full Resources Library</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            )}

            {filteredPastConferences.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300 space-y-2">
                <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="text-base font-bold text-[#0B2545]">No Concluded Conferences Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Concluded conferences and their finalized Books of Abstracts will appear here
                  automatically once their end dates pass.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredPastConferences.map((pc) => {
                  const startD = safeParseDate(pc.start_date);
                  const endD = safeParseDate(pc.end_date);
                  const year = startD ? startD.getFullYear() : endD ? endD.getFullYear() : '';
                  const dateSummary = startD
                    ? startD.toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })
                    : year || 'Concluded Symposium';
                  const venueLabel = resolveCleanVenue(
                    pc.venue,
                    pc.location,
                    pc.city,
                    pc.host_institution || 'Ethiopia'
                  );

                  return (
                    <div
                      key={pc.id}
                      onClick={() => openPastConferenceResource(pc)}
                      className="group cursor-pointer bg-white rounded-2xl border border-slate-200 border-l-4 border-l-[#0B2545] hover:border-l-[#C69214] p-6 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#061528] text-[#F2C94C] text-[10px] font-mono font-bold uppercase tracking-widest">
                            {pc.acronym || `EMPA ${year}`}
                          </span>
                          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                            Proceedings Monograph
                          </span>
                        </div>

                        <h3 className="text-lg font-extrabold text-[#061528] group-hover:text-[#134074] leading-snug transition-colors">
                          {pc.title}
                        </h3>

                        {pc.theme && (
                          <p className="text-xs text-slate-600 font-serif italic line-clamp-2">
                            &ldquo;{pc.theme}&rdquo;
                          </p>
                        )}

                        <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <Calendar size={13} className="text-[#C69214] shrink-0" />
                            <span className="font-semibold">{dateSummary}</span>
                          </div>
                          {pc.host_institution && (
                            <div className="flex items-center gap-2">
                              <Building2 size={13} className="text-[#134074] shrink-0" />
                              <span className="font-medium">{pc.host_institution}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <MapPin size={13} className="text-slate-400 shrink-0" />
                            <span>{venueLabel}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-400">
                          Archived in Resources
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-50 group-hover:bg-[#061528] text-[#0B2545] group-hover:text-[#F2C94C] border border-slate-200 group-hover:border-[#061528] text-xs font-extrabold uppercase tracking-wider transition-all">
                          <BookOpen size={13} />
                          <span>Book of Abstracts</span>
                          <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* =========================================================================
          A4 PRINT & PDF MONOGRAPH (HIDDEN ON SCREEN, ISOLATED IFRAME FOR CHROME)
          ========================================================================= */}
      {activeConferences.length > 0 && conferenceInfo && (
        <div
          id="academic-book-of-abstracts"
          style={{ display: 'none' }}
          className="font-sans text-slate-900 bg-white !m-0 !p-0"
        >
          {/* FRONT COVER */}
          <div className="a4-cover">
            <div className="pointer-events-none absolute inset-[6mm] border border-amber-400/35 z-10" />

            <svg
              aria-hidden="true"
              viewBox="0 0 800 1120"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.15]"
            >
              <defs>
                <pattern id="mathGrid" width="64" height="64" patternUnits="userSpaceOnUse">
                  <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#38bdf8" strokeWidth="0.55" />
                </pattern>
              </defs>
              <rect width="800" height="1120" fill="url(#mathGrid)" />
              <circle cx="655" cy="260" r="245" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
              <circle
                cx="655"
                cy="260"
                r="175"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.1"
                strokeDasharray="6 5"
              />
              <circle cx="655" cy="260" r="105" fill="none" stroke="#fbbf24" strokeWidth="0.9" />
              <path
                d="M 410 260 Q 655 395 900 260"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.1"
              />
              <path
                d="M 655 15 Q 520 260 655 505"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="1.1"
              />
              <path
                d="M 110 880 A 230 230 0 0 1 340 650 A 142 142 0 0 1 482 792 A 88 88 0 0 1 394 880 A 54 54 0 0 1 340 826"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.4"
              />
            </svg>

            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '5mm',
                background: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 55%, #38bdf8 100%)'
              }}
            />

            {/* ROW 1: TOP MASTHEAD */}
            <div className="relative z-10 w-full flex items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div className="flex items-center gap-4 min-w-0">
                {renderEmpaLogo('w-16 h-16')}
                <div className="space-y-0.5 min-w-0">
                  <span className="cert-amharic text-[10.5pt] font-bold tracking-[0.04em] text-amber-300 block">
                    የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
                  </span>
                  <span className="text-[8.5pt] font-black uppercase tracking-[0.14em] text-white block">
                    Ethiopian Mathematics Professionals Association
                  </span>
                  <span className="cert-mono text-[7pt] tracking-widest text-cyan-300 uppercase block">
                    EST. 1978 • ADDIS ABABA, ETHIOPIA
                  </span>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-3 bg-white/10 border border-white/20 px-3.5 py-2.5 rounded-2xl">
                {renderHostLogo('w-16 h-16', true)}
                <div className="text-right cert-mono text-[8pt] leading-tight">
                  <span className="block font-bold text-amber-300">{confAcronym}</span>
                  <span className="text-cyan-300">PROCEEDINGS • {confYear}</span>
                </div>
              </div>
            </div>

            {/* ROW 2: EDITORIAL TITLE BLOCK */}
            <div className="relative z-10 w-full space-y-5 pr-4">
              <div className="inline-block px-3.5 py-1.5 rounded-full bg-amber-400 text-[#061528] text-[7.8pt] font-black uppercase tracking-[0.22em]">
                Official Program &amp; Book of Abstracts
              </div>

              <h1 className="text-[26pt] font-black uppercase tracking-tight leading-[1.14] text-white">
                {confTitle}
              </h1>

              <div className="flex items-center gap-2.5">
                <span className="h-[2px] w-20 bg-amber-400" />
                <span className="h-2 w-2 rotate-45 bg-cyan-400" />
                <span className="h-[2px] w-10 bg-cyan-400/60" />
              </div>

              <p className="cert-serif italic text-[12.5pt] text-slate-200 leading-relaxed max-w-lg">
                &ldquo;{confTheme}&rdquo;
              </p>

              <div className="pt-2 cert-serif italic text-[10.5pt] text-cyan-300 tracking-wide">
                <span className="not-italic font-normal text-[12.5pt] mr-0.5">∫</span>
                <sub className="not-italic text-[7.5pt] mr-1">Ω</sub>
                ∇<i>u</i> · ∇<i>v</i> d<i>x</i> = <span className="not-italic">λ</span>{' '}
                <span className="not-italic font-normal text-[12.5pt] mx-0.5">∫</span>
                <sub className="not-italic text-[7.5pt] mr-1">Ω</sub>
                <i>u v</i> d<i>x</i>
                <span className="mx-4 text-amber-400/50 not-italic">•</span>
                <span className="not-italic">dim</span> <i>H</i>
                <sup className="text-[7.5pt]"><i>i</i></sup>(Ω) = <span className="not-italic">∞</span>
              </div>
            </div>

            {/* ROW 3: BOTTOM METADATA & COLOPHON */}
            <div className="relative z-10 w-full space-y-3">
              <div className="grid grid-cols-3 gap-4 border-t border-b border-white/20 py-3.5 text-left">
                <div>
                  <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block mb-1">
                    Symposium Dates
                  </span>
                  <span className="text-[8.5pt] font-bold text-white leading-snug block">
                    {confDateRange}
                  </span>
                </div>
                <div className="border-l border-white/15 pl-3.5">
                  <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-cyan-300 block mb-1">
                    Conference Venue
                  </span>
                  <span className="text-[8.5pt] font-bold text-white leading-snug block">
                    {confVenue}
                  </span>
                </div>
                <div className="border-l border-white/15 pl-3.5">
                  <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block mb-1">
                    Host Institution
                  </span>
                  <span className="text-[8.5pt] font-bold text-white leading-snug block">
                    {confHost}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[8pt] text-slate-300">
                <span>
                  Edited by the{' '}
                  <strong className="text-white">Scientific Sub-Committee of EMPA</strong>
                </span>
                <span className="cert-mono text-amber-300 font-bold">www.eth-math.org</span>
              </div>
            </div>
          </div>

          {/* PAGE ii: INSIDE COVER & ARCHIVAL COLOPHON */}
          <div className="a4-sheet flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/15" />

            <div className="relative z-10 flex items-center justify-between border-b border-slate-300 pb-3">
              <span className="cert-mono text-[7.5pt] font-bold uppercase tracking-widest text-slate-500">
                {confAcronym} • ARCHIVAL PUBLICATION RECORD
              </span>
              <span className="cert-mono text-[7.5pt] font-bold text-[#061528]">PAGE ii</span>
            </div>

            <div className="relative z-10 my-auto space-y-6 max-w-xl mx-auto">
              <div className="flex items-center justify-center gap-5 pb-2">
                <div className="flex items-center gap-3.5 bg-white border border-slate-200 px-4 py-3 rounded-2xl shadow-2xs">
                  {renderEmpaLogo('w-14 h-14')}
                  <div>
                    <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-700 block">
                      Published By
                    </span>
                    <span className="text-[8.5pt] font-extrabold text-[#061528]">
                      Ethiopian Mathematics Professionals Association
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 bg-white border border-slate-200 px-4 py-3 rounded-2xl shadow-2xs">
                  {renderHostLogo('w-14 h-14', false)}
                  <div>
                    <span className="text-[6.5pt] font-black uppercase tracking-widest text-[#134074] block">
                      In Partnership With
                    </span>
                    <span className="text-[8.5pt] font-extrabold text-[#061528]">{confHost}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 border-l-4 border-l-[#061528] rounded-2xl p-6 space-y-4 shadow-2xs">
                <h2 className="text-[11pt] font-black uppercase tracking-wider text-[#061528] border-b border-slate-200 pb-2">
                  Bibliographic &amp; Editorial Cataloging Data
                </h2>

                <div className="space-y-2.5 text-[8.8pt] text-slate-700">
                  <p>
                    <strong className="text-[#061528]">Official Title:</strong> {confTitle} —
                    Official Program &amp; Book of Abstracts ({confAcronym})
                  </p>
                  <p>
                    <strong className="text-[#061528]">Symposium Theme:</strong>{' '}
                    <em className="cert-serif">&ldquo;{confTheme}&rdquo;</em>
                  </p>
                  <p>
                    <strong className="text-[#061528]">Editorial Board:</strong> EMPA Scientific
                    Program Sub-Committee ({cleanChairName}, Chair)
                  </p>
                  <p>
                    <strong className="text-[#061528]">Host Institution &amp; Venue:</strong>{' '}
                    {confHost} • {confVenue} ({confDateRange})
                  </p>
                  <p>
                    <strong className="text-[#061528]">Recommended Citation:</strong>{' '}
                    <span className="cert-mono text-[8pt] text-slate-600">
                      Author(s), &ldquo;Paper Title,&rdquo; In: Proceedings of the {confTitle} (
                      {confAcronym}), EMPA, Addis Ababa, Ethiopia, {confYear}.
                    </span>
                  </p>
                </div>
              </div>

              <div className="bg-slate-100/80 border border-slate-200 rounded-xl p-4 text-[8.2pt] text-slate-600 leading-relaxed cert-serif">
                <strong className="font-sans text-[7.5pt] uppercase tracking-wider text-[#061528] block mb-1">
                  Peer-Review &amp; Academic Integrity Notice
                </strong>
                All contributed oral presentations and plenary abstracts compiled in this volume have
                undergone formal peer evaluation by the Scientific Program Sub-Committee of the
                Ethiopian Mathematics Professionals Association. Responsibility for the mathematical
                results and opinions expressed rests with the respective authors.
              </div>
            </div>

            <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
              <span>© {confYear} ETHIOPIAN MATHEMATICS PROFESSIONALS ASSOCIATION</span>
              <span>ADDIS ABABA, ETHIOPIA</span>
            </div>
          </div>

          {/* PAGE iii: FORMAL HALF-TITLE & DEDICATION PAGE */}
          <div className="a4-sheet flex flex-col justify-between text-center">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/20" />
            <div className="pointer-events-none absolute inset-[6.5mm] border border-amber-500/45" />

            <div className="relative z-10 pt-4">
              <span className="cert-mono text-[7.5pt] font-bold uppercase tracking-[0.25em] text-slate-400">
                {confAcronym} • {confYear}
              </span>
            </div>

            <div className="relative z-10 my-auto space-y-6 px-8">
              <div className="flex items-center justify-center gap-6">
                {renderEmpaLogo('w-20 h-20')}
                <span className="h-12 w-[1px] bg-slate-300" />
                {renderHostLogo('w-20 h-20', false)}
              </div>

              <div className="space-y-1">
                <span className="cert-amharic text-[11pt] font-bold text-[#061528] tracking-[0.04em] block">
                  የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
                </span>
                <p className="text-[9.5pt] font-black uppercase tracking-[0.18em] text-[#061528]">
                  Ethiopian Mathematics Professionals Association
                </p>
                <p className="text-[8pt] font-bold uppercase tracking-[0.16em] text-amber-700">
                  In Academic Partnership with {confHost}
                </p>
              </div>

              <div className="flex items-center justify-center gap-2">
                <span className="h-[1.5px] w-20 bg-amber-500" />
                <span className="h-2 w-2 rotate-45 bg-[#061528]" />
                <span className="h-[1.5px] w-20 bg-amber-500" />
              </div>

              <div className="space-y-3 max-w-xl mx-auto">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#061528] text-amber-300 text-[7pt] font-black uppercase tracking-[0.22em]">
                  Official Proceedings Monograph
                </span>
                <h1 className="text-[22pt] font-black uppercase tracking-tight text-[#061528] leading-snug">
                  {confTitle}
                </h1>
                <p className="cert-serif italic text-[12pt] text-slate-700">
                  &ldquo;{confTheme}&rdquo;
                </p>
              </div>

              <div className="pt-4 max-w-md mx-auto border-t border-slate-200 space-y-1 text-[8.5pt] text-slate-600">
                <p className="font-bold text-[#061528]">{confVenue}</p>
                <p>{confDateRange}</p>
              </div>
            </div>

            <div className="relative z-10 pb-2 text-[7.5pt] cert-mono text-slate-500">
              PAGE iii • OFFICIAL SCIENTIFIC PROCEEDINGS
            </div>
          </div>

          {/* PAGE 01: CONTENTS & FRONT MATTER */}
          <div className="a4-sheet flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/15" />

            <div className="relative z-10 space-y-7">
              <div className="flex items-end justify-between border-b-2 border-[#061528] pb-3">
                <div>
                  <span className="text-[8pt] font-black uppercase tracking-[0.25em] text-amber-700 block">
                    Proceedings Directory
                  </span>
                  <h2 className="text-[18pt] font-black uppercase tracking-tight text-[#061528]">
                    Contents
                  </h2>
                </div>
                <span className="cert-mono text-[8.5pt] font-bold text-[#061528] bg-slate-200/70 px-2.5 py-0.5 rounded">
                  {confAcronym} • {confYear}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-8 pt-2">
                <div className="col-span-4 space-y-3 border-r border-slate-200 pr-5">
                  <span className="text-[8pt] font-black uppercase tracking-widest text-[#061528] block">
                    About This Volume
                  </span>
                  <p className="cert-serif text-[9.2pt] text-slate-700 leading-relaxed">
                    This monograph compiles the official scientific timetable, keynote lectures,
                    plenary panels, and peer-reviewed abstracts presented at the{' '}
                    <strong className="text-[#061528]">{confTitle}</strong>.
                  </p>
                  <div className="pt-2 space-y-1.5 text-[8.5pt]">
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-600">Keynote Talks</span>
                      <span className="cert-mono font-bold text-[#061528]">{keynotes.length}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-600">Contributed Papers</span>
                      <span className="cert-mono font-bold text-[#061528]">
                        {oralPapers.length}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-600">Scientific Tracks</span>
                      <span className="cert-mono font-bold text-[#061528]">
                        {Math.max(tracks.length - 1, 1)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="col-span-8 space-y-6">
                  <div>
                    <span className="text-[8pt] font-black uppercase tracking-[0.2em] text-amber-700 block mb-3">
                      Part I • Institutional Overview
                    </span>
                    <div className="space-y-3 text-[9.5pt]">
                      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
                        <span className="flex-1">
                          <strong className="cert-mono text-amber-700 mr-2">01</strong>
                          Conference Sponsors &amp; Institutional Partners
                        </span>
                        <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
                          p. 02
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
                        <span className="flex-1">
                          <strong className="cert-mono text-amber-700 mr-2">02</strong>
                          Executive, Scientific &amp; National Olympiad Committees
                        </span>
                        <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
                          p. 02
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
                        <span className="flex-1">
                          <strong className="cert-mono text-amber-700 mr-2">03</strong>
                          Institutional, Presidential &amp; Chair Welcome Messages
                        </span>
                        <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
                          pp. 03–06
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[8pt] font-black uppercase tracking-[0.2em] text-[#134074] block mb-3">
                      Part II • Scientific Program &amp; Abstracts
                    </span>
                    <div className="space-y-3 text-[9.5pt]">
                      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
                        <span className="flex-1">
                          <strong className="cert-mono text-[#134074] mr-2">
                            {scheduleSecNum}
                          </strong>
                          Chronological Program &amp; Parallel Session Timetable
                        </span>
                        <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
                          p. 07
                        </span>
                      </div>

                      {keynoteSecNum && (
                        <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
                          <span className="flex-1">
                            <strong className="cert-mono text-[#134074] mr-2">
                              {keynoteSecNum}
                            </strong>
                            Keynote Addresses &amp; Plenary Lectures
                          </span>
                          <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
                            p. 08+
                          </span>
                        </div>
                      )}

                      {panelSecNum && (
                        <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
                          <span className="flex-1">
                            <strong className="cert-mono text-[#134074] mr-2">{panelSecNum}</strong>
                            Plenary Panel Discussions
                          </span>
                          <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
                            p. 08+
                          </span>
                        </div>
                      )}

                      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
                        <span className="flex-1">
                          <strong className="cert-mono text-[#134074] mr-2">{papersSecNum}</strong>
                          Contributed Oral Presentations &amp; Peer-Reviewed Abstracts
                        </span>
                        <span className="cert-mono text-[8.5pt] font-bold text-slate-600 whitespace-nowrap shrink-0">
                          p. 08+
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
              <span className="font-bold text-[#061528]">
                ETHIOPIAN MATHEMATICS PROFESSIONALS ASSOCIATION
              </span>
              <span className="font-bold text-[#061528]">PAGE 01</span>
            </div>
          </div>

          {/* PAGE 02: SPONSORS & COMMITTEES */}
          <div className="a4-sheet flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/15" />

            <div className="relative z-10 space-y-6">
              <div className="space-y-3">
                <div className="flex items-baseline gap-3 border-b-2 border-[#061528] pb-2">
                  <span className="cert-mono text-[11pt] font-black text-[#C69214]">01</span>
                  <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#061528]">
                    Sponsors &amp; Institutional Partners
                  </h2>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-3 p-3.5 rounded-xl bg-[#061528] text-white flex items-center justify-between gap-4 border-l-4 border-l-amber-400">
                    <div>
                      <span className="text-[7.5pt] font-black uppercase tracking-[0.2em] text-amber-300 block">
                        Principal Patrons &amp; Sponsors
                      </span>
                      <p className="text-[9.5pt] font-bold mt-0.5 leading-snug">{confSponsors}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-amber-400/20 border border-amber-400/40 text-amber-300 cert-mono text-[7.2pt] font-bold shrink-0">
                      PATRON TIER
                    </span>
                  </div>

                  <div className="col-span-2 p-3 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#134074]">
                    <span className="text-[7.5pt] font-black uppercase tracking-widest text-[#061528] block">
                      Academic &amp; International Partners
                    </span>
                    <p className="cert-serif text-[9pt] text-slate-800 mt-1 leading-snug">
                      African Mathematical Union (AMU) • International Centre for Theoretical
                      Physics (ICTP) • {confHost}
                    </p>
                  </div>

                  <div className="col-span-1 p-3 rounded-xl bg-white border border-slate-200">
                    <span className="text-[7.5pt] font-black uppercase tracking-widest text-slate-500 block">
                      Supporting Partners
                    </span>
                    <p className="cert-serif text-[8.5pt] text-slate-700 mt-1 leading-snug">
                      Commercial Bank of Ethiopia (CBE) • Regional Societies
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline gap-3 border-b-2 border-[#061528] pb-2">
                  <span className="cert-mono text-[11pt] font-black text-[#C69214]">02</span>
                  <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#061528]">
                    Executive, Scientific &amp; National Committees
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 pt-1 text-[9pt]">
                  <div className="border-t-2 border-[#061528] pt-2">
                    <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#061528]">
                      EMPA Executive Committee
                    </h3>
                    <ul className="mt-1.5 space-y-1 cert-serif text-slate-800">
                      <li>
                        <strong>{cleanPresidentName}</strong> — President
                      </li>
                      <li>
                        <strong>Dr. Tilahun Abebe</strong> — Vice President
                      </li>
                      <li>
                        <strong>Dr. Endalcachew Chekole</strong> — Secretary General
                      </li>
                    </ul>
                  </div>

                  <div className="border-t-2 border-amber-500 pt-2">
                    <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#061528]">
                      Scientific Program Sub-Committee
                    </h3>
                    <p className="mt-1.5 cert-serif text-slate-800 leading-relaxed">
                      <strong>{cleanChairName}</strong> (Chair) &amp; Thematic Track Review
                      Panelists across Analysis, Algebra, Differential Equations, Optimization &amp;
                      Data Science.
                    </p>
                  </div>

                  <div className="border-t border-slate-300 pt-2">
                    <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#061528]">
                      Local Organizing Committee
                    </h3>
                    <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
                      Chaired by <strong>{confHost}</strong> Department of Mathematics Faculty &amp;
                      EMPA Secretariat Staff.
                    </p>
                  </div>

                  <div className="border-t border-slate-300 pt-2">
                    <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#061528]">
                      International Advisory Board
                    </h3>
                    <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
                      Distinguished scholars across African, European, and international
                      mathematical research institutes.
                    </p>
                  </div>

                  <div className="border-t border-slate-300 pt-2">
                    <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#061528]">
                      Olympiad Operation National Team
                    </h3>
                    <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
                      Coordinating regional and national mathematics competitions for secondary and
                      university students.
                    </p>
                  </div>

                  <div className="border-t border-slate-300 pt-2">
                    <h3 className="text-[8.5pt] font-black uppercase tracking-wider text-[#061528]">
                      Olympiad Technical Jury
                    </h3>
                    <p className="mt-1.5 cert-serif text-slate-700 leading-relaxed">
                      Problem proposers, jury members, and evaluators for the Ethiopian National
                      Math Olympiad.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 border-t border-slate-300 pt-2.5 flex justify-between text-[7.5pt] cert-mono text-slate-500">
              <span className="font-bold text-[#061528]">{confTitle.toUpperCase()}</span>
              <span className="font-bold text-[#061528]">PAGE 02</span>
            </div>
          </div>

          {/* =========================================================================
              SECTION 03: WELCOME MESSAGES (PAGES 03–06)
              ========================================================================= */}

          {/* PAGE 03: EMPA PRESIDENT & CONFERENCE CHAIR */}
          <div className="a4-sheet flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/15" />

            <div className="relative z-10 space-y-4">
              {renderSheetHeader('03', 'Institutional & Presidential Welcome Messages', false)}

              {/* Card 1: EMPA President */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-amber-500 space-y-2 shadow-2xs">
                <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
                  <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#061528]">
                    EMPA President’s Welcome Address
                  </h3>
                  <span className="cert-mono text-[8pt] font-bold text-amber-700">
                    {cleanPresidentName}
                  </span>
                </div>
                <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.46] whitespace-pre-line text-justify">
                  {renderFormattedMessage(welcomeMessages.empaPresident)}
                </p>
              </div>

              {/* Card 2: Conference Chair & Coordinator */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#134074] space-y-2 shadow-2xs">
                <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
                  <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#061528]">
                    Message from Scientific Program Chair &amp; Coordinator
                  </h3>
                  <span className="cert-mono text-[8pt] font-bold text-[#134074]">
                    {cleanChairName}
                  </span>
                </div>
                <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.46] whitespace-pre-line text-justify">
                  {renderFormattedMessage(welcomeMessages.coordinator)}
                </p>
              </div>
            </div>

            {renderSheetFooter('PAGE 03')}
          </div>

          {/* PAGE 04: HOST UNIVERSITY PRESIDENT + MILESTONE CALLOUT */}
          <div className="a4-sheet flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/15" />

            <div className="relative z-10 space-y-5">
              {renderSheetHeader('03', 'Host University Opening Speech', true)}

              <div className="p-5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#061528] space-y-2.5 shadow-2xs">
                <div className="flex justify-between items-baseline border-b border-slate-100 pb-2">
                  <h3 className="text-[9.5pt] font-black uppercase tracking-wide text-[#061528]">
                    Opening Speech by Host University President
                  </h3>
                  <span className="cert-mono text-[8pt] font-bold text-[#134074]">{confHost}</span>
                </div>
                <p className="cert-serif text-[9.5pt] text-slate-800 leading-[1.55] whitespace-pre-line text-justify">
                  {renderFormattedMessage(welcomeMessages.hostPresident)}
                </p>
              </div>

              <div className="rounded-xl bg-[#061528] text-white p-4 border-l-4 border-l-amber-400 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block">
                    Historic Institutional Milestone • 2012 – 2027
                  </span>
                  <p className="text-[9pt] font-bold text-white leading-snug">
                    Celebrating 15 Years of Mathematical Excellence &amp; Outcome-Based Education
                    (OBE) Innovation at {confHost}
                  </p>
                </div>
                <span className="cert-mono text-[11pt] font-black text-amber-300 bg-white/10 px-3 py-1.5 rounded-lg border border-amber-400/30 shrink-0">
                  15 YRS
                </span>
              </div>
            </div>

            {renderSheetFooter('PAGE 04')}
          </div>

          {/* PAGE 05: RESEARCH & TECH TRANSFER VP + CNCS DEAN */}
          <div className="a4-sheet flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/15" />

            <div className="relative z-10 space-y-4">
              {renderSheetHeader('03', 'University Leadership & Academic Dean Messages', true)}

              <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-cyan-600 space-y-2 shadow-2xs">
                <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
                  <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#061528]">
                    Message by Vice President for Research &amp; Technology Transfer
                  </h3>
                  <span className="cert-mono text-[8pt] font-bold text-slate-600">{confHost}</span>
                </div>
                <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.45] whitespace-pre-line text-justify">
                  {renderFormattedMessage(welcomeMessages.hostVp)}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-emerald-600 space-y-2 shadow-2xs">
                <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
                  <h3 className="text-[8.8pt] font-black uppercase tracking-wide text-[#061528]">
                    Message by Dean, College of Natural &amp; Computational Sciences
                  </h3>
                  <span className="cert-mono text-[8pt] font-bold text-emerald-700">
                    {confHost}
                  </span>
                </div>
                <p className="cert-serif text-[8.8pt] text-slate-800 leading-[1.45] whitespace-pre-line text-justify">
                  {renderFormattedMessage(welcomeMessages.dean)}
                </p>
              </div>
            </div>

            {renderSheetFooter('PAGE 05')}
          </div>

          {/* PAGE 06: HEAD OF MATHEMATICS DEPARTMENT + SYMPOSIUM LOGISTICS */}
          <div className="a4-sheet flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-[5mm] border border-[#061528]/15" />

            <div className="relative z-10 space-y-5">
              {renderSheetHeader('03', 'Departmental Address & Symposium Guidelines', true)}

              <div className="p-5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-indigo-600 space-y-2.5 shadow-2xs">
                <div className="flex justify-between items-baseline border-b border-slate-100 pb-1.5">
                  <h3 className="text-[9.2pt] font-black uppercase tracking-wide text-[#061528]">
                    Message by Head, Department of Mathematics
                  </h3>
                  <span className="cert-mono text-[8pt] font-bold text-indigo-700">
                    {confHost}
                  </span>
                </div>
                <p className="cert-serif text-[9.3pt] text-slate-800 leading-[1.52] whitespace-pre-line text-justify">
                  {renderFormattedMessage(welcomeMessages.deptHead)}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-100/90 border border-slate-200 space-y-2">
                <span className="text-[7.5pt] font-black uppercase tracking-widest text-[#061528] block">
                  Delegate Information &amp; Proceedings Publication
                </span>
                <p className="cert-serif text-[8.8pt] text-slate-700 leading-relaxed">
                  All accepted oral presenters receive an official A4 Certificate of Presentation
                  with a verifiable digital key. Selected full manuscripts presented during the
                  symposium are invited for fast-track peer review and publication in the{' '}
                  <strong>
                    Journal of the Ethiopian Mathematics Professionals Association (JEMPA)
                  </strong>{' '}
                  at <span className="cert-mono text-[8pt] text-[#134074]">www.eth-math.org/journals</span>.
                </p>
              </div>
            </div>

            {renderSheetFooter('PAGE 06')}
          </div>

          {/* =========================================================================
              SECTION 04: CHRONOLOGICAL TIMETABLE (FLOW-SAFE SO LONG SCHEDULES NEVER CLIP)
              ========================================================================= */}
          <div className="a4-flow-sheet a4-break-after">
            <div className="space-y-3.5">
              <div className="flex items-end justify-between border-b-2 border-[#061528] pb-2">
                <div className="flex items-baseline gap-3">
                  <span className="cert-mono text-[11pt] font-black text-[#134074]">
                    {scheduleSecNum}
                  </span>
                  <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#061528]">
                    Scientific Program &amp; Parallel Timetable
                  </h2>
                </div>
                <span className="cert-mono text-[8pt] font-bold text-slate-500">
                  LOCAL TIME (EAT)
                </span>
              </div>

              {importantUpdates && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 p-3 text-[8.5pt] text-slate-800">
                  <span className="text-[7pt] font-black uppercase tracking-widest text-amber-800 block mb-0.5">
                    Important Symposium Notice
                  </span>
                  <p className="cert-serif leading-snug whitespace-pre-line">{importantUpdates}</p>
                </div>
              )}

              {Object.entries(printGroupedByDate).map(([dateLabel, items]) => (
                <div key={`print-toc-${dateLabel}`} className="space-y-1.5 pt-1">
                  <div className="bg-[#061528] text-white px-3 py-1.5 text-[9pt] font-bold flex justify-between items-center rounded-t avoid-break">
                    <span>{dateLabel}</span>
                    <span className="cert-mono text-amber-300 text-[7.5pt] uppercase">
                      {items.length} {items.length === 1 ? 'Session' : 'Sessions'}
                    </span>
                  </div>

                  <table className="w-full text-left border-collapse text-[8.2pt] border border-slate-300 bg-white">
                    <thead className="border-b border-slate-300 uppercase cert-mono text-[6.8pt] text-slate-500 bg-slate-100">
                      <tr>
                        <th className="py-1.5 px-2 w-16 border-r border-slate-200">Time</th>
                        <th className="py-1.5 px-2 w-24 border-r border-slate-200">Room / Hall</th>
                        <th className="py-1.5 px-2 w-28 border-r border-slate-200">
                          Track / Section
                        </th>
                        <th className="py-1.5 px-2">Presentation Title &amp; Presenter</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {items.map((p) => {
                        const t = safeParseDate(p.session_time);
                        return (
                          <tr key={`print-row-${p.item_type || 'paper'}-${p.id}`}>
                            <td className="py-1.5 px-2 cert-mono font-bold text-[#061528] whitespace-nowrap align-top border-r border-slate-200">
                              {t
                                ? t.toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })
                                : 'TBA'}
                            </td>
                            <td className="py-1.5 px-2 font-semibold text-slate-800 align-top border-r border-slate-200 bg-amber-50/30">
                              {p.room || 'Main Hall'}
                            </td>
                            <td className="py-1.5 px-2 font-bold text-[#134074] align-top border-r border-slate-200">
                              {p.track_name || p.presentation_type || 'General'}
                            </td>
                            <td className="py-1.5 px-2 align-top">
                              <span className="font-bold block text-slate-900 leading-snug">
                                <LatexRenderer content={cleanHtml(p.title)} />
                              </span>
                              <span className="cert-serif italic text-slate-600 text-[8pt]">
                                {p.presenter_name || p.authors_list}{' '}
                                {p.speaker_affiliation ? `(${p.speaker_affiliation})` : ''}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-300 pt-2.5 mt-4 flex justify-between text-[7.5pt] cert-mono text-slate-500 avoid-break">
              <span className="font-bold text-[#061528]">{confTitle.toUpperCase()}</span>
              <span className="font-bold text-[#061528]">
                SECTION {scheduleSecNum} • TIMETABLE
              </span>
            </div>
          </div>

          {/* SECTION 05+: KEYNOTES & BOOK OF ABSTRACTS */}
          <div className="a4-flow-sheet">
            <div className="space-y-6">
              {keynotes.length > 0 && (
                <div className="space-y-3.5">
                  <div className="flex items-baseline gap-3 border-b-2 border-[#061528] pb-2">
                    <span className="cert-mono text-[11pt] font-black text-[#134074]">
                      {keynoteSecNum}
                    </span>
                    <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#061528]">
                      Keynote &amp; Plenary Lectures
                    </h2>
                  </div>

                  {keynotes.map((k, i) => {
                    const kt = safeParseDate(k.session_time);
                    return (
                      <div
                        key={`keynote-${k.id}`}
                        className="avoid-break grid grid-cols-12 gap-4 p-4 rounded-xl bg-white border border-slate-200 border-l-4 border-l-amber-500"
                      >
                        <div className="col-span-3 border-r border-slate-200 pr-3 space-y-1 cert-mono text-[7.5pt]">
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-400 text-[#061528] font-black">
                            KN-{String(i + 1).padStart(2, '0')}
                          </span>
                          <div className="text-slate-700 font-bold pt-1">
                            {kt
                              ? kt.toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              : 'TBA'}
                          </div>
                          <div className="text-slate-500">{k.room || 'Main Hall'}</div>
                        </div>

                        <div className="col-span-9 space-y-1.5">
                          <h3 className="text-[10.5pt] font-extrabold text-[#061528] leading-snug">
                            <LatexRenderer content={cleanHtml(k.title)} />
                          </h3>
                          <p className="text-[8.5pt] font-bold text-amber-800">
                            {k.presenter_name}{' '}
                            {k.speaker_affiliation ? `— ${k.speaker_affiliation}` : ''}
                          </p>
                          {k.abstract && (
                            <div className="cert-serif text-[9.2pt] text-slate-700 leading-relaxed text-justify pt-1">
                              <LatexRenderer content={cleanHtml(k.abstract)} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {panels.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-baseline gap-3 border-b-2 border-[#061528] pb-2">
                    <span className="cert-mono text-[11pt] font-black text-[#134074]">
                      {panelSecNum}
                    </span>
                    <h3 className="text-[14pt] font-black uppercase tracking-tight text-[#061528]">
                      Plenary Panel Discussions
                    </h3>
                  </div>
                  {panels.map((p, i) => (
                    <div
                      key={`panel-${p.id}`}
                      className="avoid-break p-3.5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-[#061528] space-y-1"
                    >
                      <span className="cert-mono text-[7.5pt] font-bold text-[#061528]">
                        PL-{String(i + 1).padStart(2, '0')}
                      </span>
                      <h4 className="text-[10pt] font-bold text-[#061528]">
                        <LatexRenderer content={cleanHtml(p.title)} />
                      </h4>
                      <p className="text-[8.5pt] font-semibold text-slate-600">
                        Moderator: {p.presenter_name}
                      </p>
                      {p.abstract && (
                        <p className="cert-serif text-[9.2pt] text-slate-700 leading-relaxed">
                          <LatexRenderer content={cleanHtml(p.abstract)} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3.5 pt-1">
                <div className="flex items-baseline gap-3 border-b-2 border-[#061528] pb-2">
                  <span className="cert-mono text-[11pt] font-black text-[#134074]">
                    {papersSecNum}
                  </span>
                  <h2 className="text-[14pt] font-black uppercase tracking-tight text-[#061528]">
                    Contributed Oral Presentations &amp; Abstracts
                  </h2>
                </div>

                {oralPapers.map((paper, idx) => {
                  const pt = safeParseDate(paper.session_time);
                  return (
                    <div
                      key={`oral-${paper.id}`}
                      className="avoid-break grid grid-cols-12 gap-4 p-3.5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-amber-500"
                    >
                      <div className="col-span-3 border-r border-slate-200 pr-3 space-y-1 cert-mono text-[7.5pt]">
                        <span className="inline-block px-2 py-0.5 rounded bg-[#061528] text-amber-300 font-bold">
                          OP-{String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="text-slate-800 font-bold pt-1">
                          {pt
                            ? pt.toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : 'TBA'}
                        </div>
                        <div className="text-slate-500">{paper.room || 'Main Hall'}</div>
                        <div className="text-[#134074] font-bold pt-1 leading-tight">
                          {paper.track_name || 'General Mathematics'}
                        </div>
                        <div className="text-slate-400">
                          REF: CONF-{String(paper.id || 1000 + idx).padStart(4, '0')}
                        </div>
                      </div>

                      <div className="col-span-9 space-y-1.5">
                        <h4 className="text-[10.5pt] font-extrabold text-[#061528] leading-snug">
                          <LatexRenderer content={cleanHtml(paper.title)} />
                        </h4>
                        <p className="text-[8.5pt] font-semibold text-slate-700">
                          {paper.authors_list || paper.presenter_name}
                        </p>
                        {paper.abstract && (
                          <div className="cert-serif text-[9.2pt] text-slate-800 leading-[1.52] text-justify pt-1 border-t border-slate-100">
                            <LatexRenderer content={cleanHtml(paper.abstract)} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 text-center text-[8pt] text-slate-500 border-t-2 border-[#061528] space-y-1 avoid-break">
              <p className="font-black uppercase tracking-[0.2em] text-[#061528]">
                Ethiopian Mathematics Professionals Association (EMPA)
              </p>
              <p className="cert-mono">www.eth-math.org • conference@eth-math.org</p>
            </div>
          </div>

          {/* BACK COVER */}
          <div className="a4-back-cover">
            <div className="pointer-events-none absolute inset-[6mm] border border-amber-400/35 z-10" />

            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: '5mm',
                background: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 55%, #38bdf8 100%)'
              }}
            />

            <svg
              aria-hidden="true"
              viewBox="0 0 800 1120"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.12]"
            >
              <circle cx="160" cy="860" r="220" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
              <circle
                cx="160"
                cy="860"
                r="155"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1"
                strokeDasharray="6 5"
              />
              <circle cx="160" cy="860" r="90" fill="none" stroke="#fbbf24" strokeWidth="0.9" />
            </svg>

            <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-5">
              <div className="flex items-center gap-3.5">
                {renderEmpaLogo('w-14 h-14')}
                <div>
                  <span className="cert-amharic text-[10pt] font-bold text-amber-300 tracking-[0.04em] block">
                    የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
                  </span>
                  <span className="text-[8.5pt] font-black uppercase tracking-[0.16em] text-white block">
                    Ethiopian Mathematics Professionals Association
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {renderHostLogo('w-14 h-14', true)}
                <span className="cert-mono text-[7.5pt] px-3 py-1 rounded-full bg-white/10 border border-white/20 text-amber-300 font-bold">
                  ARCHIVAL MONOGRAPH • {confYear}
                </span>
              </div>
            </div>

            <div className="relative z-10 my-auto space-y-6">
              <div className="space-y-2.5 max-w-xl">
                <span className="text-[7.5pt] font-black uppercase tracking-[0.22em] text-cyan-300 block">
                  About the Association
                </span>
                <h2 className="text-[16pt] font-black uppercase tracking-tight text-white">
                  Advancing Mathematical Sciences in Ethiopia Since 1978
                </h2>
                <p className="cert-serif text-[10pt] text-slate-300 leading-relaxed">
                  Founded in 1978, the Ethiopian Mathematics Professionals Association (EMPA) is
                  the premier national scholarly society dedicated to promoting mathematical
                  research, university-industry modeling, mathematics education, and the Ethiopian
                  National Mathematics Olympiad.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-white/5 border border-white/15 rounded-2xl p-5 text-[8.2pt]">
                <div className="space-y-2">
                  <div>
                    <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-300 block">
                      Volume Title
                    </span>
                    <span className="font-bold text-white">
                      {confTitle} — Official Program &amp; Book of Abstracts
                    </span>
                  </div>
                  <div>
                    <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-300 block">
                      Editorial Board
                    </span>
                    <span className="text-slate-200">
                      EMPA Scientific Program Sub-Committee ({cleanChairName}, Chair)
                    </span>
                  </div>
                  <div>
                    <span className="text-[6.5pt] font-black uppercase tracking-widest text-amber-300 block">
                      Host &amp; Venue
                    </span>
                    <span className="text-slate-200">
                      {confHost} • {confVenue}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 border-l border-white/15 pl-4">
                  <div>
                    <span className="text-[6.5pt] font-black uppercase tracking-widest text-cyan-300 block">
                      Principal Patrons &amp; Sponsors
                    </span>
                    <span className="text-slate-200 leading-snug block">{confSponsors}</span>
                  </div>
                  <div>
                    <span className="text-[6.5pt] font-black uppercase tracking-widest text-cyan-300 block">
                      Citation &amp; Open Access
                    </span>
                    <span className="cert-mono text-[7.5pt] text-slate-300 block">
                      In Proceedings of {confAcronym}, EMPA, Addis Ababa, {confYear}.
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 bg-white/10 border border-amber-400/35 rounded-2xl p-4">
                <div className="space-y-1">
                  <span className="text-[7pt] font-black uppercase tracking-[0.2em] text-amber-300 block">
                    Live Conference Portal &amp; Credential Verification
                  </span>
                  <p className="text-[8.5pt] text-slate-200 leading-snug">
                    Visit the official EMPA digital portal for live schedules, digital abstracts,
                    and presenter certificate verification:
                  </p>
                  <span className="cert-mono text-[7.8pt] font-bold text-cyan-300 block pt-0.5 break-all">
                    {liveProceedingsUrl}
                  </span>
                </div>
                {backCoverQrUrl && (
                  <img
                    src={backCoverQrUrl}
                    alt={`Open ${confAcronym} Digital Portal`}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-[21mm] h-[21mm] rounded-xl bg-white p-1 shrink-0"
                  />
                )}
              </div>
            </div>

            <div className="relative z-10 border-t border-white/20 pt-4 flex items-end justify-between text-[7.8pt] text-slate-300">
              <div className="space-y-0.5">
                <span className="font-black uppercase tracking-wider text-white block">
                  EMPA National Secretariat
                </span>
                <span className="block">
                  Department of Mathematics Building, Addis Ababa University • Addis Ababa, Ethiopia
                </span>
                <span className="cert-mono text-amber-300 block">
                  Email: conference@eth-math.org • Web: www.eth-math.org
                </span>
              </div>

              <div className="text-right cert-serif italic text-[10pt] text-cyan-300">
                <span>
                  <i>e</i>
                  <sup className="not-italic text-[7pt]">iπ</sup> +{' '}
                  <span className="not-italic">1 = 0</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {citingPaper && <CitationModal paper={citingPaper} onClose={() => setCitingPaper(null)} />}
    </div>
  );
};

export default ConferenceScheduleView;