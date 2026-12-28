// // src/components/pages/conferences/common/PresentationCertificateModal.js
// import React, { useRef, useState } from 'react';
// import { Award, Printer, X, ShieldCheck, BookOpen, Compass } from 'lucide-react';
// import { API_BASE_URL } from '../../../../utils/constants';
// import LatexRenderer from '../../../common/LatexRenderer';

// // Comprehensive text cleaner: strips HTML tags, decodes HTML entities, and removes excess whitespace
// const cleanCertificateText = (text) => {
//   if (!text) return '';
//   return String(text)
//     .replace(/<[^>]*>?/gm, '')          // Remove HTML tags (<p>, </p>, etc.)
//     .replace(/&nbsp;/gi, ' ')           // Replace non-breaking spaces
//     .replace(/&amp;/gi, '&')            // Replace &amp;
//     .replace(/&quot;/gi, '"')           // Replace &quot;
//     .replace(/&#39;/gi, "'")           // Replace &#39;
//     .replace(/&lt;/gi, '<')            // Replace &lt;
//     .replace(/&gt;/gi, '>')            // Replace &gt;
//     .replace(/\s+/g, ' ')              // Collapse multiple spaces
//     .trim();
// };

// // Strips redundant job titles from signatory name strings so they don't duplicate the label beneath
// const cleanSignatoryName = (name, fallback) => {
//   if (!name || !name.trim()) return fallback;
//   const cleaned = cleanCertificateText(name)
//     .replace(/\(.*?\)/g, '')            // Remove parenthetical titles like (President, EMPA)
//     .replace(/\b(President|Scientific Program Committee Chair|Committee Chair|Program Chair|Chair|EMPA)\b/gi, '')
//     .replace(/\s+/g, ' ')
//     .trim();
//   return cleaned || fallback;
// };

// const PresentationCertificateModal = ({ paper, conference, certificateType, onClose }) => {
//   const printRef = useRef(null);
//   const [empaLogoFailed, setEmpaLogoFailed] = useState(false);
//   const [hostLogoFailed, setHostLogoFailed] = useState(false);
//   const [presSigError, setPresSigError] = useState(false);
//   const [chairSigError, setChairSigError] = useState(false);
//   const [sealError, setSealError] = useState(false);
//   const [qrError, setQrError] = useState(false);
//   const [isPrinting, setIsPrinting] = useState(false);

//   if (!paper) return null;

//   // 1. Resolve Credential Role ('presenter' | 'keynote' | 'participant')
//   const resolvedRole = (
//     certificateType ||
//     paper.certificate_type ||
//     (paper.session_type === 'participant'
//       ? 'participant'
//       : ['keynote', 'plenary'].includes(paper.session_type)
//         ? 'keynote'
//         : 'presenter')
//   ).toLowerCase();

//   const isKeynote = resolvedRole === 'keynote';
//   const isParticipant = resolvedRole === 'participant';

//   // 2. Clean & Sanitize Recipient & Academic Metadata (No HTML Tags)
//   const rawTitle = paper.title || 'Untitled Research Presentation';
//   const cleanTitle = cleanCertificateText(rawTitle);

//   const presenterName = cleanCertificateText(
//     paper.speaker_name || paper.author_name || paper.authors_list || 'Distinguished Scholar'
//   );

//   const speakerAffiliation = cleanCertificateText(
//     paper.speaker_affiliation || paper.affiliation || ''
//   );

//   const coAuthors =
//     !isKeynote &&
//       !isParticipant &&
//       paper.authors_list &&
//       cleanCertificateText(paper.authors_list) !== presenterName
//       ? cleanCertificateText(paper.authors_list)
//       : null;

//   const isPoster =
//     paper.presentation_type === 'poster' || paper.presentation_type === 'accepted_poster';

//   const presentationTypeDisplay = isParticipant
//     ? 'Full Conference Participation'
//     : isKeynote
//       ? 'Invited Keynote Address'
//       : isPoster
//         ? 'Peer-Reviewed Poster Presentation'
//         : 'Peer-Reviewed Oral Lecture (20 Mins)';

//   const indexPrefix = isParticipant ? 'PART' : isKeynote ? 'KEY' : 'CONF';
//   const paperRefCode = `${indexPrefix}-${String(paper.id || '1000').padStart(4, '0')}`;

//   // 3. Dynamic Conference Information (Strictly Conference Title, Never Paper Title)
//   const rawConfTitle = cleanCertificateText(
//     paper.conference_title ||
//     conference?.title ||
//     conference?.conference_title ||
//     'Annual National Conference on Mathematical Sciences'
//   );

//   const confTitle = (/^\d+$/.test(rawConfTitle) || rawConfTitle.length < 3)
//     ? 'Annual National Conference on Mathematical Sciences'
//     : rawConfTitle;

//   const confAcronym = cleanCertificateText(
//     conference?.acronym || paper.conference_acronym || 'EMPA'
//   );
//   const confTheme = cleanCertificateText(
//     conference?.theme ||
//     paper.conference_theme ||
//     paper.theme ||
//     'Advancing Mathematical Research, Modeling & Innovation'
//   );

//   const firstMetaLabel = isParticipant
//     ? 'Affiliation / Institution'
//     : isKeynote
//       ? 'Speaker Affiliation'
//       : 'Scientific Section';

//   const trackName = cleanCertificateText(
//     isParticipant
//       ? speakerAffiliation || 'EMPA Registered Delegate'
//       : isKeynote
//         ? speakerAffiliation || 'Invited Keynote Speaker'
//         : paper.track_name || confTheme || 'Pure & Applied Mathematical Sciences'
//   );

//   const credentialBadgeText = isParticipant
//     ? 'Official Participation Credential'
//     : isKeynote
//       ? 'Distinguished Keynote Credential'
//       : 'Official Scientific Credential';

//   const credentialHeadingText = isParticipant
//     ? 'Certificate of Participation'
//     : isKeynote
//       ? 'Certificate of Keynote Address'
//       : 'Certificate of Presentation';

//   const hostName = cleanCertificateText(
//     conference?.host_institution || paper.host_institution || 'Addis Ababa University (AAU)'
//   );
//   const rawHostLogo = conference?.host_logo_url || paper.host_logo_url || '';

//   const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
//   const resolveImageSrc = (rawPath) => {
//     if (!rawPath) return '';
//     if (/^https?:\/\/|^data:|^blob:/i.test(rawPath)) return rawPath;
//     const normalizedPath = (rawPath.startsWith('/') ? rawPath : `/${rawPath}`).replace(
//       /^\/image\//i,
//       '/images/'
//     );
//     if (/^\/images\//i.test(normalizedPath)) {
//       return `${window.location.origin}${process.env.PUBLIC_URL || ''}${normalizedPath}`;
//     }
//     return `${backendOrigin}${normalizedPath}`;
//   };

//   const resolvedHostLogoUrl = resolveImageSrc(rawHostLogo);
//   const empaLogoUrl = resolveImageSrc('/images/empa_logo.jpg');
//   const presidentSignatureUrl = resolveImageSrc(
//     conference?.president_signature_url || '/images/signatures/president_signature.png'
//   );
//   const chairSignatureUrl = resolveImageSrc(
//     conference?.chair_signature_url || '/images/signatures/chair_signature.png'
//   );
//   const officialSealUrl = resolveImageSrc(
//     conference?.official_seal_url || '/images/empa_seal.png'
//   );
  
