import React from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/translations';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  Settings as SettingsIcon, 
  User, 
  Globe, 
  Database, 
  Cpu, 
  AlertTriangle, 
  Bell, 
  ShieldAlert, 
  Trash2, 
  LogOut 
} from 'lucide-react';
import { AppLanguage } from '../types';

export const Settings: React.FC = () => {
  const { 
    currentUser, 
    language, 
    setLanguage, 
    isFirebaseConnected, 
    isGeminiConnected 
  } = useApp();

  const t = translations[language] || translations.English;

  const languagesList: AppLanguage[] = [
    'English', 'Hindi', 'Hinglish', 'Spanish', 'French', 'German', 
    'Arabic', 'Tamil', 'Telugu', 'Bengali', 'Marathi'
  ];

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as AppLanguage);
  };

  const handleResetData = () => {
    if (window.confirm("Are you sure you want to reset all prototype data? This will clear all logged tasks, schedules, predictions, and habits, then restore default mock states.")) {
      storageService.clearAll();
      window.location.reload();
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    window.location.href = '/login';
  };

  return (
    <div id="settings-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-full text-xs font-semibold mb-2">
          <FutureLensLogo size={14} showText={false} light={true} />
          <span>System Configurations</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">App Settings & Core Nodes</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">Configure your cognitive preferences, connected services, and clear simulated cache states.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Column 1: Profile & Preferences */}
        <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
          <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-500" />
            <span>Profile Identity</span>
          </h3>

          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="h-12 w-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-lg">
              {currentUser?.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'W'}
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-sm">{currentUser?.displayName || 'Welcome'}</h4>
              {currentUser?.email && (
                <p className="text-xxs text-slate-400 font-semibold">{currentUser.email}</p>
              )}
            </div>
          </div>

          {/* Language Selection */}
          <div className="space-y-2">
            <label className="block text-xxs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span>Thinking Language</span>
            </label>
            <select
              value={language}
              onChange={handleLanguageChange}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 transition-all"
            >
              {languagesList.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <p className="text-xxs text-slate-400 font-semibold mt-1">
              FutureLens AI adjusts chatbot advice syntax, dashboard instructions, and text generation schemas based on this selected language.
            </p>
          </div>
        </div>

        {/* Column 2: Connected Node Status */}
        <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
          <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <Database className="h-5 w-5 text-indigo-500" />
            <span>Connection Integrity Check</span>
          </h3>

          <div className="space-y-4">
            {/* Firebase State */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between ${
              isFirebaseConnected 
                ? 'border-emerald-200 bg-emerald-50/10' 
                : 'border-slate-100 bg-slate-50/30'
            }`}>
              <div className="flex gap-3">
                <Database className={`h-5 w-5 ${isFirebaseConnected ? 'text-emerald-500' : 'text-slate-400'}`} />
                <div>
                  <h4 className="font-bold text-xs text-slate-800">Firebase Cloud DB</h4>
                  <p className="text-xxs text-slate-400 font-medium mt-0.5">
                    {isFirebaseConnected ? 'Fully provisioned and synchronized.' : 'Mock fallback active (Offline).'}
                  </p>
                </div>
              </div>
              <span className={`h-2.5 w-2.5 rounded-full ${isFirebaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
            </div>

            {/* Gemini AI State */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between ${
              isGeminiConnected 
                ? 'border-cyan-200 bg-cyan-50/10' 
                : 'border-slate-100 bg-slate-50/30'
            }`}>
              <div className="flex gap-3">
                <Cpu className={`h-5 w-5 ${isGeminiConnected ? 'text-cyan-500' : 'text-slate-400'}`} />
                <div>
                  <h4 className="font-bold text-xs text-slate-800">Gemini LLM Node</h4>
                  <p className="text-xxs text-slate-400 font-medium mt-0.5">
                    {isGeminiConnected ? 'Active model: gemini-2.5-flash' : 'Local simulator fallback mode.'}
                  </p>
                </div>
              </div>
              <span className={`h-2.5 w-2.5 rounded-full ${isGeminiConnected ? 'bg-cyan-500 animate-pulse' : 'bg-slate-300'}`}></span>
            </div>
          </div>

          <div className="p-4 bg-amber-50/60 border border-amber-100 rounded-2xl text-xxs text-amber-800 leading-relaxed font-semibold">
            <div className="flex gap-1.5 items-center mb-1 text-amber-900 font-extrabold">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Developer environment status</span>
            </div>
            To enable real Firebase cloud storage and live Gemini AI models, declare your key parameters inside your workspace <strong>Secrets Panel</strong> or <strong>.env</strong> configurations.
          </div>
        </div>

        {/* Column 3: Danger Zone Actions */}
        <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
          <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2 text-red-700">
            <ShieldAlert className="h-5 w-5 text-red-500" />
            <span>Danger Zone</span>
          </h3>

          <div className="space-y-3.5">
            <button
              onClick={handleResetData}
              className="w-full py-4 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-2xl transition-all text-xs flex items-center justify-center gap-2 active:scale-95"
            >
              <Trash2 className="h-4.5 w-4.5 text-red-500" />
              <span>Reset Prototype Data</span>
            </button>

            <button
              onClick={handleLogout}
              className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl transition-all text-xs flex items-center justify-center gap-2 active:scale-95"
            >
              <LogOut className="h-4.5 w-4.5" />
              <span>{t.logoutBtn}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
