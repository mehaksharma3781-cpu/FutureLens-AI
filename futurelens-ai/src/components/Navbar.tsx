import React from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/translations';
import { AlertTriangle, Globe, Sparkles, LogOut, Database, Cpu } from 'lucide-react';
import { authService } from '../services/authService';
import { BackButton } from './BackButton';

export const Navbar: React.FC = () => {
  const { currentUser, language, isFirebaseConnected, isGeminiConnected } = useApp();
  const t = translations[language] || translations.English;

  const handleLogout = async () => {
    await authService.logout();
    window.location.href = '/login';
  };

  const showWarning = !isFirebaseConnected || !isGeminiConnected;

  return (
    <div id="navbar-container" className="sticky top-0 z-40 w-full bg-white border-b border-slate-200">
      {showWarning && (
        <div id="connection-warning-banner" className="bg-[#F59E0B] text-white px-4 py-1.5 text-center text-xs font-semibold">
          Firebase/Gemini not connected yet. Running in Demo Mode with Sample Data.
        </div>
      )}
      
      <div className="flex items-center justify-between h-16 px-8">
        <div className="flex items-center gap-4">
          <BackButton />
          <div>
            <p className="text-xs text-slate-500 font-medium">Good morning, {currentUser?.displayName || 'Welcome'}</p>
            <h2 className="text-base font-bold text-[#0F172A]">{t.appTitle}</h2>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Active Status Metrics */}
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Decision Confidence</span>
            <span className="text-xs font-bold text-[#10B981]">88.4% Accuracy</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Active Thinking Language Badge */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1 rounded-md text-xs font-semibold text-slate-600">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span>{language}</span>
            </div>

            {/* User profile bubble */}
            {currentUser && (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                <div className="w-9 h-9 rounded-full bg-indigo-50 border-2 border-white shadow-sm flex items-center justify-center font-bold text-xs text-indigo-700">
                  {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'W'}
                </div>
                <button 
                  onClick={handleLogout}
                  title={t.logoutBtn}
                  className="p-1.5 hover:bg-slate-50 rounded text-slate-400 hover:text-red-500 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
