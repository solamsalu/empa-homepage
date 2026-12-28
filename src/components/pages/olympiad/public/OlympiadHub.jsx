// import React, { useEffect, useMemo, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
//   Search, Trophy, Users, ChevronDown, BookOpen, Calendar, ArrowRight,
//   GraduationCap, Building2, ShieldCheck, Sparkles, CheckCircle2,
//   Handshake, Mail, MessageCircle, Clock, X, Check
// } from 'lucide-react';
// import { getManifest, getYearOverview } from '../services/staticData';
// import PageSkeleton from '../components/PageSkeleton';
// import usePageMeta from '../hooks/usePageMeta';

// const STATUS_LABEL = {
//   upcoming: 'Upcoming',
//   registration_open: 'Registration Open',
//   in_progress: 'In Progress',
//   completed: 'Completed',
//   archived: 'Archived',
// };

// const ROUND_STATUS_CLASS = {
//   draft: 'enmo-pill-neutral',
//   scoring_open: 'enmo-pill-pending',
//   scores_closed: 'enmo-pill-pending',
//   published: 'enmo-pill-qualified',
//   locked: 'enmo-pill-navy',
// };

// // Institutional Partners & Sponsors
// const INSTITUTIONAL_PARTNERS = [
//   { name: 'Ministry of Education (MoE)', role: 'National Endorsement & Policy', type: 'Government', code: 'MoE' },
//   { name: 'African Olympiad Academy (AOA)', role: 'STEM & Innovation Partner', type: 'Training & Research', code: 'AOA' },
//   { name: 'Wolkite University (WKU)', role: 'Technical Host Partner', type: 'Academic', code: 'WKU' },
//   // { name: 'Ethiopian Space Science & Technology Institute', role: 'Scientific Excellence Partner', type: 'Research', code: 'ESSTI' },
//   // { name: 'Ethio Telecom', role: 'Digital Connectivity Partner', type: 'Corporate Sponsor', code: 'ET' },
// ];

// const ALL_FAQS = [
//   { group: 'Program', q: 'What is the National Mathematics Olympiad?', a: 'The National Mathematics Olympiad (ENMO) is an annual competition organized by EMPA for Ethiopian high school students, designed to foster mathematical talent, encourage creative problem-solving, and identify promising young mathematicians nationwide.' },
//   { group: 'Program', q: 'Who is eligible to participate?', a: 'It is open to Ethiopian students enrolled in recognized secondary schools (Grades 9–12). Specific age, grade division, and center guidelines are announced for each competition edition.' },
//   { group: 'Program', q: 'What topics are covered in the Olympiad?', a: 'The Olympiad focuses on Algebra, Number Theory, Geometry, and Combinatorics, emphasizing creative problem-solving rather than rote memorization. Official syllabi are released in the Resources tab prior to each round.' },
//   { group: 'Program', q: 'Are there resources available for preparation?', a: 'Yes! Visit the Resources tab above to download past papers, practice problem sets, syllabi, and recommended study guides—plus EMPA organizes workshops and training camps for qualifying students.' },
//   { group: 'Registration', q: 'How can I register for the Olympiad?', a: 'You can self-register online through the Register button above, or be enrolled by your school through a participating partner university center. Either way, you receive a unique Exam ID (e.g., ENMO-2026-AAU-00001).' },
//   { group: 'Registration', q: 'What if I have no email address or phone number?', a: 'Neither email nor phone is required! After registering you receive a unique Exam ID—save, screenshot, or print it. Sign in anytime using your Exam ID and password. If you forget it, your University Center coordinator can look up your details.' },
//   { group: 'Registration', q: 'My university center registered me—how do I activate my account?', a: 'Request your Exam ID and 8-character Activation Code slip from your center coordinator. Click "Olympiad Sign In" → "Activate Account," set your personal password, and sign in immediately.' },
//   { group: 'Registration', q: 'I competed last year. Do I need a new account?', a: 'No! You receive a new Exam ID for each annual edition, and all editions link to your single student account. You can sign in using any of your current or past Exam IDs and your password.' },
//   { group: 'Results & Awards', q: 'When and how are results announced?', a: 'Once scoring closes and is verified by EMPA, official Top Scorers (National, University Center, and Regional) are published publicly under Top Scorers, while your private scores, rank, and qualification badge appear inside your Student Dashboard.' },
//   { group: 'Results & Awards', q: 'How are scores ranked and ties broken?', a: 'Scores are numeric and ranked both nationally and within each university center after a round closes. Exact qualification cutoffs and tie-breaker rules are published by the EMPA Scientific Committee before each round.' },
//   { group: 'Results & Awards', q: 'What if my name, school, or score looks incorrect?', a: 'Log in to your Student Dashboard and click "Report an Issue / Request Review" on that round within the announced review window after results are published.. Only authenticated or center-verified requests are reviewed by the EMPA Committee.' },
//   { group: 'Results & Awards', q: 'Are participation and winner certificates downloadable?', a: 'Yes! Participation and qualifier certificates open as official A4 print-ready sheets with unique QR verification codes—tap "Save as PDF / Print" on any phone or computer. Official Medalists and Finalists also receive a server-generated PDF.' },
// ];

// export default function OlympiadHub() {
//   usePageMeta({
//     title: 'National Mathematics Olympiad (ENMO)',
//     description: 'Official Ethiopian National Mathematics Olympiad (ENMO) hub by EMPA.',
//   });

//   const [manifest, setManifest] = useState(null);
//   const [overview, setOverview] = useState(null);
//   const [error, setError] = useState(null);
//   const [openFaq, setOpenFaq] = useState(0);
//   const [faqQuery, setFaqQuery] = useState('');
//   const [centerRegion, setCenterRegion] = useState('All');
//   const [showAllCenters, setShowAllCenters] = useState(false);

//   // Interactive Partnership Dialog States
//   const [partnerModal, setPartnerModal] = useState(false);
//   const [partnerCategory, setPartnerCategory] = useState('awards_sponsor');
//   const [partnerForm, setPartnerForm] = useState({ name: '', organization: '', email: '', phone: '', message: '' });
//   const [partnerSent, setPartnerSent] = useState(false);

//   useEffect(() => {
//     let alive = true;
//     (async () => {
//       try {
//         const m = await getManifest();
//         if (!alive) return;
//         setManifest(m);
//         if (m.activeYear) {
//           const ov = await getYearOverview(m.activeYear);
//           if (alive) setOverview(ov);
//         }
//       } catch (_) {
//         if (alive) setError('The connection looks slow right now. Please tap Reload to try again.');
//       }
//     })();
//     return () => { alive = false; };
//   }, []);

//   const activeCycle = manifest?.years?.find((y) => y.year === manifest?.activeYear);

//   const isRegOpen = useMemo(() => {
//     if (!activeCycle) return false;
//     const nowMs = Date.now();
//     return (
//       activeCycle.status === 'registration_open' &&
//       (!activeCycle.registration_opens_at || nowMs >= new Date(activeCycle.registration_opens_at).getTime()) &&
//       (!activeCycle.registration_closes_at || nowMs <= new Date(activeCycle.registration_closes_at).getTime())
//     );
//   }, [activeCycle]);

//   const filteredFaqs = useMemo(() => {
//     const q = faqQuery.trim().toLowerCase();
//     if (!q) return ALL_FAQS;
//     return ALL_FAQS.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
//   }, [faqQuery]);

//   if (error) {
//     return (
//       <div className="enmo-container enmo-section">
//         <div className="enmo-banner enmo-banner-amber" role="alert">
//           <p>{error}</p>
//           <button className="enmo-btn enmo-btn-primary w-fit" onClick={() => window.location.reload()}>Reload</button>
//         </div>
//       </div>
//     );
//   }
//   if (!manifest || !overview) return <PageSkeleton rows={6} />;

//   return (
//     <div className="bg-slate-50">
//       {/* 1. UPGRADED TWO-COLUMN FLAGSHIP HERO WITH REAL BACKGROUND PHOTO */}
//       <section className="relative overflow-hidden bg-enmo-navy text-white min-h-[580px] flex items-center">
//         {/* Background Photo (Crisp & High-Res) */}
//         <div 
//           className="absolute inset-0 bg-cover bg-center sm:bg-right scale-105 transition-transform duration-1000 ease-out"
//           style={{ backgroundImage: `url('/images/olympiad1.jpg')` }}
//         />

//         {/* Cinematic Dual-Tone Overlay: Solid Navy on Left (for readability) -> Transparent on Right (for photo clarity) */}
//         <div className="absolute inset-0 bg-gradient-to-r from-[#061528] via-[#0B2545]/90 to-transparent" />
//         <div className="absolute inset-0 bg-gradient-to-t from-[#061528] via-transparent to-black/30" />

//         {/* Ambient Subtle Gold & Blue Radial Glow */}
//         <div className="absolute top-1/3 left-10 w-96 h-96 bg-enmo-blue/30 rounded-full blur-3xl pointer-events-none" />

