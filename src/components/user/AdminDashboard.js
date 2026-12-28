// import React, { useState, useEffect, useContext, useCallback, useMemo } from "react";
// import axios from "axios";
// import { AuthContext } from '../../context/AuthContext';
// import { Link } from 'react-router-dom';
// import ConfirmModal from '../common/ConfirmModal'; // Make sure this is used if you need it!
// import {
//     CheckCircle, XCircle, Trash2, Search,
//     Edit, Users, CreditCard, ShieldCheck, Clock,
//     Filter, Download, AlertCircle, GraduationCap, Building2, ChevronLeft, ChevronRight
// } from 'lucide-react';
// import { API_BASE_URL } from "../../utils/constants";
// import { motion, AnimatePresence } from "framer-motion";

// const AdminDashboard = () => {
//     const { authToken: token, userRole, handleLogout, isAuthReady } = useContext(AuthContext);

//     // --- State ---
//     const [members, setMembers] = useState([]);
//     const [error, setError] = useState('');
//     const [success, setSuccess] = useState('');
//     const [loading, setLoading] = useState(true);
//     const [searchTerm, setSearchTerm] = useState('');
//     const [filterRole, setFilterRole] = useState('all');
//     const [page, setPage] = useState(1);

//     const rowsPerPage = 15;

//     const [showConfirmModal, setShowConfirmModal] = useState(false);
//     const [confirmConfig, setConfirmConfig] = useState({ message: '', action: null });

//     // --- Data Fetching ---
//     const fetchData = useCallback(async () => {
//         if (!token) return;
//         setLoading(true);
//         try {
//             const config = { headers: { Authorization: `Bearer ${token}` } };
//             const res = await axios.get(`${API_BASE_URL}/members`, config);
//             setMembers(res.data.data || []);
//         } catch (err) {
//             setError("Database connection failed.");
//         } finally {
//             setLoading(false);
//         }
//     }, [token]);

//     useEffect(() => {
//         if (isAuthReady && token && userRole === 'admin') fetchData();
//     }, [isAuthReady, token, userRole, fetchData]);

//     // --- Stats ---
//     const stats = useMemo(() => ({
//         total: members.length,
//         pending: members.filter(m => m.membership_application_status === 'pending').length,
//         unpaid: members.filter(m => m.annual_payment_status === 'Unpaid').length,
//         active: members.filter(m => m.membership_status === 'Active').length
//     }), [members]);

//     // --- Sorting & Filtering Logic ---
//     const processedMembers = useMemo(() => {
//         // 1. Filter by Search & Role
//         let filtered = members.filter(m => {
//             const term = searchTerm.toLowerCase();
//             const matchesSearch = (m.full_name || '').toLowerCase().includes(term) ||
//                 (m.email || '').toLowerCase().includes(term);
//             const matchesRole = filterRole === 'all' || m.role === filterRole;
//             return matchesSearch && matchesRole;
//         });

//         // 2. Complex Sort: (Approved/Rejected first A-Z) -> (Pending last A-Z)
//         return filtered.sort((a, b) => {
//             if (a.membership_application_status === 'pending' && b.membership_application_status !== 'pending') return 1;
//             if (a.membership_application_status !== 'pending' && b.membership_application_status === 'pending') return -1;
//             return (a.full_name || "").localeCompare(b.full_name || "");
//         });
//     }, [members, searchTerm, filterRole]);

//     // --- Pagination ---
//     const paginatedMembers = processedMembers.slice((page - 1) * rowsPerPage, page * rowsPerPage);
//     const totalPages = Math.ceil(processedMembers.length / rowsPerPage);

//     // --- Action Handlers (Moved OUT of useMemo) ---
//     const handleTogglePayment = async (memberId, currentStatus) => {
//         const newStatus = currentStatus === 'Paid' ? 'Unpaid' : 'Paid';
//         try {
//             const config = { headers: { Authorization: `Bearer ${token}` } };
//             await axios.put(`${API_BASE_URL}/members/${memberId}/toggle-payment`, { annual_payment_status: newStatus }, config);
//             setSuccess(`Payment marked as ${newStatus}`);
//             fetchData();
//         } catch (err) {
//             setError("Failed to update payment status.");
//         }
//     };

//     const handleRoleChange = async (id, newRole) => {
//         try {
//             await axios.patch(`${API_BASE_URL}/members/${id}/role`, { role: newRole }, {
//                 headers: { Authorization: `Bearer ${token}` }
//             });
//             setSuccess("System access updated.");
//             fetchData();
//         } catch (err) { setError("Role update failed."); }
//     };

//     const handleApplication = async (id, action) => {
//         try {
//             await axios.put(`${API_BASE_URL}/members/${id}/${action}`, {}, {
//                 headers: { Authorization: `Bearer ${token}` }
//             });
//             setSuccess(`Application ${action}ed successfully.`);
//             fetchData();
//         } catch (err) { setError("Action failed."); }
//     };

