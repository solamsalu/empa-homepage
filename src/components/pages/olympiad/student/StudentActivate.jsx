import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, setAccessToken } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import usePageMeta from '../hooks/usePageMeta';
import PasswordInput from '../components/PasswordInput';

export default function StudentActivate() {
  usePageMeta({ title: 'Activate Account', noindex: true });
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [examId, setExamId] = useState('');
  const [activationCode, setActivationCode] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/student/activate', {
        method: 'POST',
        body: {
          exam_id: examId.trim().toUpperCase(),
          activation_code: activationCode.trim().toUpperCase(),
          password,
          email: email.trim() || undefined,
        },
      });
      setAccessToken(data.accessToken);
      setUser(data.user);
      navigate('/olympiad/student/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'We could not match that Exam ID and Activation Code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-4">
      <h1 className="text-2xl font-bold text-enmo-navy">Activate Your Student Account</h1>
      <p className="text-sm text-enmo-muted">
        Enter your Exam ID and 8-character Activation Code from your slip, then create a personal password.
      </p>

      {error && <div role="alert" className="enmo-banner enmo-banner-red">{error}</div>}

      <form onSubmit={onSubmit} className="enmo-card space-y-4">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>Exam ID</span>
          <input required type="text" value={examId} onChange={(e) => setExamId(e.target.value)} placeholder="ENMO-2026-AAU-00002" className="min-h-[44px] rounded-lg border-enmo-border font-enmo-mono uppercase" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>8-Character Activation Code</span>
          <input required minLength={8} maxLength={8} type="text" value={activationCode} onChange={(e) => setActivationCode(e.target.value)} placeholder="e.g., 2FRYJKS7" className="min-h-[44px] rounded-lg border-enmo-border font-enmo-mono uppercase tracking-widest" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>Create Password (min. 8 characters)</span>
          <PasswordInput required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>Email (Optional — for recovery)</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-[44px] rounded-lg border-enmo-border" />
        </label>
        <button type="submit" disabled={loading} className="enmo-btn enmo-btn-primary w-full min-h-[48px]">
          {loading ? 'Activating…' : 'Activate & Sign In'}
        </button>
        <p className="text-center text-sm text-enmo-muted">
          Already activated? <Link to="/olympiad/student/login" className="text-enmo-blue font-semibold underline">Sign in here</Link>
        </p>
      </form>
    </div>
  );
}