//         <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-16 lg:py-20 w-full">
//           <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
//             {/* Left Column: Authoritative Editorial Copy */}
//             <motion.div 
//               initial={{ opacity: 0, y: 20 }} 
//               animate={{ opacity: 1, y: 0 }} 
//               transition={{ duration: 0.5 }} 
//               className="lg:col-span-7 space-y-6 text-left"
//             >
//               {/* Gold Pill Badge */}
//               <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-enmo-gold/20 border border-enmo-gold/50 text-amber-300 text-xs font-extrabold tracking-wider uppercase shadow-md backdrop-blur-md">
//                 <Trophy className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
//                 <span>{activeCycle?.title || 'Ethiopian National Mathematics Olympiad'}</span>
//               </div>

//               {/* Main Headline */}
//               <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white drop-shadow-md">
//                 Cultivating Ethiopia&rsquo;s <br className="hidden sm:inline" />
//                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400">
//                   Mathematical Leaders
//                 </span>
//               </h1>

//               {/* Subheadline */}
//               <p className="text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed font-normal drop-shadow">
//                 The premier nationwide problem-solving championship organized by EMPA across partner universities—discovering, challenging, and recognizing our brightest high school minds.
//               </p>

//               {/* Interactive CTA Buttons */}
//               <div className="flex flex-wrap items-center gap-3.5 pt-2">
//                 {isRegOpen ? (
//                   <>
//                     <Link 
//                       to="/olympiad/student/register" 
//                       className="inline-flex items-center gap-2.5 min-h-[52px] px-7 rounded-xl bg-gradient-to-r from-amber-400 via-enmo-gold to-amber-500 text-enmo-navy font-extrabold text-sm sm:text-base shadow-xl shadow-amber-500/25 hover:brightness-105 hover:scale-[1.02] active:scale-[0.99] transition-all"
//                     >
//                       Register for {manifest?.activeYear || 2026} <ArrowRight className="w-4 h-4" />
//                     </Link>
//                     <Link 
//                       to="/olympiad/student/login" 
//                       className="inline-flex items-center gap-2 min-h-[52px] px-6 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm sm:text-base backdrop-blur-md transition-all"
//                     >
//                       Check My Results
//                     </Link>
//                   </>
//                 ) : (
//                   <>
//                     <Link 
//                       to="/olympiad/student/login" 
//                       className="inline-flex items-center gap-2.5 min-h-[52px] px-7 rounded-xl bg-gradient-to-r from-amber-400 via-enmo-gold to-amber-500 text-enmo-navy font-extrabold text-sm sm:text-base shadow-xl shadow-amber-500/25 hover:brightness-105 hover:scale-[1.02] transition-all"
//                     >
//                       Check My Results <ArrowRight className="w-4 h-4" />
//                     </Link>
//                     <Link 
//                       to="/olympiad/top-scorers" 
//                       className="inline-flex items-center gap-2 min-h-[52px] px-6 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm sm:text-base backdrop-blur-md transition-all"
//                     >
//                       View Top Scorers
//                     </Link>
//                   </>
//                 )}
//                 <Link 
//                   to="/olympiad/resources" 
//                   className="inline-flex items-center gap-2 px-4 py-3 text-amber-300 hover:text-white font-semibold text-sm transition-colors group"
//                 >
//                   <BookOpen className="w-4 h-4 group-hover:scale-110 transition-transform" /> 
//                   <span>Preparation Papers &rarr;</span>
//                 </Link>
//               </div>

//               {/* Deadline Status Ticker */}
//               {activeCycle && (
//                 <div className="pt-2 flex items-center gap-2.5 text-xs text-slate-300">
//                   <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" />
//                   <span>
//                     {activeCycle.status === 'registration_open' ? (
//                       <>Registration window open &middot; Deadline: <strong className="text-white font-bold">{activeCycle.registration_closes_at ? new Date(activeCycle.registration_closes_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Official Schedule'}</strong></>
//                     ) : (
//                       <>Cycle status: <strong className="text-white uppercase font-bold">{STATUS_LABEL[activeCycle.status] || activeCycle.status}</strong></>
//                     )}
//                   </span>
//                 </div>
//               )}
//             </motion.div>

//             {/* Right Column: Dynamic Academic Spotlight Card */}
//             <motion.div 
//               initial={{ opacity: 0, scale: 0.95 }} 
//               animate={{ opacity: 1, scale: 1 }} 
//               transition={{ duration: 0.5, delay: 0.15 }}
//               className="lg:col-span-5 relative"
//             >
//               <div className="relative rounded-3xl bg-gradient-to-b from-white/25 via-white/10 to-transparent p-1 shadow-2xl backdrop-blur-xl">
//                 <div className="bg-[#0B2545]/85 rounded-[22px] p-6 sm:p-7 space-y-6 border border-white/10">
                  
//                   {/* Card Header: Edition & Live Stage */}
//                   <div className="flex items-center justify-between border-b border-white/15 pb-4">
//                     <div className="space-y-0.5">
//                       <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Annual Competition</p>
//                       <h3 className="text-lg font-extrabold text-white">{manifest?.activeYear || 2026} National Cycle</h3>
//                     </div>
//                     <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/25 text-emerald-300 border border-emerald-400/30">
//                       {STATUS_LABEL[activeCycle?.status] || 'Active'}
//                     </span>
//                   </div>

//                   {/* 4-Round Interactive Timeline Widget */}
//                   <div className="space-y-3">
//                     <p className="text-xs font-bold uppercase tracking-wider text-slate-200">Competition Pathway</p>
//                     <div className="space-y-2">
//                       {overview.rounds.slice(0, 4).map((r) => {
//                         const isPub = r.status === 'published' || r.status === 'locked';
//                         return (
//                           <div 
//                             key={r.round_number}
//                             className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
//                               isPub 
//                                 ? 'bg-white/15 border-amber-300/50 text-white shadow-sm' 
//                                 : 'bg-white/5 border-white/10 text-slate-300'
//                             }`}
//                           >
//                             <div className="flex items-center gap-3">
//                               <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
//                                 isPub ? 'bg-amber-400 text-enmo-navy font-extrabold shadow-sm' : 'bg-white/10 text-slate-300'
//                               }`}>
//                                 R{r.round_number}
//                               </span>
//                               <span className="text-sm font-semibold truncate max-w-[170px] sm:max-w-[210px]">
//                                 {r.name.replace(/^Round \d+:\s*/, '')}
//                               </span>
//                             </div>
//                             <span className={`text-[11px] font-bold capitalize px-2 py-0.5 rounded-full ${
//                               isPub ? 'text-amber-300 bg-amber-400/20' : 'text-slate-400'
//                             }`}>
//                               {r.status.replace('_', ' ')}
//                             </span>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>

//                   {/* Fast Action Mini-Footer */}
//                   <div className="pt-2 flex items-center justify-between border-t border-white/15 text-xs">
//                     <span className="text-slate-300">Official Exam ID required for results</span>
//                     <Link to="/olympiad/verify" className="text-amber-300 font-bold hover:underline flex items-center gap-1">
//                       Verify Cert <ArrowRight className="w-3 h-3" />
//                     </Link>
//                   </div>

//                 </div>
//               </div>
//             </motion.div>

//           </div>

//           {/* Integrated Horizontal KPI Ribbon */}
//           <div className="mt-14 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 backdrop-blur-sm bg-black/10 rounded-2xl p-6">
//             {[
//               { label: 'Annual Scale', value: '60,000+', desc: 'Secondary school participants' },
//               { label: 'Evaluation Stages', value: `${overview.rounds.length} Rounds`, desc: 'Screening to National Final' },
//               { label: 'Host Centers', value: `${overview.centers.length} Universities`, desc: 'Partner campuses nationwide' },
//               { label: 'Recognition', value: 'National Medals', desc: 'Gold, Silver, Bronze & Merit' },
//             ].map((kpi, idx) => (
//               <div key={idx} className="space-y-1">
//                 <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight enmo-num drop-shadow">
//                   {kpi.value}
//                 </p>
//                 <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
//                   {kpi.label}
//                 </p>
//                 <p className="text-xs text-slate-300">
//                   {kpi.desc}
//                 </p>
//               </div>
//             ))}
//           </div>

//         </div>
//       </section>

//       {/* HIGH-VISIBILITY PARTNERSHIP STRIP (Directly Below Hero for Funders & Sponsors) */}
//       <div className="bg-gradient-to-r from-[#0B2545] via-[#134074] to-[#0B2545] border-y border-enmo-gold/40">
//         <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
//           <div className="flex items-center gap-3 min-w-0">
//             <span className="w-9 h-9 rounded-xl bg-enmo-gold/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
//               <Handshake className="w-4 h-4" />
//             </span>
//             <p className="text-xs sm:text-sm text-white leading-snug">
//               <strong className="text-amber-300 uppercase tracking-wider text-[11px] mr-2">
//                 Call for Partnerships
//               </strong>
//               Empower Ethiopia&rsquo;s next math champions through awards, scholarships, or regional exam centers.
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={() => setPartnerModal(true)}
//             className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-enmo-gold text-enmo-navy text-xs font-extrabold hover:brightness-95 shadow-md transition whitespace-nowrap"
//           >
//             Become a Partner / Sponsor <ArrowRight className="w-3.5 h-3.5" />
//           </button>
//         </div>
//       </div>
      
