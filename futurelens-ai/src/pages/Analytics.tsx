import React from 'react';
import { useApp } from '../context/AppContext';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  BarChart3, 
  TrendingUp, 
  Zap, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Flame, 
  ShieldCheck, 
  Eye, 
  Calendar,
  Frown,
  Activity
} from 'lucide-react';

export const Analytics: React.FC = () => {
  const { tasks, habits, predictions, recoveryPlans } = useApp();

  const completedCount = tasks.filter(t => t.status === 'Completed').length;
  const pendingCount = tasks.filter(t => t.status !== 'Completed').length;
  const totalCount = tasks.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Mock static values for beautiful visualization
  const averageStressLevel = "Medium-Low";
  const predictionAccuracy = 96; 
  const willpowerReserve = 82; 

  const weeklyFrictions = [
    { day: "Mon", focusHours: 6.5, delayFreq: 1 },
    { day: "Tue", focusHours: 8.0, delayFreq: 0 },
    { day: "Wed", focusHours: 5.5, delayFreq: 2 },
    { day: "Thu", focusHours: 7.2, delayFreq: 1 },
    { day: "Fri", focusHours: 4.8, delayFreq: 2 },
    { day: "Sat", focusHours: 3.5, delayFreq: 0 },
    { day: "Sun", focusHours: 2.0, delayFreq: 3 }
  ];

  return (
    <div id="analytics-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-full text-xs font-semibold mb-2">
          <FutureLensLogo size={14} showText={false} light={true} />
          <span>Biometric & Timeline Analytics</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Temporal Predictive Analytics</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">Review biometric schedules, delay excuses compaction ratios, and predicted timeline accuracy.</p>
      </div>

      {/* Grid of Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm hover:shadow-md transition-all flex justify-between items-center">
          <div>
            <span className="text-xxs font-black text-slate-400 uppercase tracking-widest">Completed obligations</span>
            <div className="text-2xl font-black text-slate-800 mt-1">{completedCount} <span className="text-xs text-slate-400 font-bold">/ {totalCount} total</span></div>
            <span className="text-xxs font-semibold text-emerald-600 flex items-center gap-1 mt-1">
              <CheckCircle className="h-3 w-3" />
              {completionRate}% completion rate
            </span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <CheckCircle className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm hover:shadow-md transition-all flex justify-between items-center">
          <div>
            <span className="text-xxs font-black text-slate-400 uppercase tracking-widest">Prediction Accuracy</span>
            <div className="text-2xl font-black text-slate-800 mt-1">{predictionAccuracy}%</div>
            <span className="text-xxs font-semibold text-cyan-600 flex items-center gap-1 mt-1">
              <Eye className="h-3 w-3" />
              Against actual completions
            </span>
          </div>
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-2xl">
            <Eye className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm hover:shadow-md transition-all flex justify-between items-center">
          <div>
            <span className="text-xxs font-black text-slate-400 uppercase tracking-widest">Willpower Peak</span>
            <div className="text-2xl font-black text-slate-800 mt-1">{willpowerReserve}%</div>
            <span className="text-xxs font-semibold text-amber-600 flex items-center gap-1 mt-1">
              <Zap className="h-3 w-3 text-amber-500 animate-pulse" />
              Sufficient stamina capacity
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Zap className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm hover:shadow-md transition-all flex justify-between items-center">
          <div>
            <span className="text-xxs font-black text-slate-400 uppercase tracking-widest">Streaks Compounded</span>
            <div className="text-2xl font-black text-slate-800 mt-1">{habits.reduce((acc, curr) => acc + curr.streak, 0)} <span className="text-xs text-slate-400 font-bold">Days</span></div>
            <span className="text-xxs font-semibold text-emerald-600 flex items-center gap-1 mt-1">
              <Flame className="h-3 w-3 text-emerald-500" />
              Habit velocity compounding
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Flame className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Hand: Custom SVG weekly focus trend diagram */}
        <div className="lg:col-span-8 bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <Activity className="h-5 w-5 text-indigo-500" />
              <span>Weekly Cognitive Energy Trend (Focus Hours vs Friction)</span>
            </h3>
          </div>

          {/* SVG Visual graph */}
          <div className="space-y-6">
            <div className="grid grid-cols-7 gap-2 items-end h-48 bg-slate-50/50 border border-slate-100 rounded-2xl p-6 relative">
              {weeklyFrictions.map((item, idx) => {
                const barHeight = (item.focusHours / 10) * 100;
                return (
                  <div key={idx} className="flex flex-col items-center h-full justify-end group cursor-pointer relative">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 bg-slate-900 text-white text-xxxs rounded py-1 px-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                      Focus: {item.focusHours}h / Friction: {item.delayFreq}
                    </div>

                    {/* Delay friction indicators */}
                    {item.delayFreq > 0 && (
                      <div className="flex gap-0.5 mb-1.5 justify-center">
                        {Array.from({ length: item.delayFreq }).map((_, fIdx) => (
                          <span key={fIdx} className="h-1.5 w-1.5 rounded-full bg-red-500 block"></span>
                        ))}
                      </div>
                    )}

                    {/* Main Focus bar */}
                    <div 
                      className="w-full max-w-[20px] bg-indigo-600 group-hover:bg-indigo-700 rounded-t-lg transition-all"
                      style={{ height: `${barHeight}%` }}
                    ></div>
                    
                    <span className="text-xxxs font-black text-slate-400 mt-2 block">{item.day}</span>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-xxs font-semibold text-slate-500 justify-center">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 bg-indigo-600 rounded-md block"></span>
                <span>Focus hours block</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-red-500 rounded-full block"></span>
                <span>Friction / Delayed excuse instance</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Hand: Circular progress charts for Goal accuracy */}
        <div className="lg:col-span-4 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
          <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <span>Timeline Integrity</span>
          </h3>

          <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-100 rounded-2xl space-y-4">
            {/* SVG Circular Progress meter */}
            <div className="relative h-32 w-32 flex items-center justify-center">
              <svg className="h-full w-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  className="stroke-slate-200"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  className="stroke-emerald-500"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - 0.94)}
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-black text-slate-800">94%</span>
                <span className="text-xxxs font-bold text-slate-400 block uppercase">Integrity</span>
              </div>
            </div>

            <p className="text-xxs font-medium text-slate-500 text-center leading-relaxed">
              Your overall timeline integrity is graded at **Level: EXCELLENT**. You have missed only 1 minor study block over the past 14 days. Keep protecting your future!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
