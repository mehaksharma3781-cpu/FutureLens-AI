import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/translations';
import { FutureLensLogo } from './FutureLensLogo';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Compass, 
  Calendar, 
  ShieldAlert, 
  Target, 
  BrainCircuit, 
  MessageSquare, 
  BarChart3, 
  Settings,
  Flame,
  Clock,
  Mic,
  Eye
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { language } = useApp();
  const t = translations[language] || translations.English;

  const menuItems = [
    { path: '/dashboard', label: t.dashboardLabel, icon: LayoutDashboard },
    { path: '/tasks', label: t.addTaskLabel, icon: PlusCircle },
    { path: '/future-timeline', label: t.futureTimelineLabel, icon: Eye, highlight: true }, // Hero USP Feature!
    { path: '/schedule', label: t.scheduleLabel, icon: Calendar },
    { path: '/recovery', label: t.recoveryLabel, icon: ShieldAlert },
    { path: '/goals', label: t.goalsHabitsLabel, icon: Target },
    { path: '/memory', label: t.aiMemoryLabel, icon: BrainCircuit },
    { path: '/assistant', label: t.aiAssistantLabel, icon: MessageSquare },
    { path: '/analytics', label: t.analyticsLabel, icon: BarChart3 },
    { path: '/settings', label: t.settingsLabel, icon: Settings },
  ];

  return (
    <div id="sidebar-container" className="w-64 min-h-screen bg-[#0F172A] text-white flex flex-col justify-between border-r border-slate-800 flex-shrink-0 font-sans">
      <div className="flex flex-col">
        {/* Header Branding */}
        <div className="p-6 border-b border-slate-800">
          <FutureLensLogo showText={true} size={36} />
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 group
                  ${isActive 
                    ? 'bg-[#4F46E5] text-white font-semibold shadow-md shadow-indigo-600/20' 
                    : item.highlight 
                      ? 'text-[#06B6D4] hover:bg-slate-800 hover:text-white border-l-2 border-[#06B6D4]/60 pl-2' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }
                `}
              >
                <Icon className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-105 ${
                  item.highlight ? 'text-[#06B6D4]' : ''
                }`} />
                <span>{item.label}</span>
                {item.highlight && (
                  <span className="ml-auto text-xxs font-bold bg-cyan-950 text-[#06B6D4] border border-cyan-800 px-1.5 py-0.5 rounded uppercase tracking-wider scale-90">
                    USP
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer / Adaptive AI State Banner */}
      <div className="p-6 space-y-4 border-t border-slate-800">
        <div className="p-3 bg-slate-800 rounded-lg">
          <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">AI Memory</p>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Learning from: <span className="text-[#06B6D4] font-semibold">Repeated task delays.</span>
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 text-xxs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 py-2 px-3 rounded-lg">
          <Flame className="h-3.5 w-3.5 text-[#10B981]" />
          <span>Personality: Motivated & Directive</span>
        </div>
      </div>
    </div>
  );
};
