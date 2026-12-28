// src/components/layout/Layout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import EMPANavbar from '../common/EMPANavbar';
import Footer from '../common/Footer';

const Layout = () => {
  return (
    <div className="bg-white font-sans flex flex-col min-h-screen overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#061528] focus:text-[#F2C94C] focus:text-xs focus:font-bold focus:shadow-lg print:hidden"
      >
        Skip to main content
      </a>

      <EMPANavbar />

      {/* Offset for fixed 2-row EMPANavbar: 4rem mobile (pt-16), 6rem desktop (md:pt-24) */}
      <main id="main-content" className="flex-grow pt-16 md:pt-24 print:pt-0">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default Layout;