import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Calendar, User, ZoomIn, ZoomOut, RotateCcw, X } from 'lucide-react';
import PrimaryButton from '../../common/PrimaryButton';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../utils/constants';

const NewsDetailPage = () => {
  const { newsId } = useParams();
  const navigate = useNavigate();

  const [newsItem, setNewsItem] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e) => {
      if (e.key === 'Escape') { setLightboxImage(null); setZoomLevel(1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  useEffect(() => {
    setError(null);
    setNewsItem(null);
    setImages([]);

    if (!newsId) {
      setError('No news ID provided.');
      setLoading(false);
      return;
    }

    const fetchNewsDetail = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/news/${newsId}`);
        const data = response.data;
        if (data?.news) {
          setNewsItem(data.news);
          setImages(data.images || []);
        } else {
          throw new Error('News item not found.');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load news details.');
      } finally {
        setLoading(false);
      }
    };

    fetchNewsDetail();
  }, [newsId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-3xl w-full space-y-4 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-3/4" />
          <div className="h-64 bg-slate-200 rounded-2xl" />
          <div className="h-4 bg-slate-200 rounded w-full" />
          <div className="h-4 bg-slate-200 rounded w-5/6" />
        </div>
      </div>
    );
  }

  if (error || !newsItem) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50 p-4 text-center space-y-4">
        <p className="text-xl text-rose-600 font-bold">{error || 'News item not found.'}</p>
        <PrimaryButton onClick={() => navigate('/news')}>
          <span className="inline-flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> Back to News</span>
        </PrimaryButton>
      </div>
    );
  }

  const formattedDate = newsItem.date
    ? new Date(newsItem.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Date unavailable';

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Compact Article Header Banner */}
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white pt-10 pb-20 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <button
            onClick={() => navigate('/news')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All News
          </button>
          <h1 className="font-ethiopic text-3xl sm:text-4xl font-extrabold leading-tight tracking-normal">
            {newsItem.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-300" />
              <time dateTime={newsItem.date}>{formattedDate}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <User className="w-4 h-4 text-amber-300" />
              {newsItem.author || 'EMPA Editorial Team'}
            </span>
          </div>
        </div>
      </section>

      {/* Main Article Card */}
      <article className="max-w-4xl mx-auto px-4 -mt-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-8">
          {images.length > 0 && (
            <section className="space-y-6">
              {images.map((image, index) => {
                const url = `${STATIC_ASSETS_BASE_URL}${image.image_url}`;
                return (
                  <figure key={index} className="space-y-2">
                    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 cursor-zoom-in">
                      <img
                        alt={image.image_alt_text || `News image ${index + 1}`}
                        className="w-full h-auto max-h-[520px] object-cover hover:scale-[1.01] transition-transform duration-300"
                        src={url}
                        loading="lazy"
                        onClick={() => { setLightboxImage(url); setZoomLevel(1); }}
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    </div>
                    {image.comment && (
                      <figcaption className="text-center text-slate-500 text-xs italic">{image.comment}</figcaption>
                    )}
                  </figure>
                );
              })}
            </section>
          )}

          <div className="font-ethiopic prose prose-lg max-w-none text-slate-800 leading-relaxed">
            {newsItem.content ? (
              <div dangerouslySetInnerHTML={{ __html: newsItem.content }} />
            ) : (
              <p className="italic text-slate-500">No content available for this article.</p>
            )}
          </div>

          <div className="pt-6 border-t border-slate-200 flex justify-between items-center">
            <button
              onClick={() => navigate('/news')}
              className="inline-flex items-center gap-2 text-sm font-bold text-enmo-blue hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Back to All News
            </button>
          </div>
        </div>
      </article>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center z-50 p-4"
          onClick={() => { setLightboxImage(null); setZoomLevel(1); }}
          role="dialog"
          aria-modal="true"
          aria-label="Full-size image preview"
        >
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 p-2 rounded-full"
            onClick={() => { setLightboxImage(null); setZoomLevel(1); }}
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="bg-white rounded-2xl p-2 max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overflow-auto max-h-[calc(90vh-76px)]">
              <img
                src={lightboxImage}
                alt="Full-size view"
                className="block max-w-full object-contain transition-transform duration-150 mx-auto"
                style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
              />
            </div>
            <div className="flex justify-center gap-2 p-3 bg-slate-100 rounded-b-xl border-t border-slate-200">
              <button onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-enmo-navy text-white text-xs font-bold">
                <ZoomOut className="w-3.5 h-3.5" /> Zoom Out
              </button>
              <button onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-enmo-navy text-white text-xs font-bold">
                <ZoomIn className="w-3.5 h-3.5" /> Zoom In
              </button>
              <button onClick={() => setZoomLevel(1)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsDetailPage;