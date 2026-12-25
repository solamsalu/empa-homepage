import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BookOpen, Download, Search, FileText, Trash2, Shield, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../../utils/constants';
import AddOlympiadResource from '../AddOlympiadResource';
import usePageMeta from '../hooks/usePageMeta';

const resolveUrl = (url = '') =>
  /^https?:\/\//i.test(url) ? url : `${STATIC_ASSETS_BASE_URL}${url}`;

export default function ResourcesPage() {
  usePageMeta({
    title: 'Preparation Resources & Study Materials',
    description: 'Free past papers, problem sets, and syllabi for the Ethiopian National Mathematics Olympiad.',
  });

  const { user, authToken } = useAuth();
  const isMainAdmin = user?.role === 'super_admin' || user?.role === 'center_admin';

  const [resources, setResources] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/olympiad/resources`);
      const list = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.resources || []);
      setResources(list);
    } catch (_) {
      setNotice('Could not load preparation resources right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      const matchCat = category === 'all' || (r.category || 'past_paper') === category;
      const q = query.trim().toLowerCase();
      const matchText = !q || (r.title || '').toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [resources, category, query]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete resource "${title}"?`)) return;
    try {
      await axios.delete(`${API_BASE_URL}/olympiad/resources/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setNotice(`Deleted "${title}".`);
      fetchResources();
    } catch (_) {
      setNotice('Failed to delete resource.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] pb-16">
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white py-12 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 text-amber-300 border border-amber-300/30 text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" /> Free Student Library
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Olympiad Preparation Resources
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Download official past examination papers, model solutions, syllabi, and training problem sets for free.
            </p>
          </div>

          {/* SUPER ADMIN UPLOAD BUTTON */}
          {isMainAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-enmo-gold text-enmo-navy text-sm font-extrabold shadow-xl hover:brightness-105 transition"
            >
              <PlusCircle className="w-5 h-5" /> Upload New Resource
            </button>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-6">
        {notice && <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium">{notice}</div>}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px] max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search past papers, problem sets, syllabi…"
              className="w-full pl-10 pr-3 min-h-[44px] rounded-xl border-slate-300 text-sm focus:border-enmo-blue focus:ring-enmo-blue"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {[
              ['all', 'All Materials'],
              ['past_paper', 'Past Papers'],
              ['syllabus', 'Syllabus'],
              ['solution', 'Solutions'],
              ['guideline', 'Guidelines'],
            ].map(([cat, label]) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  category === cat
                    ? 'bg-enmo-navy text-white border-enmo-navy shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <div key={i} className="h-44 rounded-2xl bg-slate-200 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 text-lg">No matching resources found</h3>
            <p className="text-sm text-slate-500 mt-1">Try broadening your search or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((r, idx) => (
              <motion.article
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-enmo-blue flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-enmo-navy leading-snug">{r.title}</h3>
                    {r.description && (
                      <div className="text-xs text-slate-600 mt-1.5 line-clamp-3" dangerouslySetInnerHTML={{ __html: r.description }} />
                    )}
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
                    {r.category ? r.category.replace('_', ' ') : 'Free'}
                  </span>
                  <div className="flex items-center gap-2">
                    {isMainAdmin && (
                      <button onClick={() => handleDelete(r.id, r.title)} className="p-2 rounded-lg text-red-600 hover:bg-red-50" aria-label="Delete resource">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <a
                      href={resolveUrl(r.file_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-enmo-blue text-white text-xs font-semibold hover:bg-enmo-blue-hover"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {showAddModal && isMainAdmin && (
        <div className="enmo-modal-backdrop" role="dialog" aria-modal="true" aria-label="Upload Resource">
          <div className="enmo-card max-w-lg w-full space-y-4 shadow-2xl relative">
            <AddOlympiadResource onActionComplete={(m) => { setNotice(m); setShowAddModal(false); fetchResources(); }} />
            <button type="button" onClick={() => setShowAddModal(false)} className="enmo-btn enmo-btn-ghost w-full">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}