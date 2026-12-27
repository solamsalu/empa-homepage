// // src/components/pages/journal/JempaPortalPage.js
// import React, { useState, useEffect, useContext } from 'react';
// import { Link } from 'react-router-dom';
// import axios from 'axios';
// import { AuthContext } from '../../../context/AuthContext';
// import { API_BASE_URL } from '../../../utils/constants';

// // Role-Specific Dashboard Imports
// import AuthorDashboard from './AuthorDashboard';
// import ReviewerDashboard from './ReviewerDashboard';
// import AssociateEditorDashboard from './AssociateEditorDashboard'; 
// import ManagingEditorDashboard from './ManagingEditorDashboard'; 

// import { 
//     User, Edit, BookUser, LogOut, Microscope, 
//     Landmark, History, Edit3, BookOpen, ChevronRight, RefreshCw 
// } from 'lucide-react';

// const HeaderStat = ({ value, label }) => (
//     <div className="text-center sm:text-left">
//         <p className="text-2xl font-bold text-blue-700">{value}</p>
//         <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
//     </div>
// );

// // --- Workspace Selector Component (Only for multi-role users like Author/Reviewer or AE/Reviewer) ---
// const DashboardSelector = ({ dashboards, onSelect }) => (
//     <div className="max-w-2xl mx-auto py-20 px-4 animate-in fade-in zoom-in duration-500 font-sans">
//         <h2 className="text-3xl font-black text-slate-800 text-center mb-2 uppercase tracking-tight">Select Journal Workspace</h2>
//         <p className="text-slate-500 text-center mb-12">You have multiple active roles in JEMPA. Please choose your workspace:</p>
//         <div className="grid gap-6">
//             {dashboards.map(type => (
//                 <button 
//                     key={type}
//                     onClick={() => onSelect(type)}
//                     className="group bg-white p-8 rounded-[2rem] border-2 border-slate-100 hover:border-blue-600 shadow-sm hover:shadow-xl transition-all flex items-center justify-between"
//                 >
//                     <div className="flex items-center gap-6">
//                         <div className={`p-4 rounded-2xl group-hover:text-white transition-colors ${
//                             type === 'author' ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-600' : 
//                             type === 'associate_editor' ? 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600' :
//                             'bg-purple-50 text-purple-600 group-hover:bg-purple-600'
//                         }`}>
//                             {type === 'author' ? <Edit3 size={32} /> : 
//                              type === 'associate_editor' ? <Microscope size={32} /> : 
//                              <BookOpen size={32} />}
//                         </div>
//                         <div className="text-left">
//                             <h3 className="text-xl font-bold text-slate-800 capitalize">{type.replace('_', ' ')} Dashboard</h3>
//                             <p className="text-sm text-slate-400">
//                                 {type === 'author' ? 'Manage your manuscript submissions and research.' : 
//                                  type === 'associate_editor' ? 'Oversee peer evaluations and recommend decisions.' :
//                                  'Evaluate technical quality of assigned manuscripts.'}
//                             </p>
//                         </div>
//                     </div>
//                     <ChevronRight className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-2 transition-all" />
//                 </button>
//             ))}
//         </div>
//     </div>
// );

// const JempaPortalPage = () => {
//     const { userRole, userName, handleLogout, authToken } = useContext(AuthContext);
//     const [summaryStats, setSummaryStats] = useState([]);
//     const [isLoadingStats, setIsLoadingStats] = useState(true);

//     const [availableDashboards, setAvailableDashboards] = useState([]);
//     const [activeView, setActiveView] = useState(null); 

//     const normalizedRole = (userRole || 'author').toLowerCase().trim();
//     const isExecutive = ['admin', 'managing_editor', 'editor_in_chief', 'eic'].includes(normalizedRole);

//     useEffect(() => {
//         const fetchPortalData = async () => {
//             if (!authToken) {
//                 setIsLoadingStats(false);
//                 return;
//             }
//             setIsLoadingStats(true);
//             try {
//                 const [statsRes, userRes] = await Promise.all([
//                     axios.get(`${API_BASE_URL}/dashboard/stats`, { headers: { 'Authorization': `Bearer ${authToken}` } }).catch(() => ({ data: { success: false } })),
//                     axios.get(`${API_BASE_URL}/members/me`, { headers: { 'Authorization': `Bearer ${authToken}` } }).catch(() => ({ data: { success: false } }))
//                 ]);

//                 if (statsRes.data?.success) {
//                     setSummaryStats(statsRes.data.data.stats || []);
//                 }

//                 const dbRole = (userRes.data?.data?.role || userRole || 'member').toLowerCase().trim();
//                 let rolesFromDB = userRes.data?.data?.availableDashboards;

