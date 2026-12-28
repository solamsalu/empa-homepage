// import React, { useState, useMemo } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import { API_BASE_URL } from '../../utils/constants';
// import PrimaryButton from '../common/PrimaryButton';
// // 1. Imported Eye and EyeOff from lucide-react
// import { User, Briefcase, Lock, ArrowRight, ArrowLeft, CheckCircle2, XCircle, Eye, EyeOff } from 'lucide-react';

// const PasswordRequirement = ({ met, text }) => (
//     <li className={`flex items-center transition-colors duration-300 ${met ? 'text-green-600' : 'text-gray-500'}`}>
//         {met ? <CheckCircle2 size={14} className="mr-2 flex-shrink-0" /> : <XCircle size={14} className="mr-2 flex-shrink-0" />}
//         <span className="text-xs">{text}</span>
//     </li>
// );

// const RegisterPage = () => {
//     const [step, setStep] = useState(1);
//     const [formData, setFormData] = useState({
//         fullName: '', email: '', password: '', confirmPassword: '', phoneNumber: '',
//         address: '', institution: '', academicRank: 'Mr.', membershipType: 'Professional'
//     });

//     // 2. Separate visibility toggles for Password and Confirm Password
//     const [showPassword, setShowPassword] = useState(false);
//     const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//     const [error, setError] = useState('');
//     const [success, setSuccess] = useState('');
//     const [isLoading, setIsLoading] = useState(false);
//     const navigate = useNavigate();

//     const passwordCriteria = useMemo(() => {
//         const pw = formData.password;
//         return {
//             length: pw.length >= 8,
//             lowercase: /[a-z]/.test(pw),
//             uppercase: /[A-Z]/.test(pw),
//             number: /[0-9]/.test(pw),
//             specialChar: /[!@#$%^&*()]/.test(pw)
//         };
//     }, [formData.password]);
    
//     const isPasswordValid = Object.values(passwordCriteria).every(Boolean);

//     const handleChange = (e) => {
//         setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
//     };

//     const nextStep = () => {
//         setError('');
//         setStep(prev => Math.min(prev + 1, 3));
//     };
//     const prevStep = () => {
//         setError('');
//         setStep(prev => Math.max(prev - 1, 1));
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError('');
//         if (!isPasswordValid) {
//             setError('Password does not meet all strength requirements.');
//             return;
//         }
//         if (formData.password !== formData.confirmPassword) {
//             setError('Passwords do not match.');
//             return;
//         }
        
//         setIsLoading(true);
//         try {
//             await axios.post(`${API_BASE_URL}/members/register`, {
//                 full_name: formData.fullName,
//                 email: formData.email,
//                 password: formData.password,
//                 phone_number: formData.phoneNumber,
//                 address: formData.address,
//                 institution: formData.institution,
//                 academic_rank: formData.academicRank,
//                 membership_type: formData.membershipType,
//             });
//             setSuccess('Registration successful! Your application is pending approval. You will be redirected to the login page.');
//             setTimeout(() => navigate('/login'), 4000);
//         } catch (err) {
//             setError(err.response?.data?.message || 'An error occurred during registration.');
//         } finally {
//             setIsLoading(false);
//         }
//     };
    
//     const steps = [
//         { id: 1, name: 'Personal', icon: <User size={24}/> },
//         { id: 2, name: 'Professional', icon: <Briefcase size={24}/> },
//         { id: 3, name: 'Security', icon: <Lock size={24}/> },
//     ];
    
//     const isStepValid = () => {
//         if (step === 1) return formData.fullName && formData.email;
//         if (step === 2) return formData.academicRank && formData.institution;
//         return true;
//     };

//     return (
//         <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4 font-sans">
//             <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-xl w-full max-w-lg">
//                 <h2 className="text-3xl font-extrabold text-center text-blue-900 mb-2">Join the Association</h2>
//                 <p className="text-center text-gray-600 mb-8">Complete the steps below to apply for membership.</p>

//                 {/* Progress Bar */}
//                 <div className="flex items-start justify-between mb-8">
//                     {steps.map((s, index) => (
//                         <React.Fragment key={s.id}>
//                             <div className="flex flex-col items-center text-center w-1/3">
//                                 <div className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors duration-300 border-2 ${step >= s.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-400'}`}>
//                                     {s.icon}
//                                 </div>
//                                 <p className={`mt-2 text-sm font-semibold ${step >= s.id ? 'text-blue-600' : 'text-gray-500'}`}>{s.name}</p>
//                             </div>
//                             {index < steps.length - 1 && <div className={`flex-grow h-1 mt-6 transition-colors duration-300 ${step > s.id ? 'bg-blue-600' : 'bg-gray-200'}`}></div>}
//                         </React.Fragment>
//                     ))}
//                 </div>

//                 {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-6 text-center">{error}</div>}
//                 {success && <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-6 text-center">{success}</div>}

//                 <form onSubmit={handleSubmit}>
//                     <div className="space-y-5">
//                         {step === 1 && (
//                             <div className="space-y-5">
//                                 <div><label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label><input id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} required className="w-full p-3 border border-gray-300 rounded-lg" /></div>
//                                 <div><label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label><input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className="w-full p-3 border border-gray-300 rounded-lg" /></div>
//                                 <div><label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label><input id="phoneNumber" name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg" /></div>
//                             </div>
//                         )}
//                         {step === 2 && (
//                             <div className="space-y-5">
//                                 <div><label htmlFor="academicRank" className="block text-sm font-medium text-gray-700 mb-1">Title / Rank *</label><select id="academicRank" name="academicRank" value={formData.academicRank} onChange={handleChange} required className="w-full p-3 border border-gray-300 rounded-lg bg-white"><option>Mr.</option><option>Ms.</option><option>Mrs.</option><option>Dr.</option><option>Prof.</option></select></div>
//                                 <div><label htmlFor="institution" className="block text-sm font-medium text-gray-700 mb-1">Institution / Organization *</label><input id="institution" name="institution" value={formData.institution} onChange={handleChange} required className="w-full p-3 border border-gray-300 rounded-lg" /></div>
//                                 <div><label htmlFor="membershipType" className="block text-sm font-medium text-gray-700 mb-1">Membership Type *</label><select id="membershipType" name="membershipType" value={formData.membershipType} onChange={handleChange} required className="w-full p-3 border border-gray-300 rounded-lg bg-white"><option>Professional</option><option>Student</option><option>Lifetime</option></select></div>
//                                 <div><label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">Address</label><input id="address" name="address" value={formData.address} onChange={handleChange} placeholder="(Optional)" className="w-full p-3 border border-gray-300 rounded-lg" /></div>
//                             </div>
//                         )}
                        
//                         {/* --- 3. STEP 3: SECURITY (WITH TOGGLES) --- */}
//                         {step === 3 && (
//                             <div className="space-y-5">
//                                 {/* Password Field */}
//                                 <div>
//                                     <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
//                                     <div className="relative">
//                                         <input 
//                                             id="password" 
//                                             name="password" 
//                                             type={showPassword ? "text" : "password"} 
//                                             value={formData.password} 
//                                             onChange={handleChange} 
//                                             required 
//                                             className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" 
//                                         />
//                                         <button
//                                             type="button"
//                                             onClick={() => setShowPassword(prev => !prev)}
//                                             className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-blue-600 focus:outline-none"
//                                             aria-label={showPassword ? "Hide password" : "Show password"}
//                                         >
//                                             {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
//                                         </button>
//                                     </div>
//                                 </div>

//                                 {/* Password Requirements Checklist */}
//                                 <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 p-3 rounded-md bg-gray-50 border">
//                                     {Object.entries(passwordCriteria).map(([key, met]) => (
//                                         <PasswordRequirement 
//                                             key={key} 
//                                             met={met} 
//                                             text={{
//                                                 length: '8+ Characters', 
//                                                 lowercase: '1 Lowercase', 
//                                                 uppercase: '1 Uppercase', 
//                                                 number: '1 Number', 
//                                                 specialChar: '1 Special (!@#..)'
//                                             }[key]} 
//                                         />
//                                     ))}
//                                 </ul>

//                                 {/* Confirm Password Field */}
//                                 <div>
//                                     <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
//                                     <div className="relative">
//                                         <input 
//                                             id="confirmPassword" 
//                                             name="confirmPassword" 
//                                             type={showConfirmPassword ? "text" : "password"} 
//                                             value={formData.confirmPassword} 
//                                             onChange={handleChange} 
//                                             required 
//                                             className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" 
//                                         />
//                                         <button
//                                             type="button"
//                                             onClick={() => setShowConfirmPassword(prev => !prev)}
//                                             className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-blue-600 focus:outline-none"
//                                             aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
//                                         >
//                                             {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
//                                         </button>
//                                     </div>
//                                 </div>
//                             </div>
//                         )}
//                     </div>

