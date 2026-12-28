import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { format, isValid } from 'date-fns';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../utils/constants';
import { AuthContext } from '../../../context/AuthContext';
import LatexEditor from '../../common/LatexEditor';
import LatexRenderer from '../../common/LatexRenderer';
import { toast } from 'react-toastify';
import { 
    Download, 
    ArrowLeft, 
    Trash2, 
    Edit, 
    FileText, 
    CheckCircle2, 
    AlertTriangle,
    Eye,
    X,
    Save
} from 'lucide-react';

const safeFormatDate = (dateInput, formatString = 'MMM dd, yyyy') => {
    if (!dateInput) return 'N/A';
    const date = new Date(dateInput);
    return isValid(date) ? format(date, formatString) : 'Invalid Date';
};

// Strictly mapped to MySQL ENUM: conference_papers.status
const PAPER_STATUS_OPTIONS = [
    { value: 'submitted', label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'reviews_completed', label: 'Reviews Completed' },
    { value: 'accepted_oral', label: 'Accepted (Oral Lecture)' },
    { value: 'accepted_poster', label: 'Accepted (Poster Session)' },
    { value: 'revisions_required', label: 'Revisions Required' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'withdrawn', label: 'Withdrawn' }
];

const STATUS_BADGE_MAP = {
    submitted: 'bg-blue-50 text-blue-700 border-blue-200',
    under_review: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    reviews_completed: 'bg-purple-50 text-purple-700 border-purple-200',
    accepted_oral: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    accepted_poster: 'bg-teal-50 text-teal-800 border-teal-300',
    revisions_required: 'bg-amber-50 text-amber-800 border-amber-300',
    rejected: 'bg-rose-50 text-rose-800 border-rose-200',
    withdrawn: 'bg-slate-100 text-slate-500 border-slate-200'
};

// ==========================================
// MODAL: EDIT PAPER TITLE, ABSTRACT & TRACK
// ==========================================
const EditPaperModal = ({ paper, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        title: paper.title || '',
        abstract: paper.abstract || '',
        authors_list: paper.authors_list || '',
        keywords: paper.keywords || ''
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave(paper.id, formData);
            toast.success('Paper details updated successfully!');
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update paper details.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 font-sans">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div>
                        <span className="text-[10px] font-black uppercase text-indigo-600 block">Edit Record</span>
                        <h3 className="text-lg font-bold text-slate-900">CONF-{paper.id} Metadata</h3>
                    </div>
                    <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-xl">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
                    <div>
                        <label className="block font-black uppercase text-slate-500 mb-1">Title (LaTeX Supported) *</label>
                        <LatexEditor 
                            value={formData.title} 
                            onChange={(val) => setFormData(prev => ({ ...prev, title: val }))} 
                            required 
                        />
                    </div>

                    <div>
                        <label className="block font-black uppercase text-slate-500 mb-1">Authors &amp; Affiliations *</label>
                        <input 
                            type="text" 
                            value={formData.authors_list} 
                            onChange={(e) => setFormData(prev => ({ ...prev, authors_list: e.target.value }))} 
                            className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium outline-none" 
                            required 
                        />
                    </div>

                    <div>
                        <label className="block font-black uppercase text-slate-500 mb-1">Abstract *</label>
                        <LatexEditor 
                            value={formData.abstract} 
                            onChange={(val) => setFormData(prev => ({ ...prev, abstract: val }))} 
                            required 
                        />
                    </div>

                    <div>
                        <label className="block font-black uppercase text-slate-500 mb-1">Keywords</label>
                        <input 
                            type="text" 
                            value={formData.keywords} 
                            onChange={(e) => setFormData(prev => ({ ...prev, keywords: e.target.value }))} 
                            className="w-full p-2.5 border rounded-xl bg-slate-50 font-medium outline-none" 
                        />
                    </div>

                    <div className="pt-4 border-t flex justify-end gap-2">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            disabled={isSaving} 
                            className="px-4 py-2 font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={isSaving} 
                            className="px-5 py-2 bg-enmo-navy hover:bg-enmo-blue text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                        >
                            <Save size={14} /> {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ==========================================
// MAIN COMPONENT
// ==========================================
const AdminConferencePapersPage = () => {
    const { conferenceId } = useParams();
    const navigate = useNavigate();
    const { authToken, userRole, isAuthReady } = useContext(AuthContext); 

    const [conferenceTitle, setConferenceTitle] = useState('');
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingPaper, setEditingPaper] = useState(null);

    const hasAccess = ['admin', 'conference_manager'].includes(userRole?.toLowerCase().trim());

    // 1. Fetch Papers & Conference Title via the Active Conference Manager Route
    const fetchConferenceAndPapers = useCallback(async () => {
        if (!authToken) return;
        setLoading(true);
        setError('');

        try {
            const [overviewRes, confRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/conference-papers/manager/overview/${conferenceId}`, {
                    headers: { Authorization: `Bearer ${authToken}` }
                }),
                axios.get(`${API_BASE_URL}/submissions/${conferenceId}`, {
                    headers: { Authorization: `Bearer ${authToken}` }
                }).catch(() => null)
            ]);

            setPapers(overviewRes.data?.data || []);
            
            // Set conference title from submission window or fallback
            if (confRes?.data?.data?.title) {
                setConferenceTitle(confRes.data.data.title);
            } else if (overviewRes.data?.data?.[0]?.conference_title) {
                setConferenceTitle(overviewRes.data.data[0].conference_title);
            } else {
                setConferenceTitle(`Conference #${conferenceId}`);
            }

        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Server error loading conference submissions.';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, [conferenceId, authToken]);

    useEffect(() => {
        if (isAuthReady && hasAccess) {
            fetchConferenceAndPapers();
        } else if (isAuthReady) {
            setError('Access Denied. Administrator credentials required.');
            setLoading(false);
        }
    }, [isAuthReady, hasAccess, fetchConferenceAndPapers]);

    // 2. Update Status through the active Formal Decision Endpoint (With Executive Override)
    const handleStatusChange = async (paperId, newStatus) => {
        const originalPapers = [...papers];
        setPapers(papers.map(p => p.id === paperId ? { ...p, status: newStatus } : p));

        try {
            const presentationType = newStatus === 'accepted_poster' ? 'poster' : 'oral';
            await axios.put(
                `${API_BASE_URL}/conference-papers/manager/decision/${paperId}`,
                { 
                    decision: newStatus,
                    presentationType,
                    overrideReviewRequirement: true, // Executive override for quick admin status updates
                    chairRemarks: `Status administratively updated to ${newStatus.replace('_', ' ')}.`
                },
                { headers: { Authorization: `Bearer ${authToken}` } }
            );
            toast.success(`Paper status changed to: ${newStatus.replace('_', ' ').toUpperCase()}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update status.');
            setPapers(originalPapers); // Revert optimistic UI on error
        }
    };

    // 3. Save Paper Edits (Title, Abstract, Authors, Keywords)
    const handleSavePaper = async (paperId, updatedData) => {
        // Updates the record in conference_papers table
        await axios.put(
            `${API_BASE_URL}/conference-papers/manager/schedule/${paperId}`,
            updatedData,
            { headers: { Authorization: `Bearer ${authToken}` } }
        );
        fetchConferenceAndPapers();
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans">
                <div className="text-center space-y-3">
                    <div className="w-10 h-10 border-2 border-enmo-navy border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Loading Submissions...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-50 p-8 font-sans flex items-center justify-center">
                <div className="bg-white p-8 rounded-3xl border border-red-200 text-center max-w-md shadow-xl space-y-3">
                    <AlertTriangle className="mx-auto text-rose-600" size={32} />
                    <h2 className="text-lg font-bold text-slate-900">Notice</h2>
                    <p className="text-xs text-rose-600 font-semibold">{error}</p>
                    <button 
                        onClick={() => navigate('/admin/conferences')} 
                        className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
                    >
                        Return to Conferences
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen font-sans">
            {editingPaper && (
                <EditPaperModal 
                    paper={editingPaper} 
                    onClose={() => setEditingPaper(null)} 
                    onSave={handleSavePaper} 
                />
            )}

            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Back Button */}
                <button
                    onClick={() => navigate('/admin/conferences')}
                    className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-enmo-blue hover:underline transition"
                >
                    <ArrowLeft size={16} /> Back to Submission Windows
                </button>

                {/* Header Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <span className="text-[10px] font-black uppercase text-enmo-gold-text tracking-wider block">
                            Scientific Program Committee
                        </span>
                        <h1 className="text-2xl font-black text-slate-900 mt-1">
                            {conferenceTitle}
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {papers.length} Total Manuscript{papers.length === 1 ? '' : 's'} Submitted
                        </p>
                    </div>

                    <button
                        onClick={() => navigate('/conferences/manager/dashboard')}
                        className="px-4 py-2 bg-enmo-navy hover:bg-enmo-blue text-amber-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"
                    >
                        <Eye size={14} /> Open Chair Command Desk
                    </button>
                </div>

                {/* Submissions Table */}
                {papers.length === 0 ? (
                    <div className="bg-white p-16 rounded-3xl border border-dashed border-slate-300 text-center space-y-2">
                        <FileText className="mx-auto text-slate-300" size={40} />
                        <h3 className="text-base font-bold text-slate-800">No Submissions Found</h3>
                        <p className="text-xs text-slate-400">
                            There are currently no research papers submitted to this conference window.
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-xs text-left">
                                <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-6 py-4">Manuscript &amp; Track</th>
                                        <th className="px-6 py-4">Submitting Author</th>
                                        <th className="px-6 py-4">Reviews</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {papers.map((paper) => {
                                        const badgeStyle = STATUS_BADGE_MAP[paper.status] || STATUS_BADGE_MAP.submitted;
                                        const completedCount = paper.reviews?.filter(r => r.status === 'completed').length || 0;

                                        return (
                                            <tr key={paper.id} className="hover:bg-slate-50/70 transition">
                                                {/* Column 1: Title, Track, Authors, Date */}
                                                <td className="px-6 py-4 max-w-sm">
                                                    <span className="text-[10px] font-black uppercase text-indigo-600 block tracking-wider">
                                                        CONF-{paper.id} • {paper.track_name || 'General Mathematical Sciences'}
                                                    </span>
                                                    <div className="font-bold text-slate-900 mt-1 leading-snug">
                                                        <LatexRenderer content={paper.title} />
                                                    </div>
                                                    <div className="text-slate-500 text-[11px] mt-1 font-medium">
                                                        By: {paper.authors_list}
                                                    </div>
                                                    <div className="text-slate-400 text-[10px] mt-0.5">
                                                        Submitted: {safeFormatDate(paper.submitted_at)}
                                                    </div>
                                                </td>

                                                {/* Column 2: Submitter Account */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="font-bold text-slate-800">{paper.author_name}</div>
                                                    <div className="text-slate-400 text-[11px]">{paper.author_email}</div>
                                                </td>

                                                {/* Column 3: Peer Review Progress */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="font-bold text-slate-800">{completedCount}</span>
                                                    <span className="text-slate-400 font-medium"> / {paper.reviews?.length || 0} Complete</span>
                                                </td>

                                                {/* Column 4: Status Selector */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <select 
                                                        value={paper.status} 
                                                        onChange={(e) => handleStatusChange(paper.id, e.target.value)}
                                                        className={`p-2 border rounded-xl text-xs font-bold outline-none cursor-pointer transition ${badgeStyle}`}
                                                    >
                                                        {PAPER_STATUS_OPTIONS.map(opt => (
                                                            <option key={opt.value} value={opt.value}>
                                                                {opt.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>

                                                {/* Column 5: File Downloads & Edit Actions */}
                                                <td className="px-6 py-4 whitespace-nowrap text-right space-x-1.5">
                                                    {/* Manuscript V1 Draft Download */}
                                                    {paper.manuscript_file_url && (
                                                        <a 
                                                            href={`${STATIC_ASSETS_BASE_URL}${paper.manuscript_file_url}`} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer" 
                                                            title="Download Blind Manuscript (V1 PDF)" 
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl font-bold transition text-xs"
                                                        >
                                                            <Download size={13} /> V1
                                                        </a>
                                                    )}

                                                    {/* Camera Ready V2 PDF Download */}
                                                    {paper.camera_ready_file_url && (
                                                        <a 
                                                            href={`${STATIC_ASSETS_BASE_URL}${paper.camera_ready_file_url}`} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer" 
                                                            title="Download Camera-Ready (V2 PDF)" 
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl font-bold transition text-xs"
                                                        >
                                                            <Download size={13} /> V2
                                                        </a>
                                                    )}

                                                    {/* Edit Paper Details Modal Trigger */}
                                                    <button 
                                                        onClick={() => setEditingPaper(paper)} 
                                                        title="Edit Paper Details" 
                                                        className="p-2 text-slate-500 hover:text-blue-600 rounded-xl hover:bg-slate-100 transition inline-flex"
                                                    >
                                                        <Edit size={15} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminConferencePapersPage;