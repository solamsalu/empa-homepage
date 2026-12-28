// import React, { useState, useEffect, useContext, useCallback } from 'react';
// import axios from 'axios';
// import { format, isValid } from 'date-fns';
// import { useNavigate } from 'react-router-dom';
// import { API_BASE_URL } from '../../../utils/constants';
// import { AuthContext } from '../../../context/AuthContext';
// import { toast } from 'react-toastify';
// import {
//   Trash2,
//   Plus,
//   Calendar,
//   MapPin,
//   Loader2,
//   X,
//   AlertCircle,
//   BookOpen,
//   Save
// } from 'lucide-react';

// const safeFormatDate = (dateInput, formatString = 'MMM dd, yyyy') => {
//   if (!dateInput) return 'N/A';
//   const date = new Date(dateInput);
//   return isValid(date) ? format(date, formatString) : 'Invalid Date';
// };

// const AdminConferenceDashboard = () => {
//   const [conferences, setConferences] = useState([]);
//   const [officialEvents, setOfficialEvents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [showCreateForm, setShowCreateForm] = useState(false);

//   // Per-Conference Proceedings Messages & Updates Editor State
//   const [showMessagesEditor, setShowMessagesEditor] = useState(false);
//   const [selectedEventId, setSelectedEventId] = useState('');
//   const [savingMessages, setSavingMessages] = useState(false);
//   const [msgForm, setMsgForm] = useState({
//     host_logo_url: '',
//     sponsors_text: '',
//     signatory_president_name: '',
//     signatory_chair_name: '',
//     empa_president_message: '',
//     host_president_message: '',
//     host_vp_message: '',
//     dean_message: '',
//     dept_head_message: '',
//     coordinator_message: '',
//     important_updates: ''
//   });

//   const { authToken, userRole, isAuthReady } = useContext(AuthContext);
//   const navigate = useNavigate();

//   const [newConference, setNewConference] = useState({
//     title: '',
//     description: '',
//     submissionStartDate: '',
//     submissionEndDate: '',
//     conferenceDate: '',
//     location: ''
//   });
//   const [createLoading, setCreateLoading] = useState(false);

//   // Fetch Submission Windows + Official Conference Events
//   const fetchConferences = useCallback(async () => {
//     if (!authToken) return;
//     setLoading(true);
//     try {
//       const [subRes, eventsRes] = await Promise.all([
//         axios.get(`${API_BASE_URL}/submissions`, {
//           headers: { Authorization: `Bearer ${authToken}` }
//         }),
//         axios.get(`${API_BASE_URL}/conference-papers/public/events`)
//       ]);

//       setConferences(subRes.data.success ? subRes.data.data : []);

//       const eventsList = eventsRes.data?.data || [];
//       setOfficialEvents(eventsList);
//       if (eventsList.length > 0 && !selectedEventId) {
//         const latest = [...eventsList].sort((a, b) => b.id - a.id)[0];
//         populateMessageForm(latest);
//       }
//     } catch (err) {
//       setError('Failed to load administration data.');
//     } finally {
//       setLoading(false);
//     }
//   }, [authToken, selectedEventId]);

//   const populateMessageForm = (ev) => {
//     if (!ev) return;
//     setSelectedEventId(ev.id.toString());
//     setMsgForm({
//       host_logo_url: ev.host_logo_url || '',
//       sponsors_text: ev.sponsors_text || '',
//       signatory_president_name: ev.signatory_president_name || '',
//       signatory_chair_name: ev.signatory_chair_name || '',
//       empa_president_message: ev.empa_president_message || '',
//       host_president_message: ev.host_president_message || '',
//       host_vp_message: ev.host_vp_message || '',
//       dean_message: ev.dean_message || '',
//       dept_head_message: ev.dept_head_message || '',
//       coordinator_message: ev.coordinator_message || '',
//       important_updates: ev.important_updates || ''
//     });
//   };

