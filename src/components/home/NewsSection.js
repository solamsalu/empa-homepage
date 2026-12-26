import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Newspaper, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import PrimaryButton from '../common/PrimaryButton';
import NewsCard, { NewsCardSkeleton } from '../common/NewsCard';

const NewsSection = () => {
  const navigate = useNavigate();

  const [fetchedNews, setFetchedNews] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLatestNews = async () => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const response = await axios.get(`${API_BASE_URL}/news`);
        const data = response.data?.data || response.data;

        const sortedNews = Array.isArray(data)
          ? [...data].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4)
          : [];

        setFetchedNews(sortedNews);
      } catch (error) {
        console.error('Failed to fetch news for homepage:', error.response?.data || error.message);
        setErrorMessage(error.response?.data?.message || 'Error loading latest news. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchLatestNews();
  }, []);

  const handleViewNewsDetail = (newsId) => navigate(`/news/${newsId}`);
  const handleSeeMoreNews = () => navigate('/news');

  // Smart centered layout for 1, 2, 3, or 4 items
  const gridLayoutClass =
    fetchedNews.length === 1
      ? 'grid-cols-1 max-w-xl mx-auto'
      : fetchedNews.length === 2
      ? 'grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto'
      : fetchedNews.length === 3
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2 max-w-6xl mx-auto';

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {[0, 1, 2, 3].map((i) => (
            <NewsCardSkeleton key={i} />
          ))}
        </div>
      );
    }

    if (errorMessage) {
      return (
        <div className="max-w-lg mx-auto p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium text-center">
          {errorMessage}
        </div>
      );
    }

    if (fetchedNews.length === 0) {
      return (
        <div className="max-w-xl mx-auto py-14 px-6 bg-slate-50 rounded-3xl border border-dashed border-slate-300 text-center space-y-2">
          <Newspaper className="w-9 h-9 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-enmo-navy">No News Articles Yet</p>
          <p className="text-xs text-slate-500">Latest community announcements and press releases will appear here.</p>
        </div>
      );
    }

    return (
      <div className={`grid gap-8 items-stretch ${gridLayoutClass}`}>
        {fetchedNews.map((item) => (
          <NewsCard key={item.news_id || item.id} item={item} onReadMore={handleViewNewsDetail} />
        ))}
      </div>
    );
  };

  return (
    <section
      id="news-section"
      className="bg-white py-20 sm:py-24 border-t border-slate-200 font-sans relative overflow-hidden"
    >
      <div className="absolute -top-24 left-0 w-80 h-80 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-0 w-80 h-80 bg-amber-100/30 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Unified Flagship Header (Matches Conferences & Olympiad!) */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
            <Newspaper size={13} className="text-enmo-gold" />
            Community Dispatches &amp; Press
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy tracking-tight">
            Latest News &amp; Updates
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Stay informed about EMPA initiatives, publications, interviews, and nationwide developments.
          </p>
        </div>

        {renderContent()}

        {!errorMessage && (
          <div className="text-center pt-2">
            <PrimaryButton
              onClick={handleSeeMoreNews}
              className="shadow-lg shadow-blue-600/10 px-7 py-3 text-xs sm:text-sm font-bold inline-flex items-center gap-2"
            >
              <span>See All News &amp; Updates</span>
              <ArrowRight size={15} />
            </PrimaryButton>
          </div>
        )}
      </div>
    </section>
  );
};

export default NewsSection;