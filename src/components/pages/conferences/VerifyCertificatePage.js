import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck, ShieldAlert, Search, Award, Calendar, MapPin, BookOpen } from 'lucide-react';
import { API_BASE_URL } from '../../../utils/constants';
import LatexRenderer from '../../common/LatexRenderer';
import PresentationCertificateModal from './common/PresentationCertificateModal';

const VerifyCertificatePage = () => {
  const { certId: urlCertId } = useParams();
  const [queryId, setQueryId] = useState(urlCertId || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [showFullCert, setShowFullCert] = useState(false);

  const handleVerify = async (idToVerify) => {
    const cleanId = (idToVerify || queryId).trim().toUpperCase();
    if (!cleanId) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await axios.get(
        `${API_BASE_URL}/conference-papers/public/verify-certificate/${encodeURIComponent(cleanId)}`
      );
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Credential could not be verified. Please check the reference ID.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlCertId) {
      handleVerify(urlCertId);
    }
  }, [urlCertId]);

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 space-y-6 font-sans">
      <div className="bg-[#081529] text-white rounded-3xl p-8 shadow-xl space-y-3">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-black uppercase tracking-widest">
          <ShieldCheck size={14} /> EMPA Digital Credential Registry
        </span>
        <h1 className="text-2xl font-black tracking-tight">
          Verify Academic Presentation Certificate
        </h1>
        <p className="text-xs text-slate-300">
          Enter an official EMPA Certificate Reference ID (e.g., <code className="text-amber-300">EMPA-CERT-2026-1000</code>) to verify authenticity.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerify(queryId);
          }}
          className="flex flex-col sm:flex-row gap-2.5 pt-2"
        >
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value.toUpperCase())}
              placeholder="EMPA-CERT-2026-1000"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-slate-900 font-mono text-xs font-bold outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#081529] rounded-xl text-xs font-black uppercase tracking-wider transition"
          >
            {loading ? 'Verifying...' : 'Verify Credential'}
          </button>
        </form>
      </div>

      {error && (
        <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center gap-3 text-xs font-bold">
          <ShieldAlert className="shrink-0 text-red-600" size={20} />
          <span>{error}</span>
        </div>
      )}

      {result?.valid && result.data && (
        <div className="bg-white rounded-3xl border-2 border-emerald-500/40 p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2 text-emerald-700 font-black text-xs uppercase tracking-wider">
              <ShieldCheck size={18} /> Authentic Verified Credential
            </div>
            <span className="font-mono text-xs font-bold bg-slate-100 px-3 py-1 rounded-lg text-[#081529]">
              {result.certificateId}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Awarded To
            </span>
            <h2 className="text-xl font-serif font-bold text-[#081529]">
              {result.data.author_name || result.data.authors_list}
            </h2>
          </div>

          <div className="p-4 rounded-xl bg-[#fcfbf7] border border-slate-200 border-l-4 border-l-amber-500">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Presented Research Paper
            </span>
            <div className="font-serif font-bold text-sm text-[#081529]">
              <LatexRenderer content={result.data.title} />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-amber-600 shrink-0" />
              <span>{result.data.conference_title}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={14} className="text-amber-600 shrink-0" />
              <span>{result.data.host_institution}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-amber-600 shrink-0" />
              <span>
                {result.data.conference_start_date
                  ? new Date(result.data.conference_start_date).toLocaleDateString()
                  : 'Verified'}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setShowFullCert(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#081529] hover:bg-slate-800 text-amber-300 rounded-xl text-xs font-black uppercase tracking-wider transition"
            >
              <Award size={15} /> View &amp; Download Official Certificate
            </button>
          </div>
        </div>
      )}

      {showFullCert && result?.data && (
        <PresentationCertificateModal
          paper={result.data}
          onClose={() => setShowFullCert(false)}
        />
      )}
    </div>
  );
};

export default VerifyCertificatePage;