import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { translations } from '../utils/translations';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { Mail, Lock, Shield, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

export const Login: React.FC = () => {
  const { language, isFirebaseConnected, refreshUserData } = useApp();
  const navigate = useNavigate();
  const t = translations[language] || translations.English;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setSubmitting(true);
    setError(null);
    setInfoMessage(null);
    try {
      const user = await authService.login(email, password);
      await refreshUserData(user.uid);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || "Failed to log in. Please check credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Please enter your email address to reset your password.");
      setInfoMessage(null);
      return;
    }
    setSubmitting(true);
    setError(null);
    setInfoMessage(null);
    try {
      await authService.forgotPassword(email);
      setInfoMessage("Instructions to reset your password have been sent to your email.");
    } catch (err: any) {
      setError(err.message || "Failed to send reset email. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const user = await authService.login('user@futurelens.ai', 'demopassword');
      await refreshUserData(user.uid);
      navigate('/dashboard');
    } catch (err: any) {
      setError("Failed to enter demo mode.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="login-page" className="min-h-screen bg-slate-50 flex flex-col md:flex-row relative">
      {/* Decorative branding left side */}
      <div className="hidden lg:flex w-5/12 bg-slate-900 text-white p-16 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-900 rounded-full filter blur-3xl opacity-40 -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-900 rounded-full filter blur-3xl opacity-40 -ml-20 -mb-20"></div>
        
        <div className="relative">
          <FutureLensLogo showText={true} size={42} />
        </div>

        <div className="relative space-y-6">
          <span className="inline-block px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-xs font-semibold">
            Predictive Decision Engine
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Stop reacting to deadlines. <br />
            <span className="text-indigo-400">Model your future.</span>
          </h2>
          <p className="text-slate-400 leading-relaxed text-sm">
            FutureLens AI simulates multiple possible timelines based on your current workload, habits, and focus metrics, suggesting tactical recovery plans before failures occur.
          </p>
        </div>

        <div className="relative flex items-center gap-3 text-xs text-slate-500 font-semibold border-t border-slate-800 pt-6">
          <span>{language} Edition Active</span>
          <span className="h-1 w-1 bg-slate-500 rounded-full"></span>
          <span>Zero Data Lock-In</span>
        </div>
      </div>

      {/* Login Form right side */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100 p-8 relative">
          <div className="mb-8">
            <FutureLensLogo size={44} showText={false} light={true} className="mb-6" />
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">Welcome to FutureLens</h3>
            <p className="text-slate-400 text-sm font-medium">Access your personal cognitive timeline assistant.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-xs text-red-700 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-xs text-emerald-700 flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">{t.emailLabel}</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-2xl text-sm font-semibold text-slate-800 placeholder-slate-400 transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t.passwordLabel}</label>
                <button 
                  type="button" 
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-2xl text-sm font-semibold text-slate-800 placeholder-slate-400 transition-all outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
            >
              {submitting && <RefreshCw className="h-4 w-4 animate-spin" />}
              <span>{t.loginBtn}</span>
            </button>
          </form>

          {!isFirebaseConnected && (
            <>
              {/* Social login divider */}
              <div className="my-6 flex items-center justify-center gap-3">
                <span className="h-px bg-slate-100 flex-1"></span>
                <span className="text-slate-400 text-xxs font-bold uppercase tracking-widest">or continue with</span>
                <span className="h-px bg-slate-100 flex-1"></span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {/* Quick Demo Mode */}
                <button
                  onClick={handleDemoLogin}
                  disabled={submitting}
                  className="flex items-center justify-center gap-2.5 py-3.5 px-4 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-2xl text-sm font-bold text-indigo-700 transition-all active:scale-[0.98]"
                >
                  <Shield className="h-4 w-4" />
                  <span>{t.demoLoginBtn}</span>
                </button>
              </div>
            </>
          )}

          <p className="text-center text-xs text-slate-500 font-medium mt-8">
            Don't have an account?{' '}
            <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 font-bold">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
