
import React, { useState, useEffect } from 'react';
import { useToasts } from '../context/ToastContext';
import Logo from '../assets/Logo';

interface LoginScreenProps {
  onLogin: (username: string, password: string) => Promise<{success: boolean, message: string}>;
  onSignup: (username: string, password: string) => Promise<{success: boolean, message: string}>;
  onGuestLogin: () => void;
}

const AuthSpinner: React.FC = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onSignup, onGuestLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoginView, setIsLoginView] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string; form?: string }>({});
  const { addToast } = useToasts();

  const validate = () => {
    const newErrors: { username?: string; password?: string } = {};
    if (!username) {
        newErrors.username = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(username)) {
        newErrors.username = 'Please enter a valid email address.';
    }

    if (!password) {
        newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
        validate();
    }
  }, [username, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validate()) return;

    setIsLoading(true);
    const action = isLoginView ? onLogin : onSignup;
    const result = await action(username, password);

    if (result.success) {
      addToast(result.message, 'success');
    } else {
      setErrors({ form: result.message });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 sm:p-6 w-full relative overflow-hidden font-sans">
        
        <div className="w-full max-w-sm mx-auto relative z-10">
            {/* Liquid Glass Card */}
            <div className="liquid-glass rounded-[28px] overflow-hidden p-8">
                
                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto mb-4 relative shadow-lg rounded-full">
                        <Logo className="w-full h-full rounded-full relative z-10" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                       {isLoginView ? 'Welcome back' : 'Create account'}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-300 font-medium tracking-wide">
                        Unleash your potential with the ultimate AI assistant
                    </p>
                </div>

                {/* Tab Switcher */}
                <div className="flex p-1 bg-black/5 dark:bg-white/10 rounded-full mb-6">
                    <button
                        onClick={() => { setIsLoginView(true); setErrors({}); }}
                        className={`flex-1 py-2 text-sm font-medium rounded-full transition-all duration-200 ${isLoginView ? 'bg-white dark:bg-[#444746] text-black dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}
                    >
                        Log in
                    </button>
                    <button
                        onClick={() => { setIsLoginView(false); setErrors({}); }}
                        className={`flex-1 py-2 text-sm font-medium rounded-full transition-all duration-200 ${!isLoginView ? 'bg-white dark:bg-[#444746] text-black dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}
                    >
                        Sign up
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div className="space-y-1">
                        <input
                            type="email"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={`w-full bg-black/5 dark:bg-[#2D2E30] border border-transparent rounded-[12px] border-b-2 border-b-gray-400 dark:border-b-gray-500 text-gray-900 dark:text-white px-4 py-3.5 text-base placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:bg-black/10 dark:focus:bg-[#363739] focus:border-b-blue-500 dark:focus:border-b-blue-400 transition-colors ${errors.username ? 'border-b-red-500' : ''}`}
                            placeholder="Email address"
                            required
                        />
                        {errors.username && <p className="text-red-500 dark:text-red-400 text-xs ml-2 mt-1">{errors.username}</p>}
                    </div>

                    <div className="space-y-1">
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={`w-full bg-black/5 dark:bg-[#2D2E30] border border-transparent rounded-[12px] border-b-2 border-b-gray-400 dark:border-b-gray-500 text-gray-900 dark:text-white px-4 py-3.5 text-base placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:bg-black/10 dark:focus:bg-[#363739] focus:border-b-blue-500 dark:focus:border-b-blue-400 transition-colors ${errors.password ? 'border-b-red-500' : ''}`}
                            placeholder="Password"
                            required
                        />
                         {errors.password && <p className="text-red-500 dark:text-red-400 text-xs ml-2 mt-1">{errors.password}</p>}
                    </div>

                    {errors.form && (
                        <div className="p-3 rounded-lg bg-red-100 dark:bg-red-900/30 border border-red-500/20 text-center">
                            <p className="text-red-600 dark:text-red-200 text-sm">{errors.form}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full mt-6 py-3.5 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition-all disabled:opacity-70 flex items-center justify-center btn-glow animate-gradient-xy"
                    >
                        {isLoading ? <AuthSpinner /> : (isLoginView ? 'Sign In' : 'Sign Up')}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={onGuestLogin}
                        className="text-blue-600 dark:text-blue-300 text-sm hover:text-blue-700 dark:hover:text-blue-200 transition-colors font-medium hover:underline"
                    >
                        Continue as Guest
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default LoginScreen;