//     const handleDelete = async (id) => {
//         try {
//             await axios.delete(`${API_BASE_URL}/members/${id}`, {
//                 headers: { Authorization: `Bearer ${token}` },
//             });
//             setSuccess("Member permanently removed.");
//             fetchData();
//         } catch (err) {
//             setError(err.response?.data?.message || "Delete failed.");
//         }
//     };

//     const exportToCSV = () => {
//         const headers = ["Name", "Email", "Institution", "Status", "Payment"];
//         const rows = processedMembers.map(m => [m.full_name, m.email, m.institution, m.membership_application_status, m.annual_payment_status]);
//         const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
//         const blob = new Blob([csvContent], { type: 'text/csv' });
//         const link = document.createElement("a");
//         link.href = URL.createObjectURL(blob);
//         link.download = `EMPA_Directory.csv`;
//         link.click();
//     };

//     // --- Early Return for Loading State ---
//     if (!isAuthReady || loading) {
//         return (
//             <div className="min-h-screen flex items-center justify-center bg-slate-50">
//                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
//             </div>
//         );
//     }

//     // --- Main JSX Return ---
//     return (
//         <div className="bg-[#f8fafc] min-h-screen pb-20 pt-40">
//             <header className="fixed top-0 left-0 right-0 z-[100] bg-white border-b border-slate-200 shadow-sm">
//                 <div className="bg-slate-900 px-8 py-2 flex justify-between items-center text-white">
//                     <div className="flex items-center gap-2">
//                         <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
//                         <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">
//                             Ethiopian Mathematics Professionals Association
//                         </span>
//                     </div>
//                     <div className="flex items-center gap-6">
//                         <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
//                             Administrator: <span className="text-blue-400">{userRole}</span>
//                         </div>
//                         <button
//                             onClick={handleLogout}
//                             className="flex items-center gap-1.5 text-[10px] font-black uppercase text-rose-400 hover:text-rose-300 transition-colors"
//                         >
//                             <XCircle size={12} /> Sign Out
//                         </button>
//                     </div>
//                 </div>

//                 <div className="px-8 py-5 flex flex-col md:flex-row justify-between items-center gap-4">
//                     <div className="flex items-center gap-4">
//                         <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
//                             <ShieldCheck className="text-white w-7 h-7" />
//                         </div>
//                         <div>
//                             <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
//                                 DIRECTORY CONTROL
//                             </h1>
//                             <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
//                                 System Master Dashboard
//                             </p>
//                         </div>
//                     </div>

//                     <div className="flex items-center gap-3">
//                         <Link
//                             to="/"
//                             className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
//                         >
//                             View Website
//                         </Link>
//                         <div className="h-6 w-[1px] bg-slate-200"></div>
//                         <button
//                             onClick={exportToCSV}
//                             className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-slate-200 active:scale-95"
//                         >
//                             <Download size={16} /> Export CSV
//                         </button>
//                     </div>
//                 </div>
//             </header>

//             <main className="max-w-7xl mx-auto px-8 space-y-8">
//                 <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
//                     <StatCard icon={<Users />} label="Total Members" value={stats.total} color="blue" />
//                     <StatCard icon={<Clock />} label="Unapproved (Bottom)" value={stats.pending} color="amber" />
//                     <StatCard icon={<CreditCard />} label="Unpaid Dues" value={stats.unpaid} color="red" />
//                     <StatCard icon={<CheckCircle />} label="Active Accounts" value={stats.active} color="green" />
//                 </div>

//                 <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-4 items-center justify-between">
//                     <div className="relative flex-grow max-w-md">
//                         <Search className="absolute left-4 top-3 text-slate-400 w-4 h-4" />
//                         <input type="text" placeholder="Search alphabetically..." className="w-full pl-12 pr-4 py-2.5 bg-slate-50 rounded-xl text-sm outline-none" onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} />
//                     </div>
//                     {/* <select className="bg-slate-50 text-sm font-bold text-slate-600 rounded-xl px-4 py-2.5 outline-none" onChange={(e) => { setFilterRole(e.target.value); setPage(1); }}>
//                         <option value="all">All System Roles</option>
//                         {['admin', 'member', 'managing_editor', 'associate_editor', 'editor_in_chief', 'production_staff'].map(r => (
//                             <option key={r} value={r}>{r.replace('_', ' ').toUpperCase()}</option>
//                         ))}
//                     </select> */}
//                     <select 
//                         className="bg-slate-50 text-sm font-bold text-slate-600 rounded-xl px-4 py-2.5 outline-none" 
//                         onChange={(e) => { setFilterRole(e.target.value); setPage(1); }}
//                     >
//                         <option value="all">All System Roles</option>
//                         {[
//                             'admin', 'member', 'author', 'reviewer', 
//                             'scientific_committee', 'conference_manager', 
//                             'managing_editor', 'associate_editor', 'editor_in_chief', 'production_staff'
//                         ].map(r => (
//                             <option key={r} value={r}>{r.replace(/_/g, ' ').toUpperCase()}</option>
//                         ))}
//                     </select>
//                 </div>

