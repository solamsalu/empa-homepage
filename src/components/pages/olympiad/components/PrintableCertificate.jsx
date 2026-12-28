// PrintableCertificate.jsx
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const formatAwardLabel = (type) => {
  if (!type) return 'Achievement';
  return String(type)
    .replace(/_/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatRoundLabel = (cert) => {
  if (!cert) return null;
  const rawRoundObj = cert.round && typeof cert.round === 'object' ? cert.round : null;

  const rawNum =
    cert.round_number ??
    cert.round_num ??
    cert.round_no ??
    rawRoundObj?.round_number ??
    rawRoundObj?.round_num ??
    (typeof cert.round === 'number' || /^\d+$/.test(String(cert.round || '').trim())
      ? cert.round
      : null);

  const rawTitle = (
    cert.round_name ||
    cert.round_title ||
    cert.round_label ||
    cert.stage_name ||
    cert.stage ||
    rawRoundObj?.round_name ||
    rawRoundObj?.title ||
    rawRoundObj?.name ||
    (typeof cert.round === 'string' && !/^\d+$/.test(cert.round.trim()) ? cert.round : '')
  )
    .toString()
    .trim();

  const hasNum = rawNum !== null && rawNum !== undefined && String(rawNum).trim() !== '';
  const numStr = hasNum ? String(rawNum).trim() : '';

  if (hasNum && rawTitle) {
    const alreadyHasRoundNum = new RegExp(`^round\\s*0?${numStr}\\b`, 'i').test(rawTitle);
    return alreadyHasRoundNum ? rawTitle : `Round ${numStr}: ${rawTitle}`;
  }
  if (hasNum) return `Round ${numStr}`;
  if (rawTitle) return rawTitle;
  return null;
};

export default function PrintableCertificate({ cert }) {
  const [logoError, setLogoError] = useState(false);
  const [sigError, setSigError] = useState(false);
  const [sealError, setSealError] = useState(false);

  if (!cert) return null;

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://www.eth-math.org';
  const publicBase = process.env.PUBLIC_URL || '';

  const verifyUrl = `${origin}/olympiad/verify/${cert.verification_code}`;
  const awardLabel = formatAwardLabel(cert.certificate_type);
  const roundLabel = formatRoundLabel(cert);
  const isParticipation = String(cert.certificate_type || '').toLowerCase() === 'participation';

  const signatoryName = cert.signatory_name || 'Samuel Asefa Fufa (PhD)';
  const signatoryTitle = cert.signatory_title || 'President, EMPA';

  const formattedIssuedDate = cert.issued_at
    ? new Date(String(cert.issued_at).replace(' ', 'T')).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    : null;

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 6mm;
          }
          html,
          body {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body *:not(:has(.enmo-cert-sheet)):not(.enmo-cert-sheet):not(.enmo-cert-sheet *) {
            display: none !important;
          }
          #root,
          body *:has(.enmo-cert-sheet) {
            display: block !important;
            position: static !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            box-shadow: none !important;
            background: transparent !important;
            min-height: 0 !important;
            height: auto !important;
            width: 100% !important;
            max-width: none !important;
          }
          .enmo-cert-sheet {
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            width: 100% !important;
            max-width: 282mm !important;
            min-height: 196mm !important;
            margin: 0 auto !important;
            box-shadow: none !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      <div className="enmo-cert-sheet relative flex flex-col justify-between bg-white border-4 border-double border-enmo-navy outline outline-2 outline-enmo-gold -outline-offset-8 px-8 sm:px-12 py-8 sm:py-10 print:px-12 print:py-10 text-center max-w-5xl mx-auto shadow-xl print:shadow-none">
        {/* Top Institutional Masthead */}
        <div className="flex flex-col items-center space-y-1.5">
          {!logoError ? (
            <img
              src={`${publicBase}/images/empa_logo.jpg`}
              alt="EMPA Logo"
              onError={() => setLogoError(true)}
              className="h-14 w-14 object-contain rounded-xl border border-slate-200 p-1 bg-white"
            />
          ) : (
            <div className="h-14 w-14 rounded-xl bg-enmo-navy text-enmo-gold flex items-center justify-center font-extrabold text-xs tracking-wider">
              EMPA
            </div>
          )}

          <p className="font-ethiopic text-sm font-bold text-enmo-navy tracking-wide">
            የኢትዮጵያ ማቲማቲክስ ባለሙያዎች ማህበር
          </p>
          <p className="text-enmo-gold-text font-bold tracking-[0.2em] uppercase text-xs">
            Ethiopian Mathematics Professionals Association (EMPA)
          </p>
        </div>

        {/* Center: Certificate Title, Round, Recipient & Citation */}
        <div className="my-auto py-4">
          <div className="mb-5">
            <h2 className="text-enmo-navy text-3xl sm:text-4xl font-extrabold tracking-tight">
              Certificate of {awardLabel}
            </h2>
            <div className="flex items-center justify-center gap-2 my-2.5">
              <span className="h-[1.5px] w-16 bg-enmo-gold/70" />
              <span className="h-2 w-2 rotate-45 bg-enmo-navy" />
              <span className="h-[1.5px] w-16 bg-enmo-gold/70" />
            </div>
            <p className="text-enmo-muted text-sm font-medium">
              {cert.year} Ethiopian National Mathematics Olympiad (ENMO)
            </p>
            {roundLabel && (
              <div className="mt-2">
                <span className="inline-block px-4 py-1 rounded-full bg-enmo-navy/5 border border-enmo-gold/60 text-enmo-navy font-enmo-mono text-xs font-bold uppercase tracking-wider">
                  {roundLabel}
                </span>
              </div>
            )}
          </div>

          <p className="text-sm text-enmo-muted">This prestigious certificate is proudly awarded to</p>
          <p className="text-3xl sm:text-4xl font-bold text-enmo-navy border-b-2 border-enmo-gold inline-block px-8 pb-1.5 my-2.5">
            {cert.full_name}
          </p>

          <p className="text-base text-slate-800 max-w-2xl mx-auto leading-relaxed mt-2">
            of <strong>{cert.school_name}</strong> ({cert.university_center}, Grade {cert.grade}),{' '}
            {isParticipation ? (
              <>
                in recognition of active participation and dedication{' '}
                {roundLabel ? (
                  <>
                    in <strong>{roundLabel}</strong> of the <strong>{cert.year} ENMO</strong>.
                  </>
                ) : (
                  <>
                    in the <strong>{cert.year} ENMO</strong>.
                  </>
                )}
              </>
            ) : (
              <>
                in recognition of mathematical excellence and distinguished achievement (
                <strong>{awardLabel}</strong>)
                {roundLabel ? (
                  <>
                    {' '}
                    in <strong>{roundLabel}</strong> of the <strong>{cert.year} ENMO</strong>.
                  </>
                ) : (
                  <>
                    {' '}
                    in the <strong>{cert.year} ENMO</strong>.
                  </>
                )}
              </>
            )}
          </p>
        </div>

        {/* Bottom: Enlarged Digital Signatory, Seal & QR Verification Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 items-end gap-4 pt-4 border-t border-slate-200 text-left">
          <div className="sm:col-span-5 print:col-span-5 flex flex-col items-center sm:items-start print:items-start text-center sm:text-left print:text-left">
            <div className="h-16 flex items-end justify-center sm:justify-start print:justify-start mb-1 overflow-visible">
              {!sigError ? (
                <img
                  src={`${publicBase}/images/signatures/president_signature.png`}
                  alt={`${signatoryName} Signature`}
                  onError={() => setSigError(true)}
                  className="max-h-16 w-auto max-w-[240px] object-contain mix-blend-multiply transform scale-125 origin-bottom translate-y-1.5"
                />
              ) : (
                <svg
                  viewBox="0 0 220 58"
                  className="h-14 w-48 text-enmo-navy transform translate-y-1"
                  aria-hidden="true"
                >
                  <path
                    d="M16,42 C28,12 44,10 50,32 C54,46 66,18 82,24 C96,29 102,44 120,28 C136,14 148,38 170,31 C186,26 196,34 208,29"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M26,48 C78,43 138,42 198,46"
                    fill="none"
                    stroke="#C69214"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
            <div className="relative z-10 w-64 border-b border-slate-400 mb-1.5" />
            <p className="font-bold text-sm text-enmo-navy">{signatoryName}</p>
            <p className="text-xs text-enmo-muted">{signatoryTitle}</p>
            {formattedIssuedDate && (
              <p className="font-enmo-mono text-[10px] text-enmo-muted mt-0.5">
                Issued: {formattedIssuedDate}
              </p>
            )}
          </div>

          <div className="sm:col-span-2 print:col-span-2 flex justify-center">
            {!sealError ? (
              <img
                src={`${publicBase}/images/empa_seal.png`}
                alt="Official EMPA Seal"
                onError={() => setSealError(true)}
                className="w-20 h-20 object-contain mix-blend-multiply"
              />
            ) : (
              <svg viewBox="0 0 120 120" className="w-20 h-20" aria-label="Official EMPA Seal">
                <circle cx="60" cy="60" r="54" fill="#FFFFFF" stroke="#0B2545" strokeWidth="2.5" />
                <circle
                  cx="60"
                  cy="60"
                  r="47"
                  fill="none"
                  stroke="#C69214"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
                <circle cx="60" cy="60" r="34" fill="#0B2545" />
                <text
                  x="60"
                  y="57"
                  textAnchor="middle"
                  fill="#F2C94C"
                  fontSize="11"
                  fontWeight="900"
                  fontFamily="sans-serif"
                  letterSpacing="1.5"
                >
                  EMPA
                </text>
                <text
                  x="60"
                  y="70"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="5.5"
                  fontWeight="700"
                  fontFamily="monospace"
                  letterSpacing="0.8"
                >
                  OFFICIAL SEAL
                </text>
              </svg>
            )}
          </div>

          <div className="sm:col-span-5 print:col-span-5 flex items-center justify-center sm:justify-end print:justify-end gap-3 text-right">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-enmo-gold-text">
                Verify Authenticity
              </p>
              <p className="font-enmo-mono text-xs font-bold text-enmo-navy tabular-nums">
                {cert.verification_code}
              </p>
              <p className="text-[11px] text-enmo-muted">
                Scan QR or visit eth-math.org/olympiad/verify
              </p>
            </div>
            <div className="p-1.5 bg-white border border-slate-200 rounded-lg shrink-0">
              <QRCodeSVG value={verifyUrl} size={76} fgColor="#0B2545" bgColor="#FFFFFF" level="M" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}