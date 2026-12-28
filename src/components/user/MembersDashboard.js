// // src/components/user/MembersDashboard.js
// import React, { useState, useEffect, useContext, useCallback } from "react";
// import axios from "axios";
// import { Link } from "react-router-dom"; // Added Link
// import { AuthContext } from '../../context/AuthContext';
// import { 
//     Home, Mail, User, Building, Phone, MapPin, 
//     CheckCircle, Clock, XCircle, DollarSign, 
//     GraduationCap, FileText, Award, Shield, ArrowRight 
// } from 'lucide-react';
// import { API_BASE_URL } from "../../utils/constants";

// const MembersDashboard = () => {
//     // Consume authentication state from AuthContext (supports both authToken and token)
//     const { authToken, token: legacyToken, handleLogout, isAuthReady, userRole } = useContext(AuthContext);
//     const token = authToken || legacyToken;

//     const [memberDetails, setMemberDetails] = useState(null);
//     const [error, setError] = useState('');
//     const [loading, setLoading] = useState(true);

//     // --- Function to Fetch Current Member's Details ---
//     const fetchMemberDetails = useCallback(async () => {
//         setLoading(true);
//         setError('');

//         if (!token) {
//             setLoading(false);
//             return;
//         }

//         try {
//             const response = await axios.get(`${API_BASE_URL}/members/me`, {
//                 headers: { Authorization: `Bearer ${token}` },
//             });
//             setMemberDetails(response.data.data);
//         } catch (fetchError) {
//             setError(fetchError.response?.data?.message || "Failed to fetch your membership details.");
//             if (fetchError.response?.status === 401 || fetchError.response?.status === 403) {
//                 handleLogout();
//             }
//         } finally {
//             setLoading(false);
//         }
//     }, [token, handleLogout]);

//     useEffect(() => {
//         if (isAuthReady && token) {
//             fetchMemberDetails();
//         } else if (isAuthReady && !token) {
//             setLoading(false);
//             setError("You are not logged in. Please log in to view your dashboard.");
//         }
//     }, [token, fetchMemberDetails, isAuthReady]);

//     if (!isAuthReady || loading) {
//         return (
//             <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 font-sans">
//                 <div className="flex items-center space-x-3 p-6 rounded-2xl bg-white shadow-lg">
//                     <div className="animate-spin h-7 w-7 border-b-2 border-blue-600 rounded-full" />
//                     <p className="text-lg font-semibold text-blue-700">Loading your dashboard...</p>
//                 </div>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-red-100 font-sans">
//                 <div className="bg-white p-8 rounded-2xl shadow-xl text-center border border-red-300 max-w-md">
//                     <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//                     <p className="text-2xl font-bold text-red-800 mb-2">Error Loading Dashboard</p>
//                     <p className="text-sm text-red-600 mb-6">{error}</p>
//                     <button
//                         onClick={handleLogout}
//                         className="px-6 py-2 bg-red-600 text-white font-semibold rounded-xl shadow-md hover:bg-red-700 transition"
//                     >
//                         Go to Login
//                     </button>
//                 </div>
//             </div>
//         );
//     }

//     if (!memberDetails) return null;

//     const role = (memberDetails.role || userRole || '').toLowerCase();
//     const isManager = ['conference_manager', 'admin'].includes(role);

//     const getApplicationStatusDisplay = (status) => {
//         switch (status) {
//             case 'approved':
//                 return <span className="flex items-center text-green-600 font-medium"><CheckCircle className="w-4 h-4 mr-1" /> Approved</span>;
//             case 'pending':
//                 return <span className="flex items-center text-orange-600 font-medium"><Clock className="w-4 h-4 mr-1" /> Pending</span>;
//             default:
//                 return <span className="flex items-center text-gray-600 font-medium"><XCircle className="w-4 h-4 mr-1" /> N/A</span>;
//         }
//     };

//     const getPaymentStatusDisplay = (status) => {
//         switch (status) {
//             case 'Paid':
//                 return <span className="flex items-center text-green-600 font-medium"><DollarSign className="w-4 h-4 mr-1" /> Paid</span>;
//             case 'Unpaid':
//                 return <span className="flex items-center text-red-600 font-medium"><DollarSign className="w-4 h-4 mr-1" /> Unpaid</span>;
//             default:
//                 return <span className="flex items-center text-gray-600 font-medium"><DollarSign className="w-4 h-4 mr-1" /> N/A</span>;
//         }
//     };

//     return (
//         <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans">
//             <div className="max-w-4xl mx-auto bg-white p-8 sm:p-10 rounded-3xl shadow-2xl border border-gray-200 space-y-8">
                
//                 {/* Header Welcome Banner */}
//                 <div className="text-center border-b pb-6">
//                     <h2 className="text-3xl sm:text-4xl font-extrabold text-blue-900 tracking-tight">
//                         Welcome, {memberDetails.full_name || 'Member'}!
//                     </h2>
//                     <p className="text-gray-500 text-sm mt-1">
//                         EMPA Digital Portal & Personal Dashboard
//                     </p>
//                 </div>

//                 {/* --- 🌟 NEW: ACTIVE WORKSPACES & REVIEWER QUEUE 🌟 --- */}
//                 <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
//                     <div className="mb-4">
//                         <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 block">
//                             Direct Workspaces
//                         </span>
//                         <h3 className="text-lg font-bold text-slate-800">
//                             Your Active Portals
//                         </h3>
//                     </div>

//                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//                         {/* 1. Reviewer Queue (THIS IS WHERE THE REVIEWER ACCESSES ASSIGNED PAPERS) */}
//                         <Link 
//                             to="/conferences/reviewer/dashboard" 
//                             className="p-4 rounded-xl bg-white border-2 border-indigo-200 hover:border-indigo-600 hover:shadow-md transition group flex flex-col justify-between"
//                         >
//                             <div className="flex items-center justify-between mb-3">
//                                 <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition">
//                                     <Shield size={20} />
//                                 </div>
//                                 <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-1 transition text-indigo-600" />
//                             </div>
//                             <div>
//                                 <h4 className="text-sm font-bold text-slate-900">Reviewer Queue</h4>
//                                 <p className="text-[11px] text-slate-500 mt-0.5">Evaluate assigned conference manuscripts</p>
//                             </div>
//                         </Link>

//                         {/* 2. Conference Author Submissions */}
//                         <Link 
//                             to="/conferences/author/dashboard" 
//                             className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-500 hover:shadow-md transition group flex flex-col justify-between"
//                         >
//                             <div className="flex items-center justify-between mb-3">
//                                 <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition">
//                                     <FileText size={20} />
//                                 </div>
//                                 <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-1 transition" />
//                             </div>
//                             <div>
//                                 <h4 className="text-sm font-bold text-slate-900">Author Hub</h4>
//                                 <p className="text-[11px] text-slate-500 mt-0.5">Track your conference papers & camera-ready</p>
//                             </div>
//                         </Link>

//                         {/* 3. JEMPA Journal Portal or Chair Hub */}
//                         {isManager ? (
//                             <Link 
//                                 to="/conferences/manager/dashboard" 
//                                 className="p-4 rounded-xl bg-slate-900 text-white border border-slate-800 hover:bg-blue-600 transition group flex flex-col justify-between"
//                             >
//                                 <div className="flex items-center justify-between mb-3">
//                                     <div className="p-2 bg-white/10 rounded-lg">
//                                         <Award size={20} className="text-amber-400" />
//                                     </div>
//                                     <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-1 transition" />
//                                 </div>
//                                 <div>
//                                     <h4 className="text-sm font-bold text-white">Chair Command Hub</h4>
//                                     <p className="text-[11px] text-slate-300 mt-0.5">Assign reviewers & schedule timetable</p>
//                                 </div>
//                             </Link>
//                         ) : (
//                             <Link 
//                                 to="/jempa-portal" 
//                                 className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition group flex flex-col justify-between"
//                             >
//                                 <div className="flex items-center justify-between mb-3">
//                                     <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition">
//                                         <Award size={20} />
//                                     </div>
//                                     <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-1 transition" />
//                                 </div>
//                                 <div>
//                                     <h4 className="text-sm font-bold text-slate-900">JEMPA Journal</h4>
//                                     <p className="text-[11px] text-slate-500 mt-0.5">Journal publications and reviews</p>
//                                 </div>
//                             </Link>
//                         )}
//                     </div>
//                 </div>

