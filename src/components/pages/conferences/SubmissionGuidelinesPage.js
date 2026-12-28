// // src/components/pages/conferences/SubmissionGuidelinesPage.js
// import React from 'react';
// import { Link } from 'react-router-dom';
// import { 
//   FileText, 
//   ShieldCheck, 
//   Layers, 
//   Calendar, 
//   Download, 
//   CheckCircle2, 
//   HelpCircle, 
//   ArrowRight, 
//   Code2, 
//   Scale, 
//   Cpu, 
//   BookOpen, 
//   Clock, 
//   AlertCircle 
// } from 'lucide-react';
// import PrimaryButton from '../../common/PrimaryButton';

// const SubmissionGuidelinesPage = () => {
//     return (
//         <div className="font-sans space-y-12 max-w-6xl mx-auto py-6">
            
//             {/* 1. Header Section */}
//             <div className="text-center max-w-3xl mx-auto space-y-3">
//                 <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200">
//                     <BookOpen size={13} className="text-blue-600" />
//                     EMPA Annual Conference Guidelines
//                 </span>
//                 <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
//                     Conference Paper Submission Guidelines
//                 </h1>
//                 <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
//                     Please carefully review these instructions before submitting your manuscript. Strict compliance ensures an efficient double-blind peer review and seamless indexing in the official conference proceedings.
//                 </p>
//             </div>

//             {/* 2. Quick Standards Snapshot Bar */}
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//                 {[
//                     { label: "Manuscript Format", value: "PDF Only (LaTeX Preferred)", icon: <Code2 size={16} className="text-blue-600" /> },
//                     { label: "Review Protocol", value: "Double-Blind (2 Reviewers)", icon: <ShieldCheck size={16} className="text-emerald-600" /> },
//                     { label: "Page & Size Limit", value: "8–10 Pages (Max 15MB)", icon: <Layers size={16} className="text-indigo-600" /> },
//                     { label: "Proceedings Output", value: "Indexed EMPA Proceedings", icon: <CheckCircle2 size={16} className="text-amber-500" /> }
//                 ].map((item, idx) => (
//                     <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-1">
//                         <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
//                             {item.icon}
//                             <span>{item.label}</span>
//                         </div>
//                         <span className="text-sm font-black text-slate-900">{item.value}</span>
//                     </div>
//                 ))}
//             </div>

//             {/* 3. Core Guidelines Pillars */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
//                 {/* Section 1: Paper Format & Technical Specs */}
//                 <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-blue-300 transition">
//                     <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
//                         <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
//                             <Code2 size={20} />
//                         </div>
//                         <h3>1. Technical Formatting & Length</h3>
//                     </div>
//                     <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-blue-600 shrink-0 mt-0.5" />
//                             <span><strong>Language:</strong> Papers must be prepared exclusively in English with clear mathematical notation.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-blue-600 shrink-0 mt-0.5" />
//                             <span><strong>Document Engine:</strong> Authors are strongly encouraged to use standard <strong className="text-slate-800">LaTeX</strong> (<code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700">amsart</code> or EMPA template). Manuscripts must be compiled into a single PDF.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-blue-600 shrink-0 mt-0.5" />
//                             <span><strong>Length & Limits:</strong> Full papers should range between <strong className="text-slate-800">8 to 10 pages</strong> (including figures, tables, and bibliography). File size must not exceed <strong className="text-slate-800">15MB</strong>.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-blue-600 shrink-0 mt-0.5" />
//                             <span><strong>Page Setup:</strong> Standard A4 format with 1-inch (2.54 cm) margins on all sides and 11pt or 12pt standard typeface.</span>
//                         </li>
//                     </ul>
//                 </div>

//                 {/* Section 2: Strict Double-Blind Anonymization */}
//                 <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-emerald-300 transition">
//                     <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
//                         <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
//                             <ShieldCheck size={20} />
//                         </div>
//                         <h3>2. Double-Blind Anonymization Protocol</h3>
//                     </div>
//                     <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
//                             <span><strong>Version 1 (Initial Blind Draft):</strong> Remove all author names, institutional affiliations, contact emails, and personal headers from the PDF draft.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
//                             <span><strong>Self-Citations:</strong> Reference your own prior publications in the third person (e.g., cite as <em>"In [4], Kebede demonstrated..."</em> rather than <em>"In our previous paper [4]..."</em>).</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
//                             <span><strong>Acknowledgments:</strong> Omit university research grant numbers or funding credits in the review draft. These are added during the final Camera-Ready phase.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
//                             <span><strong>Document Metadata:</strong> Clear author properties from PDF metadata properties before uploading.</span>
//                         </li>
//                     </ul>
//                 </div>

