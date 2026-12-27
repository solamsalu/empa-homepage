// import React from 'react';
import { Target, Eye, ShieldCheck, Compass } from 'lucide-react';

const pillars = [
  {
    title: 'Our Mission',
    text: 'To advance mathematical knowledge through research, empower educators with professional development, and inspire the next generation of Ethiopian mathematicians.',
    Icon: Target,
    iconCls: 'bg-blue-50 text-enmo-blue border-blue-100',
    topBar: 'border-t-enmo-blue',
  },
  {
    title: 'Our Vision',
    text: 'To be a leading national professional association that ensures mathematics serves as a critical driver of scientific progress, education, and innovation.',
    Icon: Eye,
    iconCls: 'bg-purple-50 text-purple-700 border-purple-100',
    topBar: 'border-t-purple-600',
  },
  {
    title: 'Our Core Values',
    text: 'We are guided by Excellence, Collaboration, Integrity, and Community Engagement in every research, educational, and olympiad initiative we undertake.',
    Icon: ShieldCheck,
    iconCls: 'bg-amber-50 text-enmo-gold-text border-amber-200',
    topBar: 'border-t-enmo-gold',
    chips: ['Excellence', 'Collaboration', 'Integrity', 'Community'],
  },
];

const MissionSection = () => {
  return (
    <section
      id="mission-section"
      className="relative bg-white py-20 sm:py-24 overflow-hidden"
    >
      {/* Subtle light corner accents */}
      <div className="absolute -top-24 right-0 w-80 h-80 bg-blue-50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-0 w-72 h-72 bg-amber-50 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Unified Flagship Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
            <Compass size={13} className="text-enmo-gold" />
            Who We Are &amp; Purpose
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy tracking-tight">
            Our Guiding Principles
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            EMPA is dedicated to promoting and enhancing the quality of mathematics, mathematics education, and research across Ethiopia.
          </p>
        </div>

        {/* 3 Elevated Light Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
          {pillars.map(({ title, text, Icon, iconCls, topBar, chips }) => (
            <article
              key={title}
              className={`bg-white border border-slate-200 border-t-4 ${topBar} rounded-2xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center`}
            >
              <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center mb-6 shadow-xs ${iconCls}`}>
                <Icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-enmo-navy">{title}</h3>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {text}
              </p>
              {chips && (
                <div className="mt-5 pt-4 border-t border-slate-100 w-full flex flex-wrap justify-center gap-1.5">
                  {chips.map((c) => (
                    <span
                      key={c}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-enmo-gold-soft text-enmo-gold-text border border-amber-200"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MissionSection;