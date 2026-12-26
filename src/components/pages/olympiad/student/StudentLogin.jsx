import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, LogIn, KeyRound, GraduationCap, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usePageMeta from '../hooks/usePageMeta';
import PasswordInput from '../components/PasswordInput';

export default function StudentLogin() {
  usePageMeta({ title: 'Olympiad Sign In', noindex: true });
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(identifier.trim(), password);
      if (user.role === 'super_admin') navigate('/olympiad/admin/overview', { replace: true });
      else if (user.role === 'center_admin') navigate('/olympiad/center/dashboard', { replace: true });
      else navigate('/olympiad/student/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid sign-in details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[78vh] py-10 sm:py-14 px-4 flex items-center justify-center">
      <div className="max-w-4xl w-full bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">

        {/* Left Prestige Identity Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#061528] via-enmo-navy to-enmo-blue text-white p-8 sm:p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div className="space-y-4 relative z-10">
            <Link
              to="/olympiad"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Olympiad Hub
            </Link>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-enmo-gold/20 border border-amber-300/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" /> Official ENMO Portal
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
              Welcome Back to ENMO
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Access your personal Olympiad scores, round qualification badges, and QR-verified certificates securely.
            </p>
          </div>

          <div className="space-y-3 relative z-10 text-xs text-slate-200 border-t border-white/15 pt-5">
            <div className="flex items-start gap-2.5">
              <GraduationCap className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span><strong>Students:</strong> Sign in with any past or current <strong>Exam ID</strong> (no email required).</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span><strong>Center &amp; Super Admins:</strong> Sign in using your assigned EMPA email.</span>
            </div>
          </div>

          <div className="absolute -right-12 -bottom-12 w-44 h-44 rounded-full bg-white/5 pointer-events-none" />
        </div>

        {/* Right Sign-In Form */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-enmo-navy">Sign In</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Enter your Exam ID, email, or phone number along with your password.
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-800">
              <span>Exam ID, Email, or Phone</span>
              <input
                required
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g., ENMO-2027-AAU-00001"
                className="w-full min-h-[46px] px-3.5 rounded-xl border-slate-300 text-sm sm:text-base focus:border-enmo-blue focus:ring-enmo-blue"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-800">
              <span>Password</span>
              <PasswordInput
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl border-slate-300 min-h-[46px]"
              />
            </label>

            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
              Sessions stay signed in securely for 30 days on this device for fast access on result-release days.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-xl bg-enmo-navy hover:bg-enmo-blue text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Signing In…' : 'Sign In to Portal'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <Link
              to="/olympiad/student/activate"
              className="w-full min-h-[44px] px-4 rounded-xl border-2 border-enmo-gold bg-enmo-gold-soft text-enmo-navy font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:brightness-95 transition"
            >
              <KeyRound className="w-4 h-4 text-enmo-gold-text" />
              Enrolled by Your Center? Activate Account &rarr;
            </Link>
            <p className="text-center text-xs sm:text-sm text-slate-500">
              New student without an Exam ID?{' '}
              <Link to="/olympiad/student/register" className="text-enmo-blue font-bold hover:underline">
                Self-Register Here
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}