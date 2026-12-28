// import React, { useState, useContext, useEffect } from 'react';
// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import axios from 'axios';
// import { AuthContext } from '../../context/AuthContext';
// import { API_BASE_URL } from '../../utils/constants';
// // 1. Added Eye and EyeOff icons
// import { AlertCircle, CheckCircle, Mail, KeyRound, Eye, EyeOff } from 'lucide-react';

// const LoginPage = () => {
//     const [email, setEmail] = useState('');
//     const [password, setPassword] = useState('');
//     // 2. State to toggle password visibility
//     const [showPassword, setShowPassword] = useState(false);
    
//     const [error, setError] = useState('');
//     const [success, setSuccess] = useState('');
//     const [isLoading, setIsLoading] = useState(false);
    
//     const [showResetPrompt, setShowResetPrompt] = useState(false);
    
//     const navigate = useNavigate();
//     const location = useLocation();
//     const { handleLogin, isLoggedIn, isAuthReady } = useContext(AuthContext);

//     const from = location.state?.from?.pathname || "/";

//     useEffect(() => {
//         if (isAuthReady && isLoggedIn) {
//             navigate(from, { replace: true });
//         }
//     }, [isAuthReady, isLoggedIn, navigate, from]);

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError('');
//         setSuccess('');
//         setShowResetPrompt(false);
//         setIsLoading(true);

//         try {
//             const response = await axios.post(`${API_BASE_URL}/members/login`, { email, password });
//             const { token, data: memberData } = response.data;
//             handleLogin(token, memberData.role, memberData.full_name, memberData.email);
//             navigate(from, { replace: true });
//         } catch (err) {
//             const message = err.response?.data?.message || 'An unknown login error occurred.';
//             const status = err.response?.status;
            
//             if (status === 401) {
//                 setError('Login failed: Invalid email or password.');
//                 setShowResetPrompt(true);
//             } else {
//                 setError(message);
//             }
//         } finally {
//             setIsLoading(false);
//         }
//     };
    
