// src/components/pages/conferences/ExternalAuthorFlow.js
import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../../context/AuthContext';
import { API_BASE_URL } from '../../../utils/constants';
import { motion } from 'framer-motion';
import PrimaryButton from '../../common/PrimaryButton';
import { User, LogIn } from 'lucide-react';

const ExternalAuthorFlow = () => {
    const { handleLogin } = useContext(AuthContext);
    const [isRegistering, setIsRegistering] = useState(false);

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState(''); // 🌟 Added confirmation state
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegisterAndLogin = async (e) => {
        e.preventDefault();
        setError('');

        // 🌟 Password match validation
        if (password !== confirmPassword) {
            setError('Passwords do not match. Please re-type your password.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/members/register-external-author`, {
                full_name: fullName.trim(),
                email: email.trim().toLowerCase(),
                password,
            });

            const { authToken, data } = response.data;
            handleLogin(authToken, data.role || 'author', data.full_name, data.email);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please verify your details.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="grid md:grid-cols-2 gap-8 items-start font-sans">
            {/* Path 1: Existing Member Login */}
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 text-center">
                <LogIn className="mx-auto h-12 w-12 text-blue-600" />
                <h3 className="text-2xl font-bold text-blue-900 mt-4">Already an EMPA Member?</h3>
                <p className="mt-2 text-slate-600 text-sm">
                    Log in to automatically link this submission to your existing EMPA profile.
                </p>
                <Link to="/login">
                    <PrimaryButton className="mt-6 w-full flex justify-center shadow-md">
                        Member Login
                    </PrimaryButton>
                </Link>
            </div>

            {/* Path 2: Non-Member Author Registration */}
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 text-center">
                <User className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="text-2xl font-bold text-emerald-900 mt-4">Not an EMPA Member?</h3>
                <p className="mt-2 text-slate-600 text-sm">
                    Create a free author account to submit to EMPA conferences and proceedings. No membership fees required.
                </p>

                {!isRegistering ? (
                    <PrimaryButton 
                        onClick={() => setIsRegistering(true)} 
                        className="mt-6 w-full flex justify-center bg-emerald-600 hover:bg-emerald-700 shadow-md"
                    >
                        Create Free Author Account
                    </PrimaryButton>
                ) : (
                    <motion.form
                        onSubmit={handleRegisterAndLogin}
                        className="mt-6 text-left space-y-4"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {error && (
                            <div className="text-rose-600 text-xs text-center bg-rose-50 p-3 rounded-xl border border-rose-200 font-bold">
                                {error}
                            </div>
                        )}
                        <div>
                            <label className="text-xs font-bold uppercase text-slate-500 mb-1 block">
                                Full Name *
                            </label>
                            <input 
                                type="text" 
                                placeholder="Dr. Abebe Bikila" 
                                value={fullName} 
                                onChange={e => setFullName(e.target.value)} 
                                required 
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-xs font-medium" 
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase text-slate-500 mb-1 block">
                                Email Address *
                            </label>
                            <input 
                                type="email" 
                                placeholder="author@university.edu" 
                                value={email} 
                                onChange={e => setEmail(e.target.value)} 
                                required 
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-xs font-medium" 
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase text-slate-500 mb-1 block">
                                Password *
                            </label>
                            <input 
                                type="password" 
                                placeholder="Create a secure password" 
                                value={password} 
                                onChange={e => setPassword(e.target.value)} 
                                required 
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-xs font-medium" 
                            />
                        </div>
                        
                        {/* 🌟 Retype Password Field */}
                        <div>
                            <label className="text-xs font-bold uppercase text-slate-500 mb-1 block">
                                Confirm Password *
                            </label>
                            <input 
                                type="password" 
                                placeholder="Re-type password" 
                                value={confirmPassword} 
                                onChange={e => setConfirmPassword(e.target.value)} 
                                required 
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition text-xs font-medium" 
                            />
                        </div>

                        <PrimaryButton 
                            type="submit" 
                            disabled={isLoading} 
                            className="w-full flex justify-center bg-emerald-600 hover:bg-emerald-700 shadow-md mt-2"
                        >
                            {isLoading ? 'Registering...' : 'Register & Continue'}
                        </PrimaryButton>
                    </motion.form>
                )}
            </div>
        </div>
    );
};

export default ExternalAuthorFlow;