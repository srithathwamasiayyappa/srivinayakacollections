import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const submitHandler = async (e) => {
        e.preventDefault();
        setError('');

        const result = await login(email, password);
        if (result.success) {
            navigate('/');
        } else {
            setError(result.message);
        }
    };

    return (
        <>
            <style>
                {`
                    @keyframes fadeScale {
                        0% { opacity: 0; transform: scale(0.95) translateY(20px); }
                        100% { opacity: 1; transform: scale(1) translateY(0); }
                    }
                    @keyframes slideUpFade {
                        0% { opacity: 0; transform: translateY(15px); }
                        100% { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-scale {
                        animation: fadeScale 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                    }
                    .animate-slide-up-1 {
                        animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
                        opacity: 0;
                    }
                    .animate-slide-up-2 {
                        animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.25s forwards;
                        opacity: 0;
                    }
                    .animate-slide-up-3 {
                        animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards;
                        opacity: 0;
                    }
                `}
            </style>
            <div
                className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat relative"
                style={{ backgroundImage: "url('/login-bg.png')" }}
            >
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-1000"></div>
                <div className="relative z-10 max-w-md w-full space-y-8 bg-white/10 backdrop-blur-xl p-10 rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] border border-white/30 animate-fade-scale">
                    <div className="animate-slide-up-1">
                        <h2 className="mt-6 text-center text-4xl font-extrabold text-white tracking-tight drop-shadow-lg">
                            Admin Portal
                        </h2>
                        <p className="mt-3 text-center text-sm font-medium text-amber-100 drop-shadow-md">
                            Sign in to manage Sri Vinayaka Collections
                        </p>
                    </div>
                    <form className="mt-8 space-y-6" onSubmit={submitHandler}>
                        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative animate-slide-up-1" role="alert">{error}</div>}
                        <div className="rounded-md shadow-sm -space-y-px animate-slide-up-2">
                            <div>
                                <input
                                    id="email-address"
                                    name="email"
                                    type="email"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-3 border border-white/30 bg-white/20 backdrop-blur-sm placeholder-gray-200 text-white rounded-t-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 focus:z-10 sm:text-sm hover:bg-white/30 focus:bg-white/30 transition-all font-medium"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-3 border border-white/30 border-t-0 bg-white/20 backdrop-blur-sm placeholder-gray-200 text-white rounded-b-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 focus:z-10 sm:text-sm hover:bg-white/30 focus:bg-white/30 transition-all font-medium"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="animate-slide-up-3">
                            <button
                                type="submit"
                                className="group relative w-full flex justify-center py-3 px-4 border border-white/20 text-sm font-bold rounded-md text-white bg-amber-600/80 backdrop-blur-md hover:bg-amber-500 hover:scale-[1.02] focus:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-400 transition-all duration-300 ease-out shadow-lg shadow-amber-900/40"
                            >
                                <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                                    <LogIn className="h-5 w-5 text-amber-200 group-hover:text-white transition-colors" aria-hidden="true" />
                                </span>
                                Sign In
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default Login;