//   const rawVenue = cleanCertificateText(conference?.venue || paper.venue || '');
//   const venueLocation = rawVenue && !rawVenue.toLowerCase().includes(hostName.toLowerCase())
//     ? `${hostName}, ${rawVenue}`
//     : hostName;
//   const rawSponsors = cleanCertificateText(
//     conference?.sponsors_text ||
//     paper.sponsors_text ||
//     'Ministry of Innovation & Technology (MInT) • African Mathematical Union (AMU) • International Centre for Theoretical Physics (ICTP)'
//   );
//   const formattedSponsors = rawSponsors
//     .split(/\s*(?:•|\||;|\n)\s*/)
//     .filter(Boolean)
//     .join('  •  ');

//   // Dynamic Signatory Names with Deduplicated Titles
//   const cleanPresidentName = cleanSignatoryName(
//     conference?.signatory_president_name || paper.signatory_president_name,
//     'Prof. Berhanu Guta'
//   );
//   const cleanChairName = cleanSignatoryName(
//     conference?.signatory_chair_name || paper.signatory_chair_name,
//     'Dr. Tilahun Abebe'
//   );

//   const confYear = conference?.start_date
//     ? new Date(conference.start_date).getFullYear()
//     : paper.conference_start_date
//       ? new Date(paper.conference_start_date).getFullYear()
//       : new Date().getFullYear();

//   const idPrefix = isParticipant ? 'EMPA-PART' : isKeynote ? 'EMPA-KEY' : 'EMPA-CERT';
//   const certId = `${idPrefix}-${confYear}-${String(paper.id || '1000').padStart(4, '0')}`;
//   const verifyKey = paper.verify_key || '';

//   const isLocalhost =
//     window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
//   const publicOrigin = isLocalhost ? 'https://www.eth-math.org' : window.location.origin;
//   const verifyUrl = `${publicOrigin}/verify-certificate/${certId}${verifyKey ? `?key=${encodeURIComponent(verifyKey)}` : ''
//     }`;

//   // QR code URL (Always rendered for both localhost and production)
//   const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=2&color=081529&data=${encodeURIComponent(
//     verifyUrl
//   )}`;

//   const issueDate = paper.certificate_approved_at
//     ? new Date(paper.certificate_approved_at).toLocaleDateString('en-US', {
//       month: 'long',
//       day: 'numeric',
//       year: 'numeric'
//     })
//     : new Date().toLocaleDateString('en-US', {
//       month: 'long',
//       day: 'numeric',
//       year: 'numeric'
//     });

//   const formatConferenceDates = () => {
//     const start = conference?.start_date || paper.conference_start_date;
//     const end = conference?.end_date || paper.conference_end_date;
//     if (!start) return issueDate;
//     const startObj = new Date(start);
//     if (!end) {
//       return startObj.toLocaleDateString('en-US', {
//         month: 'long',
//         day: 'numeric',
//         year: 'numeric'
//       });
//     }
//     const endObj = new Date(end);
//     const sameMonth =
//       startObj.getMonth() === endObj.getMonth() &&
//       startObj.getFullYear() === endObj.getFullYear();
//     if (sameMonth && startObj.getDate() !== endObj.getDate()) {
//       return `${startObj.toLocaleDateString('en-US', {
//         month: 'long'
//       })} ${startObj.getDate()}–${endObj.getDate()}, ${startObj.getFullYear()}`;
//     }
//     return startObj.toLocaleDateString('en-US', {
//       month: 'long',
//       day: 'numeric',
//       year: 'numeric'
//     });
//   };
//   const conferenceDateSpan = formatConferenceDates();

//   // Isolated Print Handler that preserves ALL images and waits for them to load
//   const handlePrint = () => {
//     const certNode = printRef.current;
//     if (!certNode || isPrinting) return;

//     setIsPrinting(true);
//     const safePresenter = presenterName.replace(/[\\/:*?"<>|]/g, '').trim();
//     const desiredFilename = `${certId} - ${safePresenter}`;
//     const originalTitle = document.title;

//     document.title = desiredFilename;

//     const clonedCert = certNode.cloneNode(true);

//     // Ensure every img inside the clone has an explicit absolute URL
//     clonedCert.querySelectorAll('img').forEach((img) => {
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
//               size: A4 landscape;
//               margin: 0;
//             }
//             * {
//               -webkit-print-color-adjust: exact !important;
//               print-color-adjust: exact !important;
//               box-sizing: border-box !important;
//             }
//             html, body {
//               width: 297mm;
//               height: 210mm;
//               margin: 0 !important;
//               padding: 0 !important;
//               overflow: hidden !important;
//               background: #ffffff !important;
//             }
//             #empa-certificate-print-area {
//               width: 297mm !important;
//               height: 210mm !important;
//               max-width: 297mm !important;
//               max-height: 210mm !important;
//               margin: 0 !important;
//               box-shadow: none !important;
//               border-radius: 0 !important;
//               overflow: hidden !important;
//               font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
//             }
//             #empa-certificate-print-area .cert-amharic {
//               font-family: 'Noto Sans Ethiopic', 'Nyala', sans-serif !important;
//             }
//             #empa-certificate-print-area .cert-serif {
//               font-family: 'EB Garamond', 'Georgia', 'Times New Roman', serif !important;
//             }
//             #empa-certificate-print-area .cert-mono {
//               font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
//               font-variant-numeric: tabular-nums !important;
//             }
//           </style>
//         </head>
//         <body>
//           ${clonedCert.outerHTML}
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
//       // Wait for all images inside the iframe to finish loading (with 2s max timeout)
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
//             setTimeout(resolve, 2000);
//           });
//         })
//       );

//       setTimeout(() => {
//         iframe.contentWindow.focus();
//         iframe.contentWindow.onafterprint = cleanup;
//         iframe.contentWindow.print();
//         setTimeout(cleanup, 2000);
//       }, 200);
//     };
//   };

//   return (
//     <div className="empa-cert-modal-root fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[999] flex items-center justify-center p-2 sm:p-4 font-sans overflow-y-auto">
//       <div className="bg-white rounded-3xl max-w-6xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto">
//         <div className="flex justify-between items-center pb-3 mb-3 border-b border-slate-100">
//           <div className="flex items-center gap-2.5">
//             <div className="p-2 bg-[#081529] rounded-xl text-amber-400">
//               <Award size={18} />
//             </div>
//             <div>
//               <span className="text-xs font-black uppercase tracking-wider text-slate-900 block">
//                 {credentialBadgeText} &amp; Proceedings Record
//               </span>
//               <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
//                 <ShieldCheck size={12} /> Verified &amp; Authorized • {certId}
//                 {verifyKey ? ` • Key: ${verifyKey}` : ''}
//               </span>
//             </div>
//           </div>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={handlePrint}
//               disabled={isPrinting}
//               className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#081529] rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-2 shadow-md active:scale-95 disabled:opacity-60"
//             >
//               <Printer size={15} /> {isPrinting ? 'Preparing PDF...' : 'Export Official Certificate (A4 PDF)'}
//             </button>
//             <button
//               onClick={onClose}
//               className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition"
//               aria-label="Close certificate preview"
//             >
//               <X size={18} />
//             </button>
//           </div>
//         </div>

//         <div className="overflow-x-auto bg-slate-100 p-2 sm:p-4 rounded-2xl flex justify-center">
//           <div
//             id="empa-certificate-print-area"
//             ref={printRef}
//             className="relative w-[297mm] h-[210mm] text-slate-900 shadow-xl overflow-hidden select-none grid"
//             style={{
//               gridTemplateColumns: '28mm 1fr',
//               background:
//                 'radial-gradient(circle at 82% 22%, #ffffff 0%, #fcfbf7 52%, #f5f2e9 100%)'
//             }}
//           >
//             {/* Outer Architectural Border */}
//             <div className="pointer-events-none absolute inset-[3.8mm] border border-[#081529]/30 z-20" />
//             <div className="pointer-events-none absolute inset-[5.2mm] border border-amber-500/55 z-20" />

