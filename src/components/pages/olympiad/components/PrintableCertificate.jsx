import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

export default function PrintableCertificate({ cert }) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.eth-math.org';
  const verifyUrl = `${origin}/olympiad/verify/${cert.verification_code}`;
  const awardLabel = cert.certificate_type.replace('_', ' ');

  return (
    <div className="enmo-cert-sheet bg-white border-4 border-double border-enmo-navy outline outline-2 outline-enmo-gold -outline-offset-8 px-10 py-12 text-center max-w-4xl mx-auto shadow-xl">
      <p className="text-enmo-gold-text font-bold tracking-[0.2em] uppercase text-xs">
        Ethiopian Mathematics Professionals Association (EMPA)
      </p>
      <h2 className="text-enmo-navy text-3xl sm:text-4xl font-extrabold mt-3 mb-1 capitalize">
        Certificate of {awardLabel}
      </h2>
      <p className="text-enmo-muted text-sm mb-8">
        {cert.year} Ethiopian National Mathematics Olympiad (ENMO)
      </p>

      <p className="text-sm text-enmo-muted">This prestigious certificate is proudly awarded to</p>
      <p className="text-3xl sm:text-4xl font-bold text-enmo-navy border-b border-enmo-border inline-block px-8 pb-2 my-3">
        {cert.full_name}
      </p>

      <p className="text-base text-slate-800 max-w-2xl mx-auto leading-relaxed mb-10">
        of <strong>{cert.school_name}</strong> ({cert.university_center}, Grade {cert.grade}),
        in recognition of mathematical excellence and achievement as{' '}
        <strong className="capitalize">{awardLabel}</strong>.
      </p>

      <div className="flex flex-wrap justify-between items-end gap-6 mt-8 pt-4 text-left">
        <div className="space-y-1">
          <div className="w-48 border-b border-slate-400 mb-2" />
          <p className="font-bold text-sm text-enmo-navy">[PLACEHOLDER: EMPA Signatory Name]</p>
          <p className="text-xs text-enmo-muted">[PLACEHOLDER: President / ENMO Chair, EMPA]</p>
        </div>

        <div className="flex items-center gap-3 text-right ml-auto">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-enmo-gold-text">Verify Authenticity</p>
            <p className="font-enmo-mono text-xs font-bold text-enmo-navy">{cert.verification_code}</p>
            <p className="text-[11px] text-enmo-muted">Scan QR or visit eth-math.org/olympiad/verify</p>
          </div>
          <div className="p-1.5 bg-white border border-slate-200 rounded-lg">
            <QRCodeSVG value={verifyUrl} size={84} fgColor="#0B2545" bgColor="#FFFFFF" level="M" />
          </div>
        </div>
      </div>
    </div>
  );
}