//                 // Fallback role resolution
//                 if (!rolesFromDB || rolesFromDB.length === 0) {
//                     if (['admin', 'editor_in_chief', 'managing_editor', 'eic'].includes(dbRole)) {
//                         rolesFromDB = ['managing_editor'];
//                     } else if (dbRole === 'associate_editor') {
//                         rolesFromDB = ['associate_editor'];
//                     } else if (dbRole === 'reviewer') {
//                         rolesFromDB = ['reviewer', 'author'];
//                     } else {
//                         rolesFromDB = ['author'];
//                     }
//                 }

//                 // If user is executive, force single dashboard
//                 if (['admin', 'editor_in_chief', 'managing_editor', 'eic'].includes(dbRole)) {
//                     rolesFromDB = ['managing_editor'];
//                     setActiveView('managing_editor');
//                 } else if (rolesFromDB.length === 1) {
//                     setActiveView(rolesFromDB[0]);
//                 }

//                 setAvailableDashboards(rolesFromDB);
//             } catch (error) {
//                 console.error("Portal Data Fetch Error:", error);
//                 if (isExecutive) {
//                     setAvailableDashboards(['managing_editor']);
//                     setActiveView('managing_editor');
//                 } else {
//                     setAvailableDashboards(['author']);
//                     setActiveView('author');
//                 }
//             } finally {
//                 setIsLoadingStats(false);
//             }
//         };

//         fetchPortalData();
//     }, [authToken, userRole, isExecutive]);

//     // --- Role-Based Dashboard Switcher ---
//     const renderDashboard = () => {
//         // ✅ 1. Managing Editor / EIC / Admin ALWAYS opens ManagingEditorDashboard directly
//         if (isExecutive) {
//             return <ManagingEditorDashboard />;
//         }

//         // 2. If multi-role user has not selected a view yet, show the selector
//         if (!activeView && availableDashboards.length > 1) {
//             return <DashboardSelector dashboards={availableDashboards} onSelect={setActiveView} />;
//         }

//         const view = (activeView || userRole || 'author').toLowerCase().trim();

//         switch (view) {
//             case 'member':
//             case 'author':
//                 return <AuthorDashboard />;

//             case 'reviewer':
//                 return <ReviewerDashboard />;

//             case 'associate_editor':
//                 return <AssociateEditorDashboard />;

//             case 'managing_editor':
//             case 'editor_in_chief':
//             case 'eic':
//             case 'admin':
//             case 'production_staff':
//             case 'production':
//                 return <ManagingEditorDashboard />;

//             default:
//                 return <AuthorDashboard />;
//         }
//     };

//     const getRoleInfo = () => {
//         if (isExecutive) {
//             return { icon: <Landmark className="h-6 w-6" />, label: "Editorial Management" };
//         }

//         const view = (activeView || userRole || 'author').toLowerCase().trim();
//         switch (view) {
//             case 'author':
//             case 'member':
//                 return { icon: <Edit className="h-6 w-6" />, label: "Author Workspace" };
//             case 'reviewer':
//                 return { icon: <BookUser className="h-6 w-6" />, label: "Reviewer Workspace" };
//             case 'associate_editor':
//                 return { icon: <Microscope className="h-6 w-6" />, label: "Associate Editor Workspace" };
//             case 'production_staff':
//             case 'production':
//                 return { icon: <History className="h-6 w-6" />, label: "Production Workspace" };
//             default:
//                 return { icon: <User className="h-6 w-6" />, label: "JEMPA Journal Portal" };
//         }
//     };

//     const roleInfo = getRoleInfo();

//     return (
//         <div className="bg-[#f8fafc] min-h-screen font-sans">
//             <header className="bg-white shadow-sm border-b border-slate-200 sticky top-[80px] sm:top-[120px] z-20">
//                 <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
//                     <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6">

//                         <div className="flex items-center gap-4">
//                             <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg">
//                                 {roleInfo.icon}
//                             </div>
//                             <div>
//                                 <h1 className="text-xl font-black text-slate-800 tracking-tight uppercase">
//                                     {roleInfo.label}
//                                 </h1>
//                                 <p className="text-xs text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
//                                     Operator: {userName || 'Scholar'}

//                                     {/* ✅ Workspace switcher is HIDDEN for Managing Editor / EIC / Admin */}
//                                     {!isExecutive && availableDashboards.length > 1 && (
//                                         <button 
//                                             onClick={() => setActiveView(null)}
//                                             className="ml-2 flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors font-black"
//                                         >
//                                             <RefreshCw size={10} /> [Switch Workspace]
//                                         </button>
//                                     )}
//                                 </p>
//                             </div>
//                         </div>