//       {/* 2. ABOUT THE OLYMPIAD WITH BALANCED IMAGE & CHECKLIST */}
//       <section className="max-w-7xl mx-auto px-4 py-16 space-y-16">
//         <div className="grid md:grid-cols-12 gap-8 lg:gap-12 items-stretch">
//           <div className="md:col-span-7 flex flex-col justify-center space-y-4">
//             <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">About the Program</span>
//             <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy leading-tight">
//               What is the National Mathematics Olympiad?
//             </h2>
//             <p className="text-slate-700 leading-relaxed text-base">
//               The Ethiopian Mathematics Professionals Association (EMPA) proudly organizes the National Mathematics Olympiad—a prestigious annual competition aimed at identifying, nurturing, and celebrating exceptional mathematical talent among secondary school students across Ethiopia.
//             </p>
//             <p className="text-slate-700 leading-relaxed text-base">
//               This platform serves as a vital bridge for young minds to challenge themselves, deepen their mastery of creative problem-solving, connect with leading university mentors, and prepare for regional and international olympiads.
//             </p>
//             <div className="grid sm:grid-cols-2 gap-2.5 pt-2 text-sm text-slate-800 font-medium">
//               {[
//                 'Open to Grades 9–12 Nationwide',
//                 'Algebra, Geometry, Number Theory & Combinatorics',
//                 'Merit-Based Regional & National Rankings',
//                 'Official QR-Verified Certificates',
//               ].map((item) => (
//                 <div key={item} className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm">
//                   <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
//                   <span className="text-xs sm:text-sm">{item}</span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           <div className="md:col-span-5 relative rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-200 bg-slate-100 min-h-[340px]">
//             <img
//               src="/images/olympiad_21.jpg"
//               alt="Students participating in the National Mathematics Olympiad"
//               loading="lazy"
//               className="absolute inset-0 w-full h-full object-cover"
//               onError={(e) => { e.currentTarget.style.display = 'none'; }}
//             />
//           </div>
//         </div>

//         {/* 3 Core Objectives */}
//         <div className="space-y-8">
//           <div className="text-center max-w-2xl mx-auto">
//             <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Our Purpose</span>
//             <h2 className="text-3xl font-extrabold text-enmo-navy mt-1">Core Objectives</h2>
//             <p className="text-slate-600 mt-2 text-sm sm:text-base">Three foundational pillars guiding Ethiopia&rsquo;s national mathematical ecosystem.</p>
//           </div>
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//             {[
//               [Search, 'from-blue-600 to-enmo-blue', 'Identify Talent', 'Discover and recognize the most promising young problem-solvers from every region of Ethiopia.'],
//               [Trophy, 'from-indigo-600 to-purple-700', 'Foster Excellence', 'Promote creative mathematical thinking and prepare students for the rigors of international competition.'],
//               [Users, 'from-amber-500 to-enmo-gold', 'Build Community', 'Create a lasting nationwide network of future scientists, researchers, and educators united by mathematics.'],
//             ].map(([Icon, grad, title, desc]) => (
//               <div key={title} className={`bg-gradient-to-br ${grad} text-white rounded-2xl p-8 shadow-lg hover:-translate-y-1 transition-transform`}>
//                 <div className="w-14 h-14 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-5">
//                   <Icon className="w-7 h-7 text-white" />
//                 </div>
//                 <h3 className="text-2xl font-bold">{title}</h3>
//                 <p className="text-white/90 text-sm mt-2 leading-relaxed">{desc}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* 3. COMPETITION ROUNDS JOURNEY */}
//       <section className="bg-white border-y border-slate-200 py-16 px-4">
//         <div className="max-w-7xl mx-auto space-y-8">
//           <div className="flex flex-wrap items-end justify-between gap-4">
//             <div>
//               <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">{manifest.activeYear} Competition Cycle</span>
//               <h2 className="text-3xl font-extrabold text-enmo-navy mt-1">Competition Rounds &amp; Schedule</h2>
//             </div>
//             <Link to="/olympiad/top-scorers" className="text-sm font-bold text-enmo-blue hover:underline inline-flex items-center gap-1">
//               View All Leaderboards <ArrowRight className="w-4 h-4" />
//             </Link>
//           </div>

//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//             {overview.rounds.map((r) => (
//               <article
//                 key={r.round_number}
//                 className="relative bg-slate-50 border border-slate-200 hover:border-enmo-blue hover:shadow-md rounded-2xl p-6 flex flex-col gap-3 transition-all"
//               >
//                 <div className="flex justify-between items-center gap-2">
//                   <span className="w-9 h-9 rounded-full bg-enmo-navy text-white text-sm font-bold flex items-center justify-center enmo-num shadow-sm">
//                     {r.round_number}
//                   </span>
//                   <span className={`enmo-pill ${ROUND_STATUS_CLASS[r.status] || 'enmo-pill-neutral'}`}>
//                     {r.status.replace('_', ' ')}
//                   </span>
//                 </div>
//                 <h3 className="font-bold text-enmo-navy text-lg leading-snug">{r.name}</h3>
//                 <p className="text-xs text-slate-500 enmo-num">
//                   {r.exam_date
//                     ? `Date: ${new Date(r.exam_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`
//                     : r.status === 'locked' || r.status === 'published'
//                     ? 'Completed'
//                     : r.status === 'scoring_open'
//                     ? 'Scoring in progress'
//                     : r.status === 'scores_closed'
//                     ? 'Results under review'
//                     : 'Date: To be announced'}
//                   {' '}&middot; Max Score: {r.max_score}
//                 </p>
//                 {(r.status === 'published' || r.status === 'locked') && (
//                   <Link
//                     to={`/olympiad/top-scorers?year=${manifest.activeYear}&round=${r.round_number}`}
//                     className="mt-auto inline-flex items-center gap-1 text-sm font-bold text-enmo-blue hover:underline pt-2"
//                   >
//                     Top Scorers <ArrowRight className="w-3.5 h-3.5" />
//                   </Link>
//                 )}
//               </article>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* 4. PARTNER UNIVERSITY CENTERS (SCALES CLEANLY TO 40+ UNIVERSITIES) */}
//       <section className="max-w-7xl mx-auto px-4 py-16 space-y-6">
//         <div className="text-center max-w-2xl mx-auto space-y-1.5">
//           <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Nationwide Network</span>
//           <h2 className="text-3xl font-extrabold text-enmo-navy">
//             {overview.centers.length} Partner University Centers
//           </h2>
//           <p className="text-slate-600 text-sm">
//             Host universities coordinating examination centers and regional grading across Ethiopia.
//           </p>
//         </div>

//         {/* Region Filter Pills */}
//         <div className="flex flex-wrap justify-center gap-1.5">
//           {['All', ...new Set(overview.centers.map((c) => c.region)).values()].map((rg) => (
//             <button
//               key={rg}
//               type="button"
//               onClick={() => { setCenterRegion(rg); setShowAllCenters(rg !== 'All'); }}
//               className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
//                 centerRegion === rg
//                   ? 'bg-enmo-navy text-white border-enmo-navy'
//                   : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
//               }`}
//             >
//               {rg}
//             </button>
//           ))}
//         </div>

//         {(() => {
//           const filtered = centerRegion === 'All'
//             ? overview.centers
//             : overview.centers.filter((c) => c.region === centerRegion);
//           const visible = showAllCenters ? filtered : filtered.slice(0, 12);