//   const handleSelectEventForMessages = (eventId) => {
//     const found = officialEvents.find((ev) => ev.id.toString() === eventId.toString());
//     if (found) populateMessageForm(found);
//   };

//   const handleSaveProceedingsMessages = async (e) => {
//     e.preventDefault();
//     if (!authToken || !selectedEventId) return;

//     setSavingMessages(true);
//     try {
//       await axios.patch(
//         `${API_BASE_URL}/conferences/${selectedEventId}/proceedings-messages`,
//         msgForm,
//         { headers: { Authorization: `Bearer ${authToken}` } }
//       );
//       toast.success('Book of Abstracts messages & updates saved for this conference!');
//       setOfficialEvents((prev) =>
//         prev.map((ev) =>
//           ev.id.toString() === selectedEventId.toString() ? { ...ev, ...msgForm } : ev
//         )
//       );
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Failed to save conference messages.');
//     } finally {
//       setSavingMessages(false);
//     }
//   };

//   useEffect(() => {
//     const role = userRole?.toLowerCase().trim();
//     const hasAccess = ['admin', 'conference_manager'].includes(role);

//     if (isAuthReady && hasAccess) {
//       fetchConferences();
//     } else if (isAuthReady) {
//       setError('Access Denied.');
//       setLoading(false);
//     }
//   }, [isAuthReady, userRole, fetchConferences]);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setNewConference((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleCreateConference = async (e) => {
//     e.preventDefault();
//     if (!authToken) return;

//     setCreateLoading(true);
//     try {
//       await axios.post(`${API_BASE_URL}/submissions`, newConference, {
//         headers: { Authorization: `Bearer ${authToken}` }
//       });
//       toast.success('Submission window created!');
//       setShowCreateForm(false);
//       setNewConference({
//         title: '',
//         description: '',
//         submissionStartDate: '',
//         submissionEndDate: '',
//         conferenceDate: '',
//         location: ''
//       });
//       fetchConferences();
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Error creating window.');
//     } finally {
//       setCreateLoading(false);
//     }
//   };

//   const handleDeleteWindow = async (e, id) => {
//     e.stopPropagation();
//     if (!window.confirm('Are you sure? This will delete this window and all papers inside it.'))
//       return;

//     try {
//       await axios.delete(`${API_BASE_URL}/submissions/${id}`, {
//         headers: { Authorization: `Bearer ${authToken}` }
//       });
//       setConferences((prev) => prev.filter((c) => c.id !== id));
//       toast.success('Window removed.');
//     } catch (err) {
//       toast.error('Failed to delete window.');
//     }
//   };

//   const handleViewPapers = (submissionId) => {
//     navigate(`/admin/conference-papers/${submissionId}`);
//   };

//   if (!isAuthReady || (loading && conferences.length === 0)) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-slate-50">
//         <div className="text-center space-y-4">
//           <Loader2 className="animate-spin h-10 w-10 text-blue-600 mx-auto" />
//           <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
//             Syncing Management Hub...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="p-6 bg-slate-50 min-h-screen pt-32">
//       <div className="max-w-7xl mx-auto space-y-8">
//         {/* Header Section */}
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
//           <div>
//             <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
//               Submission Windows
//             </h1>
//             <p className="text-slate-500 font-medium italic">Global Conference Call Management</p>
//           </div>
//           <div className="flex flex-wrap items-center gap-3">
//             <button
//               type="button"
//               onClick={() => {
//                 setShowMessagesEditor(!showMessagesEditor);
//                 setShowCreateForm(false);
//               }}
//               className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold transition-all shadow-md active:scale-95 ${
//                 showMessagesEditor
//                   ? 'bg-slate-800 text-amber-300'
//                   : 'bg-[#081529] text-amber-300 hover:bg-slate-900'
//               }`}
//             >
//               {showMessagesEditor ? <X size={18} /> : <BookOpen size={18} />}
//               {showMessagesEditor ? 'Close Proceedings Editor' : 'Proceedings Messages & Updates'}
//             </button>