//                 <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
//                     <table className="w-full text-left border-collapse">
//                         <thead>
//                             <tr className="bg-slate-50/50 border-b border-slate-100">
//                                 <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Name & Contact</th>
//                                 <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Organization & Rank</th>
//                                 <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Permissions</th>
//                                 <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">App Status</th>
//                                 <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Annual Payment</th>
//                                 <th className="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
//                             </tr>
//                         </thead>
//                         <tbody className="divide-y divide-slate-50">
//                             {paginatedMembers.map((member) => (
//                                 <tr key={member.id} className={`transition-colors group ${member.membership_application_status === 'pending' ? 'bg-amber-50/30' : 'hover:bg-blue-50/30'}`}>
//                                     <td className="px-6 py-4">
//                                         <div className="text-sm font-bold text-slate-800">{member.full_name}</div>
//                                         <div className="text-[10px] text-slate-400 font-medium">{member.email}</div>
//                                     </td>
//                                     <td className="px-6 py-4">
//                                         <div className="text-xs text-slate-600 font-medium">{member.institution || 'N/A'}</div>
//                                         <div className="text-[10px] text-blue-500 font-bold mt-1 uppercase">{member.academic_rank || 'No Rank'}</div>
//                                     </td>
//                                     {/* <td className="px-6 py-4">
//                                         <select
//                                             value={member.role}
//                                             onChange={(e) => handleRoleChange(member.id, e.target.value)}
//                                             className="text-[10px] font-black uppercase border border-slate-200 rounded px-2 py-1 bg-white"
//                                         >
//                                             {['admin', 'member', 'managing_editor', 'associate_editor', 'editor_in_chief', 'production_staff'].map(role => (
//                                                 <option key={role} value={role}>{role}</option>
//                                             ))}
//                                         </select>
//                                     </td> */}
//                                     <td className="px-6 py-4">
//                                         <select
//                                             value={member.role}
//                                             onChange={(e) => handleRoleChange(member.id, e.target.value)}
//                                             className="text-[10px] font-black uppercase border border-slate-200 rounded px-2 py-1 bg-white"
//                                         >
//                                             {[
//                                                 'admin', 'member', 'author', 'reviewer', 
//                                                 'scientific_committee', 'conference_manager', 
//                                                 'managing_editor', 'associate_editor', 'editor_in_chief', 'production_staff'
//                                             ].map(role => (
//                                                 <option key={role} value={role}>{role.replace(/_/g, ' ')}</option>
//                                             ))}
//                                         </select>
//                                     </td>
//                                     <td className="px-6 py-4">
//                                         <StatusBadge status={member.membership_application_status} />
//                                         <div className="text-[9px] font-black text-slate-400 mt-1 uppercase">
//                                             {member.membership_type}
//                                         </div>
//                                     </td>
//                                     <td className="px-6 py-4">
//                                         <button
//                                             onClick={() => handleTogglePayment(member.id, member.annual_payment_status)}
//                                             className={`flex items-center gap-2 text-[10px] font-black uppercase px-4 py-2 rounded-xl border transition-all active:scale-95 shadow-sm ${member.annual_payment_status === 'Paid'
//                                                 ? 'bg-green-600 text-white border-green-700'
//                                                 : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
//                                                 }`}
//                                         >
//                                             <CreditCard size={12} />
//                                             {member.annual_payment_status}
//                                         </button>
//                                     </td>
//                                     <td className="px-6 py-4 text-right">
//                                         <div className="flex justify-end gap-2">
//                                             {member.membership_application_status === 'pending' && (
//                                                 <button onClick={() => handleApplication(member.id, 'approve')} className="p-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-600 hover:text-white transition-all shadow-sm" title="Approve Member">
//                                                     <CheckCircle size={18} />
//                                                 </button>
//                                             )}
//                                             <button
//                                                 onClick={() => {
//                                                     setConfirmConfig({
//                                                         message: `Permanently delete ${member.full_name}? This cannot be undone.`,
//                                                         action: () => handleDelete(member.id)
//                                                     });
//                                                     setShowConfirmModal(true);
//                                                 }}
//                                                 className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition shadow-sm"
//                                             >
//                                                 <Trash2 size={18} />
//                                             </button>
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>