//           return (
//             <>
//               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
//                 {visible.map((c) => {
//                   const logoPath = `/images/centers/${c.code.toLowerCase()}.png`;
//                   return (
//                     <div
//                       key={c.code}
//                       className="bg-white border border-slate-200 hover:border-enmo-blue hover:shadow-lg hover:-translate-y-0.5 rounded-2xl p-4 flex items-center gap-3.5 transition-all group"
//                     >
//                       <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
//                         <img
//                           src={logoPath}
//                           alt={`${c.name} logo`}
//                           loading="lazy"
//                           className="w-full h-full object-contain"
//                           onError={(e) => {
//                             e.currentTarget.style.display = 'none';
//                             if (e.currentTarget.nextSibling) e.currentTarget.nextSibling.style.display = 'flex';
//                           }}
//                         />
//                         <span
//                           className="w-full h-full items-center justify-center font-extrabold text-xs tracking-wider font-enmo-mono text-enmo-navy bg-enmo-navy/5 rounded-lg"
//                           style={{ display: 'none' }}
//                         >
//                           {c.code}
//                         </span>
//                       </div>
//                       <div className="min-w-0">
//                         <div className="flex items-center gap-1.5">
//                           <span className="text-[10px] font-bold uppercase text-enmo-gold-text font-enmo-mono">{c.code}</span>
//                           <span className="text-slate-300">&middot;</span>
//                           <span className="text-xs text-slate-500 truncate">{c.region}</span>
//                         </div>
//                         <strong className="block text-sm text-enmo-navy font-bold truncate group-hover:text-enmo-blue">
//                           {c.name}
//                         </strong>
//                         <span className="text-[11px] text-slate-400 block truncate">{c.city || ''}</span>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {filtered.length > 12 && (
//                 <div className="text-center pt-2">
//                   <button
//                     type="button"
//                     onClick={() => setShowAllCenters((v) => !v)}
//                     className="enmo-btn enmo-btn-ghost text-xs"
//                   >
//                     {showAllCenters ? 'Show Less' : `View All ${filtered.length} University Centers`}
//                   </button>
//                 </div>
//               )}
//             </>
//           );
//         })()}
//       </section>

//       {/* 5. SPONSORS & INSTITUTIONAL PARTNERS (UPGRADED PROFESSIONAL SHOWCASE) */}
//       <section className="bg-white border-t border-slate-200 py-16 px-4">
//         <div className="max-w-7xl mx-auto space-y-10">
//           <div className="text-center max-w-2xl mx-auto space-y-2">
//             <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Institutional Collaboration</span>
//             <h2 className="text-3xl font-extrabold text-enmo-navy">Sponsors &amp; Strategic Partners</h2>
//             <p className="text-sm text-slate-600">
//               Government bodies, academic institutions, and national organizations empowering mathematical problem-solving in Ethiopia.
//             </p>
//           </div>

//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
//             {INSTITUTIONAL_PARTNERS.map((p) => (
//               <div
//                 key={p.code}
//                 className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex items-start gap-4 hover:border-enmo-blue hover:bg-white hover:shadow-lg transition-all group"
//               >
//                 <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 group-hover:bg-enmo-navy group-hover:border-enmo-navy group-hover:text-white text-enmo-navy flex items-center justify-center font-extrabold text-sm tracking-wider font-enmo-mono transition-all shadow-sm shrink-0">
//                   {p.code}
//                 </div>
//                 <div className="min-w-0">
//                   <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700 mb-1">
//                     {p.type}
//                   </div>
//                   <h3 className="text-base font-bold text-enmo-navy leading-snug group-hover:text-enmo-blue transition-colors">
//                     {p.name}
//                   </h3>
//                   <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.role}</p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CERTIFICATE VERIFICATION WIDGET ON OVERVIEW */}
//       <section className="max-w-4xl mx-auto px-4 py-12">
//         <div className="bg-gradient-to-r from-enmo-navy to-enmo-blue text-white rounded-3xl p-8 shadow-xl flex flex-wrap items-center justify-between gap-6">
//           <div className="space-y-1.5 max-w-lg">
//             <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Official Validation</span>
//             <h3 className="text-2xl font-bold">Verify Student Certificates</h3>
//             <p className="text-xs sm:text-sm text-slate-200">
//               Check the authenticity of any ENMO participation, qualification, or winner certificate using its unique code.
//             </p>
//           </div>
//           <Link
//             to="/olympiad/verify"
//             className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-enmo-gold text-enmo-navy font-bold text-sm hover:brightness-95 shadow-lg transition"
//           >
//             Verify a Certificate <ArrowRight className="w-4 h-4" />
//           </Link>
//         </div>
//       </section>

//       {/* 6. COMPREHENSIVE MERGED FAQ GUIDE + DEDICATED SUPPORT CHANNELS */}
//       <section className="bg-slate-50 border-t border-slate-200 py-16 px-4">
//         <div className="max-w-4xl mx-auto space-y-10">
//           <div className="text-center space-y-2">
//             <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Student &amp; Center Guide</span>
//             <h2 className="text-3xl font-extrabold text-enmo-navy">Frequently Asked Questions</h2>
//             <p className="text-sm text-slate-600 max-w-xl mx-auto">
//               Everything you need to know about eligibility, registration, activation codes, results release, and certificates.
//             </p>
//           </div>

//           <div className="relative max-w-xl mx-auto">
//             <Search className="w-5 h-5 text-enmo-blue absolute left-4 top-1/2 -translate-y-1/2" />
//             <input
//               type="text"
//               value={faqQuery}
//               onChange={(e) => setFaqQuery(e.target.value)}
//               placeholder="Search questions (e.g., Exam ID, password, certificates, dates)..."
//               className="w-full pl-12 pr-4 min-h-[48px] rounded-2xl border-slate-300 shadow-sm text-sm focus:border-enmo-blue focus:ring-enmo-blue transition-all bg-white"
//             />
//           </div>

//           <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white px-5 sm:px-8 shadow-sm">
//             {filteredFaqs.length === 0 ? (
//               <div className="py-8 text-center text-sm text-slate-500">
//                 No questions found matching &ldquo;{faqQuery}&rdquo;. Try another keyword!
//               </div>
//             ) : (
//               filteredFaqs.map((faq, i) => {
//                 const isOpen = openFaq === i;
//                 return (
//                   <div key={faq.q} className="py-4 sm:py-5">
//                     <button
//                       type="button"
//                       onClick={() => setOpenFaq(isOpen ? null : i)}
//                       className="w-full flex items-center justify-between gap-4 text-left transition-colors group"
//                     >
//                       <div>
//                         <span className="text-[11px] font-bold uppercase tracking-wider text-enmo-gold-text block mb-0.5">
//                           {faq.group}
//                         </span>
//                         <span className="font-bold text-enmo-navy text-base sm:text-lg group-hover:text-enmo-blue transition-colors">
//                           {faq.q}
//                         </span>
//                       </div>
//                       <ChevronDown className={`w-5 h-5 text-enmo-blue shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
//                     </button>
//                     <AnimatePresence initial={false}>
//                       {isOpen && (
//                         <motion.div
//                           initial={{ height: 0, opacity: 0 }}
//                           animate={{ height: 'auto', opacity: 1 }}
//                           exit={{ height: 0, opacity: 0 }}
//                           transition={{ duration: 0.2 }}
//                           className="overflow-hidden"
//                         >
//                           <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-3 pr-6">
//                             {faq.a}
//                           </p>
//                         </motion.div>
//                       )}
//                     </AnimatePresence>
//                   </div>
//                 );
//               })
//             )}
//           </div>

//           {/* UPGRADED 3-CHANNEL DEDICATED SUPPORT GRID */}
//           <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
//             <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
//               <div>
//                 <h3 className="text-lg font-bold text-enmo-navy">Still Need Assistance?</h3>
//                 <p className="text-xs text-slate-500">Official support channels for students, parents, and school coordinators.</p>
//               </div>
//               <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
//                 <Clock className="w-3.5 h-3.5" /> Response within 24 Hours
//               </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//               {/* Channel 1: Helpdesk Email */}
//               <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-enmo-blue transition-all">
//                 <div className="space-y-1">
//                   <div className="w-9 h-9 rounded-xl bg-blue-50 text-enmo-blue flex items-center justify-center mb-2">
//                     <Mail className="w-4 h-4" />
//                   </div>
//                   <strong className="block text-sm text-enmo-navy">Official Committee Email</strong>
//                   <p className="text-xs text-slate-500">For registration appeals, institutional inquiries &amp; verification assistance.</p>
//                 </div>
//                 <a
//                   href="mailto:olympiad@eth-math.org"
//                   className="inline-flex items-center gap-1 text-xs font-bold text-enmo-blue hover:underline mt-auto"
//                 >
//                   olympiad@eth-math.org <ArrowRight className="w-3 h-3" />
//                 </a>
//               </div>

//               {/* Channel 2: University Coordinator Directory */}
//               <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-enmo-blue transition-all">
//                 <div className="space-y-1">
//                   <div className="w-9 h-9 rounded-xl bg-amber-50 text-enmo-gold-text flex items-center justify-center mb-2">
//                     <Building2 className="w-4 h-4" />
//                   </div>
//                   <strong className="block text-sm text-enmo-navy">Center Coordinator Hub</strong>
//                   <p className="text-xs text-slate-500">Contact the focal coordinator at your assigned partner university center.</p>
//                 </div>
//                 <Link
//                   to="/olympiad/resources"
//                   className="inline-flex items-center gap-1 text-xs font-bold text-enmo-gold-text hover:underline mt-auto"
//                 >
//                   View University Directory <ArrowRight className="w-3 h-3" />
//                 </Link>
//               </div>

//               {/* Channel 3: Live Community / Telegram */}
//               <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-enmo-blue transition-all">
//                 <div className="space-y-1">
//                   <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-2">
//                     <MessageCircle className="w-4 h-4" />
//                   </div>
//                   <strong className="block text-sm text-enmo-navy">EMPA Official Channel</strong>
//                   <p className="text-xs text-slate-500">Real-time competition announcements, round countdowns &amp; schedule alerts.</p>
//                 </div>
//                 <a
//                   href="https://t.me/ethmathproass"
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline mt-auto"
//                 >
//                   Join Telegram Channel <ArrowRight className="w-3 h-3" />
//                 </a>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* 7. INTERACTIVE STRATEGIC PARTNERSHIP DIALOG (MODAL) */}
//       {partnerModal && (
//         <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Partnership Inquiry Dialog">
//           <motion.div
//             initial={{ opacity: 0, scale: 0.96 }}
//             animate={{ opacity: 1, scale: 1 }}
//             className="enmo-card max-w-lg w-full space-y-4 shadow-2xl relative"
//           >
//             <div className="flex items-start justify-between border-b border-slate-100 pb-3">
//               <div>
//                 <span className="text-[11px] font-bold uppercase tracking-wider text-enmo-gold-text">EMPA Strategic Alliance</span>
//                 <h3 className="text-xl font-bold text-enmo-navy">Olympiad Partnership Inquiry</h3>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => { setPartnerModal(false); setPartnerSent(false); }}
//                 className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>

//             {partnerSent ? (
//               <div className="py-8 text-center space-y-3">
//                 <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
//                   <Check className="w-7 h-7" />
//                 </div>
//                 <h4 className="text-lg font-bold text-enmo-navy">Thank You for Your Partnership Interest!</h4>
//                 <p className="text-sm text-slate-600 max-w-sm mx-auto">
//                   Your inquiry has been routed to the EMPA Executive Committee. Our partnership liaison will contact you within 2 business days.
//                 </p>
//                 <button
//                   type="button"
//                   onClick={() => { setPartnerModal(false); setPartnerSent(false); }}
//                   className="enmo-btn enmo-btn-primary mt-2"
//                 >
//                   Close Window
//                 </button>
//               </div>
//             ) : (
//               <form
//                 onSubmit={(e) => {
//                   e.preventDefault();
//                   setPartnerSent(true);
//                 }}
//                 className="space-y-3"
//               >
//                 <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
//                   <span>Partnership Category</span>
//                   <select
//                     className="min-h-[42px] rounded-lg border-slate-300 text-sm"
//                     value={partnerCategory}
//                     onChange={(e) => setPartnerCategory(e.target.value)}
//                   >
//                     <option value="awards_sponsor">Sponsor Awards, Cash Prizes &amp; Medals</option>
//                     <option value="host_center">Host a University Examination Center</option>
//                     <option value="stem_scholarships">Student STEM Scholarships &amp; Camp Support</option>
//                     <option value="connectivity">Digital, Telecom &amp; Infrastructure Support</option>
//                     <option value="academic_mentor">Academic Mentorship &amp; Problem Creation</option>
//                   </select>
//                 </label>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                   <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
//                     <span>Contact Name *</span>
//                     <input
//                       required
//                       type="text"
//                       placeholder="e.g. Dr. Abebe Tadesse"
//                       className="min-h-[42px] rounded-lg border-slate-300 text-sm"
//                       value={partnerForm.name}
//                       onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
//                     />
//                   </label>
//                   <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
//                     <span>Institution / Organization *</span>
//                     <input
//                       required
//                       type="text"
//                       placeholder="e.g. Technology Institute"
//                       className="min-h-[42px] rounded-lg border-slate-300 text-sm"
//                       value={partnerForm.organization}
//                       onChange={(e) => setPartnerForm({ ...partnerForm, organization: e.target.value })}
//                     />
//                   </label>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                   <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
//                     <span>Official Email *</span>
//                     <input
//                       required
//                       type="email"
//                       placeholder="contact@institution.edu.et"
//                       className="min-h-[42px] rounded-lg border-slate-300 text-sm"
//                       value={partnerForm.email}
//                       onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })}
//                     />
//                   </label>
//                   <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
//                     <span>Phone Number</span>
//                     <input
//                       type="tel"
//                       placeholder="+251 91 123 4567"
//                       className="min-h-[42px] rounded-lg border-slate-300 text-sm"
//                       value={partnerForm.phone}
//                       onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
//                     />
//                   </label>
//                 </div>

//                 <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
//                   <span>Inquiry Scope &amp; Proposed Collaboration (Optional)</span>
//                   <textarea
//                     rows={3}
//                     placeholder="Briefly describe your institution's proposed collaboration or support..."
//                     className="rounded-lg border-slate-300 text-sm"
//                     value={partnerForm.message}
//                     onChange={(e) => setPartnerForm({ ...partnerForm, message: e.target.value })}
//                   />
//                 </label>

//                 <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
//                   <button
//                     type="button"
//                     onClick={() => setPartnerModal(false)}
//                     className="enmo-btn enmo-btn-ghost text-xs"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     className="enmo-btn enmo-btn-gold text-xs font-bold"
//                   >
//                     Submit Partnership Inquiry &rarr;
//                   </button>
//                 </div>
//               </form>
//             )}
//           </motion.div>
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Trophy, Users, ChevronDown, BookOpen, ArrowRight,
  Building2, CheckCircle2, Handshake, Mail, MessageCircle, Clock, X, Check
} from 'lucide-react';
import { getManifest, getYearOverview } from '../services/staticData';
import PageSkeleton from '../components/PageSkeleton';
import usePageMeta from '../hooks/usePageMeta';

const STATUS_LABEL = {
  upcoming: 'Upcoming',
  registration_open: 'Registration Open',
  in_progress: 'In Progress',
  completed: 'Completed',
  archived: 'Archived',
};

const ROUND_STATUS_CLASS = {
  draft: 'enmo-pill-neutral',
  scoring_open: 'enmo-pill-pending',
  scores_closed: 'enmo-pill-pending',
  published: 'enmo-pill-qualified',
  locked: 'enmo-pill-navy',
};

// Institutional Partners & Sponsors
const INSTITUTIONAL_PARTNERS = [
  { name: 'Ministry of Education (MoE)', role: 'National Endorsement & Policy', type: 'Government', code: 'MoE' },
  { name: 'African Olympiad Academy (AOA)', role: 'STEM & Innovation Partner', type: 'Training & Research', code: 'AOA' },
  { name: 'Wolkite University (WKU)', role: 'Technical Host Partner', type: 'Academic', code: 'WKU' },
];

const ALL_FAQS = [
  { group: 'Program', q: 'What is the National Mathematics Olympiad?', a: 'The National Mathematics Olympiad (ENMO) is an annual competition organized by EMPA for Ethiopian high school students, designed to foster mathematical talent, encourage creative problem-solving, and identify promising young mathematicians nationwide.' },
  { group: 'Program', q: 'Who is eligible to participate?', a: 'It is open to Ethiopian students enrolled in recognized secondary schools (Grades 9–12). Specific age, grade division, and center guidelines are announced for each competition edition.' },
  { group: 'Program', q: 'What topics are covered in the Olympiad?', a: 'The Olympiad focuses on Algebra, Number Theory, Geometry, and Combinatorics, emphasizing creative problem-solving rather than rote memorization. Official syllabi are released in the Resources tab prior to each round.' },
  { group: 'Program', q: 'Are there resources available for preparation?', a: 'Yes! Visit the Resources tab above to download past papers, practice problem sets, syllabi, and recommended study guides—plus EMPA organizes workshops and training camps for qualifying students.' },
  { group: 'Registration', q: 'How can I register for the Olympiad?', a: 'You can self-register online through the Register button above, or be enrolled by your school through a participating partner university center. Either way, you receive a unique Exam ID (e.g., ENMO-2026-AAU-00001).' },
  { group: 'Registration', q: 'What if I have no email address or phone number?', a: 'Neither email nor phone is required! After registering you receive a unique Exam ID—save, screenshot, or print it. Sign in anytime using your Exam ID and password. If you forget it, your University Center coordinator can look up your details.' },
  { group: 'Registration', q: 'My university center registered me—how do I activate my account?', a: 'Request your Exam ID and 8-character Activation Code slip from your center coordinator. Click "Olympiad Sign In" → "Activate Account," set your personal password, and sign in immediately.' },
  { group: 'Registration', q: 'I competed last year. Do I need a new account?', a: 'No! You receive a new Exam ID for each annual edition, and all editions link to your single student account. You can sign in using any of your current or past Exam IDs and your password.' },
  { group: 'Results & Awards', q: 'When and how are results announced?', a: 'Once scoring closes and is verified by EMPA, official Top Scorers (National, University Center, and Regional) are published publicly under Top Scorers, while your private scores, rank, and qualification badge appear inside your Student Dashboard.' },
  { group: 'Results & Awards', q: 'How are scores ranked and ties broken?', a: 'Scores are numeric and ranked both nationally and within each university center after a round closes. Exact qualification cutoffs and tie-breaker rules are published by the EMPA Scientific Committee before each round.' },
  { group: 'Results & Awards', q: 'What if my name, school, or score looks incorrect?', a: 'Log in to your Student Dashboard and click "Report an Issue / Request Review" on that round within the announced review window after results are published. Only authenticated or center-verified requests are reviewed by the EMPA Committee.' },
  { group: 'Results & Awards', q: 'Are participation and winner certificates downloadable?', a: 'Yes! Participation and qualifier certificates open as official A4 print-ready sheets with unique QR verification codes—tap "Save as PDF / Print" on any phone or computer. Official Medalists and Finalists also receive a server-generated PDF.' },
];