//             <button
//               type="button"
//               onClick={() => {
//                 setShowCreateForm(!showCreateForm);
//                 setShowMessagesEditor(false);
//               }}
//               className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95 ${
//                 showCreateForm
//                   ? 'bg-slate-800 text-white'
//                   : 'bg-blue-600 text-white hover:bg-blue-700'
//               }`}
//             >
//               {showCreateForm ? <X size={20} /> : <Plus size={20} />}
//               {showCreateForm ? 'Close Form' : 'Add New Window'}
//             </button>
//           </div>
//         </div>

//         {error && (
//           <div className="bg-red-50 border border-red-100 p-6 rounded-[2rem] flex items-center gap-4 text-red-600 font-bold">
//             <AlertCircle size={28} /> {error}
//           </div>
//         )}

//         {/* POST-ANNOUNCEMENT PROCEEDINGS MESSAGES, HOST LOGO & UPDATES EDITOR */}
//         {showMessagesEditor && (
//           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-6">
//             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
//               <div>
//                 <h2 className="text-xl font-black text-[#081529] uppercase">
//                   Conference Proceedings Messages &amp; Updates
//                 </h2>
//                 <p className="text-xs text-slate-500">
//                   Update welcome letters, host university logo, or important notices for a specific
//                   conference without altering earlier conferences.
//                 </p>
//               </div>