//                     <div className="pt-6 mt-8 border-t border-gray-200 flex justify-between items-center">
//                         <button type="button" onClick={prevStep} disabled={step === 1 || isLoading} className="flex items-center gap-2 px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg disabled:opacity-50 transition-all hover:bg-gray-300">
//                             <ArrowLeft size={18} /> Back
//                         </button>
                        
//                         {step < 3 ? (
//                             <PrimaryButton type="button" onClick={nextStep} disabled={!isStepValid() || isLoading}>
//                                 Next <ArrowRight size={18} />
//                             </PrimaryButton>
//                         ) : (
//                             <PrimaryButton type="submit" disabled={isLoading || !isPasswordValid || formData.password !== formData.confirmPassword}>
//                                 {isLoading ? 'Submitting...' : 'Complete Registration'}
//                             </PrimaryButton>
//                         )}
//                     </div>
//                 </form>
                
//                 <p className="text-center text-sm mt-8">Already have an account? <Link to="/login" className="text-blue-600 hover:underline font-medium">Login here</Link></p>
//             </div>
//         </div>
//     );
// };

// export default RegisterPage;



// src/components/pages/SignupPage.js
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/constants';
import PrimaryButton from '../common/PrimaryButton';
import {
  User,
  Briefcase,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Award,
  AlertCircle
} from 'lucide-react';

const PasswordRequirement = ({ met, text }) => (
  <li
    className={`flex items-center transition-colors duration-200 ${
      met ? 'text-emerald-700 font-semibold' : 'text-slate-500'
    }`}
  >
    {met ? (
      <CheckCircle2 size={14} className="mr-2 flex-shrink-0 text-emerald-600" />
    ) : (
      <XCircle size={14} className="mr-2 flex-shrink-0 text-slate-400" />
    )}
    <span className="text-xs">{text}</span>
  </li>
);

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    address: '',
    institution: '',
    academicRank: 'Mr.',
    membershipType: 'Professional'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const passwordCriteria = useMemo(() => {
    const pw = formData.password;
    return {
      length: pw.length >= 8,
      lowercase: /[a-z]/.test(pw),
      uppercase: /[A-Z]/.test(pw),
      number: /[0-9]/.test(pw),
      specialChar: /[!@#$%^&*()]/.test(pw)
    };
  }, [formData.password]);

  const isPasswordValid = Object.values(passwordCriteria).every(Boolean);
  const passwordsMatch =
    formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isStepValid = () => {
    if (step === 1) {
      return (
        formData.fullName.trim().length > 0 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
      );
    }
    if (step === 2) {
      return Boolean(formData.academicRank && formData.institution.trim());
    }
    return true;
  };

  const nextStep = () => {
    if (!isStepValid()) return;
    setError('');
    setStep((prev) => Math.min(prev + 1, 3));
  };

  const prevStep = () => {
    setError('');
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Advance cleanly if user presses Enter on Step 1 or Step 2
    if (step < 3) {
      nextStep();
      return;
    }

    setError('');
    if (!isPasswordValid) {
      setError('Password does not meet all strength requirements.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/members/register`, {
        full_name: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone_number: formData.phoneNumber.trim(),
        address: formData.address.trim(),
        institution: formData.institution.trim(),
        academic_rank: formData.academicRank,
        membership_type: formData.membershipType
      });
      setSuccess(
        'Registration successful! Your application is pending approval. Redirecting to login...'
      );
      redirectTimerRef.current = setTimeout(() => navigate('/login'), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during registration.');
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { id: 1, name: 'Personal', icon: <User size={18} /> },
    { id: 2, name: 'Professional', icon: <Briefcase size={18} /> },
    { id: 3, name: 'Security', icon: <Lock size={18} /> }
  ];

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#061528] via-[#0B2545] to-[#134074] px-4 py-12 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-white/15 overflow-hidden">
        {/* Simple Midnight Navy Header */}
        <div className="bg-[#061528] px-6 py-6 text-center border-b-2 border-[#C69214] space-y-1">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Join the Association
          </h2>
          <p className="text-xs text-slate-300">
            Complete the steps below to apply for EMPA membership.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {/* Progress Bar */}
          <div className="flex items-start justify-between mb-7">
            {steps.map((s, index) => {
              const active = step >= s.id;
              const completed = step > s.id;
              return (
                <React.Fragment key={s.id}>
                  <div className="flex flex-col items-center text-center w-1/3">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors duration-200 border-2 ${
                        active
                          ? 'bg-[#0B2545] border-[#C69214] text-[#F2C94C] shadow-sm'
                          : 'bg-slate-100 border-slate-200 text-slate-400'
                      }`}
                    >
                      {s.icon}
                    </div>
                    <p
                      className={`mt-2 text-xs font-mono font-bold uppercase tracking-wider ${
                        active ? 'text-[#0B2545]' : 'text-slate-400'
                      }`}
                    >
                      {s.name}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-grow h-0.5 mt-5 transition-colors duration-200 ${
                        completed ? 'bg-[#C69214]' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {error && (
            <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl mb-5 text-xs font-semibold">
              <AlertCircle size={17} className="shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl mb-5 text-xs font-semibold">
              <CheckCircle2 size={17} className="shrink-0 mt-0.5 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <fieldset disabled={isLoading || Boolean(success)} className="space-y-4">
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      autoComplete="name"
                      placeholder="Dr. Abebe Bikila"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@university.edu.et"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phoneNumber"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+251 9XX XXX XXX (Optional)"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="academicRank"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Title / Rank *
                    </label>
                    <select
                      id="academicRank"
                      name="academicRank"
                      value={formData.academicRank}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-[#0B2545] focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                    >
                      <option>Mr.</option>
                      <option>Ms.</option>
                      <option>Mrs.</option>
                      <option>Dr.</option>
                      <option>Prof.</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="institution"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Institution / Organization *
                    </label>
                    <input
                      id="institution"
                      name="institution"
                      placeholder="e.g., Addis Ababa University"
                      value={formData.institution}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="membershipType"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Membership Type *
                    </label>
                    <select
                      id="membershipType"
                      name="membershipType"
                      value={formData.membershipType}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-[#0B2545] focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                    >
                      <option>Professional</option>
                      <option>Student</option>
                      <option>Lifetime</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="address"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Address
                    </label>
                    <input
                      id="address"
                      name="address"
                      placeholder="City / Region (Optional)"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#134074] focus:outline-none"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    {Object.entries(passwordCriteria).map(([key, met]) => (
                      <PasswordRequirement
                        key={key}
                        met={met}
                        text={
                          {
                            length: '8+ Characters',
                            lowercase: '1 Lowercase',
                            uppercase: '1 Uppercase',
                            number: '1 Number',
                            specialChar: '1 Special (!@#..)'
                          }[key]
                        }
                      />
                    ))}
                  </ul>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#134074] focus:border-[#134074] outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#134074] focus:outline-none"
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {formData.confirmPassword.length > 0 && (
                      <p
                        className={`mt-1.5 text-xs font-semibold flex items-center gap-1.5 ${
                          passwordsMatch ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {passwordsMatch ? (
                          <>
                            <CheckCircle2 size={13} /> Passwords match
                          </>
                        ) : (
                          <>
                            <XCircle size={13} /> Passwords do not match
                          </>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </fieldset>

            <div className="pt-5 mt-6 border-t border-slate-200 flex justify-between items-center gap-3">
              <button
                type="button"
                onClick={prevStep}
                disabled={step === 1 || isLoading || Boolean(success)}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-xl disabled:opacity-40 transition"
              >
                <ArrowLeft size={16} /> Back
              </button>

              {step < 3 ? (
                <PrimaryButton
                  type="button"
                  onClick={nextStep}
                  disabled={!isStepValid() || isLoading}
                >
                  Next <ArrowRight size={16} />
                </PrimaryButton>
              ) : (
                <PrimaryButton
                  type="submit"
                  disabled={
                    isLoading || Boolean(success) || !isPasswordValid || !passwordsMatch
                  }
                >
                  {isLoading ? 'Submitting...' : 'Complete Registration'}
                </PrimaryButton>
              )}
            </div>
          </form>

          <p className="text-center text-xs text-slate-600 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-[#134074] hover:underline font-bold">
              Sign in here
            </Link>
          </p>

          {/* Visible ENMO Olympiad Registration Callout */}
          <div className="mt-5 pt-5 border-t border-slate-200">
            <div className="rounded-xl bg-[#0B2545]/[0.04] border border-[#C69214]/45 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#061528]">
                <Award size={16} className="text-[#C69214] shrink-0" />
                <span className="text-xs font-extrabold uppercase tracking-wide">
                  Competing in the National Math Olympiad?
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Grade 9–12 ENMO participants register directly through the Olympiad portal.
              </p>
              <Link
                to="/olympiad/student/register"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C69214] hover:bg-[#b08010] text-[#061528] text-xs font-extrabold uppercase tracking-wider transition shadow-xs"
              >
                <span>Go to ENMO Student Registration</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;