//             <div className="pointer-events-none absolute top-[5.2mm] right-[5.2mm] w-4 h-4 border-t-2 border-r-2 border-[#081529] z-20" />
//             <div className="pointer-events-none absolute bottom-[5.2mm] right-[5.2mm] w-4 h-4 border-b-2 border-r-2 border-[#081529] z-20" />

//             {/* Left Architectural Navy Spine */}
//             <div className="relative bg-[#081529] text-white flex flex-col items-center justify-between py-[9.5mm] px-2 overflow-hidden">
//               <div
//                 style={{
//                   position: 'absolute',
//                   left: 0,
//                   top: 0,
//                   bottom: 0,
//                   width: '3.5mm',
//                   background: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 52%, #38bdf8 100%)'
//                 }}
//               />
//               <div
//                 style={{
//                   position: 'absolute',
//                   right: 0,
//                   top: 0,
//                   bottom: 0,
//                   width: '0.6mm',
//                   background: 'linear-gradient(180deg, #fbbf24 0%, #38bdf8 100%)',
//                   opacity: 0.65
//                 }}
//               />

//               <div className="relative z-10 text-center">
//                 <div className="w-14 h-14 rounded-2xl bg-white p-1 flex items-center justify-center overflow-hidden shadow-md mx-auto">
//                   {!empaLogoFailed ? (
//                     <img
//                       src={empaLogoUrl}
//                       alt="EMPA Official Logo"
//                       onError={() => setEmpaLogoFailed(true)}
//                       className="max-h-full max-w-full w-auto h-auto object-contain"
//                     />
//                   ) : (
//                     <span className="font-black text-[9.5pt] tracking-wider text-[#081529]">
//                       EMPA
//                     </span>
//                   )}
//                 </div>
//                 <span className="cert-mono block font-mono text-[6.5pt] font-bold tracking-widest text-amber-300 mt-2">
//                   EST. 1978
//                 </span>
//                 <span className="cert-mono block font-mono text-[6pt] tracking-wider text-cyan-300 mt-0.5">
//                   {confAcronym}
//                 </span>
//               </div>

//               <div
//                 className="cert-mono relative z-10 whitespace-nowrap font-mono text-[6.8pt] uppercase tracking-[0.26em] text-slate-200"
//                 style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
//               >
//                 ETHIOPIAN MATHEMATICAL PROFESSIONALS ASSOCIATION
//               </div>

//               <div className="cert-serif relative z-10 text-center space-y-1 font-serif italic text-[8pt] text-cyan-300 whitespace-nowrap">
//                 <div>
//                   <i>e</i>
//                   <sup className="not-italic text-[6pt]">iπ</sup> +{' '}
//                   <span className="not-italic">1 = 0</span>
//                 </div>
//                 <div className="text-amber-300/95">
//                   <span className="not-italic">Δ</span>
//                   <i>u</i> = <span className="not-italic">λ</span>
//                   <i>u</i>
//                 </div>
//               </div>
//             </div>

//             {/* Right Main Academic Credential Canvas */}
//             <div
//               className="relative px-[13mm] py-[7.5mm] grid"
//               style={{ gridTemplateRows: 'auto 1fr auto' }}
//             >
//               {/* 1. Top Institutional Masthead */}
//               <div className="relative z-10 flex items-center justify-between gap-6 border-b border-slate-300/90 pb-2">
//                 <div className="text-left space-y-0.5 min-w-0">
//                   <span className="cert-amharic text-[9.5pt] font-bold tracking-[0.04em] text-[#081529] block">
//                     የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
//                   </span>
//                   <h1 className="text-[10.5pt] font-black uppercase tracking-[0.14em] text-[#081529]">
//                     Ethiopian Mathematical Professionals Association
//                   </h1>
//                   {/* <p className="text-[7.4pt] font-bold text-amber-700 uppercase tracking-[0.16em] truncate">
//                     Official Scientific Proceedings • {confAcronym} ({confYear})
//                   </p> */}
//                    <p className="text-[7.4pt] font-bold text-amber-700 uppercase tracking-[0.16em] truncate">
//                   Official Scientific Proceedings • {confAcronym}</p>
//                   </div>

//                 <div className="flex items-center gap-3 bg-white/95 border border-slate-200 px-3.5 py-1.5 rounded-2xl shadow-2xs shrink-0">
//                   <div className="text-right">
//                     <span className="text-[6pt] font-black uppercase tracking-[0.2em] text-slate-400 block">
//                       Host Institution
//                     </span>
//                     <span className="text-[8.5pt] font-extrabold text-[#081529] block max-w-[200px] truncate">
//                       {hostName}
//                     </span>
//                   </div>
//                   <div className="h-12 w-12 rounded-2xl bg-white p-1 flex items-center justify-center overflow-hidden shrink-0">
//                     {resolvedHostLogoUrl && !hostLogoFailed ? (
//                       <img
//                         src={resolvedHostLogoUrl}
//                         alt={`${hostName} Logo`}
//                         onError={() => setHostLogoFailed(true)}
//                         className="max-h-full max-w-full w-auto h-auto object-contain"
//                       />
//                     ) : (
//                       <div className="h-full w-full rounded-xl bg-[#081529] text-amber-300 flex items-center justify-center">
//                         <BookOpen size={17} />
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               {/* 2. Center Content: Recipient, Topic & Metadata (Clean Text Only) */}
//               <div className="relative z-10 my-auto text-center space-y-2 px-2">
//                 <div className="space-y-0.5">
//                   <span className="inline-block px-3.5 py-0.5 rounded-full bg-[#081529] text-amber-300 text-[6.6pt] font-black uppercase tracking-[0.24em] border border-amber-400/30">
//                     {credentialBadgeText}
//                   </span>
//                   <h2 className="text-[21.5pt] font-black uppercase tracking-[0.08em] text-[#081529] pt-0.5 leading-tight">
//                     {credentialHeadingText}
//                   </h2>
//                   <div className="flex items-center justify-center gap-2">
//                     <span className="h-[1.5px] w-16 bg-gradient-to-r from-transparent to-amber-500" />
//                     <span className="h-2 w-2 rotate-45 bg-[#081529] border border-amber-400" />
//                     <span className="h-[1.5px] w-16 bg-gradient-to-l from-transparent to-amber-500" />
//                   </div>
//                 </div>

//                 <p className="cert-serif text-[9.5pt] italic text-slate-600 font-serif">
//                   The Ethiopian Mathematical Professionals Association hereby certifies that
//                 </p>

//                 <div>
//                   <h3 className="cert-serif font-serif text-[19.5pt] font-bold text-[#081529] border-b-2 border-amber-500 inline-block px-10 pb-0.5 tracking-tight">
//                     {presenterName}
//                   </h3>
//                   {(isKeynote || isParticipant) && speakerAffiliation && (
//                     <p className="cert-serif text-[8pt] font-serif italic text-slate-600 mt-0.5">
//                       {speakerAffiliation}
//                     </p>
//                   )}
//                   {coAuthors && (
//                     <p className="cert-serif text-[7.5pt] font-serif italic text-slate-500 mt-0.5">
//                       In collaboration with co-author(s): {coAuthors}
//                     </p>
//                   )}
//                 </div>

