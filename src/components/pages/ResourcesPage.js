import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../utils/constants';
import {
  Download, Trash2, PlusCircle, ChevronDown, Search, Lock, X, BookOpen,
  FileText, FileSpreadsheet, Presentation, FolderOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmModal from '../common/ConfirmModal';
import AddResource from './AddResource';
import { toast } from 'react-toastify';

const getFileBadge = (url = '') => {
  const ext = url.split('.').pop().toLowerCase();
  if (ext === 'pdf') return { Icon: FileText, cls: 'bg-rose-50 text-rose-600 border-rose-100', label: 'PDF' };
  if (['doc', 'docx'].includes(ext)) return { Icon: FileText, cls: 'bg-blue-50 text-enmo-blue border-blue-100', label: ext.toUpperCase() };
  if (['xls', 'xlsx', 'csv'].includes(ext)) return { Icon: FileSpreadsheet, cls: 'bg-emerald-50 text-emerald-700 border-emerald-100', label: ext.toUpperCase() };
  if (['ppt', 'pptx'].includes(ext)) return { Icon: Presentation, cls: 'bg-amber-50 text-enmo-gold-text border-amber-200', label: ext.toUpperCase() };
  return { Icon: FolderOpen, cls: 'bg-slate-100 text-slate-600 border-slate-200', label: 'FILE' };
};

const ResourceCard = ({ resource, onDownload, onDelete, isAdmin }) => {
  const { userRole } = useContext(AuthContext);
  const isMemberOrAdmin = userRole === 'admin' || userRole === 'member';
  const isLocked = resource.access_level === 'Members Only' && !isMemberOrAdmin;
  const { Icon, cls, label } = getFileBadge(resource.file_url);

  return (
    <article className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:border-enmo-blue hover:-translate-y-0.5">
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center shrink-0 ${cls}`}>
          <Icon className="w-5 h-5" />
          <span className="text-[9px] font-black leading-none mt-0.5">{label}</span>
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-enmo-navy leading-snug">{resource.title}</h3>
          {resource.description && (
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
              {resource.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
            resource.access_level === 'Free'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-purple-50 text-purple-700 border-purple-200'
          }`}
        >
          {resource.access_level}
        </span>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              onClick={() => onDelete(resource)}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition"
              aria-label={`Delete ${resource.title}`}
            >
              <Trash2 size={17} />
            </button>
          )}
          <button
            onClick={() => onDownload(resource)}
            disabled={isLocked}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-enmo-navy hover:bg-enmo-blue text-white text-xs font-bold rounded-xl shadow-sm disabled:bg-slate-300 disabled:cursor-not-allowed transition"
          >
            {isLocked ? <Lock size={14} /> : <Download size={14} />}
            <span>{isLocked ? 'Members Only' : 'Download'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

const ResourceCardSkeleton = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 animate-pulse">
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 bg-slate-200 rounded-xl" />
      <div className="flex-grow space-y-2">
        <div className="h-5 w-3/4 bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="h-4 w-1/2 bg-slate-100 rounded" />
      </div>
    </div>
    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
      <div className="h-6 w-20 bg-slate-200 rounded-full" />
      <div className="h-9 w-28 bg-slate-200 rounded-xl" />
    </div>
  </div>
);

