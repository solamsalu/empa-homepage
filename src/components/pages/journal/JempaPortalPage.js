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