//                 {isParticipant ? (
//                   <p className="cert-serif text-[9.6pt] text-slate-700 max-w-2xl mx-auto font-serif pt-0.5">
//                     has actively participated in the scientific sessions and academic deliberations of
//                   </p>
//                 ) : (
//                   <>
//                     <p className="cert-serif text-[9.2pt] text-slate-700 max-w-2xl mx-auto font-serif">
//                       {isKeynote
//                         ? 'has delivered an invited keynote address entitled:'
//                         : 'has delivered a peer-reviewed scientific presentation entitled:'}
//                     </p>

//                     <div className="bg-white/95 border border-slate-200 border-l-4 border-l-amber-500 border-r-4 border-r-[#0284c7] py-2 px-6 rounded-lg max-w-3xl mx-auto shadow-2xs">
//                       <div className="cert-serif text-[11pt] font-serif font-bold text-[#081529] leading-snug">
//                         <LatexRenderer content={cleanTitle} />
//                       </div>
//                     </div>
//                   </>
//                 )}

//                 <p className="cert-serif text-[8.8pt] text-slate-700 max-w-2xl mx-auto font-serif leading-snug">
//                   {isParticipant ? '' : 'during the '}
//                   <strong className="text-[#081529]">{confTitle}</strong>, held under the theme{' '}
//                   <em>&ldquo;{confTheme}&rdquo;</em> at{' '}
//                   <strong className="text-[#081529]">{venueLocation}</strong> ({conferenceDateSpan}).
//                 </p>

//                 <div className="max-w-3xl mx-auto bg-white/95 border border-slate-200 rounded-xl grid grid-cols-3 divide-x divide-slate-200 text-left shadow-2xs">
//                   <div className="px-3 py-1.5 min-w-0">
//                     <span className="text-[5.8pt] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
//                       <Compass size={9} className="text-amber-600 shrink-0" /> {firstMetaLabel}
//                     </span>
//                     <span className="text-[7.6pt] font-bold text-[#081529] block truncate mt-0.5">
//                       {trackName}
//                     </span>
//                   </div>

//                   <div className="px-3 py-1.5 min-w-0">
//                     <span className="text-[5.8pt] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
//                       <Award size={9} className="text-[#0284c7] shrink-0" />{' '}
//                       {isParticipant ? 'Credential Type' : 'Presentation Mode'}
//                     </span>
//                     <span className="text-[7.6pt] font-bold text-[#081529] block truncate mt-0.5">
//                       {presentationTypeDisplay}
//                     </span>
//                   </div>

//                   <div className="px-3 py-1.5 min-w-0">
//                     <span className="text-[5.8pt] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
//                       <BookOpen size={9} className="text-amber-600 shrink-0" /> Archival Index
//                     </span>
//                     <span className="cert-mono font-mono text-[7.6pt] font-bold text-[#081529] block truncate mt-0.5">
//                       {paperRefCode} • {confYear}
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               {/* 3. Footer: Real Enlarged Signatures, Seal & Official Titles */}
//               <div className="relative z-10 space-y-1.5 pt-0.5">
//                 <div className="grid grid-cols-12 items-end gap-4 px-2">

//                   {/* Left: President Real Signature (Enlarged & Anchored to Line) */}
//                   <div className="col-span-4 text-center space-y-0.5">
//                     <div className="h-14 flex items-end justify-center overflow-visible">
//                       {!presSigError ? (
//                         <img
//                           src={presidentSignatureUrl}
//                           alt="President Signature"
//                           className="max-h-14 w-auto max-w-[185px] object-contain mix-blend-multiply transform scale-125 origin-bottom translate-y-1.5"
//                           onError={() => setPresSigError(true)}
//                         />
//                       ) : (
//                         <svg viewBox="0 0 180 42" className="h-8 w-auto text-[#081529]" aria-hidden="true">
//                           <path d="M18,30 C26,10 38,8 42,24 C45,34 54,14 66,18 C76,22 82,32 95,22 C108,12 118,28 134,24 C146,21 154,26 164,23" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
//                           <path d="M28,34 C65,31 112,30 156,33" fill="none" stroke="#b45309" strokeWidth="0.9" strokeLinecap="round" />
//                         </svg>
//                       )}
//                     </div>
//                     <div className="relative z-10 border-t border-slate-500 pt-1">
//                       <p className="font-bold text-[#081529] text-[8.5pt] leading-tight truncate px-1">
//                         {cleanPresidentName}
//                       </p>
//                       <p className="text-[6.2pt] font-black uppercase tracking-[0.16em] text-slate-500 mt-0.5">
//                         President, EMPA
//                       </p>
//                     </div>
//                   </div>

//                   {/* Center: Official Seal */}
//                   <div className="col-span-4 flex flex-col items-center justify-center">
//                     {!sealError ? (
//                       <img
//                         src={officialSealUrl}
//                         alt="Official EMPA Seal"
//                         className="w-[20.5mm] h-[20.5mm] object-contain mix-blend-multiply"
//                         onError={() => setSealError(true)}
//                       />
//                     ) : (
//                       <svg viewBox="0 0 120 120" className="w-[20.5mm] h-[20.5mm]" aria-label="Official EMPA Seal">
//                         <circle cx="60" cy="60" r="54" fill="#fcfbf7" stroke="#081529" strokeWidth="2.5" />
//                         <circle cx="60" cy="60" r="47" fill="none" stroke="#b45309" strokeWidth="1.2" strokeDasharray="3 2" />
//                         <circle cx="60" cy="60" r="35" fill="#081529" stroke="#38bdf8" strokeWidth="1" />
//                         <text x="60" y="58" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="900" fontFamily="sans-serif" letterSpacing="1.5">EMPA</text>
//                         <text x="60" y="70" textAnchor="middle" fill="#38bdf8" fontSize="5.4" fontWeight="700" fontFamily="monospace" letterSpacing="0.8">VERIFIED SEAL</text>
//                       </svg>
//                     )}
//                   </div>

//                   {/* Right: Scientific Chair Real Signature (Enlarged & Anchored to Line) */}
//                   <div className="col-span-4 text-center space-y-0.5">
//                     <div className="h-14 flex items-end justify-center overflow-visible">
//                       {!chairSigError ? (
//                         <img
//                           src={chairSignatureUrl}
//                           alt="Chair Signature"
//                           className="max-h-14 w-auto max-w-[185px] object-contain mix-blend-multiply transform scale-125 origin-bottom translate-y-1.5"
//                           onError={() => setChairSigError(true)}
//                         />
//                       ) : (
//                         <svg viewBox="0 0 180 42" className="h-8 w-auto text-[#081529]" aria-hidden="true">
//                           <path d="M22,26 C32,12 44,28 56,16 C68,6 76,30 92,20 C106,10 116,28 132,18 C144,11 154,24 166,20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
//                           <path d="M30,33 C72,30 118,32 160,31" fill="none" stroke="#0284c7" strokeWidth="0.9" strokeLinecap="round" />
//                         </svg>
//                       )}
//                     </div>
//                     <div className="relative z-10 border-t border-slate-500 pt-1">
//                       <p className="font-bold text-[#081529] text-[8.5pt] leading-tight truncate px-1">
//                         {cleanChairName}
//                       </p>
//                       <p className="text-[6.2pt] font-black uppercase tracking-[0.16em] text-slate-500 mt-0.5">
//                         Scientific Program Committee Chair
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Sponsors Banner */}
//                 <div className="bg-slate-100/90 border border-slate-200/90 rounded-lg px-3 py-1 text-center">
//                   <p className="text-[6.4pt] text-slate-600 leading-tight truncate">
//                     <span className="font-black uppercase tracking-widest text-[#081529] mr-1.5">
//                       Institutional Patrons &amp; Sponsors:
//                     </span>
//                     <span className="font-medium text-slate-700">{formattedSponsors}</span>
//                   </p>
//                 </div>

//                 {/* Bottom Verification Strip with Dynamic Key & QR */}
//                 <div className="border-t border-slate-300 pt-1.5 flex items-center justify-between gap-4 text-[6.8pt] text-slate-600">
//                   <div className="flex items-center gap-2.5">
//                     <span className="cert-mono font-mono font-bold text-[#081529] bg-slate-200/75 px-2 py-0.5 rounded">
//                       {certId}
//                     </span>
//                     {verifyKey && (
//                       <span className="cert-mono font-mono font-bold text-amber-800 bg-amber-100/80 border border-amber-300/70 px-2 py-0.5 rounded">
//                         Key: {verifyKey}
//                       </span>
//                     )}
//                     <span>
//                       Issued: <strong>{issueDate}</strong> • Addis Ababa, Ethiopia
//                     </span>
//                   </div>

//                   <div className="flex items-center gap-2">
//                     <span className="cert-mono font-mono text-[6.4pt] text-slate-500">
//                       Verify online:{' '}
//                       <strong className="text-[#081529]">eth-math.org/verify-certificate</strong>
//                     </span>
//                     {!qrError && (
//                       <img
//                         src={qrCodeUrl}
//                         alt={`Verify ${certId}`}
//                         onError={() => setQrError(true)}
//                         className="w-8 h-8 rounded border border-slate-300 bg-white p-0.5 shrink-0"
//                       />
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PresentationCertificateModal; 




// src/components/pages/conferences/common/PresentationCertificateModal.js
import React, { useRef, useState } from 'react';
import { Award, Printer, X, ShieldCheck, BookOpen, Compass } from 'lucide-react';
import { API_BASE_URL } from '../../../../utils/constants';
import LatexRenderer from '../../../common/LatexRenderer';

// Cross-browser safe date parser for Safari/WebKit
const safeParseDate = (dateInput) => {
  if (!dateInput) return null;
  if (dateInput instanceof Date) return dateInput;
  const normalized = typeof dateInput === 'string' ? dateInput.trim().replace(' ', 'T') : dateInput;
  const d = new Date(normalized);
  return isNaN(d.getTime()) ? null : d;
};

// Comprehensive text cleaner: strips HTML tags (preserving LaTeX inequalities like < and >), decodes entities, collapses spaces
const cleanCertificateText = (text) => {
  if (!text) return '';
  return String(text)
    .replace(/<\/?[a-zA-Z][^>]*>/g, '') // Remove HTML tags without eating LaTeX math inequalities
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
};

// Strips redundant job titles from signatory name strings so they don't duplicate the label beneath
const cleanSignatoryName = (name, fallback) => {
  if (!name || !name.trim()) return fallback;
  const cleaned = cleanCertificateText(name)
    .replace(/\(.*?\)/g, '')
    .replace(
      /\b(President|Scientific Program Committee Chair|Committee Chair|Program Chair|Chair|EMPA)\b/gi,
      ''
    )
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
};

