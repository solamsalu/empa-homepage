import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, TrendingUp, ArrowRight, Sparkles } from 'lucide-react';

const benefits = [
  {
    Icon: BookOpen,
    title: 'Exclusive Journal & Resource Access',
    description: 'Enjoy members-only access to JEMPA volumes, research papers, proceedings, and teaching materials.',
  },
  {
    Icon: Users,
    title: 'National Professional Network',
    description: 'Connect with mathematicians, university faculty, researchers, and educators across Ethiopia.',
  },
  {
    Icon: TrendingUp,
    title: 'Academic & Career Growth',
    description: 'Participate in annual international conferences, workshops, editorial committees, and national mentorship.',
  },
];

const MembershipSection = () => {
  const navigate = useNavigate();

  return (
    <section
      id="membership-section"
      className="relative bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white overflow-hidden"
    >
      {/* Subtle geometric dot grid & ambient glows */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="absolute -top-24 right-1/4 w-96 h-96 bg-enmo-gold/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-10 w-80 h-80 bg-enmo-blue/30 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left CTA Column */}
          <div className="lg:col-span-5 text-center lg:text-left space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-amber-300 bg-enmo-gold/20 border border-amber-300/30">
              <Sparkles size={13} />
              EMPA Membership
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Advance Your Career with EMPA
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-slate-300">
              Join Ethiopia&rsquo;s premier community of mathematical professionals. Unlock research publishing, conferences, collaboration, and national impact.
            </p>
            <div className="pt-2">
              <button
                onClick={() => navigate('/register')}
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-8 rounded-xl bg-enmo-gold text-enmo-navy font-extrabold text-base shadow-xl shadow-amber-500/20 hover:brightness-105 hover:scale-[1.02] transition-all"
              >
                <span>Become a Member Today</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right Benefit Cards */}
          <div className="lg:col-span-7 space-y-4">
            {benefits.map(({ Icon, title, description }) => (
              <div
                key={title}
                className="flex items-start gap-4 bg-white/10 backdrop-blur-md border border-white/15 hover:border-amber-300/40 rounded-2xl p-5 sm:p-6 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-enmo-gold/20 border border-amber-300/30 text-amber-300 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{title}</h3>
                  <p className="mt-1 text-sm text-slate-300 leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MembershipSection;