import React, { useState } from 'react';
import { Copy, Check, Quote, X } from 'lucide-react';
import { toast } from 'react-toastify';

// Helper: Strip all HTML tags and LaTeX markup
const cleanPlainText = (text) => {
  if (!text) return '';
  return text
    .replace(/<[^>]*>?/gm, '')         // Remove HTML tags (<p>, <br>, etc.)
    .replace(/\$[^$]*\$/g, '')         // Remove inline LaTeX math ($...$)
    .replace(/\\[a-zA-Z]+/g, '')       // Remove LaTeX slash commands (\alpha, \nabla, etc.)
    .replace(/[{}]/g, '')              // Remove curly braces
    .replace(/\s+/g, ' ')              // Collapse whitespace
    .trim();
};

const CitationModal = ({ paper, conferenceTitle = "EMPA Annual National Conference on Mathematical Sciences", onClose }) => {
  const [copiedFormat, setCopiedFormat] = useState(null);
  const [activeTab, setActiveTab] = useState('bibtex');

  if (!paper) return null;

  // 1. Clean Title and Extract Clean Title String
  const cleanTitle = cleanPlainText(paper.title) || 'Untitled Research Presentation';
  const paperId = paper.id ? String(paper.id).padStart(4, '0') : '0001';
  const paperRefCode = `CONF-${paperId}`;

  // 2. Resolve Year Dynamically from Conference/Submission Date (No Hardcoding)
  const dateCandidates = [
    paper.conference_start_date,
    paper.start_date,
    paper.scheduled_session_time,
    paper.submitted_at
  ];
  let resolvedYear = new Date().getFullYear();
  for (const d of dateCandidates) {
    if (d && !isNaN(new Date(d).getTime())) {
      resolvedYear = new Date(d).getFullYear();
      break;
    }
  }

  // 3. Format Authors
  // Raw string for human display (APA/MLA)
  const rawAuthors = cleanPlainText(paper.authors_list || paper.authors || 'Author');
  
  // Format for BibTeX: Replace commas with 'and'
  const bibtexAuthors = rawAuthors
    .split(/\s*,\s*|\s*;\s*|\s+and\s+/i)
    .filter(Boolean)
    .join(' and ');

  // 4. Generate Clean Citation Key (e.g. Kebede2026Stability)
  const firstAuthor = (rawAuthors.split(/[\s,]+/)[0] || 'author').replace(/[^a-zA-Z]/g, '').toLowerCase();
  const firstKeyword = (cleanTitle.split(/\s+/)[0] || 'paper').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const citationKey = `${firstAuthor}${resolvedYear}${firstKeyword}`;

  // 5. Clean Conference Title
  const resolvedConfTitle = cleanPlainText(paper.conference_title || conferenceTitle);

  // 6. Verification / Repository URL
  const certId = `EMPA-CERT-${resolvedYear}-${paperId}`;
  const verifyUrl = `https://www.eth-math.org/verify-certificate/${certId}`;

  // -------------------------------------------------------------
  // DYNAMIC CITATION FORMATS (NO HARDCODED PAGES)
  // -------------------------------------------------------------
  const bibtexCitation = `@inproceedings{${citationKey},
  author       = {${bibtexAuthors}},
  title        = {{${cleanTitle}}},
  booktitle    = {Proceedings of the ${resolvedConfTitle}},
  year         = {${resolvedYear}},
  eid          = {${paperRefCode}},
  address      = {Addis Ababa, Ethiopia},
  publisher    = {Ethiopian Mathematics Professionals Association (EMPA)},
  url          = {${verifyUrl}}
}`;

  const apaCitation = `${rawAuthors} (${resolvedYear}). ${cleanTitle}. In Proceedings of the ${resolvedConfTitle} (Art. ${paperRefCode}). Addis Ababa, Ethiopia: EMPA.`;

  const mlaCitation = `${rawAuthors}. "${cleanTitle}." Proceedings of the ${resolvedConfTitle}, EMPA, ${resolvedYear}, art. ${paperRefCode}.`;

  const handleCopy = (text, format) => {
    navigator.clipboard.writeText(text);
    setCopiedFormat(format);
    toast.success(`${format.toUpperCase()} citation copied to clipboard!`);
    setTimeout(() => setCopiedFormat(null), 2500);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-4">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Quote size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Cite this Conference Paper</h3>
              <p className="text-[11px] text-slate-400">Official academic bibliographic entry</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg hover:bg-slate-50 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Paper Reference Summary */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            {paperRefCode} • {resolvedYear}
          </span>
          <p className="text-xs font-bold text-slate-900 leading-snug">
            {cleanTitle}
          </p>
          <p className="text-[11px] text-slate-600">
            <strong>Authors:</strong> {rawAuthors}
          </p>
        </div>

        {/* Format Selector Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          {['bibtex', 'apa', 'mla'].map((fmt) => (
            <button
              key={fmt}
              onClick={() => setActiveTab(fmt)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase transition ${
                activeTab === fmt ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        {/* Dynamic Citation Box */}
        <div className="relative">
          <pre className="p-4 bg-slate-900 text-slate-100 rounded-2xl text-[11px] font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-52 border border-slate-800">
            {activeTab === 'bibtex' && bibtexCitation}
            {activeTab === 'apa' && apaCitation}
            {activeTab === 'mla' && mlaCitation}
          </pre>

          <button
            onClick={() => handleCopy(
              activeTab === 'bibtex' ? bibtexCitation : activeTab === 'apa' ? apaCitation : mlaCitation,
              activeTab
            )}
            className="absolute top-3 right-3 p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 border border-white/20"
            title="Copy to clipboard"
          >
            {copiedFormat === activeTab ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span>{copiedFormat === activeTab ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Footer info */}
        <div className="flex justify-between items-center pt-2 text-[11px] text-slate-400">
          <span>Compatible with LaTeX, Overleaf, Zotero, and Mendeley</span>
          <button 
            onClick={onClose} 
            className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default CitationModal;