import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usePageMeta from "../hooks/usePageMeta";
import PasswordInput from "../components/PasswordInput";

export default function StudentLogin() {
  usePageMeta({ title: "Sign In", noindex: true });
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(identifier.trim(), password);
      if (user.role === "super_admin")
        navigate("/olympiad/admin/overview", { replace: true });
      else if (user.role === "center_admin")
        navigate("/olympiad/center/dashboard", { replace: true });
      else navigate("/olympiad/student/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid sign-in details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-4">
      <h1 className="text-2xl font-bold text-enmo-navy">
        Sign In to ENMO Portal
      </h1>
      <p className="text-sm text-enmo-muted">
        Use any Exam ID from a current or past Olympiad year, or your registered
        email/phone.
      </p>

      {error && (
        <div role="alert" className="enmo-banner enmo-banner-red">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="enmo-card space-y-4">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>Exam ID, Email, or Phone</span>
          <input
            required
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="ENMO-2026-AAU-00002"
            className="min-h-[44px] rounded-lg border-enmo-border"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span>Password</span>
          <PasswordInput
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <p className="text-xs text-enmo-muted bg-slate-50 border border-slate-200 rounded-lg p-3">
          Your session stays signed in for 30 days on this device so you can
          check results fast on release day.
        </p>
        <button
          type="submit"
          disabled={loading}
          className="enmo-btn enmo-btn-primary w-full min-h-[48px]"
        >
          {loading ? "Signing In…" : "Sign In"}
        </button>
        <div className="pt-3 border-t border-slate-200 space-y-2.5">
          <Link
            to="/olympiad/student/activate"
            className="w-full min-h-[44px] px-4 rounded-lg border-2 border-enmo-gold bg-enmo-gold-soft text-enmo-navy font-bold text-sm flex items-center justify-center hover:brightness-95 transition"
          >
            Enrolled by Your Center? Activate Account &rarr;
          </Link>
          <p className="text-center text-sm text-enmo-muted">
            New student without an Exam ID?{' '}
            <Link to="/olympiad/student/register" className="text-enmo-blue font-semibold underline">
              Self-Register Here
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
