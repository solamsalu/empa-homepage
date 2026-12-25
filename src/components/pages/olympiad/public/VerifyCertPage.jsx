import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta';

export default function VerifyCertPage() {
  usePageMeta({ title: 'Verify Certificate', noindex: true });
  const { code: routeCode } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(routeCode || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runVerify = async (targetCode) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/v1/olympiad/public/verify/${encodeURIComponent(clean)}`);
      if (res.status === 404) { setResult({ status: 'not_found' }); return; }
      if (!res.ok) throw new Error('ERR');
      setResult(await res.json());
    } catch (_) {
      setResult({ status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (routeCode) runVerify(routeCode); }, [routeCode]);

  const onSubmit = (e) => {
    e.preventDefault();
    const clean = input.trim().toUpperCase();
    if (clean) navigate(`/olympiad/verify/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10 space-y-4">
      <h1 className="text-2xl font-bold text-enmo-navy">Verify an ENMO Certificate</h1>
      <form onSubmit={onSubmit} className="enmo-card">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>Certificate Verification Code</span>
          <input
            type="text"
            className="min-h-[44px] rounded-lg border-enmo-border font-enmo-mono uppercase"
            placeholder="e.g., EMPA-2026-8F3A9C1B"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="enmo-btn enmo-btn-primary w-fit" disabled={loading}>
          {loading ? 'Checking…' : 'Verify Authenticity'}
        </button>
      </form>

      {result?.status === 'valid' && (
        <div className="enmo-banner enmo-banner-teal" role="status">
          <strong>Verified Authentic</strong>
          <p>
            Issued to <strong>{result.full_name}</strong> ({result.certificate_type.replace('_', ' ')})
            for the {result.year} ENMO &middot; {result.school_name} ({result.university_center}).
          </p>
        </div>
      )}
      {result?.status === 'revoked' && (
        <div className="enmo-banner enmo-banner-red" role="alert">
          <strong>Revoked Certificate</strong>
          <p>This code is no longer valid. Contact olympiad@eth-math.org for verification assistance.</p>
        </div>
      )}
      {result?.status === 'not_found' && (
        <div className="enmo-banner enmo-banner-amber" role="alert">
          <p>No certificate matches that code. Double-check all characters and try again.</p>
        </div>
      )}
      {result?.status === 'error' && (
        <div className="enmo-banner enmo-banner-amber" role="alert">
          <p>Could not verify right now. Please try again in a moment.</p>
        </div>
      )}
    </div>
  );
}