const PresentationCertificateModal = ({ paper, conference, certificateType, onClose }) => {
  const printRef = useRef(null);
  const [empaLogoFailed, setEmpaLogoFailed] = useState(false);
  const [hostLogoFailed, setHostLogoFailed] = useState(false);
  const [presSigError, setPresSigError] = useState(false);
  const [chairSigError, setChairSigError] = useState(false);
  const [sealError, setSealError] = useState(false);
  const [qrError, setQrError] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  if (!paper) return null;

  // 1. Resolve Credential Role ('presenter' | 'keynote' | 'participant')
  const resolvedRole = (
    certificateType ||
    paper.certificate_type ||
    (paper.session_type === 'participant'
      ? 'participant'
      : ['keynote', 'plenary'].includes(paper.session_type)
        ? 'keynote'
        : 'presenter')
  ).toLowerCase();

  const isKeynote = resolvedRole === 'keynote';
  const isParticipant = resolvedRole === 'participant';

  // 2. Clean & Sanitize Recipient & Academic Metadata (No HTML Tags)
  const rawTitle = paper.title || 'Untitled Research Presentation';
  const cleanTitle = cleanCertificateText(rawTitle);

  const presenterName = cleanCertificateText(
    paper.speaker_name || paper.author_name || paper.authors_list || 'Distinguished Scholar'
  );

  const speakerAffiliation = cleanCertificateText(
    paper.speaker_affiliation || paper.affiliation || ''
  );

  const coAuthors =
    !isKeynote &&
    !isParticipant &&
    paper.authors_list &&
    cleanCertificateText(paper.authors_list) !== presenterName
      ? cleanCertificateText(paper.authors_list)
      : null;

  const isPoster =
    paper.presentation_type === 'poster' || paper.presentation_type === 'accepted_poster';

  const presentationTypeDisplay = isParticipant
    ? 'Full Conference Participation'
    : isKeynote
      ? 'Invited Keynote Address'
      : isPoster
        ? 'Peer-Reviewed Poster Presentation'
        : 'Peer-Reviewed Oral Lecture (20 Mins)';

  const indexPrefix = isParticipant ? 'PART' : isKeynote ? 'KEY' : 'CONF';
  const paperRefCode = `${indexPrefix}-${String(paper.id || '1000').padStart(4, '0')}`;

  // 3. Dynamic Conference Information (Strictly Conference Title, Never Paper Title)
  const rawConfTitle = cleanCertificateText(
    paper.conference_title ||
      conference?.title ||
      conference?.conference_title ||
      'Annual National Conference on Mathematical Sciences'
  );

  const confTitle =
    /^\d+$/.test(rawConfTitle) || rawConfTitle.length < 3
      ? 'Annual National Conference on Mathematical Sciences'
      : rawConfTitle;

  const confAcronym = cleanCertificateText(
    conference?.acronym || paper.conference_acronym || 'EMPA'
  );
  const confTheme = cleanCertificateText(
    conference?.theme ||
      paper.conference_theme ||
      paper.theme ||
      'Advancing Mathematical Research, Modeling & Innovation'
  );

  const firstMetaLabel = isParticipant
    ? 'Affiliation / Institution'
    : isKeynote
      ? 'Speaker Affiliation'
      : 'Scientific Section';

  const trackName = cleanCertificateText(
    isParticipant
      ? speakerAffiliation || 'EMPA Registered Delegate'
      : isKeynote
        ? speakerAffiliation || 'Invited Keynote Speaker'
        : paper.track_name || confTheme || 'Pure & Applied Mathematical Sciences'
  );

  const credentialBadgeText = isParticipant
    ? 'Official Participation Credential'
    : isKeynote
      ? 'Distinguished Keynote Credential'
      : 'Official Scientific Credential';

  const credentialHeadingText = isParticipant
    ? 'Certificate of Participation'
    : isKeynote
      ? 'Certificate of Keynote Address'
      : 'Certificate of Presentation';

  const hostName = cleanCertificateText(
    conference?.host_institution || paper.host_institution || 'Addis Ababa University (AAU)'
  );
  const rawHostLogo = conference?.host_logo_url || paper.host_logo_url || '';

  const backendOrigin = API_BASE_URL.replace(/\/api(\/v\d+)?\/?$/i, '');
  const resolveImageSrc = (rawPath) => {
    if (!rawPath) return '';
    if (/^https?:\/\/|^data:|^blob:/i.test(rawPath)) return rawPath;
    const normalizedPath = (rawPath.startsWith('/') ? rawPath : `/${rawPath}`).replace(
      /^\/image\//i,
      '/images/'
    );
    if (/^\/images\//i.test(normalizedPath)) {
      return `${window.location.origin}${process.env.PUBLIC_URL || ''}${normalizedPath}`;
    }
    return `${backendOrigin}${normalizedPath}`;
  };

  const resolvedHostLogoUrl = resolveImageSrc(rawHostLogo);
  const empaLogoUrl = resolveImageSrc('/images/empa_logo.jpg');
  const presidentSignatureUrl = resolveImageSrc(
    conference?.president_signature_url || '/images/signatures/president_signature.png'
  );
  const chairSignatureUrl = resolveImageSrc(
    conference?.chair_signature_url || '/images/signatures/chair_signature.png'
  );
  const officialSealUrl = resolveImageSrc(
    conference?.official_seal_url || '/images/empa_seal.png'
  );

  const rawVenue = cleanCertificateText(conference?.venue || paper.venue || '');
  const venueLocation =
    rawVenue && !rawVenue.toLowerCase().includes(hostName.toLowerCase())
      ? `${hostName}, ${rawVenue}`
      : hostName;

  const rawSponsors = cleanCertificateText(
    conference?.sponsors_text ||
      paper.sponsors_text ||
      'Ministry of Innovation & Technology (MInT) • African Mathematical Union (AMU) • International Centre for Theoretical Physics (ICTP)'
  );
  const formattedSponsors = rawSponsors
    .split(/\s*(?:•|\||;|\n)\s*/)
    .filter(Boolean)
    .join('  •  ');

  // Dynamic Signatory Names with Deduplicated Titles
  const cleanPresidentName = cleanSignatoryName(
    conference?.signatory_president_name || paper.signatory_president_name,
    'Prof. Berhanu Guta'
  );
  const cleanChairName = cleanSignatoryName(
    conference?.signatory_chair_name || paper.signatory_chair_name,
    'Dr. Tilahun Abebe'
  );

  const confStartParsed = safeParseDate(conference?.start_date || paper.conference_start_date);
  const confYear = confStartParsed ? confStartParsed.getFullYear() : new Date().getFullYear();

  const idPrefix = isParticipant ? 'EMPA-PART' : isKeynote ? 'EMPA-KEY' : 'EMPA-CERT';
  const certId = `${idPrefix}-${confYear}-${String(paper.id || '1000').padStart(4, '0')}`;
  const verifyKey = paper.verify_key || '';

  const isLocalhost =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const publicOrigin = isLocalhost ? 'https://www.eth-math.org' : window.location.origin;
  const verifyUrl = `${publicOrigin}/verify-certificate/${certId}${
    verifyKey ? `?key=${encodeURIComponent(verifyKey)}` : ''
  }`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=2&color=061528&data=${encodeURIComponent(
    verifyUrl
  )}`;

  const issueParsed = safeParseDate(paper.certificate_approved_at);
  const issueDate = (issueParsed || new Date()).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const formatConferenceDates = () => {
    const startObj = safeParseDate(conference?.start_date || paper.conference_start_date);
    const endObj = safeParseDate(conference?.end_date || paper.conference_end_date);
    if (!startObj) return issueDate;
    if (!endObj) {
      return startObj.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
    const sameYear = startObj.getFullYear() === endObj.getFullYear();
    const sameMonth = sameYear && startObj.getMonth() === endObj.getMonth();
    if (sameMonth && startObj.getDate() !== endObj.getDate()) {
      return `${startObj.toLocaleDateString('en-US', {
        month: 'long'
      })} ${startObj.getDate()}–${endObj.getDate()}, ${startObj.getFullYear()}`;
    }
    if (sameYear && startObj.toDateString() !== endObj.toDateString()) {
      return `${startObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })} – ${endObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })}`;
    }
    return startObj.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };
  const conferenceDateSpan = formatConferenceDates();

  // Isolated Print Handler that preserves ALL images and waits for them to load
  const handlePrint = () => {
    const certNode = printRef.current;
    if (!certNode || isPrinting) return;

    setIsPrinting(true);
    const safePresenter = presenterName.replace(/[\\/:*?"<>|]/g, '').trim();
    const desiredFilename = `${certId} - ${safePresenter}`;
    const originalTitle = document.title;

    document.title = desiredFilename;

    const clonedCert = certNode.cloneNode(true);

    clonedCert.querySelectorAll('img').forEach((img) => {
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
              size: A4 landscape;
              margin: 0;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            html, body {
              width: 297mm;
              height: 210mm;
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
              background: #ffffff !important;
            }
            #empa-certificate-print-area {
              width: 297mm !important;
              height: 210mm !important;
              max-width: 297mm !important;
              max-height: 210mm !important;
              margin: 0 !important;
              box-shadow: none !important;
              border-radius: 0 !important;
              overflow: hidden !important;
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
            }
            #empa-certificate-print-area .cert-amharic {
              font-family: 'Noto Sans Ethiopic', 'Nyala', sans-serif !important;
            }
            #empa-certificate-print-area .cert-serif {
              font-family: 'EB Garamond', 'Georgia', 'Times New Roman', serif !important;
            }
            #empa-certificate-print-area .cert-mono {
              font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
              font-variant-numeric: tabular-nums !important;
            }
          </style>
        </head>
        <body>
          ${clonedCert.outerHTML}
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
      }, 200);
    };
  };

  return (
    <div className="empa-cert-modal-root fixed inset-0 bg-[#061528]/80 backdrop-blur-md z-[999] flex items-center justify-center p-2 sm:p-4 font-sans overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-6xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto">
        <div className="flex flex-wrap justify-between items-center gap-3 pb-3 mb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#061528] rounded-xl text-[#F2C94C]">
              <Award size={18} />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#061528] block">
                {credentialBadgeText} &amp; Proceedings Record
              </span>
              <span className="text-[11px] font-mono text-emerald-700 font-semibold flex items-center gap-1">
                <ShieldCheck size={12} /> Verified &amp; Authorized • {certId}
                {verifyKey ? ` • Key: ${verifyKey}` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              disabled={isPrinting}
              className="px-5 py-2.5 bg-[#C69214] hover:bg-[#b08010] text-[#061528] rounded-xl text-xs font-extrabold uppercase tracking-wider transition flex items-center gap-2 shadow-md active:scale-95 disabled:opacity-60"
            >
              <Printer size={15} />{' '}
              {isPrinting ? 'Preparing PDF...' : 'Export Official Certificate (A4 PDF)'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-[#061528] rounded-xl hover:bg-slate-100 transition"
              aria-label="Close certificate preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto bg-slate-100 p-2 sm:p-4 rounded-xl flex justify-center">
          <div
            id="empa-certificate-print-area"
            ref={printRef}
            className="relative w-[297mm] h-[210mm] text-slate-900 shadow-xl overflow-hidden select-none grid"
            style={{
              gridTemplateColumns: '28mm 1fr',
              background:
                'radial-gradient(circle at 82% 22%, #ffffff 0%, #fcfbf7 52%, #f5f2e9 100%)'
            }}
          >
            {/* Outer Architectural Border */}
            <div className="pointer-events-none absolute inset-[3.8mm] border border-[#061528]/30 z-20" />
            <div className="pointer-events-none absolute inset-[5.2mm] border border-amber-500/55 z-20" />

            <div className="pointer-events-none absolute top-[5.2mm] right-[5.2mm] w-4 h-4 border-t-2 border-r-2 border-[#061528] z-20" />
            <div className="pointer-events-none absolute bottom-[5.2mm] right-[5.2mm] w-4 h-4 border-b-2 border-r-2 border-[#061528] z-20" />

            {/* Left Architectural Navy Spine */}
            <div className="relative bg-[#061528] text-white flex flex-col items-center justify-between py-[9.5mm] px-2 overflow-hidden">
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: '3.5mm',
                  background: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 52%, #38bdf8 100%)'
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: '0.6mm',
                  background: 'linear-gradient(180deg, #fbbf24 0%, #38bdf8 100%)',
                  opacity: 0.65
                }}
              />

              <div className="relative z-10 text-center">
                <div className="w-14 h-14 rounded-2xl bg-white p-1 flex items-center justify-center overflow-hidden shadow-md mx-auto">
                  {!empaLogoFailed ? (
                    <img
                      src={empaLogoUrl}
                      alt="EMPA Official Logo"
                      onError={() => setEmpaLogoFailed(true)}
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  ) : (
                    <span className="font-black text-[9.5pt] tracking-wider text-[#061528]">
                      EMPA
                    </span>
                  )}
                </div>
                <span className="cert-mono block font-mono text-[6.5pt] font-bold tracking-widest text-amber-300 mt-2">
                  EST. 1978
                </span>
                <span className="cert-mono block font-mono text-[6pt] tracking-wider text-cyan-300 mt-0.5">
                  {confAcronym}
                </span>
              </div>

              <div
                className="cert-mono relative z-10 whitespace-nowrap font-mono text-[6.8pt] uppercase tracking-[0.26em] text-slate-200"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                ETHIOPIAN MATHEMATICS PROFESSIONALS ASSOCIATION
              </div>

              <div className="cert-serif relative z-10 text-center space-y-1 font-serif italic text-[8pt] text-cyan-300 whitespace-nowrap">
                <div>
                  <i>e</i>
                  <sup className="not-italic text-[6pt]">iπ</sup> +{' '}
                  <span className="not-italic">1 = 0</span>
                </div>
                <div className="text-amber-300/95">
                  <span className="not-italic">Δ</span>
                  <i>u</i> = <span className="not-italic">λ</span>
                  <i>u</i>
                </div>
              </div>
            </div>

            {/* Right Main Academic Credential Canvas */}
            <div
              className="relative px-[13mm] py-[7.5mm] grid"
              style={{ gridTemplateRows: 'auto 1fr auto' }}
            >
              {/* 1. Top Institutional Masthead */}
              <div className="relative z-10 flex items-center justify-between gap-6 border-b border-slate-300/90 pb-2">
                <div className="text-left space-y-0.5 min-w-0">
                  <span className="cert-amharic text-[9.5pt] font-bold tracking-[0.04em] text-[#061528] block">
                    የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
                  </span>
                  <h1 className="text-[10.5pt] font-black uppercase tracking-[0.14em] text-[#061528]">
                    Ethiopian Mathematics Professionals Association
                  </h1>
                  <p className="text-[7.4pt] font-bold text-amber-700 uppercase tracking-[0.16em] truncate">
                    Official Scientific Proceedings • {confAcronym}
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-white/95 border border-slate-200 px-3.5 py-1.5 rounded-2xl shadow-2xs shrink-0">
                  <div className="text-right">
                    <span className="text-[6pt] font-black uppercase tracking-[0.2em] text-slate-400 block">
                      Host Institution
                    </span>
                    <span className="text-[8.5pt] font-extrabold text-[#061528] block max-w-[200px] truncate">
                      {hostName}
                    </span>
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-white p-1 flex items-center justify-center overflow-hidden shrink-0">
                    {resolvedHostLogoUrl && !hostLogoFailed ? (
                      <img
                        src={resolvedHostLogoUrl}
                        alt={`${hostName} Logo`}
                        onError={() => setHostLogoFailed(true)}
                        className="max-h-full max-w-full w-auto h-auto object-contain"
                      />
                    ) : (
                      <div className="h-full w-full rounded-xl bg-[#061528] text-amber-300 flex items-center justify-center">
                        <BookOpen size={17} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Center Content: Recipient, Topic & Metadata (Clean Text Only) */}
              <div className="relative z-10 my-auto text-center space-y-2 px-2">
                <div className="space-y-0.5">
                  <span className="inline-block px-3.5 py-0.5 rounded-full bg-[#061528] text-amber-300 text-[6.6pt] font-black uppercase tracking-[0.24em] border border-amber-400/30">
                    {credentialBadgeText}
                  </span>
                  <h2 className="text-[21.5pt] font-black uppercase tracking-[0.08em] text-[#061528] pt-0.5 leading-tight">
                    {credentialHeadingText}
                  </h2>
                  <div className="flex items-center justify-center gap-2">
                    <span className="h-[1.5px] w-16 bg-gradient-to-r from-transparent to-amber-500" />
                    <span className="h-2 w-2 rotate-45 bg-[#061528] border border-amber-400" />
                    <span className="h-[1.5px] w-16 bg-gradient-to-l from-transparent to-amber-500" />
                  </div>
                </div>

                <p className="cert-serif text-[9.5pt] italic text-slate-600 font-serif">
                  The Ethiopian Mathematics Professionals Association hereby certifies that
                </p>

                <div>
                  <h3 className="cert-serif font-serif text-[19.5pt] font-bold text-[#061528] border-b-2 border-amber-500 inline-block px-10 pb-0.5 tracking-tight">
                    {presenterName}
                  </h3>
                  {(isKeynote || isParticipant) && speakerAffiliation && (
                    <p className="cert-serif text-[8pt] font-serif italic text-slate-600 mt-0.5">
                      {speakerAffiliation}
                    </p>
                  )}
                  {coAuthors && (
                    <p className="cert-serif text-[7.5pt] font-serif italic text-slate-500 mt-0.5">
                      In collaboration with co-author(s): {coAuthors}
                    </p>
                  )}
                </div>

                {isParticipant ? (
                  <p className="cert-serif text-[9.6pt] text-slate-700 max-w-2xl mx-auto font-serif pt-0.5">
                    has actively participated in the scientific sessions and academic deliberations of
                  </p>
                ) : (
                  <>
                    <p className="cert-serif text-[9.2pt] text-slate-700 max-w-2xl mx-auto font-serif">
                      {isKeynote
                        ? 'has delivered an invited keynote address entitled:'
                        : 'has delivered a peer-reviewed scientific presentation entitled:'}
                    </p>

                    <div className="bg-white/95 border border-slate-200 border-l-4 border-l-amber-500 border-r-4 border-r-[#134074] py-2 px-6 rounded-lg max-w-3xl mx-auto shadow-2xs">
                      <div className="cert-serif text-[11pt] font-serif font-bold text-[#061528] leading-snug">
                        <LatexRenderer content={cleanTitle} />
                      </div>
                    </div>
                  </>
                )}

                <p className="cert-serif text-[8.8pt] text-slate-700 max-w-2xl mx-auto font-serif leading-snug">
                  {isParticipant ? '' : 'during the '}
                  <strong className="text-[#061528]">{confTitle}</strong>, held under the theme{' '}
                  <em>&ldquo;{confTheme}&rdquo;</em> at{' '}
                  <strong className="text-[#061528]">{venueLocation}</strong> ({conferenceDateSpan}).
                </p>

                <div className="max-w-3xl mx-auto bg-white/95 border border-slate-200 rounded-xl grid grid-cols-3 divide-x divide-slate-200 text-left shadow-2xs">
                  <div className="px-3 py-1.5 min-w-0">
                    <span className="text-[5.8pt] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                      <Compass size={9} className="text-amber-600 shrink-0" /> {firstMetaLabel}
                    </span>
                    <span className="text-[7.6pt] font-bold text-[#061528] block truncate mt-0.5">
                      {trackName}
                    </span>
                  </div>

                  <div className="px-3 py-1.5 min-w-0">
                    <span className="text-[5.8pt] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                      <Award size={9} className="text-[#134074] shrink-0" />{' '}
                      {isParticipant ? 'Credential Type' : 'Presentation Mode'}
                    </span>
                    <span className="text-[7.6pt] font-bold text-[#061528] block truncate mt-0.5">
                      {presentationTypeDisplay}
                    </span>
                  </div>

                  <div className="px-3 py-1.5 min-w-0">
                    <span className="text-[5.8pt] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                      <BookOpen size={9} className="text-amber-600 shrink-0" /> Archival Index
                    </span>
                    <span className="cert-mono font-mono text-[7.6pt] font-bold text-[#061528] block truncate mt-0.5">
                      {paperRefCode} • {confYear}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Footer: Real Enlarged Signatures, Seal & Official Titles */}
              <div className="relative z-10 space-y-1.5 pt-0.5">
                <div className="grid grid-cols-12 items-end gap-4 px-2">
                  {/* Left: President Real Signature */}
                  <div className="col-span-4 text-center space-y-0.5">
                    <div className="h-14 flex items-end justify-center overflow-visible">
                      {!presSigError ? (
                        <img
                          src={presidentSignatureUrl}
                          alt="President Signature"
                          className="max-h-14 w-auto max-w-[185px] object-contain mix-blend-multiply transform scale-125 origin-bottom translate-y-1.5"
                          onError={() => setPresSigError(true)}
                        />
                      ) : (
                        <svg viewBox="0 0 180 42" className="h-8 w-auto text-[#061528]" aria-hidden="true">
                          <path
                            d="M18,30 C26,10 38,8 42,24 C45,34 54,14 66,18 C76,22 82,32 95,22 C108,12 118,28 134,24 C146,21 154,26 164,23"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                          <path
                            d="M28,34 C65,31 112,30 156,33"
                            fill="none"
                            stroke="#b45309"
                            strokeWidth="0.9"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="relative z-10 border-t border-slate-500 pt-1">
                      <p className="font-bold text-[#061528] text-[8.5pt] leading-tight truncate px-1">
                        {cleanPresidentName}
                      </p>
                      <p className="text-[6.2pt] font-black uppercase tracking-[0.16em] text-slate-500 mt-0.5">
                        President, EMPA
                      </p>
                    </div>
                  </div>

                  {/* Center: Official Seal */}
                  <div className="col-span-4 flex flex-col items-center justify-center">
                    {!sealError ? (
                      <img
                        src={officialSealUrl}
                        alt="Official EMPA Seal"
                        className="w-[20.5mm] h-[20.5mm] object-contain mix-blend-multiply"
                        onError={() => setSealError(true)}
                      />
                    ) : (
                      <svg
                        viewBox="0 0 120 120"
                        className="w-[20.5mm] h-[20.5mm]"
                        aria-label="Official EMPA Seal"
                      >
                        <circle cx="60" cy="60" r="54" fill="#fcfbf7" stroke="#061528" strokeWidth="2.5" />
                        <circle
                          cx="60"
                          cy="60"
                          r="47"
                          fill="none"
                          stroke="#b45309"
                          strokeWidth="1.2"
                          strokeDasharray="3 2"
                        />
                        <circle cx="60" cy="60" r="35" fill="#061528" stroke="#38bdf8" strokeWidth="1" />
                        <text
                          x="60"
                          y="58"
                          textAnchor="middle"
                          fill="#fbbf24"
                          fontSize="10"
                          fontWeight="900"
                          fontFamily="sans-serif"
                          letterSpacing="1.5"
                        >
                          EMPA
                        </text>
                        <text
                          x="60"
                          y="70"
                          textAnchor="middle"
                          fill="#38bdf8"
                          fontSize="5.4"
                          fontWeight="700"
                          fontFamily="monospace"
                          letterSpacing="0.8"
                        >
                          VERIFIED SEAL
                        </text>
                      </svg>
                    )}
                  </div>

                  {/* Right: Scientific Chair Real Signature */}
                  <div className="col-span-4 text-center space-y-0.5">
                    <div className="h-14 flex items-end justify-center overflow-visible">
                      {!chairSigError ? (
                        <img
                          src={chairSignatureUrl}
                          alt="Chair Signature"
                          className="max-h-14 w-auto max-w-[185px] object-contain mix-blend-multiply transform scale-125 origin-bottom translate-y-1.5"
                          onError={() => setChairSigError(true)}
                        />
                      ) : (
                        <svg viewBox="0 0 180 42" className="h-8 w-auto text-[#061528]" aria-hidden="true">
                          <path
                            d="M22,26 C32,12 44,28 56,16 C68,6 76,30 92,20 C106,10 116,28 132,18 C144,11 154,24 166,20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                          <path
                            d="M30,33 C72,30 118,32 160,31"
                            fill="none"
                            stroke="#134074"
                            strokeWidth="0.9"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="relative z-10 border-t border-slate-500 pt-1">
                      <p className="font-bold text-[#061528] text-[8.5pt] leading-tight truncate px-1">
                        {cleanChairName}
                      </p>
                      <p className="text-[6.2pt] font-black uppercase tracking-[0.16em] text-slate-500 mt-0.5">
                        Scientific Program Committee Chair
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sponsors Banner */}
                <div className="bg-slate-100/90 border border-slate-200/90 rounded-lg px-3 py-1 text-center">
                  <p className="text-[6.4pt] text-slate-600 leading-tight truncate">
                    <span className="font-black uppercase tracking-widest text-[#061528] mr-1.5">
                      Institutional Patrons &amp; Sponsors:
                    </span>
                    <span className="font-medium text-slate-700">{formattedSponsors}</span>
                  </p>
                </div>

                {/* Bottom Verification Strip with Dynamic Key & QR */}
                <div className="border-t border-slate-300 pt-1.5 flex items-center justify-between gap-4 text-[6.8pt] text-slate-600">
                  <div className="flex items-center gap-2.5">
                    <span className="cert-mono font-mono font-bold text-[#061528] bg-slate-200/75 px-2 py-0.5 rounded">
                      {certId}
                    </span>
                    {verifyKey && (
                      <span className="cert-mono font-mono font-bold text-amber-800 bg-amber-100/80 border border-amber-300/70 px-2 py-0.5 rounded">
                        Key: {verifyKey}
                      </span>
                    )}
                    <span>
                      Issued: <strong>{issueDate}</strong> • Addis Ababa, Ethiopia
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="cert-mono font-mono text-[6.4pt] text-slate-500">
                      Verify online:{' '}
                      <strong className="text-[#061528]">eth-math.org/verify-certificate</strong>
                    </span>
                    {!qrError && (
                      <img
                        src={qrCodeUrl}
                        alt={`Verify ${certId}`}
                        onError={() => setQrError(true)}
                        className="w-8 h-8 rounded border border-slate-300 bg-white p-0.5 shrink-0"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresentationCertificateModal;