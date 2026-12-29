import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../../context/AuthContext';
import { API_BASE_URL } from '../../../utils/constants';
import {
  FileText, Shield, Award, ArrowRight, Calendar, CheckCircle2, ShieldCheck,
} from 'lucide-react';
import ConferencePageHeader from './common/ConferencePageHeader';

const ConferencePortalPage = () => {
  const { userRole, userName, authToken } = useContext(AuthContext);
  const [conferenceStats, setConferenceStats] = useState({ activeConfs: 0, myPapers: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const role = userRole?.toLowerCase().trim() || 'member';
  const isAdminOrChair = ['admin', 'conference_manager'].includes(role);
  const isReviewer = ['scientific_committee', 'reviewer', 'admin', 'conference_manager'].includes(role);

  useEffect(() => {
    const fetchPortalStats = async () => {
      if (!authToken) { setIsLoading(false); return; }
      setIsLoading(true);
      try {
        const [confRes, paperRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/submissions/active`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API_BASE_URL}/conference-papers/author/my-papers`, {
            headers: { Authorization: `Bearer ${authToken}` },
          }).catch(() => ({ data: { data: [] } })),
        ]);
        setConferenceStats({
          activeConfs: confRes.data.data?.length || 0,
          myPapers: paperRes.data.data?.length || 0,
        });
      } catch (error) {
        console.error('Conference Portal Stats Error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPortalStats();
  }, [authToken]);

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-20">
      <ConferencePageHeader
        title="Conference Management Portal"
        subtitle={`Welcome back, ${userName || 'Scholar'} • Role: ${role.replace('_', ' ').toUpperCase()}`}
        backUrl="/conferences"
        breadcrumbs={[{ label: 'Conference Portal' }]}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 mt-6">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-xl bg-blue-50 text-enmo-blue border border-blue-100">
              <Calendar size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Windows</p>
              <p className="text-2xl font-extrabold text-enmo-navy enmo-num">
                {isLoading ? '…' : conferenceStats.activeConfs}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <FileText size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Submissions</p>
              <p className="text-2xl font-extrabold text-enmo-navy enmo-num">
                {isLoading ? '…' : conferenceStats.myPapers}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-xl bg-amber-50 text-enmo-gold-text border border-amber-200">
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Review Mode</p>
              <p className="text-sm font-extrabold text-emerald-700 mt-0.5 flex items-center gap-1">
                <CheckCircle2 size={16} /> Double-Blind Active
              </p>
            </div>
          </div>
        </div>

        {/* Workspace Cards */}
        <div className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text block">
              Operational Hubs
            </span>
            <h2 className="text-2xl font-extrabold text-enmo-navy tracking-tight">
              Select Your Conference Workspace
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              onClick={() => navigate('/conferences/author/dashboard')}
              className="group bg-white p-7 rounded-2xl border border-slate-200 border-t-4 border-t-enmo-blue hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between cursor-pointer space-y-6"
            >
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-blue-50 text-enmo-blue group-hover:bg-enmo-navy group-hover:text-white transition-colors w-fit">
                  <FileText size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-enmo-navy">Author Hub</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Submit research manuscripts with LaTeX formulas, track double-blind peer review, and upload camera-ready PDFs.
                  </p>
                </div>
              </div>
              <span className="text-enmo-blue text-xs font-bold uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Enter Author Hub <ArrowRight size={14} />
              </span>
            </div>

            <div
              onClick={() => isReviewer && navigate('/conferences/reviewer/dashboard')}
              className={`group bg-white p-7 rounded-2xl border border-slate-200 border-t-4 border-t-enmo-navy transition-all flex flex-col justify-between space-y-6 ${
                isReviewer ? 'hover:shadow-xl hover:-translate-y-0.5 cursor-pointer' : 'opacity-60 grayscale cursor-not-allowed'
              }`}
            >
              <div className="space-y-4">
                <div className={`p-3.5 rounded-xl transition-colors w-fit ${isReviewer ? 'bg-indigo-50 text-indigo-700 group-hover:bg-enmo-navy group-hover:text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <Award size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-enmo-navy">Reviewer Desk</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Accept review invitations, download blind manuscripts, and submit 5-point rubric evaluations and referee feedback.
                  </p>
                </div>
              </div>
              {isReviewer ? (
                <span className="text-enmo-navy text-xs font-bold uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Enter Reviewer Desk <ArrowRight size={14} />
                </span>
              ) : (
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  Restricted to Scientific Committee
                </span>
              )}
            </div>

            <div
              onClick={() => isAdminOrChair && navigate('/conferences/manager/dashboard')}
              className={`group bg-white p-7 rounded-2xl border border-slate-200 border-t-4 border-t-enmo-gold transition-all flex flex-col justify-between space-y-6 ${
                isAdminOrChair ? 'hover:shadow-xl hover:-translate-y-0.5 cursor-pointer' : 'opacity-60 grayscale cursor-not-allowed'
              }`}
            >
              <div className="space-y-4">
                <div className={`p-3.5 rounded-xl transition-colors w-fit ${isAdminOrChair ? 'bg-amber-50 text-enmo-gold-text group-hover:bg-enmo-gold group-hover:text-enmo-navy' : 'bg-slate-100 text-slate-400'}`}>
                  <Shield size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-enmo-navy">Chair Command Hub</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Triage submissions, assign conflict-free reviewers, schedule presentation rooms, and dispatch formal decisions.
                  </p>
                </div>
              </div>
              {isAdminOrChair ? (
                <span className="text-enmo-gold-text text-xs font-bold uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Enter Chair Command <ArrowRight size={14} />
                </span>
              ) : (
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  Restricted to Conference Managers &amp; Admins
                </span>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ConferencePortalPage;