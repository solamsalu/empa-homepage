// import React, { useState, useEffect } from 'react';
// import { useParams, Link } from 'react-router-dom';
// import axios from 'axios';
// import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../utils/constants';
// import JournalCover from '../../common/JournalCover';
// import { Download, BookOpen, User, ArrowLeft, FileText } from 'lucide-react';
// import LatexRenderer from '../../common/LatexRenderer';

// const JournalEditionDetailPage = () => {
//     const { editionId } = useParams();
//     const [edition, setEdition] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);

//     useEffect(() => {
//         const fetchEdition = async () => {
//             try {
//                 const res = await axios.get(`${API_BASE_URL}/journals/editions/${editionId}`);
//                 setEdition(res.data.data);
//             } catch (err) {
//                 setError("Edition not found.");
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchEdition();
//     }, [editionId]);

//     if (loading) return <div className="p-20 text-center">Loading Table of Contents...</div>;
//     if (error) return <div className="p-20 text-center text-red-500">{error}</div>;

//     return (
//         <div className="bg-slate-50 min-h-screen py-12">
//             <div className="max-w-5xl mx-auto px-4">
//                 <Link to="/journals" className="inline-flex items-center gap-2 text-blue-600 mb-8 font-semibold">
//                     <ArrowLeft size={20} /> Back to Archive
//                 </Link>

//                 <div className="grid md:grid-cols-3 gap-12">
//                     <aside className="md:col-span-1">
//                         <JournalCover edition={edition} className="shadow-2xl" />
//                         <div className="mt-6">
//                             <h2 className="text-2xl font-bold">{edition.title}</h2>
//                             <p className="text-slate-500">Vol. {edition.volume_number}, Issue {edition.issue_number}</p>
//                             {edition.pdf_url && (
//                                 <a href={`${STATIC_ASSETS_BASE_URL}${edition.pdf_url}`} className="mt-6 flex items-center justify-center gap-2 bg-blue-600 text-white p-3 rounded-lg font-bold">
//                                     <Download size={20} /> Full Issue PDF
//                                 </a>
//                             )}
//                         </div>
//                     </aside>

//                     <main className="md:col-span-2">
//                         <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
//                             <BookOpen size={24} className="text-blue-900" /> Table of Contents
//                         </h3>
//                         <div className="space-y-4">
//                             {edition.papers?.map((paper, i) => (
//                                 <div key={paper.id} className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
//                                     <span className="text-xs font-bold text-blue-600">ARTICLE #{i+1}</span>
//                                     <h4 className="text-xl font-bold text-slate-800 mt-1">
//                                         <LatexRenderer content={paper.title} />
//                                     </h4>
//                                     <p className="flex items-center gap-2 text-slate-600 mt-2 italic"><User size={16} /> {paper.author_name}</p>
//                                     <div className="mt-4 flex justify-end gap-4">
//                                         <Link to={`/journals/articles/${paper.id}`} className="text-sm font-semibold text-slate-500">Details</Link>
//                                         <a href={`${STATIC_ASSETS_BASE_URL}${paper.production_file_url || paper.pdf_url}`} className="text-sm font-bold text-blue-600 flex items-center gap-1">
//                                             <FileText size={16} /> PDF
//                                         </a>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     </main>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default JournalEditionDetailPage;


import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, STATIC_ASSETS_BASE_URL } from '../../../utils/constants';
import JournalCover from '../../common/JournalCover';
import { Download, BookOpen, User, ArrowLeft, FileText, Calendar } from 'lucide-react';
import LatexRenderer from '../../common/LatexRenderer';

const JournalEditionDetailPage = () => {
  const { editionId } = useParams();
  const [edition, setEdition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEdition = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/journals/editions/${editionId}`);
        setEdition(res.data.data);
      } catch (_) {
        setError('Edition not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchEdition();
  }, [editionId]);

  if (loading) return <div className="p-20 text-center text-slate-500 font-semibold">Loading Table of Contents…</div>;
  if (error || !edition) return <div className="p-20 text-center text-rose-600 font-bold">{error || 'Edition not found.'}</div>;

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <Link
          to="/journals"
          className="inline-flex items-center gap-2 text-xs font-bold text-enmo-blue hover:underline"
        >
          <ArrowLeft size={16} /> Back to Full Archive
        </Link>

        <div className="grid md:grid-cols-12 gap-10 items-start">
          {/* Aside: Issue Cover & Metadata */}
          <aside className="md:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5 sticky top-24">
            <div className="flex justify-center">
              <JournalCover edition={edition} />
            </div>
            <div className="space-y-2 text-center">
              <span className="inline-block px-3 py-1 rounded-lg bg-enmo-navy/5 text-enmo-navy font-enmo-mono text-xs font-bold">
                Volume {edition.volume_number} &middot; Issue {edition.issue_number}
              </span>
              <h2 className="text-xl font-extrabold text-enmo-navy">{edition.title}</h2>
              <p className="text-xs text-slate-500">
                Published {edition.year || new Date().getFullYear()} &middot; {edition.papers?.length || 0} Articles
              </p>
            </div>

            {edition.pdf_url && (
              <a
                href={`${STATIC_ASSETS_BASE_URL}${edition.pdf_url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-enmo-navy text-white py-3 rounded-xl font-bold text-xs hover:bg-enmo-blue transition shadow"
              >
                <Download size={16} /> Download Complete Issue PDF
              </a>
            )}
          </aside>

          {/* Main: Articles List */}
          <main className="md:col-span-8 space-y-4">
            <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
              <h3 className="text-2xl font-extrabold text-enmo-navy flex items-center gap-2">
                <BookOpen size={22} className="text-enmo-blue" /> Table of Contents
              </h3>
              <span className="text-xs text-slate-500 font-semibold enmo-num">{edition.papers?.length || 0} Peer-Reviewed Articles</span>
            </div>

            <div className="space-y-4">
              {edition.papers?.map((paper, i) => (
                <article
                  key={paper.id}
                  className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                    <span className="text-enmo-gold-text">ARTICLE #{i + 1}</span>
                    <span className="capitalize">{paper.article_type || 'Research Paper'}</span>
                  </div>

                  <h4 className="text-lg font-bold text-enmo-navy leading-snug hover:text-enmo-blue transition-colors">
                    <Link to={`/journals/articles/${paper.id}`}>
                      <LatexRenderer content={paper.title} />
                    </Link>
                  </h4>

                  <p className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                    <User size={14} className="text-slate-400" /> {paper.author_name}
                  </p>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <Link to={`/journals/articles/${paper.id}`} className="font-bold text-enmo-blue hover:underline">
                      Abstract &amp; Citation &rarr;
                    </Link>

                    {(paper.production_file_url || paper.pdf_url) && (
                      <a
                        href={`${STATIC_ASSETS_BASE_URL}${paper.production_file_url || paper.pdf_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-enmo-navy font-bold text-xs transition"
                      >
                        <FileText size={14} /> PDF
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default JournalEditionDetailPage;