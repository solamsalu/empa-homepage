
// // components/common/SplashScreen.js
// import React from 'react';

// const SplashScreen = () => {
//   return (
//     <div className="flex h-screen w-screen items-center justify-center bg-white text-blue-900">
//       <div className="text-center space-y-6 animate-fadeIn">
        
//         {/* Logo */}
//         <div>
//           <img 
//             src="/empa_logo.jpg" 
//             alt="Portal Logo" 
//             className="mx-auto h-24 w-24 drop-shadow-xl animate-pulse"
//           />
//         </div>

//         {/* Portal Title */}
//         <h1 className="text-4xl font-extrabold tracking-wide">
//           EMPA Portal
//         </h1>

//         {/* Subtitle describing the whole site */}
//         <p className="text-lg text-gray-600">
//           News • Conferences • Journal • Olympiad • Resources 
//         </p>

//         {/* Elegant loader */}
//         <div className="flex justify-center space-x-2 mt-8">
//           <div className="h-3 w-3 bg-blue-900 rounded-full animate-bounce"></div>
//           <div className="h-3 w-3 bg-blue-900 rounded-full animate-bounce delay-150"></div>
//           <div className="h-3 w-3 bg-blue-900 rounded-full animate-bounce delay-300"></div>
//         </div>

//         {/* Footer note */}
//         <p className="text-sm text-gray-400 mt-6">
//           Initializing secure access...
//         </p>
//       </div>
//     </div>
//   );
// };

// export default SplashScreen;


// src/components/common/SplashScreen.js
import React, { useState } from 'react';

const SplashScreen = () => {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] px-4 font-sans text-white">
      <div className="text-center space-y-6 max-w-md w-full">
        {/* Official EMPA Logo */}
        <div className="flex justify-center">
          {!logoError ? (
            <div className="p-2.5 rounded-2xl bg-white shadow-2xl border-2 border-[#C69214]/60">
              <img
                src={`${process.env.PUBLIC_URL || ''}/images/empa_logo.jpg`}
                alt="EMPA Portal Logo"
                onError={() => setLogoError(true)}
                className="h-20 w-20 object-contain rounded-xl"
              />
            </div>
          ) : (
            <div className="h-24 w-24 rounded-2xl bg-[#061528] border-2 border-[#C69214] text-[#F2C94C] flex items-center justify-center font-extrabold text-xl tracking-wider shadow-2xl">
              EMPA
            </div>
          )}
        </div>

        {/* Portal Title & Subtitle */}
        <div className="space-y-2">
          <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#F2C94C]">
            Ethiopian Mathematics Professionals Association
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            EMPA Portal
          </h1>
          <p className="text-xs sm:text-sm font-mono text-slate-300 tracking-wide">
            News • Conferences • JEMPA • ENMO • Resources
          </p>
        </div>

        {/* Staggered Academic Gold Loader */}
        <div className="flex justify-center items-center space-x-2 pt-4" aria-label="Loading">
          <span
            className="h-2.5 w-2.5 bg-[#F2C94C] rounded-full animate-bounce"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="h-2.5 w-2.5 bg-[#F2C94C] rounded-full animate-bounce"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="h-2.5 w-2.5 bg-[#F2C94C] rounded-full animate-bounce"
            style={{ animationDelay: '300ms' }}
          />
        </div>

        {/* Footer note */}
        <p className="text-[11px] font-mono uppercase tracking-widest text-slate-400 pt-2">
          Initializing secure access...
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;