//                 {/* Section 3: Paper Structure & Nomenclature */}
//                 <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-indigo-300 transition">
//                     <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
//                         <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
//                             <Layers size={20} />
//                         </div>
//                         <h3>3. Academic Structure & Classification</h3>
//                     </div>
//                     <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-indigo-600 shrink-0 mt-0.5" />
//                             <span><strong>Title & Abstract:</strong> Title should be informative and concise. The abstract (200–300 words) must outline the problem statement, analytical methods, core theorems, and significance.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-indigo-600 shrink-0 mt-0.5" />
//                             <span><strong>MSC 2020 Codes:</strong> Authors must provide primary and secondary <strong className="text-slate-800">Mathematics Subject Classification</strong> codes alongside 4–6 relevant keywords.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-indigo-600 shrink-0 mt-0.5" />
//                             <span><strong>Standard Sections:</strong> Introduction $\rightarrow$ Theoretical Framework / Methodology $\rightarrow$ Main Results & Proofs $\rightarrow$ Numerical Experiments (if applicable) $\rightarrow$ Conclusion $\rightarrow$ References.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-indigo-600 shrink-0 mt-0.5" />
//                             <span><strong>Bibliography:</strong> Citations should follow standard AMS/BibTeX convention with full journal titles and DOIs where available.</span>
//                         </li>
//                     </ul>
//                 </div>

//                 {/* Section 4: Ethics, Originality & AI Policy */}
//                 <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:border-amber-300 transition">
//                     <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
//                         <div className="p-2.5 bg-amber-50 text-amber-600 rounded-2xl">
//                             <Scale size={20} />
//                         </div>
//                         <h3>4. Publication Ethics & AI Policy</h3>
//                     </div>
//                     <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-amber-600 shrink-0 mt-0.5" />
//                             <span><strong>Originality:</strong> All submissions must report original, previously unpublished research. Simultaneous submission to other conferences or journals is strictly prohibited.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-amber-600 shrink-0 mt-0.5" />
//                             <span><strong>Similarity Index:</strong> Manuscripts are systematically verified with plagiarism detection software. Overlapping content exceeding 15% will be rejected automatically.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-amber-600 shrink-0 mt-0.5" />
//                             <span><strong>Generative AI (LLMs):</strong> Generative AI tools (e.g., ChatGPT, Claude) do not meet the criteria for authorship and cannot be credited as authors. Use of AI for grammar refinement must be disclosed.</span>
//                         </li>
//                         <li className="flex items-start gap-2">
//                             <CheckCircle2 size={16} className="text-amber-600 shrink-0 mt-0.5" />
//                             <span><strong>Author Consent:</strong> Submission implies that all co-authors have reviewed and approved the manuscript contents and agreed to presentation.</span>
//                         </li>
//                     </ul>
//                 </div>
//             </div>

//             {/* 4. Submission & Peer-Review Lifecycle Workflow */}
//             <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
//                 <div className="border-b border-slate-100 pb-4">
//                     <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 block">
//                         Evaluation Protocol
//                     </span>
//                     <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
//                         Review Process & Proceedings Publication
//                     </h3>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
//                     <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
//                         <span className="text-xs font-black text-blue-600 uppercase tracking-widest">Stage 1</span>
//                         <h4 className="text-sm font-bold text-slate-900">Technical Triage</h4>
//                         <p className="text-xs text-slate-500 leading-relaxed">
//                             Submissions are checked for scope, track assignment, formatting adherence, and complete anonymity.
//                         </p>
//                     </div>

//                     <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
//                         <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Stage 2</span>
//                         <h4 className="text-sm font-bold text-slate-900">Double-Blind Review</h4>
//                         <p className="text-xs text-slate-500 leading-relaxed">
//                             Evaluated by at least <strong>two independent referees</strong> scoring Originality, Methodology, Significance, and Clarity.
//                         </p>
//                     </div>

//                     <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
//                         <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Stage 3</span>
//                         <h4 className="text-sm font-bold text-slate-900">Chair Decision</h4>
//                         <p className="text-xs text-slate-500 leading-relaxed">
//                             Official notice issued: <em>Accepted for Oral Lecture</em>, <em>Accepted for Poster</em>, <em>Revisions Required</em>, or <em>Declined</em>.
//                         </p>
//                     </div>

