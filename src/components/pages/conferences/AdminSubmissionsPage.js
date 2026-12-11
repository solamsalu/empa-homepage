// src/components/pages/conferences/AdminSubmissionsPage.js
import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from '../../../context/AuthContext';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../utils/constants';
import { Download, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import ConfirmModal from '../../common/ConfirmModal';
import LatexRenderer from '../../common/LatexRenderer';

const PAPER_STATUS_OPTIONS = {
    'submitted': 'Submitted',
    'under_review': 'Under Review',
    'accepted_oral': 'Accepted (Oral)',
    'accepted_poster': 'Accepted (Poster)',
    'rejected': 'Rejected',
    'revisions_required': 'Revisions Required'
};

const AdminSubmissionsPage = () => {
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { authToken, userRole } = useContext(AuthContext);

    // Permit both admin and conference_manager
    const role = userRole?.toLowerCase().trim();
    const hasAdminAccess = ['admin', 'conference_manager'].includes(role);

    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmMessage, setConfirmMessage] = useState('');
    const [confirmAction, setConfirmAction] = useState(null);

    const openConfirmModal = (message, action) => {
        setConfirmMessage(message);
        setConfirmAction(() => action);
        setShowConfirmModal(true);
    };

    const handleConfirm = () => {
        if (confirmAction) confirmAction();
        setShowConfirmModal(false);
    };

    const fetchAllPapers = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get(`${API_BASE_URL}/papers`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            setPapers(response.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch papers.');
        } finally {
            setLoading(false);
        }
    }, [authToken]);

    useEffect(() => {
        if (hasAdminAccess) {
            fetchAllPapers();
        } else {
            setError('You do not have permission to view this page.');
            setLoading(false);
        }
    }, [hasAdminAccess, fetchAllPapers]);

    const handleStatusChange = async (paperId, newStatus) => {
        const originalPapers = [...papers];
        setPapers(prevPapers => prevPapers.map(paper =>
            paper.id === paperId ? { ...paper, status: newStatus } : paper
        ));

        try {
            await axios.put(
                `${API_BASE_URL}/papers/${paperId}`,
                { status: newStatus },
                { headers: { 'Authorization': `Bearer ${authToken}` } }
            );
            toast.success(`Paper status updated.`);
        } catch (err) {
            toast.error('Failed to update status. Reverting changes.');
            setPapers(originalPapers);
        }
    };

    const deletePaper = async (paperId) => {
        try {
            await axios.delete(`${API_BASE_URL}/papers/${paperId}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            setPapers(prev => prev.filter(paper => paper.id !== paperId));
            toast.success('Paper deleted successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete paper.');
        }
    };

    const handleDeleteClick = (paper) => {
        openConfirmModal(
            `Are you sure you want to delete the paper "${paper.title}"? This action cannot be undone.`,
            () => deletePaper(paper.id)
        );
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'submitted': return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'under_review': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'revisions_required': return 'bg-orange-100 text-orange-800 border-orange border-orange-300';
            case 'accepted_oral': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
            case 'accepted_poster': return 'bg-teal-100 text-teal-800 border-teal-300';
            case 'rejected': return 'bg-red-100 text-red-800 border-red-300';
            default: return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    if (!hasAdminAccess) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8 font-sans">
                <div className="bg-white rounded-2xl shadow-lg p-10 text-center border border-gray-200 max-w-md w-full">
                    <h1 className="text-3xl font-bold text-red-700 mb-4">Access Denied</h1>
                    <p className="text-gray-600 text-sm">
                        You must be an administrator or conference manager to view this registry.
                    </p>
                    <Link to="/" className="text-blue-600 hover:underline mt-6 inline-block font-semibold text-sm">
                        Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-screen-2xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-slate-200">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">
                    All Scientific Submissions
                </h1>

                {loading && (
                    <div className="text-center py-12 text-slate-500 font-bold text-sm animate-pulse">
                        Loading Submissions Registry...
                    </div>
                )}

                {error && !loading && (
                    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl mb-6 text-sm" role="alert">
                        <strong className="font-bold">Error:</strong>
                        <span className="ml-2">{error}</span>
                    </div>
                )}

                {!loading && !error && papers.length === 0 && (
                    <div className="text-center py-16 text-gray-400 font-semibold text-sm">
                        No paper submissions found in the system.
                    </div>
                )}

                {!loading && !error && papers.length > 0 && (
                    <div className="overflow-x-auto border border-gray-200 rounded-xl">
                        <table className="min-w-full divide-y divide-gray-200 text-xs">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3.5 text-left font-bold text-gray-500 uppercase tracking-wider">Paper Details</th>
                                    <th className="px-6 py-3.5 text-left font-bold text-gray-500 uppercase tracking-wider">Conference</th>
                                    <th className="px-6 py-3.5 text-left font-bold text-gray-500 uppercase tracking-wider">Submitter</th>
                                    <th className="px-6 py-3.5 text-left font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3.5 text-center font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {papers.map((paper) => (
                                    <tr key={paper.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 max-w-sm">
                                            <div className="text-sm font-bold text-gray-900 leading-snug">
                                                <LatexRenderer content={paper.title} />
                                            </div>
                                            <div className="text-gray-500 mt-1 font-medium">
                                                Authors: {paper.authors || paper.authors_list || 'N/A'}
                                            </div>
                                            <div className="text-gray-400 mt-0.5">
                                                Submitted: {paper.submitted_at ? format(new Date(paper.submitted_at), 'MMM dd, yyyy') : 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-700 font-medium">
                                            {paper.conference_title || 'EMPA Annual Conference'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-semibold text-gray-900">{paper.submitter_name || paper.author_name || 'N/A'}</div>
                                            <div className="text-gray-500">{paper.submitter_email || paper.author_email || 'N/A'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <select 
                                                value={paper.status} 
                                                onChange={(e) => handleStatusChange(paper.id, e.target.value)}
                                                className={`py-1.5 px-2.5 border rounded-lg text-xs font-bold outline-none ${getStatusBadgeClass(paper.status)}`}
                                            >
                                                {Object.entries(PAPER_STATUS_OPTIONS).map(([key, value]) => (
                                                    <option key={key} value={key}>{value}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                {(paper.manuscript_file_url || paper.file_path) && (
                                                    <a 
                                                        href={`${STATIC_ASSETS_BASE_URL}${paper.manuscript_file_url || paper.file_path}`} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer" 
                                                        title="Download Manuscript" 
                                                        className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition"
                                                    >
                                                        <Download size={16} />
                                                    </a>
                                                )}
                                                <button 
                                                    onClick={() => handleDeleteClick(paper)} 
                                                    title="Delete Submission" 
                                                    className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <ConfirmModal
                show={showConfirmModal}
                message={confirmMessage}
                onConfirm={handleConfirm}
                onCancel={() => setShowConfirmModal(false)}
            />
        </div>
    );
};

export default AdminSubmissionsPage;