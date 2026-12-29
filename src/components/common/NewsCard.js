import React from 'react';
import { CalendarIcon } from './icons/CalendarIcon';
import ImageContainer from './ImageContainer';
import { STATIC_ASSETS_BASE_URL, truncateHTML } from '../../utils/constants';

const NewsCard = ({ item, onReadMore, isFeatured = false }) => {
  if (!item) return null;

  if (isFeatured) {
    return (
      <article
        onClick={() => onReadMore(item.news_id)}
        className="grid md:grid-cols-2 gap-8 items-center bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer overflow-hidden"
      >
        <ImageContainer
          src={item.image_url ? `${STATIC_ASSETS_BASE_URL}${item.image_url}` : null}
          alt={item.title || 'Featured news story'}
          className="aspect-video h-full"
          fallbackText="EMPA News"
        />
        <div className="p-6 sm:p-8">
          <div className="text-xs font-semibold text-slate-500 flex items-center mb-2">
            <CalendarIcon className="w-4 h-4 mr-1.5 text-enmo-blue" />
            <time dateTime={item.date}>
              {new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
          </div>
          <h3 className="text-2xl lg:text-3xl font-extrabold text-enmo-navy group-hover:text-enmo-blue transition-colors">
            {item.title}
          </h3>
          <div
            className="mt-3 text-base text-slate-600 line-clamp-4 prose max-w-none"
            dangerouslySetInnerHTML={{ __html: truncateHTML(item.content, 300) }}
          />
          <div className="mt-6">
            <span className="font-bold text-enmo-gold-text text-sm group-hover:underline">
              Read full story &rarr;
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onReadMore(item.news_id)}
      className="flex flex-col rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden group cursor-pointer bg-white h-full"
    >
      <ImageContainer
        src={item.image_url ? `${STATIC_ASSETS_BASE_URL}${item.image_url}` : null}
        alt={item.image_alt_text || `News image for ${item.title}`}
        fallbackText="EMPA News"
      />
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div className="flex-1">
          <div className="text-xs font-semibold text-slate-500 flex items-center space-x-1.5 mb-2">
            <CalendarIcon className="w-3.5 h-3.5 text-enmo-blue" />
            <time dateTime={item.date}>
              {new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-enmo-navy group-hover:text-enmo-blue transition-colors line-clamp-2">
            {item.title}
          </h3>
          <div
            className="mt-3 text-sm text-slate-600 prose max-w-none line-clamp-3 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: truncateHTML(item.content, 150) }}
          />
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100">
          <span className="text-sm font-bold text-enmo-gold-text group-hover:text-enmo-blue transition-colors">
            Read more &rarr;
          </span>
        </div>
      </div>
    </article>
  );
};

export const NewsCardSkeleton = ({ isFeatured = false }) => {
  if (isFeatured) {
    return (
      <div className="grid md:grid-cols-2 gap-8 items-center bg-white rounded-2xl border border-slate-200 animate-pulse">
        <div className="w-full aspect-video bg-slate-200 rounded-l-2xl" />
        <div className="p-6 sm:p-8 space-y-3">
          <div className="h-4 w-1/3 bg-slate-200 rounded" />
          <div className="h-8 w-full bg-slate-200 rounded" />
          <div className="h-4 w-2/3 bg-slate-200 rounded" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 overflow-hidden animate-pulse bg-white">
      <div className="w-full aspect-video bg-slate-200" />
      <div className="flex-1 p-6 space-y-3">
        <div className="h-4 w-1/3 bg-slate-200 rounded" />
        <div className="h-6 w-full bg-slate-200 rounded" />
        <div className="h-4 w-2/3 bg-slate-200 rounded" />
      </div>
    </div>
  );
};

export default NewsCard;