export default function OlympiadHub() {
  usePageMeta({
    title: 'National Mathematics Olympiad (ENMO)',
    description: 'Official Ethiopian National Mathematics Olympiad (ENMO) hub by EMPA.',
  });

  const [manifest, setManifest] = useState(null);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [faqQuery, setFaqQuery] = useState('');
  const [centerRegion, setCenterRegion] = useState('All');
  const [showAllCenters, setShowAllCenters] = useState(false);

  // Interactive Partnership Dialog States
  const [partnerModal, setPartnerModal] = useState(false);
  const [partnerCategory, setPartnerCategory] = useState('awards_sponsor');
  const [partnerForm, setPartnerForm] = useState({ name: '', organization: '', email: '', phone: '', message: '' });
  const [partnerSending, setPartnerSending] = useState(false);
  const [partnerError, setPartnerError] = useState('');
  const [partnerSent, setPartnerSent] = useState(false);

  const resetAndClosePartnerModal = () => {
    setPartnerModal(false);
    setPartnerSent(false);
    setPartnerError('');
    setPartnerSending(false);
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    if (partnerSending) return;
    setPartnerError('');
    setPartnerSending(true);

    try {
      const rawBase = (process.env.REACT_APP_API_URL || '/api/v1').replace(/\/$/, '');
      const apiBase = /\/(api(\/v\d+)?|v\d+)$/i.test(rawBase) ? rawBase : `${rawBase}/api/v1`;

      const res = await fetch(`${apiBase}/olympiad/public/partnership-inquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: partnerCategory,
          name: partnerForm.name.trim(),
          organization: partnerForm.organization.trim(),
          email: partnerForm.email.trim(),
          phone: partnerForm.phone.trim(),
          message: partnerForm.message.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Unable to send your inquiry right now. Please try again.');
      }

      setPartnerSent(true);
      setPartnerForm({ name: '', organization: '', email: '', phone: '', message: '' });
    } catch (err) {
      setPartnerError(err.message || 'Network error while sending inquiry.');
    } finally {
      setPartnerSending(false);
    }
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const m = await getManifest();
        if (!alive) return;
        setManifest(m);
        if (m.activeYear) {
          const ov = await getYearOverview(m.activeYear);
          if (alive) setOverview(ov);
        }
      } catch (_) {
        if (alive) setError('The connection looks slow right now. Please tap Reload to try again.');
      }
    })();
    return () => { alive = false; };
  }, []);

  const activeCycle = manifest?.years?.find((y) => y.year === manifest?.activeYear);

  const isRegOpen = useMemo(() => {
    if (!activeCycle) return false;
    const nowMs = Date.now();
    return (
      activeCycle.status === 'registration_open' &&
      (!activeCycle.registration_opens_at || nowMs >= new Date(activeCycle.registration_opens_at).getTime()) &&
      (!activeCycle.registration_closes_at || nowMs <= new Date(activeCycle.registration_closes_at).getTime())
    );
  }, [activeCycle]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return ALL_FAQS;
    return ALL_FAQS.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  }, [faqQuery]);

  if (error) {
    return (
      <div className="enmo-container enmo-section">
        <div className="enmo-banner enmo-banner-amber" role="alert">
          <p>{error}</p>
          <button className="enmo-btn enmo-btn-primary w-fit" onClick={() => window.location.reload()}>Reload</button>
        </div>
      </div>
    );
  }
  if (!manifest || !overview) return <PageSkeleton rows={6} />;

  return (
    <div className="bg-slate-50">
      {/* 1. UPGRADED TWO-COLUMN FLAGSHIP HERO WITH REAL BACKGROUND PHOTO */}
      <section className="relative overflow-hidden bg-enmo-navy text-white min-h-[580px] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center sm:bg-right scale-105 transition-transform duration-1000 ease-out"
          style={{ backgroundImage: `url('/images/olympiad1.jpg')` }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#061528] via-[#0B2545]/90 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061528] via-transparent to-black/30" />

        <div className="absolute top-1/3 left-10 w-96 h-96 bg-enmo-blue/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-16 lg:py-20 w-full">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6 text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-enmo-gold/20 border border-enmo-gold/50 text-amber-300 text-xs font-extrabold tracking-wider uppercase shadow-md backdrop-blur-md">
                <Trophy className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span>{activeCycle?.title || 'Ethiopian National Mathematics Olympiad'}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white drop-shadow-md">
                Cultivating Ethiopia&rsquo;s <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400">
                  Mathematical Leaders
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed font-normal drop-shadow">
                The premier nationwide problem-solving championship organized by EMPA across partner universities—discovering, challenging, and recognizing our brightest high school minds.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                {isRegOpen ? (
                  <>
                    <Link
                      to="/olympiad/student/register"
                      className="inline-flex items-center gap-2.5 min-h-[52px] px-7 rounded-xl bg-gradient-to-r from-amber-400 via-enmo-gold to-amber-500 text-enmo-navy font-extrabold text-sm sm:text-base shadow-xl shadow-amber-500/25 hover:brightness-105 hover:scale-[1.02] active:scale-[0.99] transition-all"
                    >
                      Register for {manifest?.activeYear || new Date().getFullYear()} <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/olympiad/student/login"
                      className="inline-flex items-center gap-2 min-h-[52px] px-6 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm sm:text-base backdrop-blur-md transition-all"
                    >
                      Check My Results
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/olympiad/student/login"
                      className="inline-flex items-center gap-2.5 min-h-[52px] px-7 rounded-xl bg-gradient-to-r from-amber-400 via-enmo-gold to-amber-500 text-enmo-navy font-extrabold text-sm sm:text-base shadow-xl shadow-amber-500/25 hover:brightness-105 hover:scale-[1.02] transition-all"
                    >
                      Check My Results <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/olympiad/top-scorers"
                      className="inline-flex items-center gap-2 min-h-[52px] px-6 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm sm:text-base backdrop-blur-md transition-all"
                    >
                      View Top Scorers
                    </Link>
                  </>
                )}
                <Link
                  to="/olympiad/resources"
                  className="inline-flex items-center gap-2 px-4 py-3 text-amber-300 hover:text-white font-semibold text-sm transition-colors group"
                >
                  <BookOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>Preparation Papers &rarr;</span>
                </Link>
              </div>

              {activeCycle && (
                <div className="pt-2 flex items-center gap-2.5 text-xs text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" />
                  <span>
                    {activeCycle.status === 'registration_open' ? (
                      <>Registration window open &middot; Deadline: <strong className="text-white font-bold">{activeCycle.registration_closes_at ? new Date(activeCycle.registration_closes_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Official Schedule'}</strong></>
                    ) : (
                      <>Cycle status: <strong className="text-white uppercase font-bold">{STATUS_LABEL[activeCycle.status] || activeCycle.status}</strong></>
                    )}
                  </span>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative rounded-3xl bg-gradient-to-b from-white/25 via-white/10 to-transparent p-1 shadow-2xl backdrop-blur-xl">
                <div className="bg-[#0B2545]/85 rounded-[22px] p-6 sm:p-7 space-y-6 border border-white/10">
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Annual Competition</p>
                      <h3 className="text-lg font-extrabold text-white">{manifest?.activeYear || new Date().getFullYear()} National Cycle</h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/25 text-emerald-300 border border-emerald-400/30">
                      {STATUS_LABEL[activeCycle?.status] || 'Active'}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-200">Competition Pathway</p>
                    <div className="space-y-2">
                      {overview.rounds.slice(0, 4).map((r) => {
                        const isPub = r.status === 'published' || r.status === 'locked';
                        return (
                          <div
                            key={r.round_number}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                              isPub
                                ? 'bg-white/15 border-amber-300/50 text-white shadow-sm'
                                : 'bg-white/5 border-white/10 text-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                                isPub ? 'bg-amber-400 text-enmo-navy font-extrabold shadow-sm' : 'bg-white/10 text-slate-300'
                              }`}>
                                R{r.round_number}
                              </span>
                              <span className="text-sm font-semibold truncate max-w-[170px] sm:max-w-[210px]">
                                {r.name.replace(/^Round \d+:\s*/, '')}
                              </span>
                            </div>
                            <span className={`text-[11px] font-bold capitalize px-2 py-0.5 rounded-full ${
                              isPub ? 'text-amber-300 bg-amber-400/20' : 'text-slate-400'
                            }`}>
                              {r.status.replace('_', ' ')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-white/15 text-xs">
                    <span className="text-slate-300">Official Exam ID required for results</span>
                    <Link to="/olympiad/verify" className="text-amber-300 font-bold hover:underline flex items-center gap-1">
                      Verify Cert <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="mt-14 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 backdrop-blur-sm bg-black/10 rounded-2xl p-6">
            {[
              { label: 'Annual Scale', value: '60,000+', desc: 'Secondary school participants' },
              { label: 'Evaluation Stages', value: `${overview.rounds.length} Rounds`, desc: 'Screening to National Final' },
              { label: 'Host Centers', value: `${overview.centers.length} Universities`, desc: 'Partner campuses nationwide' },
              { label: 'Recognition', value: 'National Medals', desc: 'Gold, Silver, Bronze & Merit' },
            ].map((kpi, idx) => (
              <div key={idx} className="space-y-1">
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight enmo-num drop-shadow">
                  {kpi.value}
                </p>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {kpi.label}
                </p>
                <p className="text-xs text-slate-300">
                  {kpi.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HIGH-VISIBILITY PARTNERSHIP STRIP */}
      <div className="bg-gradient-to-r from-[#0B2545] via-[#134074] to-[#0B2545] border-y border-enmo-gold/40">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-enmo-gold/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
              <Handshake className="w-4 h-4" />
            </span>
            <p className="text-xs sm:text-sm text-white leading-snug">
              <strong className="text-amber-300 uppercase tracking-wider text-[11px] mr-2">
                Call for Partnerships
              </strong>
              Empower Ethiopia&rsquo;s next math champions through awards, scholarships, or regional exam centers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => { setPartnerError(''); setPartnerSent(false); setPartnerModal(true); }}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-enmo-gold text-enmo-navy text-xs font-extrabold hover:brightness-95 shadow-md transition whitespace-nowrap"
          >
            Become a Partner / Sponsor <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. ABOUT THE OLYMPIAD */}
      <section className="max-w-7xl mx-auto px-4 py-16 space-y-16">
        <div className="grid md:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="md:col-span-7 flex flex-col justify-center space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">About the Program</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy leading-tight">
              What is the National Mathematics Olympiad?
            </h2>
            <p className="text-slate-700 leading-relaxed text-base">
              The Ethiopian Mathematics Professionals Association (EMPA) proudly organizes the National Mathematics Olympiad—a prestigious annual competition aimed at identifying, nurturing, and celebrating exceptional mathematical talent among secondary school students across Ethiopia.
            </p>
            <p className="text-slate-700 leading-relaxed text-base">
              This platform serves as a vital bridge for young minds to challenge themselves, deepen their mastery of creative problem-solving, connect with leading university mentors, and prepare for regional and international olympiads.
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 pt-2 text-sm text-slate-800 font-medium">
              {[
                'Open to Grades 9–12 Nationwide',
                'Algebra, Geometry, Number Theory & Combinatorics',
                'Merit-Based Regional & National Rankings',
                'Official QR-Verified Certificates',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs sm:text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-5 relative rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-200 bg-slate-100 min-h-[340px]">
            <img
              src="/images/olympiad_21.jpg"
              alt="Students participating in the National Mathematics Olympiad"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </div>
        </div>

        {/* 3 Core Objectives */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Our Purpose</span>
            <h2 className="text-3xl font-extrabold text-enmo-navy mt-1">Core Objectives</h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">Three foundational pillars guiding Ethiopia&rsquo;s national mathematical ecosystem.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              [Search, 'from-blue-600 to-enmo-blue', 'Identify Talent', 'Discover and recognize the most promising young problem-solvers from every region of Ethiopia.'],
              [Trophy, 'from-indigo-600 to-purple-700', 'Foster Excellence', 'Promote creative mathematical thinking and prepare students for the rigors of international competition.'],
              [Users, 'from-amber-500 to-enmo-gold', 'Build Community', 'Create a lasting nationwide network of future scientists, researchers, and educators united by mathematics.'],
            ].map(([Icon, grad, title, desc]) => (
              <div key={title} className={`bg-gradient-to-br ${grad} text-white rounded-2xl p-8 shadow-lg hover:-translate-y-1 transition-transform`}>
                <div className="w-14 h-14 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-5">
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold">{title}</h3>
                <p className="text-white/90 text-sm mt-2 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. COMPETITION ROUNDS JOURNEY */}
      <section className="bg-white border-y border-slate-200 py-16 px-4">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">{manifest.activeYear} Competition Cycle</span>
              <h2 className="text-3xl font-extrabold text-enmo-navy mt-1">Competition Rounds &amp; Schedule</h2>
            </div>
            <Link to="/olympiad/top-scorers" className="text-sm font-bold text-enmo-blue hover:underline inline-flex items-center gap-1">
              View All Leaderboards <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {overview.rounds.map((r) => (
              <article
                key={r.round_number}
                className="relative bg-slate-50 border border-slate-200 hover:border-enmo-blue hover:shadow-md rounded-2xl p-6 flex flex-col gap-3 transition-all"
              >
                <div className="flex justify-between items-center gap-2">
                  <span className="w-9 h-9 rounded-full bg-enmo-navy text-white text-sm font-bold flex items-center justify-center enmo-num shadow-sm">
                    {r.round_number}
                  </span>
                  <span className={`enmo-pill ${ROUND_STATUS_CLASS[r.status] || 'enmo-pill-neutral'}`}>
                    {r.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="font-bold text-enmo-navy text-lg leading-snug">{r.name}</h3>
                <p className="text-xs text-slate-500 enmo-num">
                  {r.exam_date
                    ? `Date: ${new Date(r.exam_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`
                    : r.status === 'locked' || r.status === 'published'
                    ? 'Completed'
                    : r.status === 'scoring_open'
                    ? 'Scoring in progress'
                    : r.status === 'scores_closed'
                    ? 'Results under review'
                    : 'Date: To be announced'}
                  {' '}&middot; Max Score: {r.max_score}
                </p>
                {(r.status === 'published' || r.status === 'locked') && (
                  <Link
                    to={`/olympiad/top-scorers?year=${manifest.activeYear}&round=${r.round_number}`}
                    className="mt-auto inline-flex items-center gap-1 text-sm font-bold text-enmo-blue hover:underline pt-2"
                  >
                    Top Scorers <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PARTNER UNIVERSITY CENTERS */}
      <section className="max-w-7xl mx-auto px-4 py-16 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Nationwide Network</span>
          <h2 className="text-3xl font-extrabold text-enmo-navy">
            {overview.centers.length} Partner University Centers
          </h2>
          <p className="text-slate-600 text-sm">
            Host universities coordinating examination centers and regional grading across Ethiopia.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {['All', ...new Set(overview.centers.map((c) => c.region)).values()].map((rg) => (
            <button
              key={rg}
              type="button"
              onClick={() => { setCenterRegion(rg); setShowAllCenters(rg !== 'All'); }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                centerRegion === rg
                  ? 'bg-enmo-navy text-white border-enmo-navy'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {rg}
            </button>
          ))}
        </div>

        {(() => {
          const filtered = centerRegion === 'All'
            ? overview.centers
            : overview.centers.filter((c) => c.region === centerRegion);
          const visible = showAllCenters ? filtered : filtered.slice(0, 12);

          return (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {visible.map((c) => {
                  const logoPath = `/images/centers/${c.code.toLowerCase()}.png`;
                  return (
                    <div
                      key={c.code}
                      className="bg-white border border-slate-200 hover:border-enmo-blue hover:shadow-lg hover:-translate-y-0.5 rounded-2xl p-4 flex items-center gap-3.5 transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                        <img
                          src={logoPath}
                          alt={`${c.name} logo`}
                          loading="lazy"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextSibling) e.currentTarget.nextSibling.style.display = 'flex';
                          }}
                        />
                        <span
                          className="w-full h-full items-center justify-center font-extrabold text-xs tracking-wider font-enmo-mono text-enmo-navy bg-enmo-navy/5 rounded-lg"
                          style={{ display: 'none' }}
                        >
                          {c.code}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase text-enmo-gold-text font-enmo-mono">{c.code}</span>
                          <span className="text-slate-300">&middot;</span>
                          <span className="text-xs text-slate-500 truncate">{c.region}</span>
                        </div>
                        <strong className="block text-sm text-enmo-navy font-bold truncate group-hover:text-enmo-blue">
                          {c.name}
                        </strong>
                        <span className="text-[11px] text-slate-400 block truncate">{c.city || ''}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filtered.length > 12 && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAllCenters((v) => !v)}
                    className="enmo-btn enmo-btn-ghost text-xs"
                  >
                    {showAllCenters ? 'Show Less' : `View All ${filtered.length} University Centers`}
                  </button>
                </div>
              )}
            </>
          );
        })()}
      </section>

      {/* 5. SPONSORS & INSTITUTIONAL PARTNERS */}
      <section className="bg-white border-t border-slate-200 py-16 px-4">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Institutional Collaboration</span>
            <h2 className="text-3xl font-extrabold text-enmo-navy">Sponsors &amp; Strategic Partners</h2>
            <p className="text-sm text-slate-600">
              Government bodies, academic institutions, and national organizations empowering mathematical problem-solving in Ethiopia.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INSTITUTIONAL_PARTNERS.map((p) => (
              <div
                key={p.code}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex items-start gap-4 hover:border-enmo-blue hover:bg-white hover:shadow-lg transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 group-hover:bg-enmo-navy group-hover:border-enmo-navy group-hover:text-white text-enmo-navy flex items-center justify-center font-extrabold text-sm tracking-wider font-enmo-mono transition-all shadow-sm shrink-0">
                  {p.code}
                </div>
                <div className="min-w-0">
                  <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700 mb-1">
                    {p.type}
                  </div>
                  <h3 className="text-base font-bold text-enmo-navy leading-snug group-hover:text-enmo-blue transition-colors">
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CERTIFICATE VERIFICATION WIDGET */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-gradient-to-r from-enmo-navy to-enmo-blue text-white rounded-3xl p-8 shadow-xl flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-lg">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Official Validation</span>
            <h3 className="text-2xl font-bold">Verify Student Certificates</h3>
            <p className="text-xs sm:text-sm text-slate-200">
              Check the authenticity of any ENMO participation, qualification, or winner certificate using its unique code.
            </p>
          </div>
          <Link
            to="/olympiad/verify"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-enmo-gold text-enmo-navy font-bold text-sm hover:brightness-95 shadow-lg transition"
          >
            Verify a Certificate <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 6. FAQ GUIDE + DEDICATED SUPPORT CHANNELS */}
      <section className="bg-slate-50 border-t border-slate-200 py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Student &amp; Center Guide</span>
            <h2 className="text-3xl font-extrabold text-enmo-navy">Frequently Asked Questions</h2>
            <p className="text-sm text-slate-600 max-w-xl mx-auto">
              Everything you need to know about eligibility, registration, activation codes, results release, and certificates.
            </p>
          </div>

          <div className="relative max-w-xl mx-auto">
            <Search className="w-5 h-5 text-enmo-blue absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search questions (e.g., Exam ID, password, certificates, dates)..."
              className="w-full pl-12 pr-4 min-h-[48px] rounded-2xl border-slate-300 shadow-sm text-sm focus:border-enmo-blue focus:ring-enmo-blue transition-all bg-white"
            />
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white px-5 sm:px-8 shadow-sm">
            {filteredFaqs.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No questions found matching &ldquo;{faqQuery}&rdquo;. Try another keyword!
              </div>
            ) : (
              filteredFaqs.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={faq.q} className="py-4 sm:py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between gap-4 text-left transition-colors group"
                    >
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-enmo-gold-text block mb-0.5">
                          {faq.group}
                        </span>
                        <span className="font-bold text-enmo-navy text-base sm:text-lg group-hover:text-enmo-blue transition-colors">
                          {faq.q}
                        </span>
                      </div>
                      <ChevronDown className={`w-5 h-5 text-enmo-blue shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-3 pr-6">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-enmo-navy">Still Need Assistance?</h3>
                <p className="text-xs text-slate-500">Official support channels for students, parents, and school coordinators.</p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" /> Response within 24 Hours
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-enmo-blue transition-all">
                <div className="space-y-1">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-enmo-blue flex items-center justify-center mb-2">
                    <Mail className="w-4 h-4" />
                  </div>
                  <strong className="block text-sm text-enmo-navy">Official Committee Email</strong>
                  <p className="text-xs text-slate-500">For registration appeals, institutional inquiries &amp; verification assistance.</p>
                </div>
                <a
                  href="mailto:olympiad@eth-math.org"
                  className="inline-flex items-center gap-1 text-xs font-bold text-enmo-blue hover:underline mt-auto"
                >
                  olympiad@eth-math.org <ArrowRight className="w-3 h-3" />
                </a>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-enmo-blue transition-all">
                <div className="space-y-1">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-enmo-gold-text flex items-center justify-center mb-2">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <strong className="block text-sm text-enmo-navy">Center Coordinator Hub</strong>
                  <p className="text-xs text-slate-500">Contact the focal coordinator at your assigned partner university center.</p>
                </div>
                <Link
                  to="/olympiad/resources"
                  className="inline-flex items-center gap-1 text-xs font-bold text-enmo-gold-text hover:underline mt-auto"
                >
                  View University Directory <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-enmo-blue transition-all">
                <div className="space-y-1">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-2">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <strong className="block text-sm text-enmo-navy">EMPA Official Channel</strong>
                  <p className="text-xs text-slate-500">Real-time competition announcements, round countdowns &amp; schedule alerts.</p>
                </div>
                <a
                  href="https://t.me/ethmathproass"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline mt-auto"
                >
                  Join Telegram Channel <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE STRATEGIC PARTNERSHIP DIALOG (MODAL) */}
      {partnerModal && (
        <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Partnership Inquiry Dialog">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="enmo-card max-w-lg w-full space-y-4 shadow-2xl relative"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-enmo-gold-text">EMPA Strategic Alliance</span>
                <h3 className="text-xl font-bold text-enmo-navy">Olympiad Partnership Inquiry</h3>
              </div>
              <button
                type="button"
                onClick={resetAndClosePartnerModal}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {partnerSent ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <Check className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-bold text-enmo-navy">Thank You for Your Partnership Interest!</h4>
                <p className="text-sm text-slate-600 max-w-sm mx-auto">
                  Your inquiry has been emailed to the EMPA Executive Committee. Our partnership liaison will contact you within 2 business days.
                </p>
                <button
                  type="button"
                  onClick={resetAndClosePartnerModal}
                  className="enmo-btn enmo-btn-primary mt-2"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handlePartnerSubmit} className="space-y-3">
                {partnerError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700" role="alert">
                    {partnerError}
                  </div>
                )}

                <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                  <span>Partnership Category</span>
                  <select
                    className="min-h-[42px] rounded-lg border-slate-300 text-sm"
                    value={partnerCategory}
                    disabled={partnerSending}
                    onChange={(e) => setPartnerCategory(e.target.value)}
                  >
                    <option value="awards_sponsor">Sponsor Awards, Cash Prizes &amp; Medals</option>
                    <option value="host_center">Host a University Examination Center</option>
                    <option value="stem_scholarships">Student STEM Scholarships &amp; Camp Support</option>
                    <option value="connectivity">Digital, Telecom &amp; Infrastructure Support</option>
                    <option value="academic_mentor">Academic Mentorship &amp; Problem Creation</option>
                  </select>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                    <span>Contact Name *</span>
                    <input
                      required
                      type="text"
                      disabled={partnerSending}
                      placeholder="e.g. Dr. Abebe Tadesse"
                      className="min-h-[42px] rounded-lg border-slate-300 text-sm"
                      value={partnerForm.name}
                      onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                    <span>Institution / Organization *</span>
                    <input
                      required
                      type="text"
                      disabled={partnerSending}
                      placeholder="e.g. Technology Institute"
                      className="min-h-[42px] rounded-lg border-slate-300 text-sm"
                      value={partnerForm.organization}
                      onChange={(e) => setPartnerForm({ ...partnerForm, organization: e.target.value })}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                    <span>Official Email *</span>
                    <input
                      required
                      type="email"
                      disabled={partnerSending}
                      placeholder="contact@institution.edu.et"
                      className="min-h-[42px] rounded-lg border-slate-300 text-sm"
                      value={partnerForm.email}
                      onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                    <span>Phone Number</span>
                    <input
                      type="tel"
                      disabled={partnerSending}
                      placeholder="+251 91 123 4567"
                      className="min-h-[42px] rounded-lg border-slate-300 text-sm"
                      value={partnerForm.phone}
                      onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                  <span>Inquiry Scope &amp; Proposed Collaboration (Optional)</span>
                  <textarea
                    rows={3}
                    disabled={partnerSending}
                    placeholder="Briefly describe your institution's proposed collaboration or support..."
                    className="rounded-lg border-slate-300 text-sm"
                    value={partnerForm.message}
                    onChange={(e) => setPartnerForm({ ...partnerForm, message: e.target.value })}
                  />
                </label>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={partnerSending}
                    onClick={resetAndClosePartnerModal}
                    className="enmo-btn enmo-btn-ghost text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={partnerSending}
                    className="enmo-btn enmo-btn-gold text-xs font-bold disabled:opacity-60"
                  >
                    {partnerSending ? 'Sending Inquiry...' : 'Submit Partnership Inquiry \u2192'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}