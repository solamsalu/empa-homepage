import React from 'react';
import { BookOpen, Users, CheckCircle2 } from 'lucide-react';
import PrimaryButton from '../../common/PrimaryButton';
import { JOURNAL_DISCIPLINES } from '../../../utils/disciplines';

const AboutJournalSection = ({ onTabChange }) => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-4 space-y-14">
      {/* Editorial Header */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Peer-Reviewed Mathematics Research</span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy">About HISSAB (JEMPA)</h2>
        <p className="text-base text-slate-600 leading-relaxed">
          The Journal of the Ethiopian Mathematics Professionals Association (JEMPA) is an international, peer-reviewed academic journal dedicated to advancing theoretical and applied mathematical sciences within Ethiopia and the global research community.
        </p>
      </div>

      {/* 1. Scope & Disciplines */}
      <section className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h3 className="text-2xl font-bold text-enmo-navy flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-enmo-blue" /> Aims, Scope &amp; Focus
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            JEMPA publishes biannually (<strong className="text-enmo-navy">June &amp; December</strong>). We welcome original manuscripts in the following streams:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {JOURNAL_DISCIPLINES.map((discipline) => (
            <div
              key={discipline.name}
              className="p-6 bg-slate-50 border border-slate-200 rounded-2xl hover:border-enmo-blue hover:bg-white transition-all shadow-xs"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-enmo-navy">{discipline.name}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{discipline.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {discipline.subcategories.slice(0, 4).map((sub) => (
                      <span key={sub} className="text-[10px] font-semibold bg-white border border-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Editorial Board */}
      <section className="bg-slate-50 border border-slate-200 rounded-3xl p-8 space-y-8">
        <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-enmo-navy flex items-center gap-2.5">
            <Users className="w-6 h-6 text-enmo-blue" /> Editorial Board
          </h3>
          <span className="text-xs font-semibold text-slate-500">Peer-Review Oversight</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Leadership */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-sm uppercase tracking-wider text-enmo-navy border-b border-slate-100 pb-2">
              Editorial Leadership
            </h4>
            <ul className="space-y-3.5 text-xs">
              <li>
                <p className="font-bold uppercase tracking-wider text-enmo-gold-text">Editor-in-Chief</p>
                <p className="font-bold text-slate-800 text-sm">Assoc. Prof. Surafel Leulseged</p>
                <p className="text-slate-500">Addis Ababa Science &amp; Technology University (AASTU)</p>
              </li>
              <li>
                <p className="font-bold uppercase tracking-wider text-enmo-gold-text">Managing Editor</p>
                <p className="font-bold text-slate-800 text-sm">Assoc. Prof. Wondwosen Zemene</p>
                <p className="text-slate-500">University of Gondar (UoG)</p>
              </li>
              <li>
                <p className="font-bold uppercase tracking-wider text-enmo-gold-text">Associate Editors</p>
                <p className="font-bold text-slate-800">Prof. Wubshet Ibrahim <span className="text-slate-400 font-normal">(Ambo University)</span></p>
                <p className="font-bold text-slate-800 mt-1">Assoc. Prof. Tsegaye Gedif <span className="text-slate-400 font-normal">(Addis Ababa University)</span></p>
              </li>
            </ul>
          </div>

          {/* Advisory Board */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-sm uppercase tracking-wider text-enmo-navy border-b border-slate-100 pb-2">
              Advisory Board
            </h4>
            <ul className="divide-y divide-slate-100 text-xs">
              {[
                { name: 'Prof. Semu Mitiku', uni: 'BIUST (Botswana)' },
                { name: 'Dr. Mengistu Goa', uni: 'University of Botswana' },
                { name: 'Prof. Gemechis File', uni: 'Jimma University' },
                { name: 'Prof. Berhanu Assaye', uni: 'Bahir Dar University' },
                { name: 'Prof. Mulugeta Atnafu', uni: 'Addis Ababa University' },
                { name: 'Prof. Chernet Tuge', uni: 'Jimma University' },
                { name: 'Dr. Ayele Taye', uni: 'Kotebe University of Education' },
              ].map((member) => (
                <li key={member.name} className="py-2 flex justify-between items-center">
                  <span className="font-bold text-slate-800">{member.name}</span>
                  <span className="text-slate-500 text-[11px] italic">{member.uni}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Call for Papers */}
      <section className="bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] rounded-3xl p-10 text-center text-white space-y-4 shadow-xl">
        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Call for Original Research Papers</h3>
        <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          Submit your original manuscript to JEMPA. Benefit from rigorous double-blind peer review, DOI assignment, and international indexing.
        </p>
        <div className="pt-2">
          <PrimaryButton
            onClick={() => onTabChange('portal')}
            className="shadow-lg shadow-amber-500/20 px-8 py-3.5 text-sm font-bold bg-enmo-gold text-enmo-navy hover:brightness-95"
          >
            Submit Your Manuscript &rarr;
          </PrimaryButton>
        </div>
      </section>
    </div>
  );
};

export default AboutJournalSection;