//                 <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-lg flex items-center justify-between">
//                     <div className="text-sm font-bold text-slate-400">
//                         Page <span className="text-slate-900">{page}</span> of {totalPages || 1}
//                         <span className="ml-4 text-xs font-medium italic">({processedMembers.length} members found)</span>
//                     </div>
//                     <div className="flex items-center gap-4">
//                         <button
//                             disabled={page === 1}
//                             onClick={() => setPage(page - 1)}
//                             className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-white"
//                         >
//                             <ChevronLeft size={18} /> Previous
//                         </button>

//                         <div className="flex gap-1">
//                             {[...Array(totalPages)].map((_, i) => (
//                                 <button
//                                     key={i + 1}
//                                     onClick={() => setPage(i + 1)}
//                                     className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${page === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:bg-slate-50'}`}
//                                 >
//                                     {i + 1}
//                                 </button>
//                             ))}
//                         </div>

//                         <button
//                             disabled={page >= totalPages}
//                             onClick={() => setPage(page + 1)}
//                             className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-30"
//                         >
//                             Next <ChevronRight size={18} />
//                         </button>
//                     </div>
//                 </div>
//             </main>

//             <AnimatePresence>
//                 {(success || error) && (
//                     <motion.div
//                         initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
//                         className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-8 py-4 rounded-2xl shadow-2xl text-white font-bold z-50 flex items-center gap-3 ${success ? 'bg-green-600' : 'bg-red-600'}`}
//                     >
//                         {success ? <CheckCircle /> : <AlertCircle />}
//                         {success || error}
//                     </motion.div>
//                 )}
//             </AnimatePresence>
//             {showConfirmModal && (
//                 <ConfirmModal
//                     message={confirmConfig.message}
//                     onConfirm={() => {
//                         if (confirmConfig.action) confirmConfig.action();
//                         setShowConfirmModal(false);
//                     }}
//                     onCancel={() => setShowConfirmModal(false)}
//                 />
//             )}
//         </div>
//     );
// };

// const StatCard = ({ icon, label, value, color }) => {
//     const colors = { blue: "bg-blue-50 text-blue-600", amber: "bg-amber-50 text-amber-600", red: "bg-red-50 text-red-600", green: "bg-green-50 text-green-600" };
//     return (
//         <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5">
//             <div className={`p-4 rounded-2xl ${colors[color]}`}>{icon}</div>
//             <div>
//                 <p className="text-xs font-black uppercase text-slate-400 mb-1">{label}</p>
//                 <p className="text-2xl font-black text-slate-800 tracking-tight">{value}</p>
//             </div>
//         </div>
//     );
// };

// const StatusBadge = ({ status }) => {
//     const map = { pending: "bg-amber-100 text-amber-700", approved: "bg-green-100 text-green-700", rejected: "bg-red-100 text-red-700" };
//     return <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border border-current ${map[status] || "bg-slate-100"}`}>{status}</span>;
// };

// export default AdminDashboard;



// src/components/pages/AdminDashboard.js
import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import ConfirmModal from '../common/ConfirmModal';
import {
  CheckCircle,
  XCircle,
  Trash2,
  Search,
  Users,
  CreditCard,
  ShieldCheck,
  Clock,
  Download,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
  Mail,
  Building2,
  ExternalLink
} from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import { motion, AnimatePresence } from 'framer-motion';

const SYSTEM_ROLES = [
  'admin',
  'member',
  'author',
  'reviewer',
  'scientific_committee',
  'conference_manager',
  'managing_editor',
  'associate_editor',
  'editor_in_chief',
  'production_staff'
];