//     const handleRequestResetLink = async () => {
//         setIsLoading(true);
//         setError('');
//         setSuccess('');
//         try {
//             await axios.post(`${API_BASE_URL}/members/forgotpassword`, { email });
//             setSuccess('If an account with that email exists, a password reset link has been sent.');
//             setShowResetPrompt(false);
//         } catch (err) {
//             setError(err.response?.data?.message || 'Failed to send reset link. Please try again later.');
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     if (!isAuthReady) {
//         return <div className="flex items-center justify-center min-h-screen">Loading authentication...</div>;
//     }

//     return (
//         <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
//             <div className="bg-white p-8 sm:p-10 rounded-xl shadow-2xl w-full max-w-md border border-gray-200">
//                 <h2 className="text-3xl font-extrabold text-center text-indigo-900 mb-2">Welcome Back</h2>
//                 <p className="text-center text-gray-600 mb-8">Sign in to your EMPA account.</p>

//                 {success && <div className="flex items-center gap-3 bg-green-100 text-green-800 p-3 rounded-lg mb-6"><CheckCircle size={20} />{success}</div>}
//                 {error && <div className="flex items-center gap-3 bg-red-100 text-red-700 p-3 rounded-lg mb-6"><AlertCircle size={20} />{error}</div>}

//                 {showResetPrompt && (
//                     <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6 rounded-r-lg" role="alert">
//                         <p className="font-bold text-amber-800">Password Incorrect?</p>
//                         <p className="text-sm text-amber-700 mt-1">You can try again or we can send you a password reset link.</p>
//                         <button
//                             onClick={handleRequestResetLink}
//                             disabled={isLoading}
//                             className="mt-3 w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-md transition-all disabled:bg-amber-300"
//                         >
//                             <Mail size={16} />
//                             {isLoading ? 'Sending...' : 'Send Reset Link to this Email'}
//                         </button>
//                     </div>
//                 )}

//                 <form onSubmit={handleSubmit} className="space-y-6">
//                     <div>
//                         <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
//                         <input 
//                             type="email" 
//                             id="email" 
//                             className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
//                             value={email} 
//                             onChange={(e) => setEmail(e.target.value)} 
//                             required 
//                         />
//                     </div>

//                     {/* --- 3. PASSWORD INPUT WITH TOGGLE --- */}
//                     <div>
//                         <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
//                         <div className="relative">
//                             <input 
//                                 type={showPassword ? 'text' : 'password'} 
//                                 id="password" 
//                                 className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
//                                 value={password} 
//                                 onChange={(e) => setPassword(e.target.value)} 
//                                 required 
//                             />
//                             <button
//                                 type="button"
//                                 onClick={() => setShowPassword((prev) => !prev)}
//                                 className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-indigo-600 focus:outline-none"
//                                 aria-label={showPassword ? "Hide password" : "Show password"}
//                             >
//                                 {showPassword ? (
//                                     <EyeOff size={18} />
//                                 ) : (
//                                     <Eye size={18} />
//                                 )}
//                             </button>
//                         </div>
//                     </div>

//                     <button 
//                         type="submit" 
//                         className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white p-3 rounded-md font-semibold hover:bg-indigo-700 disabled:bg-indigo-400" 
//                         disabled={isLoading}
//                     >
//                         <KeyRound size={18} />
//                         {isLoading ? 'Logging In...' : 'Login'}
//                     </button>
//                 </form>

//                 <div className="text-center text-sm mt-6">
//                     <Link to="/forgot-password" className="text-indigo-600 hover:underline">Forgot password?</Link>
//                     <span className="mx-2 text-gray-400">|</span>
//                     <Link to="/register" className="text-indigo-600 hover:underline">Create an account</Link>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default LoginPage;

// src/components/pages/LoginPage.js
import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { API_BASE_URL } from '../../utils/constants';
import {
  AlertCircle,
  CheckCircle,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  Lock,
  ArrowRight,
  Award
} from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showResetPrompt, setShowResetPrompt] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { handleLogin, isLoggedIn, isAuthReady } = useContext(AuthContext);

  const from = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/';

  useEffect(() => {
    if (isAuthReady && isLoggedIn) {
      navigate(from, { replace: true });
    }
  }, [isAuthReady, isLoggedIn, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setShowResetPrompt(false);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/members/login`, {
        email: email.trim().toLowerCase(),
        password
      });
      const { token, data: memberData } = response.data;
      handleLogin(token, memberData.role, memberData.full_name, memberData.email);
      navigate(from, { replace: true });
    } catch (err) {
      const message = err.response?.data?.message || 'An unknown login error occurred.';
      const status = err.response?.status;

      if (status === 401) {
        setError('Login failed: Invalid email or password.');
        setShowResetPrompt(true);
      } else {
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestResetLink = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your email address first.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');
    try {
      await axios.post(`${API_BASE_URL}/members/forgotpassword`, { email: cleanEmail });
      setSuccess('If an account with that email exists, a password reset link has been sent.');
      setShowResetPrompt(false);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to send reset link. Please try again later.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#061528] font-sans">
        <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-white/10 border border-white/15 text-xs font-mono uppercase tracking-wider text-[#F2C94C]">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#F2C94C] border-t-transparent" />
          Loading Authentication...
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] px-4 py-12 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-white/15 overflow-hidden">
        {/* Simple Midnight Navy Header */}
        <div className="bg-[#061528] px-6 py-6 text-center border-b-2 border-[#C69214] space-y-1">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Welcome Back</h2>
          <p className="text-xs text-slate-300">
            Sign in to your EMPA Member, Editorial, or Conference account.
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-5">
          {success && (
            <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs font-semibold">
              <CheckCircle size={17} className="shrink-0 mt-0.5 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl text-xs font-semibold">
              <AlertCircle size={17} className="shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {showResetPrompt && (
            <div
              className="bg-amber-50 border border-amber-200 border-l-4 border-l-[#C69214] p-4 rounded-xl"
              role="alert"
            >
              <p className="text-xs font-bold text-[#061528]">Password Incorrect?</p>
              <p className="text-xs text-slate-600 mt-1">
                You can try again or we can send a password reset link to your email.
              </p>
              <button
                type="button"
                onClick={handleRequestResetLink}
                disabled={isLoading || !email.trim()}
                className="mt-3 w-full flex items-center justify-center gap-2 bg-[#C69214] hover:bg-[#b08010] text-[#061528] text-xs font-extrabold uppercase tracking-wider py-2.5 px-4 rounded-xl transition disabled:opacity-50"
              >
                <Mail size={15} />
                {isLoading ? 'Sending...' : 'Send Reset Link to this Email'}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="email"
                  id="email"
                  autoComplete="email"
                  placeholder="you@university.edu.et"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-[#134074] focus:outline-none transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-[#0B2545] hover:bg-[#134074] text-white py-3 px-4 rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow-md active:scale-[0.99] disabled:opacity-50"
            >
              <KeyRound size={16} className="text-[#F2C94C]" />
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center justify-center gap-3 text-xs pt-1">
            <Link to="/forgot-password" className="text-[#134074] font-semibold hover:underline">
              Forgot password?
            </Link>
            <span className="text-slate-300">|</span>
            <Link to="/register" className="text-[#134074] font-semibold hover:underline">
              Create an account
            </Link>
          </div>

          {/* Prominent ENMO Olympiad Login Callout */}
          <div className="pt-4 border-t border-slate-200">
            <div className="rounded-xl bg-[#0B2545]/[0.04] border border-[#C69214]/45 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#061528]">
                <Award size={16} className="text-[#C69214] shrink-0" />
                <span className="text-xs font-extrabold uppercase tracking-wide">
                  ENMO Olympiad Portal
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                National Mathematics Olympiad students, center coordinators, and admins sign in separately.
              </p>
              <Link
                to="/olympiad/student/login"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C69214] hover:bg-[#b08010] text-[#061528] text-xs font-extrabold uppercase tracking-wider transition shadow-xs"
              >
                <span>Go to ENMO Login</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;