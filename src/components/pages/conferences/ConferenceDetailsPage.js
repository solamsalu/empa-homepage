// // src/components/pages/conferences/ConferenceDetailsPage.js
// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import DOMPurify from 'dompurify/dist/purify.min.js';
// import { 
//   Calendar, 
//   MapPin, 
//   ExternalLink 
// } from 'lucide-react';
// import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../utils/constants';
// import PrimaryButton from '../../common/PrimaryButton';
// import ConferencePageHeader from './common/ConferencePageHeader';

// const safeParseDate = (dateInput) => {
//     if (!dateInput) return null;
//     if (dateInput instanceof Date) return dateInput;
//     const normalized = typeof dateInput === 'string' ? dateInput.trim().replace(' ', 'T') : dateInput;
//     const d = new Date(normalized);
//     return isNaN(d.getTime()) ? null : d;
// };

// const ConferenceDetailsPage = () => {
//     const { conferenceId } = useParams();
//     const navigate = useNavigate();

//     const [conference, setConference] = useState(null);
//     const [error, setError] = useState(null);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         if (!conferenceId) {
//             setError("Conference ID is missing.");
//             setLoading(false);
//             return;
//         }

//         const fetchConferenceDetails = async () => {
//             setLoading(true);
//             try {
//                 const response = await axios.get(`${API_BASE_URL}/conferences/${conferenceId}`);
//                 if (response.data.success && response.data.data) {
//                     setConference(response.data.data);
//                 } else {
//                     throw new Error("Unable to retrieve conference record.");
//                 }
//             } catch (err) {
//                 setError(err.response?.data?.message || "Conference event not found.");
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchConferenceDetails();
//     }, [conferenceId]);

//     const formatDateTime = (rawDate) => {
//         const d = safeParseDate(rawDate);
//         if (!d) return 'Date to be confirmed';
//         return d.toLocaleDateString('en-US', {
//             weekday: 'long',
//             year: 'numeric',
//             month: 'long',
//             day: 'numeric',
//             hour: '2-digit',
//             minute: '2-digit'
//         });
//     };

//     if (loading) {
//         return (
//             <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
//                 <div className="animate-pulse space-y-3 text-center">
//                     <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
//                     <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Loading Event Details...</p>
//                 </div>
//             </div>
//         );
//     }

//     if (error || !conference) {
//         return (
//             <div className="min-h-screen bg-slate-50 py-20 px-4 font-sans text-center space-y-4">
//                 <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-3">
//                     <h2 className="text-xl font-bold text-slate-900">Event Not Found</h2>
//                     <p className="text-xs text-slate-500">{error || "The requested conference is not available."}</p>
//                     <PrimaryButton onClick={() => navigate('/conferences')} className="w-full justify-center">
//                         Return to All Events
//                     </PrimaryButton>
//                 </div>
//             </div>
//         );
//     }

//     const bannerImage = conference.images?.length > 0 
//         ? `${STATIC_ASSETS_BASE_URL}${conference.images[0].image_url}` 
//         : null;

//     const eventDate = safeParseDate(conference.date || conference.start_date);
//     const eventYear = eventDate ? eventDate.getFullYear() : new Date().getFullYear();

//     return (
//         <div className="bg-slate-50 min-h-screen pb-20 font-sans">
//             <ConferencePageHeader 
//                 title={conference.title}
//                 subtitle={`${conference.location || 'Addis Ababa'} • ${eventYear}`}
//                 backUrl="/conferences"
//                 breadcrumbs={[{ label: conference.title }]}
//                 actions={
//                   conference.registration_link && (
//                     <a
//                       href={conference.registration_link}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-sm inline-flex items-center gap-1.5"
//                     >
//                       <span>Register / RSVP</span>
//                       <ExternalLink size={13} />
//                     </a>
//                   )
//                 }
//             />

//             <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
//                 <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
//                     {bannerImage && (
//                         <div className="rounded-2xl overflow-hidden aspect-video max-h-[500px] w-full shadow-inner bg-slate-900 flex items-center justify-center">
//                             <img 
//                                 src={bannerImage} 
//                                 alt={conference.title} 
//                                 className="w-full h-full object-contain"
//                             />
//                         </div>
//                         // <div className="rounded-2xl overflow-hidden aspect-video max-h-96 w-full shadow-inner bg-slate-100">
//                         //     <img 
//                         //         src={bannerImage} 
//                         //         alt={conference.title} 
//                         //         className="w-full h-full object-cover"
//                         //     />
//                         // </div>
//                     )}

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
//                         <div className="flex items-center gap-2.5">
//                             <Calendar size={18} className="text-blue-600 shrink-0" />
//                             <div>
//                                 <span className="font-bold text-slate-800 block">Date & Starting Time</span>
//                                 <span className="text-slate-500">{formatDateTime(conference.date || conference.start_date)}</span>
//                             </div>
//                         </div>

//                         <div className="flex items-center gap-2.5">
//                             <MapPin size={18} className="text-rose-500 shrink-0" />
//                             <div>
//                                 <span className="font-bold text-slate-800 block">Venue Location</span>
//                                 <span className="text-slate-500">{conference.location || conference.venue || 'Addis Ababa University'}</span>
//                             </div>
//                         </div>
//                     </div>

//                     <div className="space-y-3">
//                         <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">
//                             About this Gathering
//                         </h3>
//                         {/* XSS SANITIZED HTML */}
//                         <div 
//                             className="prose prose-sm max-w-none text-slate-700 leading-relaxed space-y-2"
//                             dangerouslySetInnerHTML={{ 
//                                 __html: DOMPurify.sanitize(conference.description || '<p>No description provided.</p>') 
//                             }} 
//                         />
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default ConferenceDetailsPage;

