import React from 'react';
import { Handshake } from 'lucide-react';

const staticPartners = [
  { id: 6, name: 'Africa Olympiad Academy', logoUrl: '/images/aoa.png', link: 'https://www.aoa.school/' },
  { id: 7, name: 'Global Talent Fund', logoUrl: '/images/global-talent.jfif', link: 'https://www.globtalent.org/' },
  { id: 8, name: 'Ministry of Innovation and Technology', logoUrl: '/images/mint.jpeg', link: 'http://www.mint.gov.et/' },
  { id: 3, name: 'Dia Company', logoUrl: '/images/dia.JPG', link: '#' },
  { id: 9, name: 'STEMpower', logoUrl: '/images/stem-power.png', link: 'https://www.stempower.org/' },
  { id: 1, name: 'Ast Company', logoUrl: '/images/ast.webp', link: 'https://asternega.com/' },
];

const PartnersSection = () => {
  return (
    <section id="partners-section" className="bg-slate-50 py-20 sm:py-24 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
            <Handshake size={13} className="text-enmo-gold" />
            Strategic Collaborations
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-enmo-navy tracking-tight">
            Our Esteemed Partners
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Collaborating with leading national and international institutions to advance mathematics in Ethiopia.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 items-stretch">
          {staticPartners.map((partner) => {
            const isExternal = partner.link && partner.link !== '#';
            return (
              <a
                key={partner.id}
                href={partner.link || '#'}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 shadow-sm hover:shadow-lg hover:border-enmo-blue hover:-translate-y-0.5 transition-all group"
                aria-label={`Visit ${partner.name}`}
              >
                <img
                  className="h-16 max-w-full object-contain grayscale opacity-75 transition-all duration-300 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105"
                  src={partner.logoUrl}
                  alt={`${partner.name} Logo`}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://placehold.co/150x80/f1f5f9/0b2545?text=Logo';
                  }}
                />
                <span className="text-[10px] font-semibold text-slate-500 text-center line-clamp-1 group-hover:text-enmo-navy">
                  {partner.name}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;