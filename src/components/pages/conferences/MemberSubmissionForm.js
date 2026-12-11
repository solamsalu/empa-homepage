// src/components/pages/conferences/MemberSubmissionForm.js
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../../context/AuthContext';
import { API_BASE_URL } from '../../../utils/constants';
import PrimaryButton from '../../common/PrimaryButton';
import { Send, UploadCloud } from 'lucide-react';
import LatexEditor from '../../common/LatexEditor';
import LatexRenderer from '../../common/LatexRenderer';

const safeParseDate = (dateInput) => {
    if (!dateInput) return null;
    if (dateInput instanceof Date) return dateInput;
    const normalized = typeof dateInput === 'string' ? dateInput.trim().replace(' ', 'T') : dateInput;
    const d = new Date(normalized);
    return isNaN(d.getTime()) ? null : d;
};

const MemberSubmissionForm = () => {
    const { authToken, userName, userEmail } = useContext(AuthContext);

    const [conferences, setConferences] = useState([]);
    const [selectedConferenceId, setSelectedConferenceId] = useState('');
    const [title, setTitle] = useState('');
    const [abstract, setAbstract] = useState('');
    const [authors, setAuthors] = useState(userName || '');
    const [keywords, setKeywords] = useState('');
    const [paperFile, setPaperFile] = useState(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Fetch active conferences using the verified route
    useEffect(() => {
        const fetchActiveConferences = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/submissions/active`);
                const openConfs = response.data.data || [];
                const nowMs = Date.now();

                // Cross-browser timezone-safe filter
                const active = openConfs.filter(c => {
                    if (!c.submission_end_date) return false;
                    const s = safeParseDate(c.submission_start_date);
                    const e = safeParseDate(c.submission_end_date);
                    if (!e) return false;
                    return (nowMs >= (s ? s.getTime() : 0) - 120000) && (nowMs <= e.getTime());
                });

                setConferences(active);
                if (active.length > 0) {
                    setSelectedConferenceId((active[0].conference_id || active[0].id).toString());
                }
            } catch (err) {
                setError('Failed to load open conference submission windows.');
            }
        };
        fetchActiveConferences();
    }, []);

    useEffect(() => { 
        if (userName) {
            setAuthors(prev => prev || userName); 
        }
    }, [userName]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!paperFile) { 
            setError('Please attach the blind PDF manuscript file.'); 
            return; 
        }
        if (!selectedConferenceId) {
            setError('Please select an active conference.');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        const formData = new FormData();
        formData.append('conferenceId', selectedConferenceId);
        formData.append('title', title.trim());
        formData.append('abstract', abstract.trim());
        formData.append('authorsList', authors.trim());
        formData.append('keywords', keywords.trim());
        formData.append('file', paperFile);

        try {
            await axios.post(`${API_BASE_URL}/conference-papers/submit`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${authToken}`
                }
            });
            setSuccess('Your paper has been submitted successfully for double-blind review!');
            setTitle('');
            setAbstract('');
            setKeywords('');
            setPaperFile(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed. Please check your document and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-200 font-sans">
            <h2 className="text-2xl font-bold text-slate-900">New Manuscript Submission</h2>
            <p className="text-slate-500 text-xs sm:text-sm mb-6 mt-1">
                Submitting as <strong>{userName}</strong> ({userEmail}). Your submission will be tracked in your Author Hub.
            </p>

            {success && <div className="p-4 mb-6 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">{success}</div>}
            {error && <div className="p-4 mb-6 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
                <div>
                    <label className="block font-black uppercase text-slate-500 mb-1">Target Conference *</label>
                    <select 
                        value={selectedConferenceId} 
                        onChange={e => setSelectedConferenceId(e.target.value)} 
                        required 
                        className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800 outline-none"
                    >
                        {conferences.length === 0 ? (
                            <option value="" disabled>No submission windows are currently open</option>
                        ) : (
                            conferences.map(c => (
                                <option key={c.conference_id || c.id} value={c.conference_id || c.id}>
                                    {c.title}
                                </option>
                            ))
                        )}
                    </select>
                </div>

                <div>
                    <label className="block font-black uppercase text-slate-500 mb-1">Paper Title (LaTeX Supported) *</label>
                    <LatexEditor
                        value={title}
                        onChange={(val) => setTitle(val)}
                        placeholder="e.g., On the Solvability of Non-Linear Boundary Value Problems"
                        required
                    />
                    {title.trim() && (
                        <div className="mt-2 p-3 bg-slate-50 border rounded-xl">
                            <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Title Preview</span>
                            <div className="text-sm font-bold text-blue-950"><LatexRenderer content={title} /></div>
                        </div>
                    )}
                </div>

                <div>
                    <label className="block font-black uppercase text-slate-500 mb-1">Authors &amp; Affiliations * (comma-separated)</label>
                    <input 
                        type="text" 
                        value={authors} 
                        onChange={(e) => setAuthors(e.target.value)} 
                        placeholder="e.g., Dr. Abebe Kebede (AAU), Dr. Sara Hailu (ASTU)"
                        className="w-full p-2.5 bg-slate-50 border rounded-xl font-medium outline-none" 
                        required 
                    />
                </div>

                <div>
                    <label className="block font-black uppercase text-slate-500 mb-1">Abstract *</label>
                    <LatexEditor
                        value={abstract}
                        onChange={(val) => setAbstract(val)}
                        placeholder="Summarize the core mathematical theorems, methods, and results..."
                        required
                    />
                    {abstract.trim() && (
                        <div className="mt-2 p-3 bg-slate-50 border rounded-xl">
                            <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Abstract Preview</span>
                            <div className="text-xs text-slate-700 leading-relaxed font-serif"><LatexRenderer content={abstract} /></div>
                        </div>
                    )}
                </div>

                <div>
                    <label className="block font-black uppercase text-slate-500 mb-1">Keywords (comma-separated)</label>
                    <input 
                        type="text" 
                        value={keywords} 
                        onChange={(e) => setKeywords(e.target.value)} 
                        placeholder="e.g., Functional Analysis, PDE, Sobolev Spaces"
                        className="w-full p-2.5 bg-slate-50 border rounded-xl font-medium outline-none" 
                    />
                </div>

                <div>
                    <label className="block font-black uppercase text-slate-500 mb-1">Blind Manuscript (PDF, Max 15MB) *</label>
                    <div className="p-4 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <UploadCloud size={24} className="text-blue-600" />
                            <span className="text-xs font-semibold text-slate-700">
                                {paperFile ? paperFile.name : 'Attach Anonymized PDF Draft'}
                            </span>
                        </div>
                        <input 
                            type="file" 
                            accept="application/pdf" 
                            onChange={(e) => setPaperFile(e.target.files[0])} 
                            required 
                            className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:font-bold file:bg-blue-600 file:text-white"
                        />
                    </div>
                </div>

                <div className="pt-2">
                    <PrimaryButton 
                        type="submit" 
                        disabled={isLoading || conferences.length === 0} 
                        className="w-full justify-center py-3"
                    >
                        <Send className="mr-2" size={16} />
                        {isLoading ? 'Transmitting Manuscript...' : 'Submit Paper for Peer Review'}
                    </PrimaryButton>
                </div>
            </form>
        </div>
    );
};

export default MemberSubmissionForm;