// src/components/pages/conferences/ConferenceDetailsPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DOMPurify from 'dompurify/dist/purify.min.js';
import { 
  Calendar, 
  MapPin, 
  ExternalLink 
} from 'lucide-react';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../utils/constants';
import PrimaryButton from '../../common/PrimaryButton';
import ConferencePageHeader from './common/ConferencePageHeader';

const safeParseDate = (dateInput) => {
    if (!dateInput) return null;
    if (dateInput instanceof Date) return dateInput;
    const normalized = typeof dateInput === 'string' ? dateInput.trim().replace(' ', 'T') : dateInput;
    const d = new Date(normalized);
    return isNaN(d.getTime()) ? null : d;
};

// 🌟 Decodes double-escaped entities (&lt;p&gt; -> <p>) if pasted as text
const decodeHtmlEntities = (text) => {
    if (!text) return '';
    let decoded = String(text);
    if (decoded.includes('&lt;') || decoded.includes('&gt;')) {
        const textarea = document.createElement('textarea');
        textarea.innerHTML = decoded;
        decoded = textarea.value;
        // Handle double escaping
        if (decoded.includes('&lt;') || decoded.includes('&gt;')) {
            textarea.innerHTML = decoded;
            decoded = textarea.value;
        }
    }
    return decoded;
};

const ConferenceDetailsPage = () => {
    const { conferenceId } = useParams();
    const navigate = useNavigate();

    const [conference, setConference] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!conferenceId) {
            setError("Conference ID is missing.");
            setLoading(false);
            return;
        }

        const fetchConferenceDetails = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`${API_BASE_URL}/conferences/${conferenceId}`);
                if (response.data.success && response.data.data) {
                    setConference(response.data.data);
                } else {
                    throw new Error("Unable to retrieve conference record.");
                }
            } catch (err) {
                setError(err.response?.data?.message || "Conference event not found.");
            } finally {
                setLoading(false);
            }
        };
        fetchConferenceDetails();
    }, [conferenceId]);

    const formatDateTime = (rawDate) => {
        const d = safeParseDate(rawDate);
        if (!d) return 'Date to be confirmed';
        return d.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
                <div className="animate-pulse space-y-3 text-center">
                    <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Loading Event Details...</p>
                </div>
            </div>
        );
    }

    if (error || !conference) {
        return (
            <div className="min-h-screen bg-slate-50 py-20 px-4 font-sans text-center space-y-4">
                <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-3">
                    <h2 className="text-xl font-bold text-slate-900">Event Not Found</h2>
                    <p className="text-xs text-slate-500">{error || "The requested conference is not available."}</p>
                    <PrimaryButton onClick={() => navigate('/conferences')} className="w-full justify-center">
                        Return to All Events
                    </PrimaryButton>
                </div>
            </div>
        );
    }

    // Resolves banner from images array or banner_image_url
    const rawBanner = conference.images?.length > 0 
        ? conference.images[0].image_url 
        : conference.banner_image_url || conference.image_url;

    const bannerImage = rawBanner 
        ? (rawBanner.startsWith('http') ? rawBanner : `${STATIC_ASSETS_BASE_URL}${rawBanner.startsWith('/') ? '' : '/'}${rawBanner}`)
        : null;

    const eventDate = safeParseDate(conference.date || conference.start_date);
    const eventYear = eventDate ? eventDate.getFullYear() : new Date().getFullYear();

    // 🌟 Clean and decode description so HTML tags render as real styled content
    const decodedDescription = decodeHtmlEntities(conference.description || '<p>No description provided.</p>');

    return (
        <div className="bg-slate-50 min-h-screen pb-20 font-sans">
            <ConferencePageHeader 
                title={conference.title}
                subtitle={`${conference.location || 'Addis Ababa'} • ${eventYear}`}
                backUrl="/conferences"
                breadcrumbs={[{ label: conference.title }]}
                actions={
                  conference.registration_link && (
                    <a
                      href={conference.registration_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-sm inline-flex items-center gap-1.5"
                    >
                      <span>Register / RSVP</span>
                      <ExternalLink size={13} />
                    </a>
                  )
                }
            />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
                <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
                    {bannerImage && (
                        <div className="rounded-2xl overflow-hidden aspect-video max-h-[500px] w-full shadow-inner bg-slate-900 flex items-center justify-center">
                            <img 
                                src={bannerImage} 
                                alt={conference.title} 
                                className="w-full h-full object-contain"
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                        <div className="flex items-center gap-2.5">
                            <Calendar size={18} className="text-blue-600 shrink-0" />
                            <div>
                                <span className="font-bold text-slate-800 block">Date & Starting Time</span>
                                <span className="text-slate-500">{formatDateTime(conference.date || conference.start_date)}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <MapPin size={18} className="text-rose-500 shrink-0" />
                            <div>
                                <span className="font-bold text-slate-800 block">Venue Location</span>
                                <span className="text-slate-500">{conference.location || conference.venue || 'Addis Ababa University'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">
                            About this Gathering
                        </h3>
                        {/* 🌟 Renders Real Styled HTML (Headings, bold text, bullet points) */}
                        <div 
                            className="prose prose-sm max-w-none text-slate-700 leading-relaxed space-y-3"
                            dangerouslySetInnerHTML={{ 
                                __html: DOMPurify.sanitize(decodedDescription) 
                            }} 
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConferenceDetailsPage;