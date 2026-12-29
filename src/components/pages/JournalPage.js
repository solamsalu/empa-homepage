import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Archive, Info, FileText, Send, TrendingUp, Sparkles, BookOpen } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import { AuthContext } from '../../context/AuthContext';
import PrimaryButton from '../common/PrimaryButton';
import ConfirmModal from '../common/ConfirmModal';

import AboutJournalSection from './journal/AboutJournalSection';
import ArchiveSection from './journal/ArchiveSection';
import SubmissionGuidelinesSection from './journal/SubmissionGuidelinesSection';
import TrendingSection from './journal/TrendingSection';

const JournalPage = () => {
  const { userRole, isLoggedIn, authToken } = useContext(AuthContext);
  const isAdminOrEditor = userRole === 'admin' || userRole === 'editor' || userRole === 'managing_editor';
  const navigate = useNavigate();

  const [editions, setEditions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('archive');
  const [itemToDelete, setItemToDelete] = useState(null);
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });

  const contentRef = useRef(null);

  const fetchEditions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/journals`);
      setEditions(response.data.data || []);
    } catch (_) {
      setError('Could not load journal editions.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchEditions(); }, [fetchEditions]);

  const handlePortalClick = () => {
    navigate(isLoggedIn ? '/jempa-portal' : '/submit-journal-paper', {
      state: { message: 'Please log in to access the submission portal.' },
    });
  };

  const handleDeleteConfirmed = async () => {
    if (!itemToDelete) return;
    try {
      await axios.delete(`${API_BASE_URL}/journals/${itemToDelete.id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setEditions((prev) => prev.filter((ed) => ed.id !== itemToDelete.id));
      setActionMessage({ text: 'Edition deleted successfully.', type: 'success' });
    } catch (err) {
      setActionMessage({ text: err.response?.data?.message || 'Failed to delete edition.', type: 'error' });
    } finally {
      setItemToDelete(null);
      setTimeout(() => setActionMessage({ text: '', type: '' }), 5000);
    }
  };

  const currentIssue = editions.length > 0 ? editions[0] : null;
  const archiveIssues = editions.length > 1 ? editions.slice(1) : [];

  const tabs = [
    { id: 'archive', label: 'Current & Archive', icon: Archive },
    { id: 'trending', label: 'Most Popular', icon: TrendingUp },
    { id: 'about', label: 'About JEMPA', icon: Info },
    { id: 'guidelines', label: 'Author Guidelines', icon: FileText },
    { id: 'portal', label: 'Submission Portal', icon: Send },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'about': return <AboutJournalSection onTabChange={setActiveTab} />;
      case 'trending': return <TrendingSection />;
      case 'archive':
        return (
          <ArchiveSection
            isLoading={isLoading}
            error={error}
            currentIssue={currentIssue}
            archiveIssues={archiveIssues}
            isAdminOrEditor={isAdminOrEditor}
            onDeleteClick={setItemToDelete}
          />
        );
      case 'guidelines': return <SubmissionGuidelinesSection />;
      case 'portal':
        return (
          <div className="text-center bg-gradient-to-br from-slate-50 via-white to-blue-50/50 p-12 rounded-3xl border border-slate-200 max-w-3xl mx-auto shadow-sm space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-enmo-navy text-amber-300 flex items-center justify-center mx-auto shadow-md">
              <Send className="w-7 h-7" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-enmo-navy">JEMPA Submission Gateway</h3>
            <p className="text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
              {isLoggedIn
                ? 'Manage active manuscripts, monitor peer-review progress, and access editorial decisions.'
                : 'We welcome high-quality, original mathematical research. Log in or create an account to begin submission.'}
            </p>
            <div className="pt-2">
              <PrimaryButton onClick={handlePortalClick} className="shadow-lg shadow-blue-600/10 px-8 py-3.5 text-sm font-bold">
                {isLoggedIn ? 'Go to Author Dashboard' : 'Sign In to Submit Manuscript'}
              </PrimaryButton>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-16">
      {/* Editorial Header Banner */}
      <section className="relative bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] py-16 sm:py-20 px-4 text-white text-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="max-w-4xl mx-auto z-10 relative space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-amber-300 bg-enmo-gold/20 border border-amber-300/30">
            <BookOpen className="w-3.5 h-3.5" /> Peer-Reviewed Open Access Journal
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
            HISSAB &middot; JEMPA
          </h1>
          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Journal of the Ethiopian Mathematics Professionals Association &mdash; ISSN: 3135-2812
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-8">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2 flex flex-wrap items-center justify-center gap-1.5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === id
                  ? 'bg-enmo-navy text-white shadow-md'
                  : 'text-slate-600 hover:text-enmo-navy hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {actionMessage.text && (
          <div
            className={`p-4 rounded-xl text-sm font-semibold text-center ${
              actionMessage.type === 'success'
                ? 'bg-teal-50 border border-teal-200 text-teal-800'
                : 'bg-rose-50 border border-rose-200 text-rose-700'
            }`}
          >
            {actionMessage.text}
          </div>
        )}

        <div ref={contentRef} className="bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-slate-200">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {itemToDelete && (
        <ConfirmModal
          title="Confirm Deletion"
          message={`Are you sure you want to permanently delete "${itemToDelete.title} - Vol ${itemToDelete.volume_number}, Iss ${itemToDelete.issue_number}"?`}
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setItemToDelete(null)}
          confirmButtonText="Delete"
          confirmButtonVariant="danger"
        />
      )}
    </div>
  );
};

export default JournalPage;