const getInitials = (name) => {
  if (!name) return 'EM';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const AdminDashboard = () => {
  const { authToken: token, userRole, handleLogout, isAuthReady } = useContext(AuthContext);

  // --- Data & Feedback State ---
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);

  // --- Filter & Pagination State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [quickFilter, setQuickFilter] = useState('all'); // 'all' | 'pending' | 'unpaid' | 'approved'
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({ message: '', action: null });

  // Auto-dismiss feedback toast after 4 seconds
  useEffect(() => {
    if (!success && !error) return;
    const timer = setTimeout(() => {
      setSuccess('');
      setError('');
    }, 4000);
    return () => clearTimeout(timer);
  }, [success, error]);

  // --- Data Fetching (silent background refresh after initial load) ---
  const fetchData = useCallback(
    async ({ silent = false } = {}) => {
      if (!token) return;
      if (silent) {
        setIsRefreshing(true);
      } else {
        setInitialLoading(true);
      }
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get(`${API_BASE_URL}/members`, config);
        setMembers(res.data.data || []);
      } catch (err) {
        setError('Database connection failed.');
      } finally {
        setInitialLoading(false);
        setIsRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (!isAuthReady) return;
    if (token && userRole === 'admin') {
      fetchData({ silent: false });
    } else {
      setInitialLoading(false);
    }
  }, [isAuthReady, token, userRole, fetchData]);

  // --- KPI Stats ---
  const stats = useMemo(
    () => ({
      total: members.length,
      pending: members.filter((m) => m.membership_application_status === 'pending').length,
      unpaid: members.filter((m) => m.annual_payment_status === 'Unpaid').length,
      active: members.filter((m) => m.membership_status === 'Active').length
    }),
    [members]
  );

  // --- Filtering & Sorting ---
  const processedMembers = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    const filtered = members.filter((m) => {
      const matchesSearch =
        !term ||
        (m.full_name || '').toLowerCase().includes(term) ||
        (m.email || '').toLowerCase().includes(term) ||
        (m.institution || '').toLowerCase().includes(term) ||
        (m.academic_rank || '').toLowerCase().includes(term);

      const matchesRole = filterRole === 'all' || m.role === filterRole;

      const matchesQuick =
        quickFilter === 'all' ||
        (quickFilter === 'pending' && m.membership_application_status === 'pending') ||
        (quickFilter === 'unpaid' && m.annual_payment_status === 'Unpaid') ||
        (quickFilter === 'approved' && m.membership_application_status === 'approved');

      return matchesSearch && matchesRole && matchesQuick;
    });

    // Unapproved (pending) items surface at the TOP for immediate decisioning, then alphabetical A-Z
    return filtered.sort((a, b) => {
      const aPending = a.membership_application_status === 'pending';
      const bPending = b.membership_application_status === 'pending';
      if (aPending && !bPending) return -1;
      if (!aPending && bPending) return 1;
      return (a.full_name || '').localeCompare(b.full_name || '');
    });
  }, [members, searchTerm, filterRole, quickFilter]);

  // --- Pagination ---
  const totalPages = Math.max(1, Math.ceil(processedMembers.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const paginatedMembers = processedMembers.slice(startIdx, startIdx + rowsPerPage);

  const visiblePageNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = new Set([1, totalPages, safePage - 1, safePage, safePage + 1]);
    return Array.from(pages)
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);
  }, [totalPages, safePage]);

  // --- Action Handlers ---
  const handleTogglePayment = async (memberId, currentStatus) => {
    const newStatus = currentStatus === 'Paid' ? 'Unpaid' : 'Paid';
    setError('');
    setSuccess('');
    setBusyId(memberId);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(
        `${API_BASE_URL}/members/${memberId}/toggle-payment`,
        { annual_payment_status: newStatus },
        config
      );
      setSuccess(`Payment marked as ${newStatus}.`);
      await fetchData({ silent: true });
    } catch (err) {
      setError('Failed to update payment status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (id, newRole) => {
    setError('');
    setSuccess('');
    setBusyId(id);
    try {
      await axios.patch(
        `${API_BASE_URL}/members/${id}/role`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('System access updated.');
      await fetchData({ silent: true });
    } catch (err) {
      setError('Role update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleApplication = async (id, action) => {
    setError('');
    setSuccess('');
    setBusyId(id);
    try {
      await axios.put(
        `${API_BASE_URL}/members/${id}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(`Application ${action}ed successfully.`);
      await fetchData({ silent: true });
    } catch (err) {
      setError('Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setSuccess('');
    setBusyId(id);
    try {
      await axios.delete(`${API_BASE_URL}/members/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Member permanently removed.');
      await fetchData({ silent: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const exportToCSV = () => {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Name',
      'Email',
      'Institution',
      'Academic Rank',
      'Membership Type',
      'Role',
      'Application Status',
      'Membership Status',
      'Annual Payment'
    ];
    const rows = processedMembers.map((m) =>
      [
        m.full_name,
        m.email,
        m.institution || '',
        m.academic_rank || '',
        m.membership_type || '',
        m.role,
        m.membership_application_status,
        m.membership_status || '',
        m.annual_payment_status
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EMPA_Directory_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setFilterRole('all');
    setQuickFilter('all');
    setPage(1);
  };

  const hasActiveFilters = Boolean(searchTerm || filterRole !== 'all' || quickFilter !== 'all');

  // --- Initial Loading ---
  if (!isAuthReady || initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-4">
        <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-mono uppercase tracking-wider text-[#0B2545]">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#0B2545] border-t-[#C69214]" />
          Loading Master Directory...
        </div>
      </div>
    );
  }

  // --- Non-Admin Guard ---
  if (!token || userRole !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#061528] text-[#F2C94C] flex items-center justify-center mx-auto">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-xl font-extrabold text-[#061528]">Administrator Access Required</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            You do not have permission to access the EMPA Directory Control panel.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-bold uppercase tracking-wider transition"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-16 font-sans">
      {/* Sticky Command Header (never overlaps content on mobile or desktop) */}
      <header className="sticky top-0 z-[100] bg-white border-b border-slate-200 shadow-xs">
        {/* Top Midnight Navy Utility Strip */}
        <div className="bg-[#061528] px-4 sm:px-6 lg:px-8 py-2 flex justify-between items-center text-white border-b border-[#C69214]/40 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 bg-[#F2C94C] rounded-full shrink-0" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-slate-200 truncate">
              EMPA • National Directory Console
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 hidden sm:inline">
              Role: <span className="text-[#F2C94C]">{userRole}</span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-300 hover:text-rose-200 transition-colors"
            >
              <XCircle size={13} /> Sign Out
            </button>
          </div>
        </div>

        {/* Main Toolbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#0B2545] rounded-xl shadow-sm border border-[#C69214]/30 shrink-0">
              <ShieldCheck className="text-[#F2C94C] w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#061528] tracking-tight leading-none">
                Member Directory Control
              </h1>
              <p className="text-[10px] font-mono text-[#C69214] font-bold uppercase tracking-widest mt-1">
                {stats.total} Registered Records
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition"
            >
              <ExternalLink size={13} className="text-[#134074]" />
              <span>Website</span>
            </Link>
            <button
              type="button"
              onClick={() => fetchData({ silent: true })}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0B2545] transition disabled:opacity-60"
              title="Refresh directory"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-[#C69214]' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={exportToCSV}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#061528] hover:bg-[#134074] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-xs active:scale-95"
            >
              <Download size={14} className="text-[#F2C94C]" />
              <span>Export CSV ({processedMembers.length})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Interactive KPI Filter Cards (2x2 on mobile, 4-across on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            icon={<Users size={18} />}
            label="Total Members"
            value={stats.total}
            tone="navy"
            active={quickFilter === 'all'}
            onClick={() => {
              setQuickFilter('all');
              setPage(1);
            }}
          />
          <StatCard
            icon={<Clock size={18} />}
            label="Pending Approval"
            value={stats.pending}
            tone="gold"
            active={quickFilter === 'pending'}
            onClick={() => {
              setQuickFilter((prev) => (prev === 'pending' ? 'all' : 'pending'));
              setPage(1);
            }}
          />
          <StatCard
            icon={<CreditCard size={18} />}
            label="Unpaid Dues"
            value={stats.unpaid}
            tone="rose"
            active={quickFilter === 'unpaid'}
            onClick={() => {
              setQuickFilter((prev) => (prev === 'unpaid' ? 'all' : 'unpaid'));
              setPage(1);
            }}
          />
          <StatCard
            icon={<CheckCircle size={18} />}
            label="Active Accounts"
            value={stats.active}
            tone="emerald"
            active={quickFilter === 'approved'}
            onClick={() => {
              setQuickFilter((prev) => (prev === 'approved' ? 'all' : 'approved'));
              setPage(1);
            }}
          />
        </div>

        {/* Filter & Search Command Bar */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-grow md:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                value={searchTerm}
                placeholder="Search name, email, institution, or rank..."
                className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-[#134074] focus:bg-white outline-none transition"
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Role Filter + Rows-Per-Page + Reset */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterRole}
                aria-label="Filter by system role"
                className="flex-1 sm:flex-none bg-slate-50 border border-slate-200 text-xs font-bold text-[#0B2545] rounded-xl px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-[#134074]"
                onChange={(e) => {
                  setFilterRole(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All System Roles</option>
                {SYSTEM_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r.replace(/_/g, ' ').toUpperCase()}
                  </option>
                ))}
              </select>

              <select
                value={rowsPerPage}
                aria-label="Rows per page"
                className="bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-[#0B2545] rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#134074]"
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(1);
                }}
              >
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
                <option value={100}>100 / page</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-3 py-2.5 text-xs font-bold text-slate-600 hover:text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Quick Filter Chips + Live Count */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: 'all', label: `All (${stats.total})` },
                { key: 'pending', label: `Pending (${stats.pending})` },
                { key: 'unpaid', label: `Unpaid (${stats.unpaid})` },
                { key: 'approved', label: 'Approved' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setQuickFilter(tab.key);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                    quickFilter === tab.key
                      ? 'bg-[#0B2545] text-[#F2C94C]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-[11px] font-mono text-slate-500 tabular-nums">
              Showing{' '}
              <strong className="text-[#061528]">
                {processedMembers.length === 0 ? 0 : startIdx + 1}–
                {Math.min(startIdx + rowsPerPage, processedMembers.length)}
              </strong>{' '}
              of <strong className="text-[#061528]">{processedMembers.length}</strong>
            </span>
          </div>
        </div>

        {/* Empty State */}
        {paginatedMembers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3 shadow-xs">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="text-base font-bold text-[#061528]">No Members Found</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No records match your current search or filter selection.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-bold hover:bg-[#134074] transition"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* MOBILE & TABLET VIEW (< lg): Clean Card Layout (zero horizontal scroll) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:hidden">
              {paginatedMembers.map((member) => {
                const isBusy = busyId === member.id;
                const isPending = member.membership_application_status === 'pending';

                return (
                  <div
                    key={member.id}
                    className={`bg-white rounded-2xl border p-4 shadow-xs space-y-3.5 transition ${
                      isPending
                        ? 'border-amber-300 bg-amber-50/35'
                        : 'border-slate-200'
                    }`}
                  >
                    {/* Card Header: Avatar + Name + Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#0B2545] text-[#F2C94C] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(member.full_name)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#061528] truncate">
                            {member.full_name}
                          </h3>
                          <a
                            href={`mailto:${member.email}`}
                            className="text-[11px] font-mono text-slate-500 hover:text-[#134074] flex items-center gap-1 truncate"
                          >
                            <Mail size={11} className="shrink-0" />
                            <span className="truncate">{member.email}</span>
                          </a>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <StatusBadge status={member.membership_application_status} />
                        {member.membership_type && (
                          <div className="text-[9px] font-mono font-bold text-slate-400 mt-1 uppercase">
                            {member.membership_type}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Organization & Rank */}
                    <div className="bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-700 font-medium flex items-center gap-1.5 min-w-0 truncate">
                        <Building2 size={13} className="text-slate-400 shrink-0" />
                        <span className="truncate">{member.institution || 'N/A'}</span>
                      </span>
                      <span className="text-[10px] font-mono font-bold text-[#134074] uppercase shrink-0">
                        {member.academic_rank || 'No Rank'}
                      </span>
                    </div>

                    {/* Controls: Role Select + Payment Toggle + Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                      <select
                        value={member.role}
                        disabled={isBusy}
                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                        className="flex-1 min-w-[130px] text-[11px] font-mono font-bold uppercase border border-slate-200 rounded-xl px-2.5 py-2 bg-white text-[#0B2545] outline-none disabled:opacity-50"
                      >
                        {SYSTEM_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTogglePayment(member.id, member.annual_payment_status)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase px-3 py-2 rounded-xl border transition active:scale-95 disabled:opacity-50 ${
                          member.annual_payment_status === 'Paid'
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-white text-rose-700 border-rose-200'
                        }`}
                      >
                        <CreditCard size={12} />
                        {member.annual_payment_status}
                      </button>

                      <div className="flex items-center gap-1.5">
                        {isPending && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleApplication(member.id, 'approve')}
                            className="inline-flex items-center gap-1 px-3 py-2 text-[11px] font-mono font-bold uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-600 hover:text-white transition disabled:opacity-50"
                            title="Approve Member"
                          >
                            <CheckCircle size={14} /> Approve
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setConfirmConfig({
                              message: `Permanently delete ${member.full_name}? This cannot be undone.`,
                              action: () => handleDelete(member.id)
                            });
                            setShowConfirmModal(true);
                          }}
                          className="p-2 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-600 hover:text-white transition disabled:opacity-50"
                          title="Delete Member"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DESKTOP VIEW (>= lg): High-Density 25+ Row International Data Table */}
            <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#061528] text-slate-200 border-b border-slate-200">
                      <th className="px-4 py-3 text-[10px] font-mono font-bold uppercase tracking-widest">
                        Member &amp; Contact
                      </th>
                      <th className="px-4 py-3 text-[10px] font-mono font-bold uppercase tracking-widest">
                        Institution &amp; Rank
                      </th>
                      <th className="px-4 py-3 text-[10px] font-mono font-bold uppercase tracking-widest">
                        System Role
                      </th>
                      <th className="px-4 py-3 text-[10px] font-mono font-bold uppercase tracking-widest">
                        Status
                      </th>
                      <th className="px-4 py-3 text-[10px] font-mono font-bold uppercase tracking-widest">
                        Annual Dues
                      </th>
                      <th className="px-4 py-3 text-[10px] font-mono font-bold uppercase tracking-widest text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedMembers.map((member) => {
                      const isBusy = busyId === member.id;
                      const isPending = member.membership_application_status === 'pending';

                      return (
                        <tr
                          key={member.id}
                          className={`transition-colors ${
                            isPending
                              ? 'bg-amber-50/45 hover:bg-amber-50/80'
                              : 'hover:bg-slate-50/90'
                          }`}
                        >
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-[#0B2545]/10 text-[#0B2545] font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                                {getInitials(member.full_name)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#061528] truncate max-w-[220px]">
                                  {member.full_name}
                                </div>
                                <a
                                  href={`mailto:${member.email}`}
                                  className="text-[11px] font-mono text-slate-500 hover:text-[#134074] truncate block max-w-[220px]"
                                >
                                  {member.email}
                                </a>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="text-xs text-slate-700 font-semibold truncate max-w-[220px]">
                              {member.institution || 'N/A'}
                            </div>
                            <div className="text-[10px] font-mono text-[#134074] font-bold uppercase">
                              {member.academic_rank || 'No Rank'}
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <select
                              value={member.role}
                              disabled={isBusy}
                              onChange={(e) => handleRoleChange(member.id, e.target.value)}
                              className="text-[10px] font-mono font-bold uppercase border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-[#0B2545] focus:ring-2 focus:ring-[#134074] outline-none disabled:opacity-50"
                            >
                              {SYSTEM_ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {role.replace(/_/g, ' ')}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-1.5">
                              <StatusBadge status={member.membership_application_status} />
                              {member.membership_type && (
                                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">
                                  {member.membership_type}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleTogglePayment(member.id, member.annual_payment_status)
                              }
                              className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase px-3 py-1 rounded-lg border transition-all active:scale-95 disabled:opacity-50 ${
                                member.annual_payment_status === 'Paid'
                                  ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                                  : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                              }`}
                            >
                              <CreditCard size={11} />
                              {member.annual_payment_status}
                            </button>
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <div className="flex justify-end items-center gap-1.5">
                              {isPending && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleApplication(member.id, 'approve')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-600 hover:text-white transition disabled:opacity-50"
                                  title="Approve Member"
                                >
                                  <CheckCircle size={13} /> Approve
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setConfirmConfig({
                                    message: `Permanently delete ${member.full_name}? This cannot be undone.`,
                                    action: () => handleDelete(member.id)
                                  });
                                  setShowConfirmModal(true);
                                }}
                                className="p-1.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-lg hover:bg-rose-600 hover:text-white transition disabled:opacity-50"
                                title="Delete Member"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Responsive Pagination Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs font-mono font-bold text-slate-500 tabular-nums">
            Page <span className="text-[#061528]">{safePage}</span> of {totalPages}
            <span className="ml-2 text-slate-400 font-normal">
              ({processedMembers.length} {processedMembers.length === 1 ? 'member' : 'members'})
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl font-bold text-xs transition border border-slate-200 text-[#0B2545] hover:bg-slate-50 disabled:opacity-35"
            >
              <ChevronLeft size={15} /> Prev
            </button>

            <div className="flex items-center gap-1">
              {visiblePageNumbers.map((p, idx) => {
                const prev = visiblePageNumbers[idx - 1];
                const showEllipsis = prev && p - prev > 1;
                return (
                  <React.Fragment key={p}>
                    {showEllipsis && (
                      <span className="px-1 text-xs font-mono text-slate-400">…</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl font-mono font-bold text-xs transition ${
                        safePage === p
                          ? 'bg-[#0B2545] text-[#F2C94C] shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl font-bold text-xs transition bg-[#061528] text-white hover:bg-[#134074] disabled:opacity-35"
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {(success || error) && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className={`fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md px-5 py-3 rounded-2xl shadow-2xl text-white text-xs font-bold z-50 flex items-center justify-between gap-3 ${
              success ? 'bg-emerald-700' : 'bg-rose-700'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {success ? <CheckCircle size={16} className="shrink-0" /> : <AlertCircle size={16} className="shrink-0" />}
              <span className="truncate">{success || error}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSuccess('');
                setError('');
              }}
              className="p-1 rounded-full hover:bg-white/15 transition shrink-0"
              aria-label="Dismiss message"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {showConfirmModal && (
        <ConfirmModal
          message={confirmConfig.message}
          onConfirm={() => {
            if (confirmConfig.action) confirmConfig.action();
            setShowConfirmModal(false);
          }}
          onCancel={() => setShowConfirmModal(false)}
        />
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, tone, active, onClick }) => {
  const tones = {
    navy: 'bg-[#0B2545]/5 text-[#134074] border-[#0B2545]/10',
    gold: 'bg-[#C69214]/10 text-[#9a6f0a] border-[#C69214]/25',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left bg-white p-3.5 sm:p-4 rounded-2xl border transition flex items-center gap-3 sm:gap-4 ${
        active
          ? 'border-[#0B2545] ring-2 ring-[#0B2545]/15 shadow-sm'
          : 'border-slate-200 hover:border-slate-300 shadow-xs'
      }`}
    >
      <div className={`p-2.5 sm:p-3 rounded-xl border shrink-0 ${tones[tone]}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 truncate">
          {label}
        </p>
        <p className="text-xl sm:text-2xl font-mono font-extrabold text-[#061528] tabular-nums tracking-tight">
          {value}
        </p>
      </div>
    </button>
  );
};

const StatusBadge = ({ status }) => {
  const map = {
    pending: 'bg-amber-100 text-amber-800 border-amber-300',
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    rejected: 'bg-rose-100 text-rose-800 border-rose-300'
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase border ${
        map[status] || 'bg-slate-100 text-slate-700 border-slate-300'
      }`}
    >
      {status}
    </span>
  );
};

export default AdminDashboard;