//                 {/* Personal & Membership Information Cards */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                     {/* Basic Information Card */}
//                     <div className="bg-indigo-50/60 p-6 rounded-2xl shadow-sm border border-indigo-100">
//                         <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center">
//                             <User className="w-5 h-5 mr-2 text-indigo-600" /> Personal Details
//                         </h3>
//                         <div className="space-y-3 text-sm text-gray-700">
//                             <p className="flex items-center"><GraduationCap className="w-4 h-4 mr-2 text-indigo-500" /> <span className="font-semibold mr-1">Title:</span> {memberDetails.academic_rank || 'N/A'}</p>
//                             <p className="flex items-center"><Mail className="w-4 h-4 mr-2 text-indigo-500" /> <span className="font-semibold mr-1">Email:</span> {memberDetails.email}</p>
//                             <p className="flex items-center"><User className="w-4 h-4 mr-2 text-indigo-500" /> <span className="font-semibold mr-1">Role:</span> <span className="uppercase font-semibold text-indigo-700">{memberDetails.role?.replace(/_/g, ' ') || 'N/A'}</span></p>
//                             <p className="flex items-center"><Building className="w-4 h-4 mr-2 text-indigo-500" /> <span className="font-semibold mr-1">Institution:</span> {memberDetails.institution || 'N/A'}</p>
//                             <p className="flex items-center"><Phone className="w-4 h-4 mr-2 text-indigo-500" /> <span className="font-semibold mr-1">Phone:</span> {memberDetails.phone_number || 'N/A'}</p>
//                             <p className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-indigo-500" /> <span className="font-semibold mr-1">Address:</span> {memberDetails.address || 'N/A'}</p>
//                         </div>
//                     </div>

//                     {/* Membership Status Card */}
//                     <div className="bg-emerald-50/60 p-6 rounded-2xl shadow-sm border border-emerald-100">
//                         <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center">
//                             <Home className="w-5 h-5 mr-2 text-emerald-600" /> Membership Status
//                         </h3>
//                         <div className="space-y-3 text-sm text-gray-700">
//                             <p>
//                                 <span className="font-semibold">Overall Status:</span>{' '}
//                                 <span className={`font-bold ml-1 ${memberDetails.membership_status === 'Active' ? 'text-green-700' : 'text-red-700'}`}>
//                                     {memberDetails.membership_status || 'N/A'}
//                                 </span>
//                             </p>
//                             <p>
//                                 <span className="font-semibold">Application Status:</span>{' '}
//                                 {getApplicationStatusDisplay(memberDetails.membership_application_status)}
//                             </p>
//                             <p>
//                                 <span className="font-semibold">Annual Payment:</span>{' '}
//                                 {getPaymentStatusDisplay(memberDetails.annual_payment_status)}
//                             </p>
//                             {memberDetails.membership_application_status === 'pending' && (
//                                 <p className="text-xs text-orange-700 mt-2 italic bg-orange-50 p-2 rounded-lg border border-orange-200">
//                                     Your membership application is currently pending administrator approval.
//                                 </p>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//             </div>
//         </div>
//     );
// };

// export default MembersDashboard;

// src/components/user/MembersDashboard.js
import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  Home,
  Mail,
  User,
  Building,
  Phone,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
  DollarSign,
  GraduationCap,
  FileText,
  Award,
  Shield,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';

