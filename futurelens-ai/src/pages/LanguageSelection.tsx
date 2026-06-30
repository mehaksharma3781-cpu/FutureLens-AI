import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/translations';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { Globe, Sparkles, ArrowRight } from 'lucide-react';
import { AppLanguage } from '../types';

export const LanguageSelection: React.FC = () => {
  const { language, setLanguage } = useApp();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<AppLanguage>(language);

  const languagesList: { code: AppLanguage; label: string; native: string }[] = [
    { code: 'English', label: 'English', native: 'English' },
    { code: 'Hindi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'Hinglish', label: 'Hinglish', native: 'Hinglish' },
    { code: 'Spanish', label: 'Spanish', native: 'Español' },
    { code: 'French', label: 'French', native: 'Français' },
    { code: 'German', label: 'German', native: 'Deutsch' },
    { code: 'Arabic', label: 'Arabic', native: 'العربية' },
    { code: 'Tamil', label: 'Tamil', native: 'தமிழ்' },
    { code: 'Telugu', label: 'Telugu', native: 'తెలుగు' },
    { code: 'Bengali', label: 'Bengali', native: 'বাংলা' },
    { code: 'Marathi', label: 'Marathi', native: 'मराठी' }
  ];

  const handleContinue = () => {
    setLanguage(selected);
    navigate('/login');
  };

  const t = translations[selected] || translations.English;

  return (
    <div id="language-page" className="min-h-screen bg-slate-50 flex items-center justify-center p-6 md:p-12">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-100 shadow-2xl shadow-indigo-100/40 p-8 md:p-12 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full filter blur-3xl opacity-60 -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-50 rounded-full filter blur-3xl opacity-60 -ml-16 -mb-16"></div>

        <div className="relative text-center max-w-xl mx-auto mb-10 flex flex-col items-center justify-center">
          <FutureLensLogo size={52} showText={true} light={true} className="mb-6 justify-center" />
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-xs font-semibold mb-4 animate-bounce">
            <FutureLensLogo size={12} showText={false} light={true} />
            <span>Adapts dynamically</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
            {t.chooseLang}
          </h2>
          <p className="text-slate-500 font-medium md:text-lg">
            {t.tagline}
          </p>
        </div>

        {/* Grid of Language Options */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10 relative">
          {languagesList.map((lang) => {
            const isSelected = selected === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => setSelected(lang.code)}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 text-center relative group
                  ${isSelected 
                    ? 'border-indigo-600 bg-indigo-50/40 text-indigo-900 shadow-lg shadow-indigo-100' 
                    : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50 text-slate-700'
                  }
                `}
              >
                <div className={`p-2 rounded-xl mb-2.5 transition-all
                  ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}
                `}>
                  <Globe className="h-4 w-4" />
                </div>
                <div className="font-bold text-sm tracking-tight">{lang.label}</div>
                <div className="text-xxs text-slate-400 font-medium mt-0.5">{lang.native}</div>
                
                {isSelected && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-indigo-600"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Action Row */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-8 relative">
          <div className="text-xs text-slate-400 font-medium">
            Language selected: <span className="font-bold text-slate-700">{selected}</span>
          </div>
          <button
            onClick={handleContinue}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-8 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
          >
            <span>{t.continueBtn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
