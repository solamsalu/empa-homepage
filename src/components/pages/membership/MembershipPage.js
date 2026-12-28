import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Users, TrendingUp, CheckCircle2, ArrowRight, Award, Sparkles,
} from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import PrimaryButton from '../../common/PrimaryButton';

const MembershipPage = () => {
  const { isLoggedIn, userRole } = useContext(AuthContext);
  const navigate = useNavigate();

  const benefits = [
    {
      Icon: BookOpen,
      title: 'Exclusive Journal Access',
      description: 'Read and publish in JEMPA (HISSAB), our peer-reviewed open-access mathematics journal.',
      iconCls: 'bg-blue-50 text-enmo-blue border-blue-100',
    },
    {
      Icon: Users,
      title: 'Professional Networking',
      description: 'Connect with hundreds of mathematicians, educators, and researchers across Ethiopian universities.',
      iconCls: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    {
      Icon: TrendingUp,
      title: 'Career Development',
      description: 'Access national workshops, fellowship trainings, and annual ICMME conference discounts.',
      iconCls: 'bg-amber-50 text-enmo-gold-text border-amber-200',
    },
  ];

  const membershipTiers = [
    {
      name: 'Student',
      price: 'Contact for Info',
      description: 'For individuals actively pursuing studies in mathematics at recognized institutions.',
      features: ['Digital Journal Access', 'Conference & Event Discounts', 'Olympiad Mentorship & Participation'],
      buttonText: 'Register as Student',
      path: '/register',
    },
    {
      name: 'Professional',
      price: 'Contact for Info',
      description: 'For working professionals, educators, and researchers in mathematics and related fields.',
      features: ['Full JEMPA Journal Access', 'Priority Publication Support', 'Association Voting Rights', 'National Networking Events'],
      buttonText: 'Join as Professional',
      path: '/register',
      isFeatured: true,
    },
    {
      name: 'Institutional',
      price: 'Contact for Info',
      description: 'For universities, research centers, and organizations supporting the mathematical community.',
      features: ['Group Access for Staff & Students', 'Strategic Partnership Opportunities', 'Conference & Olympiad Co-hosting'],
      buttonText: 'Contact Secretariat',
      path: '/contact',
    },
  ];

  return (
    <div className="bg-slate-50 font-sans min-h-screen">
      {/* Unified EMPA Navy Hero Banner */}
      <section className="relative bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] py-16 sm:py-24 px-4 text-white text-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="max-w-4xl mx-auto z-10 relative space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-amber-300 bg-enmo-gold/20 border border-amber-300/30">
            <Award className="w-3.5 h-3.5" /> Join Ethiopia&rsquo;s Mathematics Society
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
            Become an EMPA Member
          </h1>
          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Join a vibrant community dedicated to the advancement of mathematical sciences, research, and education across Ethiopia.
          </p>
        </div>
      </section>

      {/* Why Join? (Crisp White Band) */}
      <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
              <Sparkles size={13} className="text-enmo-gold" /> Member Benefits
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy">Why Join Our Community?</h2>
            <p className="text-base sm:text-lg text-slate-600">
              Membership gives you the resources, connections, and national platform to grow professionally.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {benefits.map(({ Icon, title, description, iconCls }) => (
              <div
                key={title}
                className="text-center p-8 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto mb-5 ${iconCls}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-enmo-navy">{title}</h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Tiers (Soft Slate Band) */}
      <section className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy">Choose Your Membership</h2>
            <p className="text-base text-slate-600">
              Flexible membership categories designed for every stage of your mathematical journey.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {membershipTiers.map((tier) => (
              <article
                key={tier.name}
                className={`rounded-3xl p-8 flex flex-col relative transition-all duration-300 ${
                  tier.isFeatured
                    ? 'bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] text-white shadow-2xl border-2 border-enmo-gold lg:-translate-y-2'
                    : 'bg-white text-slate-900 shadow-sm border border-slate-200 hover:shadow-lg'
                }`}
              >
                {tier.isFeatured && (
                  <span className="self-center mb-4 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-enmo-gold text-enmo-navy shadow">
                    Recommended
                  </span>
                )}

                <div className="text-center">
                  <h3 className={`text-2xl font-extrabold ${tier.isFeatured ? 'text-white' : 'text-enmo-navy'}`}>
                    {tier.name}
                  </h3>
                  <p className={`mt-2.5 text-sm leading-relaxed ${tier.isFeatured ? 'text-slate-300' : 'text-slate-600'}`}>
                    {tier.description}
                  </p>
                  <p className={`mt-5 text-xl font-extrabold ${tier.isFeatured ? 'text-amber-300' : 'text-enmo-blue'}`}>
                    {tier.price}
                  </p>
                </div>

                <ul className={`mt-7 pt-6 border-t space-y-3 text-sm flex-grow ${tier.isFeatured ? 'border-white/15 text-slate-200' : 'border-slate-100 text-slate-700'}`}>
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${tier.isFeatured ? 'text-amber-300' : 'text-emerald-600'}`} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <button
                    onClick={() => navigate(tier.path)}
                    className={`w-full min-h-[48px] px-6 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition ${
                      tier.isFeatured
                        ? 'bg-enmo-gold text-enmo-navy hover:brightness-95 shadow-lg'
                        : 'bg-enmo-navy text-white hover:bg-enmo-blue'
                    }`}
                  >
                    <span>{tier.buttonText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Framed Smart CTA Band (Separates cleanly from Midnight Navy Footer!) */}
      <section className="bg-white py-16 px-4">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] rounded-3xl p-10 sm:p-14 text-center text-white shadow-2xl space-y-5">
          {isLoggedIn ? (
            <>
              <h2 className="text-3xl sm:text-4xl font-extrabold">Welcome Back!</h2>
              <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto">
                Access your member portal to manage your profile, download exclusive resources, and connect with the community.
              </p>
              <div className="pt-2">
                <PrimaryButton
                  onClick={() => navigate(userRole === 'admin' ? '/admin-dashboard' : '/members-dashboard')}
                  className="bg-enmo-gold text-enmo-navy font-extrabold px-8 py-3.5"
                >
                  <span className="inline-flex items-center gap-2">
                    Go to Your Dashboard <ArrowRight className="w-5 h-5" />
                  </span>
                </PrimaryButton>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to Join EMPA?</h2>
              <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto">
                Create an account to start your membership journey or sign in to access your existing profile.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3.5">
                <button
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center gap-2 min-h-[48px] px-8 rounded-xl bg-enmo-gold text-enmo-navy font-extrabold text-sm hover:brightness-95 shadow-lg transition"
                >
                  Register Now <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigate('/login', { state: { from: { pathname: '/membership' } } })}
                  className="inline-flex items-center gap-2 min-h-[48px] px-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-sm transition"
                >
                  Member Login
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default MembershipPage;