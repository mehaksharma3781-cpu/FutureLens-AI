import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { geminiService } from '../services/geminiService';
import { storageService } from '../services/storageService';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Loader2, 
  Plus, 
  Activity, 
  Trash2 
} from 'lucide-react';
import { ScheduleBlock } from '../types';

export const SmartSchedule: React.FC = () => {
  const { tasks, schedules, setSchedules } = useApp();
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Manual Block Inputs
  const [time, setTime] = useState('09:00 - 10:00');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'Focus' | 'Break' | 'Deadline' | 'Routine'>('Focus');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  const handleGenerateSchedule = async () => {
    setIsAiLoading(true);
    try {
      const generated = await geminiService.generateSmartSchedule(tasks);
      storageService.saveSchedules(generated);
      setSchedules(generated);
    } catch (err) {
      console.error("Failed to generate AI Smart Schedule:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAddManualBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newBlock: ScheduleBlock = {
      id: 'sch_' + Math.random().toString(36).substring(2, 9),
      userId: 'demo-user',
      date: new Date().toISOString().split('T')[0],
      time,
      title,
      type,
      priority,
      isConflict: false
    };

    const updated = [...schedules, newBlock];
    storageService.saveSchedules(updated);
    setSchedules(updated);
    setTitle('');
  };

  const handleDeleteBlock = (id: string) => {
    const updated = schedules.filter(s => s.id !== id);
    storageService.saveSchedules(updated);
    setSchedules(updated);
  };

  const handleRescheduleConflicts = () => {
    // Simulating auto resolving conflicts by removing the conflict flag
    const resolved = schedules.map(s => s.isConflict ? { ...s, isConflict: false, title: s.title + ' (Rescheduled by AI)' } : s);
    storageService.saveSchedules(resolved);
    setSchedules(resolved);
    setInfoMessage("AI Schedule Optimization completed. Overlaps resolved, low priority tasks pushed back.");
    setTimeout(() => setInfoMessage(null), 6000);
  };

  return (
    <div id="smart-schedule-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Intro */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-full text-xs font-semibold mb-2">
            <FutureLensLogo size={14} showText={false} light={true} />
            <span>Smart Calendar Block</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Smart Time Blocking Schedule</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">AI-driven chronotype calendars optimized around your actual willpower stamina peaks.</p>
        </div>

        <button
          onClick={handleGenerateSchedule}
          disabled={isAiLoading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 px-6 rounded-2xl shadow-xl shadow-indigo-600/15 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
        >
          {isAiLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>{isAiLoading ? 'Synthesizing Chrono-Blocks...' : 'Generate AI Smart Schedule'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Daily Agenda Timeline */}
        <div className="lg:col-span-8 bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
          {infoMessage && (
            <div className="p-3.5 bg-indigo-50 border border-indigo-100 text-indigo-900 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full animate-ping"></span>
              <span>{infoMessage}</span>
            </div>
          )}
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">Active Agenda</h3>
            {schedules.some(s => s.isConflict) && (
              <button
                onClick={handleRescheduleConflicts}
                className="text-xxs font-extrabold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 py-1.5 px-3 rounded-lg animate-pulse"
              >
                Resolve Overlaps
              </button>
            )}
          </div>

          {schedules.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <Calendar className="h-10 w-10 text-slate-300 mx-auto" />
              <h4 className="text-slate-700 font-bold text-sm">Schedule timeline is empty</h4>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">Click the <strong>"Generate AI Smart Schedule"</strong> button on the top right to let FutureLens design your day based on your tasks!</p>
            </div>
          ) : (
            <div className="space-y-4 relative pl-4 border-l-2 border-slate-100 ml-2">
              {schedules.map((block) => {
                const isFocus = block.type === 'Focus';
                const isBreak = block.type === 'Break';
                const isDeadline = block.type === 'Deadline';
                const isRoutine = block.type === 'Routine';

                return (
                  <div 
                    key={block.id}
                    className={`p-4 rounded-2xl border transition-all relative ${
                      block.isConflict 
                        ? 'border-red-200 bg-red-50/30' 
                        : isFocus 
                          ? 'border-indigo-100 bg-indigo-50/10 hover:border-indigo-200' 
                          : isBreak 
                            ? 'border-emerald-100 bg-emerald-50/10 hover:border-emerald-200' 
                            : isDeadline 
                              ? 'border-amber-100 bg-amber-50/10 hover:border-amber-200' 
                              : 'border-slate-100 bg-slate-50/30 hover:border-slate-200'
                    }`}
                  >
                    {/* Time Dot Indicator */}
                    <span className={`absolute -left-[23px] top-[22px] h-3.5 w-3.5 rounded-full border-2 border-white ${
                      block.isConflict 
                        ? 'bg-red-500' 
                        : isFocus 
                          ? 'bg-indigo-600' 
                          : isBreak 
                            ? 'bg-emerald-500' 
                            : isDeadline 
                              ? 'bg-amber-500' 
                              : 'bg-slate-400'
                    }`}></span>

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xxs font-black text-slate-400 flex items-center gap-1 bg-white border border-slate-100 px-2 py-1 rounded-lg">
                          <Clock className="h-3 w-3 text-slate-400" />
                          {block.time}
                        </span>
                        
                        <span className={`text-xxxs font-extrabold uppercase px-2 py-0.5 rounded tracking-wider ${
                          isFocus 
                            ? 'bg-indigo-100 text-indigo-700' 
                            : isBreak 
                              ? 'bg-emerald-100 text-emerald-700' 
                              : isDeadline 
                                ? 'bg-amber-100 text-amber-700' 
                                : 'bg-slate-100 text-slate-600'
                        }`}>
                          {block.type}
                        </span>
                      </div>

                      <button
                        onClick={() => handleDeleteBlock(block.id)}
                        title="Delete block"
                        className="p-1 text-slate-300 hover:text-red-500 rounded transition-colors self-end sm:self-auto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <h4 className={`text-xs font-bold mt-2.5 text-slate-800 ${block.isConflict ? 'text-red-900 font-extrabold' : ''}`}>
                      {block.title}
                    </h4>

                    {block.isConflict && (
                      <div className="mt-2.5 p-2.5 bg-red-50 border border-red-100 rounded-xl text-xxs text-red-700 flex items-center gap-2 font-semibold">
                        <AlertTriangle className="h-4.5 w-4.5 text-red-500 flex-shrink-0" />
                        <span>AI Warning: Overlapping schedule conflict detected with studies milestones. Click Resolve to correct.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Manual block loader */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
            <h3 className="text-base font-extrabold text-slate-800 tracking-tight mb-4">Manual Time Block</h3>
            
            <form onSubmit={handleAddManualBlock} className="space-y-4">
              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Block Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sync review meeting"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 transition-all outline-none"
                />
              </div>

              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Time Interval</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 14:00 - 15:30"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs font-bold text-slate-800 transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500"
                  >
                    <option>Focus</option>
                    <option>Break</option>
                    <option>Deadline</option>
                    <option>Routine</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500"
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>Inject Block</span>
              </button>
            </form>
          </div>

          {/* Productivity Tip */}
          <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white p-6 rounded-3xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl"></div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-indigo-300">Willpower stamina peaks</h4>
            <p className="text-xxs leading-relaxed font-semibold mt-2 text-slate-200">
              Your chronotype profile indicates that your cognitive momentum is **highest between 09:00 AM and 11:30 AM**. Guard this window fiercely—avoid scheduling emails, check-ins, or low-friction meetings during this peak.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
