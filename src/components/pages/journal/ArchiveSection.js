import React from 'react';
import { Link } from 'react-router-dom';
import JournalCover from '../../common/JournalCover';
import { BookOpen, Book, Download, Trash2, Pencil, Calendar } from 'lucide-react';
import { STATIC_ASSETS_BASE_URL } from '../../../utils/constants';

const ArchiveSection = ({
  isLoading,
  error,
  currentIssue,
  archiveIssues = [],
  isAdminOrEditor,
  onDeleteClick,
  onEditClick,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-12 animate-pulse">
        <div className="h-72 bg-slate-100 rounded-3xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-64 bg-slate-100 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (error) return <p className="text-center text-rose-600 py-10 font-semibold">{error}</p>;

  if (!currentIssue) {
    return (
      <div className="text-center py-16 bg-slate-50 rounded-3xl border border-dashed border-slate-300">
        <Book className="w-12 h-12 mx-auto text-slate-300 mb-2" />
        <h3 className="text-lg font-bold text-enmo-navy">The Journal Archive is Empty</h3>
        <p className="text-sm text-slate-500 mt-1">Check back later for newly published issues.</p>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* CURRENT ISSUE SECTION */}
      <section className="space-y-6">
        <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Latest Volume</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-enmo-navy">Current Issue</h2>
          </div>
          <span className="text-xs text-slate-500 font-semibold enmo-num">
            Vol. {currentIssue.volume_number}, Issue {currentIssue.issue_number} ({currentIssue.year || new Date().getFullYear()})
          </span>
        </div>

        <div className="bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm grid md:grid-cols-12 gap-8 items-center relative group">
          {isAdminOrEditor && (
            <div className="absolute top-4 right-4 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              {onEditClick && (
                <button
                  onClick={() => onEditClick(currentIssue)}
                  className="p-2 bg-enmo-navy text-white rounded-xl shadow hover:bg-enmo-blue transition"
                  title="Edit Edition"
                >
                  <Pencil size={15} />
                </button>
              )}
              <button
                onClick={() => onDeleteClick(currentIssue)}
                className="p-2 bg-rose-600 text-white rounded-xl shadow hover:bg-rose-500 transition"
                title="Delete Edition"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}

          <div className="md:col-span-4 flex justify-center">
            <JournalCover edition={currentIssue} />
          </div>

          <div className="md:col-span-8 space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-enmo-navy/5 text-enmo-navy font-enmo-mono text-xs font-bold">
              Volume {currentIssue.volume_number} &middot; Issue {currentIssue.issue_number}
            </div>

            <h3 className="text-2xl sm:text-3xl font-black text-enmo-navy leading-tight">
              {currentIssue.title}
            </h3>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              {currentIssue.description || 'Explore the complete collection of peer-reviewed mathematical research published in this volume of JEMPA.'}
            </p>

            <div className="pt-2 flex flex-wrap gap-3 justify-center md:justify-start">
              <Link
                to={`/journals/edition/${currentIssue.id}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-enmo-navy text-white text-sm font-bold shadow hover:bg-enmo-blue transition"
              >
                <BookOpen size={16} /> Table of Contents
              </Link>
              {currentIssue.pdf_url && (
                <a
                  href={`${STATIC_ASSETS_BASE_URL}${currentIssue.pdf_url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
                >
                  <Download size={16} /> Complete Issue PDF
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FULL ARCHIVE SHELF */}
      {archiveIssues.length > 0 && (
        <section className="space-y-6">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Historical Volumes</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-enmo-navy">Journal Archive</h2>
            </div>
            <span className="text-xs text-slate-500 font-semibold enmo-num">{archiveIssues.length} Previous Issues</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {archiveIssues.map((edition) => (
              <div
                key={edition.id}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center hover:border-enmo-blue hover:shadow-lg hover:-translate-y-1 transition-all group relative"
              >
                {isAdminOrEditor && (
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    {onEditClick && (
                      <button
                        onClick={() => onEditClick(edition)}
                        className="p-1.5 bg-enmo-navy text-white rounded-lg shadow hover:bg-enmo-blue"
                      >
                        <Pencil size={12} />
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteClick(edition)}
                      className="p-1.5 bg-rose-600 text-white rounded-lg shadow hover:bg-rose-500"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}

                <Link to={`/journals/edition/${edition.id}`} className="block w-full">
                  <div className="flex justify-center mb-3">
                    <JournalCover edition={edition} />
                  </div>
                  <h4 className="text-sm font-bold text-enmo-navy group-hover:text-enmo-blue transition-colors line-clamp-1">
                    {edition.title}
                  </h4>
                  <p className="text-xs text-slate-500 enmo-num mt-0.5">
                    Vol. {edition.volume_number}, Iss. {edition.issue_number}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ArchiveSection;