//                         <div className="flex items-center gap-8 p-3 bg-slate-50 rounded-2xl border border-slate-100 px-6">
//                             {isLoadingStats ? (
//                                 <div className="h-8 w-48 bg-slate-200 animate-pulse rounded-lg"></div>
//                             ) : summaryStats.length === 0 ? (
//                                 <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">JEMPA Editorial Hub</div>
//                             ) : (
//                                 summaryStats.map(stat => (
//                                     <HeaderStat key={stat.label} value={stat.value} label={stat.label} />
//                                 ))
//                             )}
//                         </div>

//                         <div className="flex items-center gap-4">
//                             {/* <Link to="/conferences" className="text-xs font-black uppercase text-slate-400 hover:text-amber-600 transition">Conferences</Link>
//                             <Link to="/journals" className="text-xs font-black uppercase text-slate-400 hover:text-blue-600 transition">Archive</Link> */}
//                             <button onClick={handleLogout} className="flex items-center gap-2 text-xs font-black uppercase text-red-500 hover:bg-red-50 px-5 py-2.5 rounded-xl border border-transparent hover:border-red-100 transition">
//                                 <LogOut size={14} /> <span>Logout</span>
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             </header>

//             <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
//                 {renderDashboard()}
//             </main>
//         </div>
//     );
// };

// export default JempaPortalPage;

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../../context/AuthContext';
import { API_BASE_URL } from '../../../utils/constants';

import AuthorDashboard from './AuthorDashboard';
import ReviewerDashboard from './ReviewerDashboard';
import AssociateEditorDashboard from './AssociateEditorDashboard';
import ManagingEditorDashboard from './ManagingEditorDashboard';

import {
    User, Edit3, BookOpen, LogOut, Microscope,
    Landmark, History, ChevronRight, RefreshCw, Sparkles, BookUser
} from 'lucide-react';

const HeaderStat = ({ value, label }) => (
    <div className="text-center sm:text-left">
        <p className="text-2xl font-black text-enmo-navy enmo-num">{value}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
    </div>
);

const DashboardSelector = ({ dashboards, onSelect }) => (
    <div className="max-w-2xl mx-auto py-16 px-4 animate-in fade-in duration-300 font-sans">
        <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Editorial System</span>
            <h2 className="text-3xl font-extrabold text-enmo-navy">Select JEMPA Workspace</h2>
            <p className="text-sm text-slate-500">You hold multiple active roles in JEMPA. Please choose your active workspace:</p>
        </div>

        <div className="grid gap-4">
            {dashboards.map((type) => {
                const isAuthor = type === 'author' || type === 'member';
                const isAE = type === 'associate_editor';
                const isReviewer = type === 'reviewer';

                return (
                    <button
                        key={type}
                        onClick={() => onSelect(type)}
                        className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-enmo-blue hover:shadow-lg transition-all flex items-center justify-between text-left"
                    >
                        <div className="flex items-center gap-5">
                            <div className={`p-4 rounded-xl text-white transition-colors ${isAuthor ? 'bg-enmo-navy group-hover:bg-enmo-blue' :
                                isAE ? 'bg-indigo-700 group-hover:bg-indigo-800' :
                                    'bg-emerald-700 group-hover:bg-emerald-800'
                                }`}>
                                {isAuthor ? <Edit3 size={24} /> : isAE ? <Microscope size={24} /> : <BookOpen size={24} />}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-enmo-navy capitalize group-hover:text-enmo-blue transition-colors">
                                    {type.replace('_', ' ')} Workspace
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {isAuthor ? 'Submit new manuscripts and track peer-review revisions.' :
                                        isAE ? 'Manage reviewer assignments and submit editorial recommendations.' :
                                            'Perform technical evaluations on assigned manuscripts.'}
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="text-slate-300 group-hover:text-enmo-blue group-hover:translate-x-1 transition-all" />
                    </button>
                );
            })}
        </div>
    </div>
);

const JempaPortalPage = () => {
    const { userRole, userName, handleLogout, authToken } = useContext(AuthContext);
    const [summaryStats, setSummaryStats] = useState([]);
    const [isLoadingStats, setIsLoadingStats] = useState(true);
    const [availableDashboards, setAvailableDashboards] = useState([]);
    const [activeView, setActiveView] = useState(null);

    const normalizedRole = (userRole || 'author').toLowerCase().trim();
    const isExecutive = ['admin', 'managing_editor', 'editor_in_chief', 'eic'].includes(normalizedRole);

    useEffect(() => {
        const fetchPortalData = async () => {
            if (!authToken) {
                setIsLoadingStats(false);
                return;
            }
            setIsLoadingStats(true);
            try {
                const [statsRes, userRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/dashboard/stats`, { headers: { Authorization: `Bearer ${authToken}` } }).catch(() => ({ data: { success: false } })),
                    axios.get(`${API_BASE_URL}/members/me`, { headers: { Authorization: `Bearer ${authToken}` } }).catch(() => ({ data: { success: false } }))
                ]);

                if (statsRes.data?.success) {
                    setSummaryStats(statsRes.data.data.stats || []);
                }

                const dbRole = (userRes.data?.data?.role || userRole || 'member').toLowerCase().trim();
                let rolesFromDB = userRes.data?.data?.availableDashboards;

                if (!rolesFromDB || rolesFromDB.length === 0) {
                    if (['admin', 'editor_in_chief', 'managing_editor', 'eic'].includes(dbRole)) {
                        rolesFromDB = ['managing_editor'];
                    } else if (dbRole === 'associate_editor') {
                        rolesFromDB = ['associate_editor'];
                    } else if (dbRole === 'reviewer') {
                        rolesFromDB = ['reviewer', 'author'];
                    } else {
                        rolesFromDB = ['author'];
                    }
                }

                if (['admin', 'editor_in_chief', 'managing_editor', 'eic'].includes(dbRole)) {
                    rolesFromDB = ['managing_editor'];
                    setActiveView('managing_editor');
                } else if (rolesFromDB.length === 1) {
                    setActiveView(rolesFromDB[0]);
                }

                setAvailableDashboards(rolesFromDB);
            } catch (error) {
                console.error('Portal Data Fetch Error:', error);
                setAvailableDashboards(['author']);
                setActiveView('author');
            } finally {
                setIsLoadingStats(false);
            }
        };

        fetchPortalData();
    }, [authToken, userRole, isExecutive]);

    const renderDashboard = () => {
        if (isExecutive) return <ManagingEditorDashboard />;
        if (!activeView && availableDashboards.length > 1) {
            return <DashboardSelector dashboards={availableDashboards} onSelect={setActiveView} />;
        }

        const view = (activeView || userRole || 'author').toLowerCase().trim();
        switch (view) {
            case 'member':
            case 'author': return <AuthorDashboard />;
            case 'reviewer': return <ReviewerDashboard />;
            case 'associate_editor': return <AssociateEditorDashboard />;
            case 'managing_editor':
            case 'editor_in_chief':
            case 'eic':
            case 'admin':
            case 'production_staff':
            case 'production': return <ManagingEditorDashboard />;
            default: return <AuthorDashboard />;
        }
    };

    const getRoleInfo = () => {
        if (isExecutive) return { icon: <Landmark className="h-5 w-5" />, label: 'Editorial Management' };
        const view = (activeView || userRole || 'author').toLowerCase().trim();
        switch (view) {
            case 'author':
            case 'member': return { icon: <Edit3 className="h-5 w-5" />, label: 'Author Workspace' };
            case 'reviewer': return { icon: <BookUser className="h-5 w-5" />, label: 'Reviewer Workspace' };
            case 'associate_editor': return { icon: <Microscope className="h-5 w-5" />, label: 'Associate Editor Workspace' };
            case 'production_staff':
            case 'production': return { icon: <History className="h-5 w-5" />, label: 'Production Workspace' };
            default: return { icon: <User className="h-5 w-5" />, label: 'JEMPA Journal Portal' };
        }
    };

    const roleInfo = getRoleInfo();

    return (
        <div className="bg-slate-50 min-h-screen font-sans pb-12">
            {/* Top Bar Navigation */}
            {/* <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs"> */}
            <header className="bg-white shadow-sm border-b border-slate-200 border-t-4 border-t-enmo-gold z-20 w-full">
                <div className="w-full py-5 px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-enmo-navy text-amber-300 rounded-2xl shadow-sm">
                            {roleInfo.icon}
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-enmo-navy tracking-tight uppercase">
                                {roleInfo.label}
                            </h1>
                            <p className="text-xs text-slate-500 font-medium flex items-center gap-2">
                                Operator: <strong className="text-slate-800">{userName || 'Scholar'}</strong>
                                {!isExecutive && availableDashboards.length > 1 && (
                                    <button
                                        onClick={() => setActiveView(null)}
                                        className="ml-2 inline-flex items-center gap-1 text-enmo-blue hover:underline font-bold"
                                    >
                                        <RefreshCw size={10} /> Switch View
                                    </button>
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-6 bg-slate-50 border border-slate-200 px-6 py-2 rounded-2xl">
                            {isLoadingStats ? (
                                <div className="h-6 w-32 bg-slate-200 animate-pulse rounded" />
                            ) : (
                                summaryStats.map((stat) => (
                                    <HeaderStat key={stat.label} value={stat.value} label={stat.label} />
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">                {renderDashboard()}
            </main>
        </div>
    );
};

export default JempaPortalPage;