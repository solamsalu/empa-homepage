import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye, Target, CheckCircle2, ArrowRight, Award, Calendar, Users, Landmark,
} from 'lucide-react';
import ImageContainer from '../common/ImageContainer';

const TeamCard = ({ name, title, university, email, photoUrl }) => (
  <article className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] bg-white rounded-2xl border border-slate-200 border-t-4 border-t-enmo-navy shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center p-6 text-center">
    <div className="w-28 h-28 rounded-full mb-4 border-4 border-slate-100 shadow-md overflow-hidden bg-slate-100">
      <ImageContainer
        src={photoUrl}
        alt={`${name}'s Profile`}
        className="aspect-square"
        imageClassName="object-top"
        fallbackText={name.split(' ').map((n) => n[0]).join('')}
      />
    </div>
    <h3 className="text-lg font-extrabold text-enmo-navy leading-snug">{name}</h3>
    <p className="text-enmo-gold-text font-bold text-xs uppercase tracking-wider mt-1">{title}</p>
    <p className="text-slate-500 text-xs mt-1.5">{university}</p>
    <a
      href={`mailto:${email}`}
      className="text-enmo-blue text-xs font-semibold hover:underline mt-3 pt-3 border-t border-slate-100 w-full block break-all"
    >
      {email}
    </a>
  </article>
);

const TimelineItem = ({ year, title, location, forthcoming, isLast = false }) => (
  <div className="relative pl-8 sm:pl-10 pb-8 group">
    {!isLast && (
      <div className="absolute top-6 left-[11px] w-0.5 h-full bg-slate-200 group-hover:bg-enmo-blue transition-colors" />
    )}
    <div
      className={`absolute top-1.5 left-0 h-6 w-6 rounded-full border-4 border-white shadow-sm transition-colors ${
        forthcoming ? 'bg-enmo-gold' : 'bg-enmo-navy group-hover:bg-enmo-blue'
      }`}
    />
    <div className="bg-slate-50 border border-slate-200 group-hover:border-enmo-blue/50 rounded-2xl p-5 transition-all">
      <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold font-enmo-mono bg-enmo-navy text-white">
          {year}
        </span>
        {forthcoming && (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-enmo-gold-soft text-enmo-gold-text border border-amber-200">
            Forthcoming
          </span>
        )}
      </div>
      <h3 className="text-base sm:text-lg font-bold text-enmo-navy leading-snug">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-600 mt-1">{location}</p>
    </div>
  </div>
);