//               <select
//                 value={selectedEventId}
//                 onChange={(e) => handleSelectEventForMessages(e.target.value)}
//                 className="bg-slate-50 border border-slate-300 text-slate-900 p-3 rounded-xl text-xs font-bold min-w-[260px]"
//               >
//                 {officialEvents.map((ev) => (
//                   <option key={ev.id} value={ev.id}>
//                     #{ev.id} — {ev.title} ({ev.acronym || 'EMPA'})
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {officialEvents.length === 0 ? (
//               <p className="text-sm text-slate-500">No conference events found.</p>
//             ) : (
//               <form onSubmit={handleSaveProceedingsMessages} className="grid md:grid-cols-2 gap-5">
//                 <div>
//                   <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">
//                     Host University Logo Path (in public/images/)
//                   </label>
//                   <input
//                     type="text"
//                     value={msgForm.host_logo_url}
//                     onChange={(e) => setMsgForm({ ...msgForm, host_logo_url: e.target.value })}
//                     placeholder="/images/aau.png"
//                     className="w-full p-3 bg-slate-50 border rounded-xl text-xs font-medium"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">
//                     Principal Patrons &amp; Sponsors
//                   </label>
//                   <input
//                     type="text"
//                     value={msgForm.sponsors_text}
//                     onChange={(e) => setMsgForm({ ...msgForm, sponsors_text: e.target.value })}
//                     placeholder="Ministry of Innovation & Technology (MInT) • AMU • ICTP"
//                     className="w-full p-3 bg-slate-50 border rounded-xl text-xs font-medium"
//                   />
//                 </div>

//                 <div className="md:col-span-2">
//                   <label className="block text-xs font-black uppercase text-amber-700 mb-1.5">
//                     Important Symposium Updates / Venue Notices (Optional)
//                   </label>
//                   <textarea
//                     rows="2"
//                     value={msgForm.important_updates}
//                     onChange={(e) => setMsgForm({ ...msgForm, important_updates: e.target.value })}
//                     placeholder="Add late venue updates, schedule announcements, or special notices for this conference..."
//                     className="w-full p-3 bg-amber-50/40 border border-amber-200 rounded-xl text-xs"
//                   />
//                 </div>

//                 {[
//                   { key: 'empa_president_message', label: "EMPA President's Welcome Address" },
//                   { key: 'host_president_message', label: "Host University President's Message" },
//                   { key: 'host_vp_message', label: 'Host University Vice Presidents' },
//                   {
//                     key: 'dean_message',
//                     label: 'Dean, College of Natural & Computational Sciences'
//                   },
//                   { key: 'dept_head_message', label: 'Head, Department of Mathematics' },
//                   { key: 'coordinator_message', label: 'Conference & Olympiad Coordinator' }
//                 ].map(({ key, label }) => (
//                   <div key={key}>
//                     <label className="block text-xs font-black uppercase text-slate-500 mb-1.5">
//                       {label}
//                     </label>
//                     <textarea
//                       rows="3"
//                       value={msgForm[key]}
//                       onChange={(e) => setMsgForm({ ...msgForm, [key]: e.target.value })}
//                       placeholder="Leave empty to use default template message..."
//                       className="w-full p-3 bg-slate-50 border rounded-xl text-xs"
//                     />
//                   </div>
//                 ))}

//                 <button
//                   type="submit"
//                   disabled={savingMessages}
//                   className="md:col-span-2 bg-[#081529] text-amber-300 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-900 transition-all flex justify-center items-center gap-2 shadow-xl"
//                 >
//                   {savingMessages ? <Loader2 className="animate-spin" /> : <Save size={18} />}
//                   <span>Save Messages &amp; Updates for Selected Conference</span>
//                 </button>
//               </form>
//             )}
//           </div>
//         )}

//         {/* CREATE SUBMISSION WINDOW FORM */}
//         {showCreateForm && (
//           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl animate-in slide-in-from-top-4 duration-300">
//             <h2 className="text-xl font-black text-slate-800 uppercase mb-6 border-b pb-4">
//               Initialize New Window
//             </h2>
//             <form onSubmit={handleCreateConference} className="grid md:grid-cols-2 gap-6">
//               <div className="md:col-span-2">
//                 <label className="block text-xs font-black uppercase text-slate-400 mb-2">
//                   Window Title
//                 </label>
//                 <input
//                   name="title"
//                   value={newConference.title}
//                   className="w-full p-3 bg-slate-50 border rounded-xl"
//                   onChange={handleInputChange}
//                   required
//                   placeholder="e.g., 2026 Annual Mathematics Conference"
//                 />
//               </div>
//               <div className="md:col-span-2">
//                 <label className="block text-xs font-black uppercase text-slate-400 mb-2">
//                   Brief Description
//                 </label>
//                 <textarea
//                   name="description"
//                   value={newConference.description}
//                   className="w-full p-3 bg-slate-50 border rounded-xl"
//                   rows="3"
//                   onChange={handleInputChange}
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs font-black uppercase text-slate-400 mb-2">
//                   Submission Start
//                 </label>
//                 <input
//                   type="datetime-local"
//                   name="submissionStartDate"
//                   value={newConference.submissionStartDate}
//                   className="w-full p-3 bg-slate-50 border rounded-xl"
//                   onChange={handleInputChange}
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs font-black uppercase text-slate-400 mb-2">
//                   Submission End
//                 </label>
//                 <input
//                   type="datetime-local"
//                   name="submissionEndDate"
//                   value={newConference.submissionEndDate}
//                   className="w-full p-3 bg-slate-50 border rounded-xl"
//                   onChange={handleInputChange}
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs font-black uppercase text-slate-400 mb-2">
//                   Location
//                 </label>
//                 <input
//                   name="location"
//                   value={newConference.location}
//                   className="w-full p-3 bg-slate-50 border rounded-xl"
//                   onChange={handleInputChange}
//                   placeholder="Addis Ababa University"
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs font-black uppercase text-slate-400 mb-2">
//                   Conference Date
//                 </label>
//                 <input
//                   type="date"
//                   name="conferenceDate"
//                   value={newConference.conferenceDate}
//                   className="w-full p-3 bg-slate-50 border rounded-xl"
//                   onChange={handleInputChange}
//                 />
//               </div>
//               <button
//                 type="submit"
//                 disabled={createLoading}
//                 className="md:col-span-2 bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex justify-center items-center gap-3 shadow-xl shadow-slate-200"
//               >
//                 {createLoading ? <Loader2 className="animate-spin" /> : 'Launch Submission Window'}
//               </button>
//             </form>
//           </div>
//         )}

//         {/* WINDOW LIST */}
//         <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
//           Active Windows
//         </h2>
//         {conferences.length === 0 && !loading ? (
//           <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed">
//             <p className="text-slate-400 font-medium">
//               No submission windows found. Create one above.
//             </p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {conferences.map((conf) => (
//               <div
//                 key={conf.id}
//                 onClick={() => handleViewPapers(conf.id)}
//                 className="bg-white p-6 rounded-[2rem] border border-slate-200 flex flex-col justify-between cursor-pointer group hover:shadow-xl hover:border-blue-500 transition-all duration-300"
//               >
//                 <div>
//                   <div className="flex justify-between items-start">
//                     <h3 className="text-xl font-bold mb-2 text-blue-900 pr-2 group-hover:text-blue-600 transition-colors">
//                       {conf.title}
//                     </h3>
//                     <button
//                       onClick={(e) => handleDeleteWindow(e, conf.id)}
//                       className="text-slate-300 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
//                     >
//                       <Trash2 size={20} />
//                     </button>
//                   </div>
//                   <p className="text-slate-500 mb-4 text-sm line-clamp-3 h-16">
//                     {conf.description || 'No description provided.'}
//                   </p>
//                   <div className="text-[10px] space-y-2 text-slate-400 font-black uppercase border-t pt-4 mt-2">
//                     <div className="flex items-center gap-2">
//                       <Calendar size={12} className="text-blue-500" />{' '}
//                       {safeFormatDate(conf.submission_start_date)} -{' '}
//                       {safeFormatDate(conf.submission_end_date)}
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <MapPin size={12} className="text-blue-500" /> {conf.location || 'TBD'}
//                     </div>
//                   </div>
//                 </div>
//                 <div
//                   className={`text-center text-[10px] font-black uppercase mt-6 p-2 rounded-xl border-2 ${
//                     conf.isSubmissionOpen
//                       ? 'bg-green-50 text-green-700 border-green-100'
//                       : 'bg-slate-100 text-slate-400 border-slate-200'
//                   }`}
//                 >
//                   {conf.isSubmissionOpen ? 'Open for Submission' : 'Closed'}
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AdminConferenceDashboard;

import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { format, isValid } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../../utils/constants';
import { AuthContext } from '../../../context/AuthContext';
import { toast } from 'react-toastify';
import {
  Trash2,
  Plus,
  Calendar,
  MapPin,
  Loader2,
  X,
  AlertCircle,
  BookOpen,
  Save,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

const safeFormatDate = (dateInput, formatString = 'MMM dd, yyyy') => {
  if (!dateInput) return 'N/A';
  const date = new Date(dateInput);
  return isValid(date) ? format(date, formatString) : 'Invalid Date';
};

const AdminConferenceDashboard = () => {
  const [conferences, setConferences] = useState([]);
  const [officialEvents, setOfficialEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [showMessagesEditor, setShowMessagesEditor] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [savingMessages, setSavingMessages] = useState(false);
  const [msgForm, setMsgForm] = useState({
    host_logo_url: '',
    sponsors_text: '',
    signatory_president_name: '',
    signatory_chair_name: '',
    empa_president_message: '',
    host_president_message: '',
    host_vp_message: '',
    dean_message: '',
    dept_head_message: '',
    coordinator_message: '',
    important_updates: '',
  });

  const { authToken, userRole, isAuthReady } = useContext(AuthContext);
  const navigate = useNavigate();

  const [newConference, setNewConference] = useState({
    title: '',
    description: '',
    submissionStartDate: '',
    submissionEndDate: '',
    conferenceDate: '',
    location: '',
  });
  const [createLoading, setCreateLoading] = useState(false);

  const populateMessageForm = (ev) => {
    if (!ev) return;
    setSelectedEventId(ev.id.toString());
    setMsgForm({
      host_logo_url: ev.host_logo_url || '',
      sponsors_text: ev.sponsors_text || '',
      signatory_president_name: ev.signatory_president_name || '',
      signatory_chair_name: ev.signatory_chair_name || '',
      empa_president_message: ev.empa_president_message || '',
      host_president_message: ev.host_president_message || '',
      host_vp_message: ev.host_vp_message || '',
      dean_message: ev.dean_message || '',
      dept_head_message: ev.dept_head_message || '',
      coordinator_message: ev.coordinator_message || '',
      important_updates: ev.important_updates || '',
    });
  };

  const fetchConferences = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    try {
      const [subRes, eventsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/submissions`, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        axios.get(`${API_BASE_URL}/conference-papers/public/events`),
      ]);

      setConferences(subRes.data.success ? subRes.data.data : []);
      const eventsList = eventsRes.data?.data || [];
      setOfficialEvents(eventsList);
      if (eventsList.length > 0 && !selectedEventId) {
        const latest = [...eventsList].sort((a, b) => b.id - a.id)[0];
        populateMessageForm(latest);
      }
    } catch (_) {
      setError('Failed to load administration data.');
    } finally {
      setLoading(false);
    }
  }, [authToken, selectedEventId]);

  const handleSelectEventForMessages = (eventId) => {
    const found = officialEvents.find((ev) => ev.id.toString() === eventId.toString());
    if (found) populateMessageForm(found);
  };

  const handleSaveProceedingsMessages = async (e) => {
    e.preventDefault();
    if (!authToken || !selectedEventId) return;

    setSavingMessages(true);
    try {
      await axios.patch(
        `${API_BASE_URL}/conferences/${selectedEventId}/proceedings-messages`,
        msgForm,
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      toast.success('Book of Abstracts messages & updates saved for this conference!');
      setOfficialEvents((prev) =>
        prev.map((ev) =>
          ev.id.toString() === selectedEventId.toString() ? { ...ev, ...msgForm } : ev
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save conference messages.');
    } finally {
      setSavingMessages(false);
    }
  };

  useEffect(() => {
    const role = userRole?.toLowerCase().trim();
    const hasAccess = ['admin', 'conference_manager'].includes(role);

    if (isAuthReady && hasAccess) {
      fetchConferences();
    } else if (isAuthReady) {
      setError('Access Denied.');
      setLoading(false);
    }
  }, [isAuthReady, userRole, fetchConferences]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewConference((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateConference = async (e) => {
    e.preventDefault();
    if (!authToken) return;

    setCreateLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/submissions`, newConference, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      toast.success('Submission window created!');
      setShowCreateForm(false);
      setNewConference({
        title: '',
        description: '',
        submissionStartDate: '',
        submissionEndDate: '',
        conferenceDate: '',
        location: '',
      });
      fetchConferences();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating window.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteWindow = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure? This will delete this window and all papers inside it.')) return;

    try {
      await axios.delete(`${API_BASE_URL}/submissions/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setConferences((prev) => prev.filter((c) => c.id !== id));
      toast.success('Window removed.');
    } catch (_) {
      toast.error('Failed to delete window.');
    }
  };

  const handleViewPapers = (submissionId) => {
    navigate(`/admin/conference-papers/${submissionId}`);
  };

  if (!isAuthReady || (loading && conferences.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <Loader2 className="animate-spin h-10 w-10 text-enmo-navy mx-auto" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
            Syncing Management Hub…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-16 font-sans">
      {/* Executive EMPA Navy Banner */}
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white py-10 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-enmo-gold/20 border border-amber-300/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck size={13} /> Global Conference Administration
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Submission Windows
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Launch conference calls, inspect submitted papers, and customize Book of Abstracts leadership messages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setShowMessagesEditor(!showMessagesEditor);
                setShowCreateForm(false);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shadow-md ${
                showMessagesEditor
                  ? 'bg-white text-enmo-navy'
                  : 'bg-white/10 hover:bg-white/20 border border-white/25 text-amber-300'
              }`}
            >
              {showMessagesEditor ? <X size={16} /> : <BookOpen size={16} />}
              {showMessagesEditor ? 'Close Editor' : 'Proceedings Messages'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowCreateForm(!showCreateForm);
                setShowMessagesEditor(false);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-enmo-gold text-enmo-navy hover:brightness-95 transition shadow-lg"
            >
              {showCreateForm ? <X size={16} /> : <Plus size={16} />}
              {showCreateForm ? 'Close Form' : 'Add New Window'}
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {error && (
          <div className="bg-rose-50 border border-rose-200 p-5 rounded-2xl flex items-center gap-3 text-rose-700 font-semibold text-sm">
            <AlertCircle size={22} /> {error}
          </div>
        )}

        {/* PROCEEDINGS MESSAGES EDITOR */}
        {showMessagesEditor && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-enmo-navy">
                  Conference Proceedings Messages &amp; Updates
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Customize welcome letters, host university logo, or venue notices without altering earlier conferences.
                </p>
              </div>

              <select
                value={selectedEventId}
                onChange={(e) => handleSelectEventForMessages(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-enmo-navy px-3 py-2.5 rounded-xl text-xs font-bold min-w-[260px]"
              >
                {officialEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    #{ev.id} — {ev.title} ({ev.acronym || 'EMPA'})
                  </option>
                ))}
              </select>
            </div>

            {officialEvents.length === 0 ? (
              <p className="text-sm text-slate-500">No conference events found.</p>
            ) : (
              <form onSubmit={handleSaveProceedingsMessages} className="grid md:grid-cols-2 gap-5">
                <label className="block">
                  <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                    Host University Logo Path (in public/images/)
                  </span>
                  <input
                    type="text"
                    value={msgForm.host_logo_url}
                    onChange={(e) => setMsgForm({ ...msgForm, host_logo_url: e.target.value })}
                    placeholder="/images/aau.png"
                    className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-enmo-blue focus:border-enmo-blue"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                    Principal Patrons &amp; Sponsors
                  </span>
                  <input
                    type="text"
                    value={msgForm.sponsors_text}
                    onChange={(e) => setMsgForm({ ...msgForm, sponsors_text: e.target.value })}
                    placeholder="Ministry of Innovation & Technology (MInT) • AMU • ICTP"
                    className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-enmo-blue focus:border-enmo-blue"
                  />
                </label>

                <label className="md:col-span-2 block">
                  <span className="block text-xs font-bold uppercase text-enmo-gold-text mb-1.5">
                    Important Symposium Updates / Venue Notices (Optional)
                  </span>
                  <textarea
                    rows="2"
                    value={msgForm.important_updates}
                    onChange={(e) => setMsgForm({ ...msgForm, important_updates: e.target.value })}
                    placeholder="Add late venue updates, schedule announcements, or special notices..."
                    className="w-full p-3 bg-enmo-gold-soft border border-amber-200 rounded-xl text-xs focus:ring-enmo-gold focus:border-enmo-gold"
                  />
                </label>

                {[
                  { key: 'empa_president_message', label: "EMPA President's Welcome Address" },
                  { key: 'host_president_message', label: "Host University President's Message" },
                  { key: 'host_vp_message', label: 'Host University Vice Presidents' },
                  { key: 'dean_message', label: 'Dean, College of Natural & Computational Sciences' },
                  { key: 'dept_head_message', label: 'Head, Department of Mathematics' },
                  { key: 'coordinator_message', label: 'Conference & Olympiad Coordinator' },
                ].map(({ key, label }) => (
                  <label key={key} className="block">
                    <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">{label}</span>
                    <textarea
                      rows="3"
                      value={msgForm[key]}
                      onChange={(e) => setMsgForm({ ...msgForm, [key]: e.target.value })}
                      placeholder="Leave empty to use default template message..."
                      className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-enmo-blue focus:border-enmo-blue"
                    />
                  </label>
                ))}

                <button
                  type="submit"
                  disabled={savingMessages}
                  className="md:col-span-2 bg-enmo-navy hover:bg-enmo-blue text-amber-300 py-3.5 rounded-xl font-extrabold text-sm transition flex justify-center items-center gap-2 shadow-lg"
                >
                  {savingMessages ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                  <span>Save Messages &amp; Updates for Selected Conference</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* CREATE SUBMISSION WINDOW FORM */}
        {showCreateForm && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg">
            <h2 className="text-xl font-extrabold text-enmo-navy mb-5 border-b border-slate-100 pb-3">
              Initialize New Submission Window
            </h2>
            <form onSubmit={handleCreateConference} className="grid md:grid-cols-2 gap-5">
              <label className="md:col-span-2 block">
                <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Window Title *</span>
                <input
                  name="title"
                  value={newConference.title}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., 2027 Annual Mathematics Conference"
                />
              </label>
              <label className="md:col-span-2 block">
                <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Brief Description</span>
                <textarea
                  name="description"
                  value={newConference.description}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  rows="3"
                  onChange={handleInputChange}
                />
              </label>
              <label className="block">
                <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Submission Start *</span>
                <input
                  type="datetime-local"
                  name="submissionStartDate"
                  value={newConference.submissionStartDate}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  onChange={handleInputChange}
                  required
                />
              </label>
              <label className="block">
                <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Submission End *</span>
                <input
                  type="datetime-local"
                  name="submissionEndDate"
                  value={newConference.submissionEndDate}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  onChange={handleInputChange}
                  required
                />
              </label>
              <label className="block">
                <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Location</span>
                <input
                  name="location"
                  value={newConference.location}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  onChange={handleInputChange}
                  placeholder="e.g., Wolkite University"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Conference Date</span>
                <input
                  type="date"
                  name="conferenceDate"
                  value={newConference.conferenceDate}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  onChange={handleInputChange}
                />
              </label>
              <button
                type="submit"
                disabled={createLoading}
                className="md:col-span-2 bg-enmo-navy hover:bg-enmo-blue text-white py-3.5 rounded-xl font-extrabold text-sm transition flex justify-center items-center gap-2 shadow-lg"
              >
                {createLoading ? <Loader2 className="animate-spin" size={18} /> : 'Launch Submission Window'}
              </button>
            </form>
          </div>
        )}

        {/* ACTIVE WINDOWS */}
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-enmo-navy">Active Submission Windows</h2>
          {conferences.length === 0 && !loading ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300">
              <p className="text-slate-500 font-medium text-sm">
                No submission windows found. Click &ldquo;Add New Window&rdquo; above to create one.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {conferences.map((conf) => (
                <div
                  key={conf.id}
                  onClick={() => handleViewPapers(conf.id)}
                  className="bg-white p-6 rounded-2xl border border-slate-200 border-t-4 border-t-enmo-navy flex flex-col justify-between cursor-pointer group hover:shadow-xl hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-lg font-extrabold mb-2 text-enmo-navy group-hover:text-enmo-blue transition-colors leading-snug">
                        {conf.title}
                      </h3>
                      <button
                        onClick={(e) => handleDeleteWindow(e, conf.id)}
                        className="text-slate-300 hover:text-rose-600 p-2 rounded-full hover:bg-rose-50 transition-colors shrink-0"
                        aria-label={`Delete ${conf.title}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                    <p className="text-slate-600 mb-4 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                      {conf.description || 'No description provided.'}
                    </p>
                    <div className="text-[11px] space-y-1.5 text-slate-500 font-semibold border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-2">
                        <Calendar size={13} className="text-enmo-blue" />
                        <span>
                          {safeFormatDate(conf.submission_start_date)} &ndash; {safeFormatDate(conf.submission_end_date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={13} className="text-enmo-gold-text" />
                        <span>{conf.location || 'TBD'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        conf.isSubmissionOpen
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {conf.isSubmissionOpen ? 'Open for Submission' : 'Closed'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-enmo-blue">
                      View Papers <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminConferenceDashboard;