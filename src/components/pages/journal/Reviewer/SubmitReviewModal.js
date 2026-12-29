// src/components/pages/journal/Reviewer/SubmitReviewModal.js
import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../../../context/AuthContext';
import { API_BASE_URL } from '../../../../utils/constants';
import { X, Send, Lock, Eye, CheckCircle2, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import PrimaryButton from '../../../common/PrimaryButton';
import LatexEditor from '../../../common/LatexEditor';
import LatexRenderer from '../../../common/LatexRenderer';
import { toast } from 'react-toastify';

const SubmitReviewModal = ({ assignment, onClose, onReviewSubmitted }) => {
    const { authToken } = useContext(AuthContext);

    // ✅ FULLY SAFE optional chaining to prevent undefined crashes
    const paperId = assignment?.paper_id || assignment?.paperId || assignment?.id || 'N/A';
    const reviewId = assignment?.review_id || assignment?.id || '';
    const paperTitle = (assignment?.title || assignment?.paper_title || 'Manuscript').replace(/<[^>]+>/g, '').trim();

    // Reviewer Text Fields
    const [recommendation, setRecommendation] = useState('');
    const [commentsForEditor, setCommentsForEditor] = useState('');
    const [commentsForAuthor, setCommentsForAuthor] = useState('');

    // Reviewer Rubric Scores (1-5 scale)
    const [scores, setScores] = useState({
        originality: 3,
        methodology: 3,
        clarity: 3,
        significance: 3
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleScoreChange = (field, value) => {
        setScores(prev => ({ ...prev, [field]: parseInt(value, 10) }));
    };

    const calculateOverallScore = () => {
        const total = scores.originality + scores.methodology + scores.clarity + scores.significance;
        return (total / 4).toFixed(1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!recommendation) {
            toast.warn("Please select a final recommendation.");
            return;
        }

        if (!commentsForAuthor.trim()) {
            toast.warn("Constructive comments for the author are required.");
            return;
        }

        if (!reviewId) {
            toast.error("Review Assignment ID is missing.");
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const payload = {
                recommendation,
                comments_for_editor: commentsForEditor,
                comments_for_author: commentsForAuthor,
                rubric_scores: {
                    ...scores,
                    overall_score: parseFloat(calculateOverallScore())
                }
            };

            await axios.post(
                `${API_BASE_URL}/journal-papers/reviews/${reviewId}`,
                payload,
                { headers: { Authorization: `Bearer ${authToken}` } }
            );
            
            toast.success("Peer review evaluation submitted successfully!");
            if (onReviewSubmitted) onReviewSubmitted();
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to submit review.";
            toast.error(msg);
            setError(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full h-[92vh] flex flex-col overflow-hidden animate-in zoom-in duration-200">
                
                {/* Header */}
                <div className="p-6 border-b flex justify-between items-center bg-slate-50 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-lg">
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Submit Technical Evaluation</h3>
                            <p className="text-xs text-slate-500 font-medium truncate max-w-xl mt-0.5">
                                Manuscript <span className="font-mono font-bold text-slate-800">#ID-{paperId}</span>: {paperTitle}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                        <X size={24} className="text-slate-400" />
                    </button>
                </div>

                <div className="flex-grow overflow-hidden flex flex-col lg:flex-row">
                    
                    {/* LEFT PANEL: Rubric Scoring */}
                    <div className="lg:w-1/3 bg-slate-50 border-r overflow-y-auto p-6 space-y-6">
                        <div>
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                                Evaluation Rubric
                            </h4>
                            <p className="text-[11px] text-slate-500 mb-6 italic leading-relaxed">
                                Rate the manuscript across the following dimensions (1 = Poor, 5 = Excellent). This data helps editors synthesize decisions.
                            </p>

                            <div className="space-y-6">
                                {/* Originality */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700 flex justify-between">
                                        <span>Originality & Novelty</span>
                                        <span className="text-indigo-600 font-black">{scores.originality}/5</span>
                                    </label>
                                    <input 
                                        type="range" min="1" max="5" step="1" 
                                        value={scores.originality} 
                                        onChange={(e) => handleScoreChange('originality', e.target.value)} 
                                        className="w-full accent-indigo-600 cursor-pointer"
                                    />
                                </div>

                                {/* Mathematical Rigor */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700 flex justify-between">
                                        <span>Mathematical Rigor & Proofs</span>
                                        <span className="text-indigo-600 font-black">{scores.methodology}/5</span>
                                    </label>
                                    <input 
                                        type="range" min="1" max="5" step="1" 
                                        value={scores.methodology} 
                                        onChange={(e) => handleScoreChange('methodology', e.target.value)} 
                                        className="w-full accent-indigo-600 cursor-pointer"
                                    />
                                </div>

                                {/* Clarity */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700 flex justify-between">
                                        <span>Clarity of Presentation</span>
                                        <span className="text-indigo-600 font-black">{scores.clarity}/5</span>
                                    </label>
                                    <input 
                                        type="range" min="1" max="5" step="1" 
                                        value={scores.clarity} 
                                        onChange={(e) => handleScoreChange('clarity', e.target.value)} 
                                        className="w-full accent-indigo-600 cursor-pointer"
                                    />
                                </div>

                                {/* Significance */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700 flex justify-between">
                                        <span>Significance to the Field</span>
                                        <span className="text-indigo-600 font-black">{scores.significance}/5</span>
                                    </label>
                                    <input 
                                        type="range" min="1" max="5" step="1" 
                                        value={scores.significance} 
                                        onChange={(e) => handleScoreChange('significance', e.target.value)} 
                                        className="w-full accent-indigo-600 cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Overall Computed Score Display */}
                        <div className="mt-8 p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-sm">
                            <span className="text-xs font-black uppercase text-slate-500">Computed Rating:</span>
                            <span className="text-lg font-black text-indigo-700">{calculateOverallScore()} / 5.0</span>
                        </div>
                    </div>

                    {/* RIGHT PANEL: Written Feedback & Final Verdict */}
                    <form onSubmit={handleSubmit} className="lg:w-2/3 p-8 overflow-y-auto space-y-6 bg-white flex flex-col justify-between">
                        <div className="space-y-6">
                            
                            {error && (
                                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 font-medium">
                                    <AlertCircle size={16} /> <span>{error}</span>
                                </div>
                            )}

                            {/* 1. Final Recommendation */}
                            <div>
                                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2.5">
                                    1. Formal Recommendation *
                                </label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                                    {['Accept', 'Minor Revision', 'Major Revision', 'Reject'].map(opt => (
                                        <button
                                            key={opt}
                                            type="button"
                                            onClick={() => setRecommendation(opt)}
                                            className={`p-3 rounded-xl border-2 font-bold text-xs text-center transition-all flex flex-col items-center justify-center gap-1 ${
                                                recommendation === opt 
                                                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' 
                                                    : 'border-slate-100 text-slate-600 hover:border-slate-300'
                                            }`}
                                        >
                                            <span>{opt}</span>
                                            {recommendation === opt && <CheckCircle2 size={14} className="text-indigo-600 mt-1" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 2. Public Comments to Author */}
                            <div className="space-y-2">
                                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-blue-700">
                                        <Eye size={14} /> 2. Constructive Feedback for Author *
                                    </span>
                                </label>
                                <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:border-indigo-600">
                                    <LatexEditor
                                        value={commentsForAuthor}
                                        onChange={setCommentsForAuthor}
                                        placeholder="Provide detailed, constructive critique (LaTeX formulas supported)..."
                                    />
                                </div>
                                {commentsForAuthor && (
                                    <div className="mt-3 p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-xs text-slate-700">
                                        <span className="text-[9px] font-black uppercase text-blue-600 block mb-1">Author Preview:</span>
                                        <LatexRenderer content={commentsForAuthor} />
                                    </div>
                                )}
                            </div>

                            {/* 3. Confidential Comments to Editor */}
                            <div className="space-y-2">
                                <label className="block text-xs font-black text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                                    <Lock size={14} /> 3. Confidential Note to Editor (Optional)
                                </label>
                                <div className="border border-amber-200 rounded-xl overflow-hidden focus-within:border-amber-500 bg-amber-50/20">
                                    <LatexEditor
                                        value={commentsForEditor}
                                        onChange={setCommentsForEditor}
                                        placeholder="Any private concerns regarding plagiarism, ethics, or overall quality..."
                                    />
                                </div>
                                {commentsForEditor && (
                                    <div className="mt-3 p-3 bg-amber-50 border border-dashed border-amber-200 rounded-xl text-xs text-amber-900">
                                        <span className="text-[9px] font-black uppercase text-amber-700 block mb-1">Confidential Preview:</span>
                                        <LatexRenderer content={commentsForEditor} />
                                    </div>
                                )}
                                <p className="text-[10px] text-slate-400 italic">This note will strictly be visible only to the handling Associate Editor and Managing Editor.</p>
                            </div>

                        </div>

                        {/* Footer */}
                        <div className="pt-4 border-t border-slate-100 flex justify-end items-center gap-3 flex-shrink-0">
                            <button 
                                type="button"
                                onClick={onClose} 
                                className="px-5 py-2.5 font-bold text-xs text-slate-400 hover:text-slate-600 rounded-xl"
                            >
                                Cancel
                            </button>
                            <PrimaryButton
                                type="submit"
                                disabled={isSubmitting || !recommendation || !commentsForAuthor.trim()}
                                className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-xl text-xs uppercase tracking-wider font-black shadow-lg flex items-center gap-2"
                            >
                                {isSubmitting ? (
                                    <><Loader2 size={16} className="animate-spin" /> Transmitting...</>
                                ) : (
                                    <><Send size={15} /> Submit Evaluation</>
                                )}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SubmitReviewModal;