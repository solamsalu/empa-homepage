import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, setAccessToken } from '../services/apiClient';
import { getManifest, getYearOverview } from '../services/staticData';
import { useAuth } from '../context/AuthContext';
import usePageMeta from '../hooks/usePageMeta';
import PasswordInput from '../components/PasswordInput';

export default function StudentRegister() {
  usePageMeta({ title: 'Student Registration', noindex: true });
  const { setUser } = useAuth();

  const [centers, setCenters] = useState([]);
  const [activeYear, setActiveYear] = useState(null);
  const [regClosed, setRegClosed] = useState(false);
  const [form, setForm] = useState({
    first_name: '',
    father_name: '',
    grandfather_name: '',
    grade: '11',
    raw_school_name: '',
    university_center_id: '',
    gender: 'unspecified',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const m = await getManifest();
        
        const yr = m.years?.find((y) => y.year === m.activeYear);
        const now = Date.now();
        const open =
          yr?.status === 'registration_open' &&
          (!yr.registration_opens_at || now >= new Date(yr.registration_opens_at).getTime()) &&
          (!yr.registration_closes_at || now <= new Date(yr.registration_closes_at).getTime());
        if (!open) {
          setRegClosed(true);
          return;
        }
        
        setActiveYear(m.activeYearId || m.activeYear);
        const ov = await getYearOverview(m.activeYear);
        setCenters(ov.centers || []);
        if (ov.centers?.[0]?.id) {
          setForm((f) => ({ ...f, university_center_id: String(ov.centers[0].id) }));
        }
      } catch (_) {
        setError('Could not load university centers right now. Please refresh.');
      }
    })();
  }, []);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please check both password fields.');
      return;
    }

    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = form;
      const data = await apiRequest('/auth/student/register', {
        method: 'POST',
        body: {
          ...payload,
          olympiad_year_id: activeYear,
          grade: Number(form.grade),
          university_center_id: Number(form.university_center_id),
        },
      });
      setAccessToken(data.accessToken);
      setUser(data.user);
      setReceipt(data);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

    if (regClosed) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="enmo-card text-center space-y-3">
          <h1 className="text-xl font-bold text-enmo-navy">Registration Closed</h1>
          <p className="text-sm text-enmo-muted">
            Online student registration for this cycle is not currently open. Already enrolled? Sign in or activate your account below.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/olympiad/student/login" className="enmo-btn enmo-btn-primary">Olympiad Sign In</Link>
            <Link to="/olympiad/student/activate" className="enmo-btn enmo-btn-ghost">Activate Account</Link>
          </div>
        </div>
      </div>
    );
  }

  if (receipt) {
    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="enmo-card border-t-4 border-t-enmo-navy space-y-4">
          <span className="enmo-pill enmo-pill-qualified w-fit">Registration Confirmed</span>
          <h1 className="text-2xl font-bold text-enmo-navy">Save Your Unique Exam ID</h1>
          <p className="text-sm text-enmo-muted">
            Write down or screenshot this ID. You will need it on exam day and to sign in and check your results
            (even without an email or phone number).
          </p>
          <div className="bg-slate-50 border border-enmo-border rounded-lg p-4 text-center">
            <p className="text-xs uppercase tracking-wider font-bold text-enmo-gold-text">Exam ID</p>
            <p className="font-enmo-mono text-2xl font-bold text-enmo-navy mt-1 tabular-nums">
              {receipt.registration.exam_id}
            </p>
            <p className="text-sm text-slate-700 mt-2">{receipt.student.full_name}</p>
            <p className="text-xs text-enmo-muted">
              Grade {receipt.registration.grade} &middot; {receipt.registration.raw_school_name}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 print:hidden">
            <button type="button" onClick={() => window.print()} className="enmo-btn enmo-btn-ghost">
              Print / Save Exam ID Card
            </button>
            <Link to="/olympiad/student/dashboard" className="enmo-btn enmo-btn-primary">
              Go to My Dashboard &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-enmo-navy">Student Registration</h1>
      <p className="text-sm text-enmo-muted mt-1 mb-6">
        Use your exact three-part name as it appears on your school records. Already enrolled by your university center?{' '}
        <Link to="/olympiad/student/activate" className="text-enmo-blue font-semibold underline">
          Activate Account
        </Link>.
      </p>

      {error && <div role="alert" className="enmo-banner enmo-banner-red mb-4">{error}</div>}

      <form onSubmit={onSubmit} className="enmo-card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            ['first_name', 'First Name', 'e.g., Abebe'],
            ['father_name', "Father's Name", 'e.g., Bikila'],
            ['grandfather_name', "Grandfather's Name", 'e.g., Tadesse'],
          ].map(([key, label, ph]) => (
            <label key={key} className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
              <span>{label} *</span>
              <input
                required
                type="text"
                value={form[key]}
                onChange={update(key)}
                placeholder={ph}
                className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base"
              />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            <span>Gender *</span>
            <select
              value={form.gender}
              onChange={update('gender')}
              className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base bg-white"
            >
              <option value="unspecified">Select Gender…</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
            <span>Date of Birth (Optional)</span>
            <input
              type="date"
              value={form.date_of_birth || ''}
              onChange={update('date_of_birth')}
              className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            <span>Grade *</span>
            <select
              value={form.grade}
              onChange={update('grade')}
              className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base"
            >
              {[9, 10, 11, 12].map((g) => <option key={g} value={String(g)}>Grade {g}</option>)}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            <span>Preferred Exam Center *</span>
            <select
              required
              value={form.university_center_id}
              onChange={update('university_center_id')}
              className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base"
            >
              {[...new Set(centers.map((c) => c.region))].sort().map((rg) => (
                <optgroup key={rg} label={rg}>
                  {centers
                    .filter((c) => c.region === rg)
                    .map((c) => (
                      <option key={c.code} value={String(c.id)}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
          <span>School Name *</span>
          <input
            required
            type="text"
            value={form.raw_school_name}
            onChange={update('raw_school_name')}
            placeholder="Type your full school name"
            className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            <span>Phone (Optional)</span>
            <input
              type="tel"
              value={form.phone}
              onChange={update('phone')}
              className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            <span>Email (Optional)</span>
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              className="min-h-[44px] rounded-lg border-enmo-border font-normal text-base"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            <span>Create Password (min. 8 chars) *</span>
            <PasswordInput
              required
              minLength={8}
              autoComplete="new-password"
              value={form.password}
              onChange={update('password')}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            <span>Confirm Password *</span>
            <PasswordInput
              required
              minLength={8}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
            />
          </label>
        </div>

        {form.confirmPassword && form.password !== form.confirmPassword && (
          <p className="text-xs font-semibold text-enmo-danger-fg">Passwords do not match.</p>
        )}

        <button
          type="submit"
          disabled={submitting || !centers.length}
          className="enmo-btn enmo-btn-primary w-full min-h-[48px] text-base"
        >
          {submitting ? 'Submitting Registration…' : 'Complete Registration'}
        </button>
      </form>
    </div>
  );
}