const AboutUsPage = () => {
  const navigate = useNavigate();

  const executiveCommittee = [
    { name: 'Dr. Samuel Asefa', title: 'President', university: 'Addis Ababa University', email: 'samuel.asefa@aau.edu.et', photoUrl: '/images/Picture1.png' },
    { name: 'Dr. Wondwosen Zemene', title: 'Vice President & Coordinator', university: 'University of Gondar', email: 'wondwosen.zemene1@uog.edu.et', photoUrl: '/images/Picture2.jpg' },
    { name: 'Dr. Tesfaye Aga', title: 'Accountant & Coordinator', university: 'Jimma University', email: 'tesfaye.aga@ju.edu.et', photoUrl: '/images/Picture3.png' },
    { name: 'Mrs. Tsehay Alemayehu', title: 'Treasurer & Coordinator', university: 'Kotebe University of Education', email: 'tsehaybater@gmail.com', photoUrl: '/images/Picture4.png' },
    { name: 'Dr. Wondwosen Gebeyaw', title: 'Coordinator for Olympiad/Seminar', university: 'Dilla University', email: 'wondoseng@du.edu.et', photoUrl: '/images/Picture5.png' },
    { name: 'Dr. Gosa Gadissa', title: 'Coordinator for Training & Fellowship', university: 'Wollega University', email: 'gosag@wollegauniversity.edu.et', photoUrl: '/images/Picture6.png' },
    { name: 'Dr. Yenealem Ayalew', title: 'Secretary & Coordinator for Web/Social', university: 'Kotebe University of Education', email: 'yenealem.ayalew@kue.edu.et', photoUrl: '/images/Picture7.png' },
  ];

  const strategicObjectives = [
    'Creating Collaboration & Partnerships',
    'Involvement in curriculum assessment and review',
    'Participation in accreditation and standard setting',
    'Supporting professional development for educators',
    'Enhancing the value of the mathematics profession',
    'Popularizing mathematics through community forums',
    'Improving the quality of research and publication',
    'Establishing and growing a peer-reviewed journal (JEMPA)',
    'Recognizing outstanding researchers and young talent',
    'Enhancing member benefits and professional services',
  ];

  const conferenceHistory = [
    { year: '2028', title: '11th International Conference on Mathematics and Mathematics Education and 5th Ethiopian National Mathematics Olympiad', location: 'Bahir Dar University', forthcoming: true },
    { year: '2027', title: '10th International Conference on Mathematics and Mathematics Education and 4th Ethiopian National Mathematics Olympiad', location: 'Wolkite University', forthcoming: true },
    { year: '2026', title: '9th International Conference on Mathematics and Mathematics Education and 3rd Ethiopian National Mathematics Olympiad', location: 'Wollo University', forthcoming: false },
    { year: '2025', title: '8th International Conference on Mathematics and Mathematics Education and 2nd Ethiopian National Mathematics Olympiad', location: 'Dilla University', forthcoming: false },
    { year: '2024', title: '7th International Conference on Mathematics and Mathematics Education and 1st Ethiopian National Mathematics Olympiad', location: 'Kotebe University of Education', forthcoming: false },
    { year: '2023', title: '6th National Conference', location: 'Adama Science and Technology University', forthcoming: false },
    { year: '2022', title: '5th National Conference', location: 'Haramaya University', forthcoming: false },
    { year: '2021', title: '4th National Conference', location: 'Addis Ababa University', forthcoming: false },
    { year: '2020', title: '3rd National Conference', location: 'Arba Minch University', forthcoming: false },
    { year: '2019', title: '2nd National Conference', location: 'Addis Ababa Science and Technology University', forthcoming: false },
    { year: '2018', title: '1st National Conference', location: 'Adama Science and Technology University', forthcoming: false },
  ];

  return (
    <div className="bg-slate-50 font-sans">
      {/* 1. UNIFIED EMPA NAVY HERO */}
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
            <Landmark className="w-3.5 h-3.5" /> Established Scientific Society
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">About EMPA</h1>
          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Dedicated to expanding mathematical research, fostering idea exchange, and nurturing mathematics professionals and young talent across Ethiopia.
          </p>
        </div>
      </section>

      {/* 2. VISION & MISSION (Crisp White Band) */}
      <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
              <Award className="w-3.5 h-3.5 text-enmo-gold" /> Who We Are
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy">Our Purpose</h2>
            <p className="text-base sm:text-lg text-slate-600">
              Guided by a clear national vision and a dedicated mission to elevate mathematics in Ethiopia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-50 border border-slate-200 border-t-4 border-t-enmo-blue rounded-2xl p-8 shadow-sm text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-enmo-blue flex items-center justify-center mb-4">
                <Eye className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-extrabold text-enmo-navy">Our Vision</h3>
              <p className="mt-3 text-slate-700 leading-relaxed text-base sm:text-lg">
                To be a leading professional association that ensures the value and development of Mathematics and Mathematics Education as a critical driver of national progress.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 border-t-4 border-t-enmo-gold rounded-2xl p-8 shadow-sm text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-enmo-gold-text flex items-center justify-center mb-4">
                <Target className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-extrabold text-enmo-navy">Our Mission</h3>
              <p className="mt-3 text-slate-700 leading-relaxed text-base sm:text-lg">
                To promote and enhance the quality of Mathematics, Mathematics Education, and Research through collaboration, support, and advocacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STRATEGIC OBJECTIVES (Soft Slate Band) */}
      <section className="py-16 sm:py-24 bg-slate-50 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy">Strategic Objectives</h2>
            <p className="text-sm sm:text-base text-slate-600">Ten core mandates driving EMPA&rsquo;s academic, educational, and community impact.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {strategicObjectives.map((objective, index) => (
              <div key={index} className="flex items-center gap-3.5 p-4 bg-white rounded-xl border border-slate-200 border-l-4 border-l-enmo-blue shadow-sm">
                <CheckCircle2 className="text-enmo-blue w-5 h-5 flex-shrink-0" />
                <p className="text-sm text-slate-700 font-semibold">{objective}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HISTORY TIMELINE (Crisp White Band) */}
      <section className="py-16 sm:py-24 bg-white px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
              <Calendar className="w-3.5 h-3.5 text-enmo-gold" /> Institutional Milestones
            </span>
            <h2 className="text-3xl font-extrabold text-enmo-navy">
              History of Conferences &amp; National Mathematics Olympiad
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
              A chronological record of our annual conferences and National Mathematics Olympiad host universities across Ethiopia.
            </p>
          </div>
          <div>
            {conferenceHistory.map((item, index) => (
              <TimelineItem
                key={index}
                year={item.year}
                title={item.title}
                location={item.location}
                forthcoming={item.forthcoming}
                isLast={index === conferenceHistory.length - 1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. EXECUTIVE COMMITTEE (Soft Slate Band, Centered 7-card flex wrap) */}
      <section className="py-16 sm:py-24 bg-slate-50 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
              <Users className="w-3.5 h-3.5 text-enmo-gold" /> Leadership
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy">
              Executive Committee (July 2024 &ndash; June 2026)
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {executiveCommittee.map((member) => (
              <TeamCard key={member.name} {...member} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. FRAMED NAVY CTA ON WHITE (Separates cleanly from Dark Midnight Navy Footer!) */}
      <section className="bg-white py-16 px-4">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] rounded-3xl p-10 sm:p-14 text-center text-white shadow-2xl space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Join Our Growing Community
          </h2>
          <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto">
            Become a member of EMPA and contribute to the advancement of mathematical research and education in Ethiopia.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('/membership')}
              className="inline-flex items-center gap-2 min-h-[50px] px-8 rounded-xl bg-enmo-gold text-enmo-navy font-extrabold text-base shadow-xl hover:brightness-95 hover:scale-[1.02] transition-all"
            >
              <span>Learn More About Membership</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUsPage;