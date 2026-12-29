import React from 'react';
import { Link } from 'react-router-dom';
import { SocialIcon } from 'react-social-icons';
import { Mail, MapPin } from 'lucide-react';

const FooterLinkColumn = ({ title, links }) => (
  <div>
    <h3 className="text-xs font-extrabold tracking-widest text-amber-300 uppercase">{title}</h3>
    <ul className="mt-4 space-y-2.5">
      {links.map((link) => (
        <li key={link.name}>
          <Link to={link.href} className="text-sm text-slate-300 hover:text-white transition-colors duration-200">
            {link.name}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const SocialIcons = () => {
  const socialLinks = [
    { name: 'Facebook', href: 'https://www.facebook.com/ethmathproass' },
    { name: 'Telegram', href: 'https://t.me/ethmathproass' },
    { name: 'Instagram', href: 'https://www.instagram.com/empa' },
    { name: 'LinkedIn', href: 'https://linkedin.com/empa' },
    { name: 'X', href: 'https://x.com/empa' },
  ];

  return (
    <div className="flex space-x-3">
      {socialLinks.map((link) => (
        <SocialIcon
          key={link.name}
          url={link.href}
          style={{ height: 32, width: 32 }}
          className="hover:scale-110 transition-transform"
          target="_blank"
          rel="noopener noreferrer"
          title={link.name}
        />
      ))}
    </div>
  );
};

const Footer = () => {
  const aboutLinks = [
    { name: 'About EMPA', href: '/about' },
    { name: 'News & Updates', href: '/news' },
    { name: 'Membership', href: '/membership' },
  ];
  const programsLinks = [
    { name: 'ICMME Conferences', href: '/conferences' },
    { name: 'National Olympiad (ENMO)', href: '/olympiad' },
    { name: 'ENMO Top Scorers', href: '/olympiad/top-scorers' },
    { name: 'JEMPA Journal (HISSAB)', href: '/journals' },
  ];
  const supportLinks = [
    { name: 'Resources Library', href: '/resources' },
    { name: 'Verify Certificate', href: '/olympiad/verify' },
    { name: 'Contact Secretariat', href: '/contact' },
  ];
  const legalLinks = [
    { name: 'Privacy Policy', href: '/privacy-policy' },
    { name: 'Terms of Service', href: '/terms-of-service' },
  ];

  return (
    <footer className="bg-[#061528] text-slate-300 border-t-2 border-enmo-gold" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Footer</h2>
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8">
        <div className="pb-10 xl:grid xl:grid-cols-5 xl:gap-10">
          {/* Institutional Identity Column */}
          <div className="space-y-4 xl:col-span-2">
            <div className="flex items-center space-x-3.5">
              <img
                className="h-12 w-12 object-contain rounded-xl bg-white p-0.5 shadow"
                src="/images/header_logo.jpg"
                alt="EMPA Logo"
              />
              <div className="leading-snug">
                <span className="font-ethiopic text-base font-bold text-white block">
                  የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
                </span>
                <span className="text-xs font-semibold text-amber-200/90 block">
                  Ethiopian Mathematics Professionals Association (EMPA)
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Advancing mathematical sciences in Ethiopia through peer-reviewed research, professional conferences, and the National Mathematics Olympiad.
            </p>

            <div className="space-y-1.5 pt-1 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Addis Ababa, Ethiopia</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <a href="mailto:admin@eth-math.org" className="hover:text-white underline-offset-2 hover:underline">
                  admin@eth-math.org
                </a>
                <span className="text-slate-500">&middot;</span>
                <a href="mailto:olympiad@eth-math.org" className="hover:text-white underline-offset-2 hover:underline">
                  olympiad@eth-math.org
                </a>
              </p>
            </div>
          </div>

          {/* 4 Navigation Columns */}
          <div className="mt-10 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-3">
            <div className="md:grid md:grid-cols-2 md:gap-8 space-y-8 md:space-y-0">
              <FooterLinkColumn title="Association" links={aboutLinks} />
              <FooterLinkColumn title="Programs" links={programsLinks} />
            </div>
            <div className="md:grid md:grid-cols-2 md:gap-8 space-y-8 md:space-y-0">
              <FooterLinkColumn title="Services" links={supportLinks} />
              <FooterLinkColumn title="Governance" links={legalLinks} />
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Social Bar */}
        <div className="mt-8 border-t border-white/10 pt-8 flex flex-col sm:flex-row-reverse items-center justify-between gap-y-4">
          <SocialIcons />
          <div className="text-center sm:text-left space-y-0.5">
            <p className="text-xs sm:text-sm text-slate-400">
              &copy; {new Date().getFullYear()} Ethiopian Mathematics Professionals Association. All rights reserved.
            </p>
            <p className="text-[11px] text-slate-500">
              Official Digital Platform &middot; www.eth-math.org
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;