//                     <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
//                         <span className="text-xs font-black text-amber-600 uppercase tracking-widest">Stage 4</span>
//                         <h4 className="text-sm font-bold text-slate-900">Camera-Ready & Proceedings</h4>
//                         <p className="text-xs text-slate-500 leading-relaxed">
//                             Authors upload Version 2 (author names restored). Published in official indexed proceedings with verifiable presentation certificates.
//                         </p>
//                     </div>
//                 </div>
//             </div>

//             {/* 5. Downloads, Templates & Portal Navigation Card */}
//             <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 p-8 sm:p-12 rounded-3xl text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
//                 <div className="space-y-3 text-center md:text-left max-w-xl">
//                     <span className="text-xs font-black uppercase tracking-widest text-blue-300">
//                         Official Author Package
//                     </span>
//                     <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
//                         Download LaTeX Templates & Guides
//                     </h3>
//                     <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
//                         Download the official EMPA Conference LaTeX package (including class file, sample article structure, and BibTeX style) or consult the comprehensive PDF handbook.
//                     </p>
//                 </div>

//                 <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto shrink-0">
//                     <a
//                         href="/downloads/JEMPA_Template.zip"
//                         download
//                         className="w-full sm:w-auto px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
//                     >
//                         <Download size={16} /> Download LaTeX Package (.zip)
//                     </a>
                    
//                     <Link
//                         to="/conferences/submit-paper"
//                         className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2"
//                     >
//                         <span>Go to Submission Portal</span>
//                         <ArrowRight size={15} />
//                     </Link>
//                 </div>
//             </div>

//             {/* 6. Help & Inquiries Footer Card */}
//             <div className="p-8 bg-slate-50 border border-slate-200 rounded-3xl text-center space-y-3">
//                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto border border-blue-100">
//                     <HelpCircle size={24} />
//                 </div>
//                 <h4 className="text-xl font-bold text-slate-900">
//                     Questions Regarding Conference Guidelines?
//                 </h4>
//                 <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
//                     If you have questions regarding thematic track alignment, formatting questions, or special presentation accommodations, please reach out to the Program Committee Secretariat.
//                 </p>
//                 <div className="flex flex-col sm:flex-row justify-center items-center gap-4 text-xs font-bold text-slate-700 pt-2">
//                     <p>Email: <a href="mailto:conference@eth-math.org" className="text-blue-600 hover:underline">conference@eth-math.org</a></p>
//                     <span className="hidden sm:inline text-slate-300">|</span>
//                     <p>Phone: <a href="tel:+251111239461" className="text-blue-600 hover:underline">+251-111-239461</a></p>
//                     <span className="hidden sm:inline text-slate-300">|</span>
//                     <Link to="/contact" className="text-blue-600 hover:underline">Contact Support Desk</Link>
//                 </div>
//             </div>

//         </div>
//     );
// };

// export default SubmissionGuidelinesPage;

// src/components/pages/conferences/SubmissionGuidelinesPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Layers,
  Download,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Code2,
  Scale,
  BookOpen
} from 'lucide-react';

const STANDARDS_SNAPSHOT = [
  {
    label: 'Manuscript Format',
    value: 'PDF Only (LaTeX Preferred)',
    icon: <Code2 size={15} className="text-[#134074]" />
  },
  {
    label: 'Review Protocol',
    value: 'Double-Blind (2 Reviewers)',
    icon: <ShieldCheck size={15} className="text-[#134074]" />
  },
  {
    label: 'Page & Size Limit',
    value: '8–10 Pages (Max 15MB)',
    icon: <Layers size={15} className="text-[#C69214]" />
  },
  {
    label: 'Proceedings Output',
    value: 'Indexed EMPA Proceedings',
    icon: <CheckCircle2 size={15} className="text-[#C69214]" />
  }
];

const REVIEW_STAGES = [
  {
    stage: 'Stage 01',
    title: 'Technical Triage',
    description:
      'Submissions are checked for scope, track assignment, formatting adherence, and complete anonymity.'
  },
  {
    stage: 'Stage 02',
    title: 'Double-Blind Review',
    description: (
      <>
        Evaluated by at least <strong className="text-white">two independent referees</strong>{' '}
        scoring Originality, Methodology, Significance, and Clarity.
      </>
    )
  },
  {
    stage: 'Stage 03',
    title: 'Chair Decision',
    description: (
      <>
        Official notice issued: <em>Accepted for Oral Lecture</em>, <em>Accepted for Poster</em>,{' '}
        <em>Revisions Required</em>, or <em>Declined</em>.
      </>
    )
  },
  {
    stage: 'Stage 04',
    title: 'Camera-Ready & Proceedings',
    description:
      'Authors upload Version 2 (author names restored). Published in official indexed proceedings with verifiable presentation certificates.'
  }
];

