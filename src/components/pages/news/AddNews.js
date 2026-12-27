
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { API_BASE_URL } from '../../../utils/constants';
import { Trash2, PlusCircle, ChevronDown, Newspaper, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmModal from '../../common/ConfirmModal';
import axios from 'axios';
import AddNews from './AddNews';
import NewsCard, { NewsCardSkeleton } from '../../common/NewsCard';

const NewsList = () => {
  const navigate = useNavigate();
  const { userRole, isAuthReady, authToken } = useContext(AuthContext);
  const isAdmin = userRole === 'admin';

  const [news, setNews] = useState([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemToDelete, setItemToDelete] = useState(null);

  const regularPerPage = 6;

  useEffect(() => {
    const fetchNews = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/news`);
        const data = response.data?.data || [];
        setNews(Array.isArray(data) ? [...data].sort((a, b) => new Date(b.date) - new Date(a.date)) : []);
      } catch (_) {
        setErrorMessage('Error fetching news. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthReady) fetchNews();
  }, [isAuthReady]);

  const handleDeleteConfirmed = async () => {
    if (!itemToDelete) return;
    try {
      await axios.delete(`${API_BASE_URL}/news/${itemToDelete.news_id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setNews((prev) => prev.filter((item) => item.news_id !== itemToDelete.news_id));
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error deleting news item.');
    } finally {
      setItemToDelete(null);
    }
  };

  const filteredNews = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return news;
    return news.filter(
      (n) =>
        (n.title || '').toLowerCase().includes(q) ||
        (n.content || '').toLowerCase().includes(q) ||
        (n.author || '').toLowerCase().includes(q)
    );
  }, [news, query]);

  const handleViewNewsDetail = (newsId) => navigate(`/news/${newsId}`);

  // Fixed pagination math (no skipped articles!)
  const featuredArticle = !query.trim() && currentPage === 1 && filteredNews.length > 0 ? filteredNews[0] : null;
  const regularPool = !query.trim() && filteredNews.length > 1 ? filteredNews.slice(1) : filteredNews;
  const indexOfLast = currentPage * regularPerPage;
  const indexOfFirst = indexOfLast - regularPerPage;
  const currentRegularNews = regularPool.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.max(1, Math.ceil(regularPool.length / regularPerPage));

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-lg">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Search news articles, interviews, or authors…"
            className="w-full pl-10 pr-3 min-h-[44px] rounded-xl border-slate-300 text-sm focus:border-enmo-blue focus:ring-enmo-blue"
          />
        </div>
        {!isLoading && (
          <span className="text-xs font-semibold text-slate-500 enmo-num">
            {filteredNews.length} article{filteredNews.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-10">
          <NewsCardSkeleton isFeatured />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[0, 1, 2, 3, 4, 5].map((i) => <NewsCardSkeleton key={i} />)}
          </div>
        </div>
      ) : errorMessage ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-center font-medium">
          {errorMessage}
        </div>
      ) : filteredNews.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center space-y-2">
          <Newspaper className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-bold text-enmo-navy">No matching news articles found</p>
          <p className="text-sm text-slate-500">Try a different search keyword.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Featured Story */}
          {featuredArticle && (
            <div className="relative space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-enmo-gold" />
                <h2 className="text-xl font-extrabold text-enmo-navy">Featured Story</h2>
              </div>
              <NewsCard item={featuredArticle} onReadMore={() => handleViewNewsDetail(featuredArticle.news_id)} isFeatured />
              {isAdmin && (
                <button
                  onClick={() => setItemToDelete(featuredArticle)}
                  className="absolute top-14 right-3 p-2 bg-rose-600 hover:bg-rose-500 text-white rounded-full shadow-lg z-10"
                  aria-label="Delete featured news"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          )}

          {/* Regular Articles Grid */}
          {currentRegularNews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {currentRegularNews.map((item) => (
                <div key={item.news_id} className="relative">
                  <NewsCard item={item} onReadMore={() => handleViewNewsDetail(item.news_id)} />
                  {isAdmin && (
                    <button
                      onClick={() => setItemToDelete(item)}
                      className="absolute top-3 right-3 p-2 bg-rose-600 hover:bg-rose-500 text-white rounded-full shadow-lg z-10"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && !isLoading && (
        <div className="flex flex-wrap justify-center items-center pt-4 gap-2">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="min-h-[40px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-enmo-navy hover:bg-slate-50 disabled:opacity-40"
          >
            &larr; Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => paginate(i + 1)}
              className={`min-h-[40px] min-w-[40px] px-3 rounded-xl text-sm font-bold transition ${
                currentPage === i + 1
                  ? 'bg-enmo-navy text-white shadow'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300'
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="min-h-[40px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-enmo-navy hover:bg-slate-50 disabled:opacity-40"
          >
            Next &rarr;
          </button>
        </div>
      )}

      {itemToDelete && (
        <ConfirmModal
          title="Confirm Deletion"
          message={`Are you sure you want to delete "${itemToDelete.title}"?`}
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setItemToDelete(null)}
        />
      )}
    </div>
  );
};

const NewsPage = () => {
  const { userRole, isAuthReady } = useContext(AuthContext);
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [isAddNewsVisible, setIsAddNewsVisible] = useState(false);

  const handleNewsUpdate = () => {
    setUpdateTrigger((prev) => prev + 1);
    setIsAddNewsVisible(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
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
            <Newspaper className="w-3.5 h-3.5" /> Community Dispatches &amp; Press
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">News &amp; Updates</h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            Stay informed about EMPA research releases, leadership announcements, interviews, and nationwide events.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto space-y-8 py-10 px-4 sm:px-6 lg:px-8">
        {isAuthReady && userRole === 'admin' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <button
              onClick={() => setIsAddNewsVisible((v) => !v)}
              className="w-full px-6 py-4 flex justify-between items-center text-left text-lg font-extrabold text-enmo-navy hover:bg-slate-50 transition"
            >
              <span className="inline-flex items-center gap-2.5">
                <PlusCircle className="h-6 w-6 text-enmo-gold" />
                Add New News Article
              </span>
              <ChevronDown className={`h-5 w-5 text-slate-500 transition-transform ${isAddNewsVisible ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {isAddNewsVisible && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-slate-200"
                >
                  <div className="p-6">
                    <AddNews onNewsAdded={handleNewsUpdate} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {isAuthReady ? (
          <NewsList key={updateTrigger} />
        ) : (
          <div className="text-center py-20 text-slate-500 font-semibold">Initializing News Page…</div>
        )}
      </div>
    </div>
  );
};

export default NewsPage;