const MembersDashboard = () => {
  const { authToken, token: legacyToken, handleLogout, isAuthReady, userRole } =
    useContext(AuthContext);
  const token = authToken || legacyToken;
  const navigate = useNavigate();

  const [memberDetails, setMemberDetails] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMemberDetails = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      if (!token) {
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        const response = await axios.get(`${API_BASE_URL}/members/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMemberDetails(response.data.data);
      } catch (fetchError) {
        setError(fetchError.response?.data?.message || 'Failed to fetch your membership details.');
        if (fetchError.response?.status === 401 || fetchError.response?.status === 403) {
          handleLogout();
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, handleLogout]
  );

  useEffect(() => {
    if (isAuthReady && token) {
      fetchMemberDetails({ silent: false });
    } else if (isAuthReady && !token) {
      setLoading(false);
      setError('You are not logged in. Please sign in to view your dashboard.');
    }
  }, [token, fetchMemberDetails, isAuthReady]);

  if (!isAuthReady || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc] font-sans p-4">
        <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-mono uppercase tracking-wider text-[#0B2545]">
          <div className="animate-spin h-4 w-4 border-2 border-[#0B2545] border-t-[#C69214] rounded-full" />
          Loading Your Dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8fafc] font-sans p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center border border-slate-200 max-w-md w-full space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
            <XCircle className="w-8 h-8 text-rose-600" />
          </div>
          <h2 className="text-xl font-extrabold text-[#061528]">Unable to Load Dashboard</h2>
          <p className="text-xs text-slate-600 leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={() => {
              handleLogout();
              navigate('/login');
            }}
            className="w-full px-6 py-3 bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-extrabold uppercase tracking-wider rounded-xl shadow-sm transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!memberDetails) return null;

  const role = (memberDetails.role || userRole || '').toLowerCase();
  const isManager = ['conference_manager', 'admin'].includes(role);

  const getApplicationStatusDisplay = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-mono font-bold uppercase">
            <CheckCircle className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[11px] font-mono font-bold uppercase">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-mono font-bold uppercase">
            <XCircle className="w-3.5 h-3.5" /> {status || 'N/A'}
          </span>
        );
    }
  };

  const getPaymentStatusDisplay = (status) => {
    switch (status) {
      case 'Paid':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-mono font-bold uppercase">
            <DollarSign className="w-3.5 h-3.5" /> Paid
          </span>
        );
      case 'Unpaid':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-mono font-bold uppercase">
            <DollarSign className="w-3.5 h-3.5" /> Unpaid
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-mono font-bold uppercase">
            <DollarSign className="w-3.5 h-3.5" /> N/A
          </span>
        );
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen py-8 sm:py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* 1. DARK HERO WELCOME BANNER */}
        <section className="bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#C69214]/20 border border-[#C69214]/40 text-[#F2C94C] text-[10px] font-mono font-bold uppercase tracking-widest">
                EMPA Member Portal
              </span>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                {memberDetails.role?.replace(/_/g, ' ') || 'Member'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome, {memberDetails.full_name || 'Member'}!
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm">
              Manage your academic portals, review assignments, and membership credentials.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchMemberDetails({ silent: true })}
            disabled={refreshing}
            className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white transition disabled:opacity-60 shrink-0"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin text-[#F2C94C]' : 'text-[#F2C94C]'} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Status'}</span>
          </button>
        </section>

        {/* 2. LIGHT SECTION: ACTIVE WORKSPACES & PORTALS */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C69214] block">
                Direct Workspaces
              </span>
              <h3 className="text-lg font-extrabold text-[#061528]">Your Active Portals</h3>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              isManager ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-4`}
          >
            {/* 1. Reviewer Queue */}
            <Link
              to="/conferences/reviewer/dashboard"
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:bg-white hover:border-[#134074] hover:shadow-md transition group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-[#0B2545]/5 text-[#134074] rounded-xl group-hover:bg-[#0B2545] group-hover:text-[#F2C94C] transition">
                  <Shield size={19} />
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-400 group-hover:text-[#134074] group-hover:translate-x-1 transition"
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#061528]">Reviewer Queue</h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Evaluate assigned conference manuscripts
                </p>
              </div>
            </Link>

            {/* 2. Author Hub */}
            <Link
              to="/conferences/author/dashboard"
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:bg-white hover:border-[#134074] hover:shadow-md transition group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-[#0B2545]/5 text-[#134074] rounded-xl group-hover:bg-[#0B2545] group-hover:text-[#F2C94C] transition">
                  <FileText size={19} />
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-400 group-hover:text-[#134074] group-hover:translate-x-1 transition"
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#061528]">Author Hub</h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Track your conference papers &amp; camera-ready
                </p>
              </div>
            </Link>

            {/* 3. JEMPA Journal Portal */}
            <Link
              to="/jempa-portal"
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:bg-white hover:border-[#C69214] hover:shadow-md transition group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-[#C69214]/15 text-[#9a6f0a] rounded-xl group-hover:bg-[#C69214] group-hover:text-[#061528] transition">
                  <Award size={19} />
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-400 group-hover:text-[#C69214] group-hover:translate-x-1 transition"
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#061528]">JEMPA Journal</h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Journal publications and peer reviews
                </p>
              </div>
            </Link>

            {/* 4. Chair Command Hub (for Managers & Admins) */}
            {isManager && (
              <Link
                to="/conferences/manager/dashboard"
                className="p-4 rounded-xl bg-[#061528] text-white border border-[#0B2545] hover:bg-[#134074] transition group flex flex-col justify-between shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 bg-white/10 rounded-xl">
                    <Award size={19} className="text-[#F2C94C]" />
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-[#F2C94C] group-hover:translate-x-1 transition"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Chair Command Hub</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Assign reviewers &amp; schedule timetable
                  </p>
                </div>
              </Link>
            )}
          </div>
        </section>

        {/* 3. LIGHT SECTION: PERSONAL DETAILS & MEMBERSHIP STATUS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information Card */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 border-t-4 border-t-[#134074] space-y-4">
            <h3 className="text-base font-extrabold text-[#061528] flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="w-5 h-5 text-[#134074]" /> Personal Details
            </h3>
            <div className="space-y-3 text-xs sm:text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <GraduationCap className="w-4 h-4 mt-0.5 text-[#134074] shrink-0" />
                <div>
                  <span className="font-semibold text-[#061528]">Title / Rank:</span>{' '}
                  {memberDetails.academic_rank || 'N/A'}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-[#134074] shrink-0" />
                <div className="min-w-0">
                  <span className="font-semibold text-[#061528]">Email:</span>{' '}
                  <span className="font-mono text-xs break-all">{memberDetails.email}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 mt-0.5 text-[#134074] shrink-0" />
                <div>
                  <span className="font-semibold text-[#061528]">System Role:</span>{' '}
                  <span className="uppercase font-mono text-xs font-bold text-[#134074]">
                    {memberDetails.role?.replace(/_/g, ' ') || 'N/A'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Building className="w-4 h-4 mt-0.5 text-[#134074] shrink-0" />
                <div>
                  <span className="font-semibold text-[#061528]">Institution:</span>{' '}
                  {memberDetails.institution || 'N/A'}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 text-[#134074] shrink-0" />
                <div>
                  <span className="font-semibold text-[#061528]">Phone:</span>{' '}
                  <span className="font-mono text-xs">{memberDetails.phone_number || 'N/A'}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-[#134074] shrink-0" />
                <div>
                  <span className="font-semibold text-[#061528]">Address:</span>{' '}
                  {memberDetails.address || 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* Membership Status Card */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 border-t-4 border-t-[#C69214] space-y-4">
            <h3 className="text-base font-extrabold text-[#061528] flex items-center gap-2 border-b border-slate-100 pb-3">
              <Home className="w-5 h-5 text-[#C69214]" /> Membership Status
            </h3>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700">
              {memberDetails.membership_type && (
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100">
                  <span className="font-semibold text-[#061528]">Membership Tier:</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0B2545]/5 border border-[#0B2545]/15 text-[#0B2545] text-[11px] font-mono font-bold uppercase">
                    {memberDetails.membership_type}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="font-semibold text-[#061528]">Overall Status:</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase border ${
                    memberDetails.membership_status === 'Active'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : 'bg-rose-100 text-rose-800 border-rose-200'
                  }`}
                >
                  {memberDetails.membership_status || 'N/A'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="font-semibold text-[#061528]">Application Status:</span>
                {getApplicationStatusDisplay(memberDetails.membership_application_status)}
              </div>

              <div className="flex items-center justify-between gap-2 py-1.5">
                <span className="font-semibold text-[#061528]">Annual Payment:</span>
                {getPaymentStatusDisplay(memberDetails.annual_payment_status)}
              </div>

              {memberDetails.membership_application_status === 'pending' && (
                <div className="text-xs text-amber-900 mt-2 bg-amber-50 p-3.5 rounded-xl border border-amber-200 border-l-4 border-l-[#C69214] leading-relaxed">
                  Your membership application is currently pending administrator approval.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MembersDashboard;