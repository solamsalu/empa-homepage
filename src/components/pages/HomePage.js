
// import React from 'react';

// // Import Homepage Sections
// import HeroSection from '../home/HeroSection.js';
// import CountersSection from '../home/CountersSection.js'; 
// import ConferenceSection from '../home/ConferenceSection.js';
// import NewsSection from '../home/NewsSection.js';
// import OlympiadSection from '../home/OlympiadSection.js';
// import JournalSection from '../home/JournalSection.js';
// import PartnersSection from '../home/PartnersSection.js';
// import MembershipSection from '../home/MembershipSection.js';
// import MissionSection from '../home/MissionSection.js';

// // --- ADD THIS IMPORT ---
// import TrendingSection from './journal/TrendingSection'; 

// const HomePage = () => {
//     return (
//         <>
//             <HeroSection />
//             <MissionSection/>
//             <CountersSection />

//             <ConferenceSection />      
//             <NewsSection />        
//             <OlympiadSection />    

//             {/* --- GROUP RESEARCH CONTENT TOGETHER --- */}
//             <JournalSection />     
//             <div className="max-w-7xl mx-auto px-4 pb-12">
//                 <TrendingSection />
//             </div>

//             <PartnersSection />
//             <MembershipSection />
//         </>
//     );
// };

// export default HomePage;
import React from 'react';

// Import Homepage Sections
import HeroSection from '../home/HeroSection.js';
import MissionSection from '../home/MissionSection.js';
import CountersSection from '../home/CountersSection.js';
import ConferenceSection from '../home/ConferenceSection.js';
import OlympiadSection from '../home/OlympiadSection.js';
import JournalSection from '../home/JournalSection.js';
import TrendingSection from './journal/TrendingSection';
import MembershipSection from '../home/MembershipSection.js';
import NewsSection from '../home/NewsSection.js';
import PartnersSection from '../home/PartnersSection.js';

const HomePage = () => {
  return (
    <>
      <HeroSection />        {/* 1. Dark Photography */}
      <MissionSection />     {/* 2. White (bg-white) */}
      <CountersSection />    {/* 3. Deep EMPA Navy */}

      {/* Core Programs */}
      <ConferenceSection />  {/* 4. White (bg-white) */}
      <OlympiadSection />    {/* 5. Soft Slate (bg-slate-50) */}
      <JournalSection />     {/* 6. White (bg-white) */}
      <div className="bg-slate-50 py-14 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <TrendingSection /> {/* 7. Soft Slate (bg-slate-50) */}
        </div>
      </div>

      {/* Membership, News & Partners */}
      <MembershipSection />  {/* 8. Deep EMPA Navy (breaks up the middle/lower half!) */}
      <NewsSection />        {/* 9. White (swap bg-slate-50/70 -> bg-white in NewsSection.js) */}
      <PartnersSection />    {/* 10. Soft Slate (bg-slate-50) -> flows cleanly into Midnight Navy Footer! */}
    </>
  );
};

export default HomePage;