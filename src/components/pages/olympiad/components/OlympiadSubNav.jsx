import React, { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Compass, Trophy, Award, BookOpen, Calendar, LogIn, UserPlus, LayoutDashboard, LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getManifest } from '../services/staticData';

export default function OlympiadSubNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [regOpen, setRegOpen] = useState(false);

  useEffect(() => {
    getManifest()
      .then((m) => {
        const yr = m.years?.find((y) => y.year === m.activeYear);
        const now = Date.now();
        setRegOpen(
          yr?.status === 'registration_open' &&
          (!yr.registration_opens_at || now >= new Date(yr.registration_opens_at).getTime()) &&
          (!yr.registration_closes_at || now <= new Date(yr.registration_closes_at).getTime())
        );
      })
      .catch(() => {});
  }, []);

  const linkCls = ({ isActive }) =>
    `inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
      isActive
        ? 'bg-enmo-navy text-white shadow-sm'
        : 'text-slate-600 hover:text-enmo-navy hover:bg-slate-100'
    }`;

  const portalPath =
    user?.role === 'super_admin' ? '/olympiad/admin/overview'
    : user?.role === 'center_admin' ? '/olympiad/center/dashboard'
    : '/olympiad/student/dashboard';

  const portalLabel =
    user?.role === 'super_admin' ? 'Super Admin'
    : user?.role === 'center_admin' ? 'Center Portal'
    : 'My Dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/olympiad');
  };

  return (
    <nav className="sticky top-[64px] sm:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm print:hidden" aria-label="Olympiad Navigation">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
          <NavLink end to="/olympiad" className={linkCls}>
            <Compass className="w-4 h-4" /><span>Overview</span>
          </NavLink>
          <NavLink to="/olympiad/top-scorers" className={linkCls}>
            <Trophy className="w-4 h-4" /><span>Top Scorers</span>
          </NavLink>
          <NavLink to="/olympiad/winners" className={linkCls}>
            <Award className="w-4 h-4" /><span>Official Winners</span>
          </NavLink>
          <NavLink to="/olympiad/resources" className={linkCls}>
            <BookOpen className="w-4 h-4" /><span>Resources</span>
          </NavLink>
          <NavLink to="/olympiad/events" className={linkCls}>
            <Calendar className="w-4 h-4" /><span>Events</span>
          </NavLink>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link to={portalPath} className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg bg-enmo-blue text-white text-sm font-semibold hover:bg-enmo-blue-hover shadow-sm">
                <LayoutDashboard className="w-4 h-4" /><span>{portalLabel}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                <LogOut className="w-4 h-4" /><span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/olympiad/student/login" className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-slate-300 bg-white text-enmo-navy text-sm font-semibold hover:bg-slate-50">
                <LogIn className="w-4 h-4" /><span>Olympiad Sign In</span>
              </NavLink>
              {regOpen && (
                <NavLink to="/olympiad/student/register" className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-enmo-gold text-enmo-navy text-sm font-bold hover:brightness-95 shadow-sm">
                  <UserPlus className="w-4 h-4" /><span>Register</span>
                </NavLink>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}