const ResourcesPage = () => {
  const { userRole, isAuthReady } = useContext(AuthContext);
  const isAdmin = userRole === 'admin';
  const [searchParams, setSearchParams] = useSearchParams();

  const [allResources, setAllResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
  const [activeFilter, setActiveFilter] = useState('All');

  const [itemToDelete, setItemToDelete] = useState(null);
  const [isAddFormVisible, setAddFormVisible] = useState(false);

  useEffect(() => {
    const urlSearch = searchParams.get('search');
    if (urlSearch !== null) setSearchTerm(urlSearch);
  }, [searchParams]);

  useEffect(() => {
    const fetchResources = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/resources`);
        const data = response.data?.data || [];
        setAllResources(Array.isArray(data) ? data : []);
      } catch (_) {
        setError('Failed to load resources. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    if (isAuthReady) fetchResources();
  }, [isAuthReady]);

  useEffect(() => {
    let results = allResources;
    const conferenceParam = searchParams.get('conference');
    const resourceIdParam = searchParams.get('resourceId');

    if (resourceIdParam) {
      results = results.filter((r) => String(r.resource_id) === String(resourceIdParam));
    } else if (
      conferenceParam &&
      results.some((r) => r.conference_id && String(r.conference_id) === String(conferenceParam))
    ) {
      results = results.filter((r) => String(r.conference_id) === String(conferenceParam));
    } else if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      results = results.filter(
        (r) =>
          (r.title && r.title.toLowerCase().includes(q)) ||
          (r.description && r.description.toLowerCase().includes(q))
      );
    }

    if (activeFilter !== 'All') {
      results = results.filter((r) => r.access_level === activeFilter);
    }

    setFilteredResources(results);
  }, [searchTerm, activeFilter, allResources, searchParams]);

  const handleClearConferenceFilter = () => {
    setSearchTerm('');
    setSearchParams({});
  };

  const handleDownload = (resource) => {
    const isMemberOrAdmin = userRole === 'admin' || userRole === 'member';
    if (resource.access_level === 'Members Only' && !isMemberOrAdmin) {
      toast.error('This resource is for members only. Please log in to download.');
      return;
    }
    window.open(`${STATIC_ASSETS_BASE_URL}${resource.file_url}`, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await axios.delete(`${API_BASE_URL}/resources/${itemToDelete.resource_id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setAllResources((prev) => prev.filter((r) => r.resource_id !== itemToDelete.resource_id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete resource.');
    } finally {
      setItemToDelete(null);
    }
  };

  const handleResourceAdded = (newResource) => {
    setAllResources((prev) => [newResource, ...prev]);
    setAddFormVisible(false);
  };

  const isConferenceRedirect = Boolean(
    searchParams.get('conference') || searchParams.get('resourceId')
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((i) => <ResourceCardSkeleton key={i} />)}
        </div>
      );
    }
    if (error) {
      return (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-center font-medium">
          {error}
        </div>
      );
    }
    if (filteredResources.length === 0) {
      return (
        <div className="text-center py-16 px-6 bg-slate-50 border border-dashed border-slate-300 rounded-2xl space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-enmo-navy">No Resources Found</h3>
          <p className="text-sm text-slate-500">
            {searchTerm
              ? `No uploaded resource matched "${searchTerm}".`
              : 'There are no resources matching the current filter.'}
          </p>
          {(searchTerm || isConferenceRedirect) && (
            <button
              onClick={handleClearConferenceFilter}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-enmo-navy text-white text-xs font-bold rounded-xl hover:bg-enmo-blue transition"
            >
              Show All Resources
            </button>
          )}
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <ResourceCard
            key={resource.resource_id}
            resource={resource}
            onDownload={handleDownload}
            onDelete={setItemToDelete}
            isAdmin={isAdmin}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Unified EMPA Navy Hero Banner */}
      <section className="relative bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] py-16 sm:py-20 px-4 text-white text-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="max-w-4xl mx-auto relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-amber-300 bg-enmo-gold/20 border border-amber-300/30">
            <BookOpen className="w-3.5 h-3.5" /> EMPA Digital Library
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Academic Resources</h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            A curated library of conference proceedings, research materials, and professional guides supporting Ethiopia&rsquo;s mathematical community.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto space-y-8 py-10 px-4 sm:px-6 lg:px-8">
        {/* Admin "Add Resource" Accordion */}
        {isAdmin && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <button
              onClick={() => setAddFormVisible((v) => !v)}
              className="w-full px-6 py-4 flex justify-between items-center text-left text-lg font-extrabold text-enmo-navy hover:bg-slate-50 transition"
            >
              <span className="inline-flex items-center gap-2.5">
                <PlusCircle className="h-6 w-6 text-enmo-gold" />
                Add New Resource
              </span>
              <ChevronDown className={`h-5 w-5 text-slate-500 transition-transform duration-300 ${isAddFormVisible ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {isAddFormVisible && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-slate-200"
                >
                  <div className="p-6"><AddResource onResourceAdded={handleResourceAdded} /></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Active Conference Proceedings Redirect Banner */}
        {isConferenceRedirect && searchTerm && (
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-enmo-navy">
              <BookOpen size={18} className="text-enmo-blue shrink-0" />
              <span>
                Showing Conference Proceedings matching <strong>&ldquo;{searchTerm}&rdquo;</strong>
              </span>
            </div>
            <button
              onClick={handleClearConferenceFilter}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-enmo-blue bg-white border border-blue-200 rounded-lg hover:bg-blue-100"
            >
              <X size={14} /> Clear Filter &amp; View All
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search resources by title or description…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 min-h-[44px] border border-slate-300 rounded-xl text-sm focus:ring-enmo-blue focus:border-enmo-blue"
            />
          </div>
          <div className="flex-shrink-0 flex items-center gap-1.5 flex-wrap">
            {['All', 'Free', 'Members Only'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2.5 text-xs font-bold rounded-xl border transition-colors ${
                  activeFilter === filter
                    ? 'bg-enmo-navy text-white border-enmo-navy shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Results Grid */}
        {renderContent()}
      </div>

      {itemToDelete && (
        <ConfirmModal
          show={!!itemToDelete}
          title="Confirm Deletion"
          message={`Are you sure you want to delete "${itemToDelete?.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setItemToDelete(null)}
        />
      )}
    </div>
  );
};

export default ResourcesPage;