const SubmissionGuidelinesPage = () => {
  const latexZipUrl = `${process.env.PUBLIC_URL || ''}/downloads/JEMPA_Template.zip`;

  return (
    <div className="font-sans space-y-10 max-w-6xl mx-auto py-8 px-4">
      {/* 1. DARK SECTION: Header Banner */}
      <section className="bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] rounded-2xl p-8 sm:p-12 text-white text-center shadow-xl border border-white/10 space-y-4">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-widest text-[#F2C94C] bg-[#C69214]/15 border border-[#C69214]/35">
          <BookOpen size={13} />
          EMPA Annual Conference Guidelines
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Conference Paper Submission Guidelines
        </h1>
        <p className="text-sm sm:text-base text-slate-200 max-w-3xl mx-auto leading-relaxed">
          Please carefully review these instructions before submitting your manuscript. Strict
          compliance ensures an efficient double-blind peer review and seamless indexing in the
          official conference proceedings.
        </p>
      </section>

      {/* 2. LIGHT SECTION: Quick Standards Snapshot + 4 Core Guidelines Pillars */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STANDARDS_SNAPSHOT.map((item) => (
            <div
              key={item.label}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-1.5"
            >
              <div className="flex items-center gap-2 text-slate-500 text-[11px] font-mono font-semibold uppercase tracking-wider">
                {item.icon}
                <span>{item.label}</span>
              </div>
              <span className="text-sm font-extrabold text-[#0B2545]">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pillar 1: Technical Formatting & Length */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4 hover:border-[#134074]/40 transition">
            <div className="flex items-center gap-3 text-[#0B2545] font-bold text-lg">
              <div className="p-2.5 bg-[#0B2545]/5 border border-[#0B2545]/10 text-[#134074] rounded-xl">
                <Code2 size={20} />
              </div>
              <h3>1. Technical Formatting &amp; Length</h3>
            </div>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Language:</strong> Papers must be prepared
                  exclusively in English with clear mathematical notation.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Document Engine:</strong> Authors are strongly
                  encouraged to use standard <strong className="text-slate-900">LaTeX</strong> (
                  <code className="font-mono text-xs bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-[#134074]">
                    amsart
                  </code>{' '}
                  or EMPA template). Manuscripts must be compiled into a single PDF.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Length &amp; Limits:</strong> Full papers
                  should range between <strong className="text-slate-900">8 to 10 pages</strong>{' '}
                  (including figures, tables, and bibliography). File size must not exceed{' '}
                  <strong className="text-slate-900">15MB</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Page Setup:</strong> Standard A4 format with
                  1-inch (2.54 cm) margins on all sides and 11pt or 12pt standard typeface.
                </span>
              </li>
            </ul>
          </div>

          {/* Pillar 2: Strict Double-Blind Anonymization */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4 hover:border-[#134074]/40 transition">
            <div className="flex items-center gap-3 text-[#0B2545] font-bold text-lg">
              <div className="p-2.5 bg-[#0B2545]/5 border border-[#0B2545]/10 text-[#134074] rounded-xl">
                <ShieldCheck size={20} />
              </div>
              <h3>2. Double-Blind Anonymization Protocol</h3>
            </div>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Version 1 (Initial Blind Draft):</strong>{' '}
                  Remove all author names, institutional affiliations, contact emails, and personal
                  headers from the PDF draft.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Self-Citations:</strong> Reference your own
                  prior publications in the third person (e.g., cite as{' '}
                  <em>&ldquo;In [4], Kebede demonstrated...&rdquo;</em> rather than{' '}
                  <em>&ldquo;In our previous paper [4]...&rdquo;</em>).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Acknowledgments:</strong> Omit university
                  research grant numbers or funding credits in the review draft. These are added
                  during the final Camera-Ready phase.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#134074] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Document Metadata:</strong> Clear author
                  properties from PDF metadata properties before uploading.
                </span>
              </li>
            </ul>
          </div>

          {/* Pillar 3: Academic Structure & Classification */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4 hover:border-[#C69214]/50 transition">
            <div className="flex items-center gap-3 text-[#0B2545] font-bold text-lg">
              <div className="p-2.5 bg-[#C69214]/10 border border-[#C69214]/25 text-[#9a6f0a] rounded-xl">
                <Layers size={20} />
              </div>
              <h3>3. Academic Structure &amp; Classification</h3>
            </div>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Title &amp; Abstract:</strong> Title should be
                  informative and concise. The abstract (200–300 words) must outline the problem
                  statement, analytical methods, core theorems, and significance.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">MSC 2020 Codes:</strong> Authors must provide
                  primary and secondary{' '}
                  <strong className="text-slate-900">Mathematics Subject Classification</strong>{' '}
                  codes alongside 4–6 relevant keywords.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Standard Sections:</strong> Introduction →
                  Theoretical Framework / Methodology → Main Results &amp; Proofs → Numerical
                  Experiments (if applicable) → Conclusion → References.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Bibliography:</strong> Citations should follow
                  standard AMS/BibTeX convention with full journal titles and DOIs where available.
                </span>
              </li>
            </ul>
          </div>

          {/* Pillar 4: Publication Ethics & AI Policy */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4 hover:border-[#C69214]/50 transition">
            <div className="flex items-center gap-3 text-[#0B2545] font-bold text-lg">
              <div className="p-2.5 bg-[#C69214]/10 border border-[#C69214]/25 text-[#9a6f0a] rounded-xl">
                <Scale size={20} />
              </div>
              <h3>4. Publication Ethics &amp; AI Policy</h3>
            </div>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Originality:</strong> All submissions must
                  report original, previously unpublished research. Simultaneous submission to other
                  conferences or journals is strictly prohibited.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Similarity Index:</strong> Manuscripts are
                  systematically verified with plagiarism detection software. Overlapping content
                  exceeding 15% will be rejected automatically.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Generative AI (LLMs):</strong> Generative AI
                  tools (e.g., ChatGPT, Claude) do not meet the criteria for authorship and cannot
                  be credited as authors. Use of AI for grammar refinement must be disclosed.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#C69214] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2545]">Author Consent:</strong> Submission implies
                  that all co-authors have reviewed and approved the manuscript contents and agreed
                  to presentation.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 3. DARK SECTION: Peer-Review Lifecycle + Official Author Package */}
      <section className="bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] p-8 sm:p-10 rounded-2xl border border-white/10 shadow-xl text-white space-y-8">
        <div className="space-y-6">
          <div className="border-b border-white/15 pb-4">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-widest text-[#F2C94C] block">
              Evaluation Protocol
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
              Review Process &amp; Proceedings Publication
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {REVIEW_STAGES.map((s) => (
              <div
                key={s.stage}
                className="p-5 bg-white/5 rounded-xl border border-white/10 space-y-2"
              >
                <span className="text-[11px] font-mono font-bold text-[#F2C94C] uppercase tracking-widest block">
                  {s.stage}
                </span>
                <h3 className="text-sm font-bold text-white">{s.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-white/15 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-widest text-[#F2C94C] block">
              Official Author Package
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Download LaTeX Templates &amp; Guides
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Download the official EMPA Conference LaTeX package (including class file, sample
              article structure, and BibTeX style) or proceed directly to the manuscript upload
              portal.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
            <a
              href={latexZipUrl}
              download
              className="w-full sm:w-auto px-5 py-3 bg-[#C69214] hover:bg-[#b08010] text-[#061528] rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2"
            >
              <Download size={16} /> Download LaTeX Package (.zip)
            </a>

            <Link
              to="/conferences/submit-paper"
              className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-slate-100 text-[#061528] rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2"
            >
              <span>Go to Submission Portal</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. LIGHT SECTION: Help & Inquiries Footer Card */}
      <section className="p-8 bg-white border border-slate-200 rounded-2xl text-center shadow-xs space-y-3">
        <div className="w-11 h-11 bg-[#0B2545]/5 text-[#134074] rounded-xl flex items-center justify-center mx-auto border border-[#0B2545]/10">
          <HelpCircle size={22} />
        </div>
        <h3 className="text-xl font-bold text-[#0B2545]">
          Questions Regarding Conference Guidelines?
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          If you have questions regarding thematic track alignment, formatting requirements, or
          special presentation accommodations, please reach out to the Program Committee Secretariat.
        </p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4 text-xs font-mono font-semibold text-slate-700 pt-2">
          <p>
            Email:{' '}
            <a href="mailto:conference@eth-math.org" className="text-[#134074] hover:underline">
              conference@eth-math.org
            </a>
          </p>
          <span className="hidden sm:inline text-slate-300">|</span>
          <p>
            Phone:{' '}
            <a href="tel:+251111239461" className="text-[#134074] hover:underline">
              +251-111-239461
            </a>
          </p>
          <span className="hidden sm:inline text-slate-300">|</span>
          <Link to="/contact" className="text-[#134074] hover:underline">
            Contact Support Desk
          </Link>
        </div>
      </section>
    </div>
  );
};

export default SubmissionGuidelinesPage;