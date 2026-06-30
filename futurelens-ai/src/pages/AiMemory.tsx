import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { storageService } from '../services/storageService';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  BrainCircuit, 
  Sparkles, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  CheckCircle, 
  Activity, 
  BookOpen, 
  Clock 
} from 'lucide-react';
import { AiMemory } from '../types';

export const AiMemoryView: React.FC = () => {
  const { aiMemory, setAiMemory } = useApp();
  const [newReason, setNewReason] = useState('');
  const [newDelayTask, setNewDelayTask] = useState('');

  const handleAddReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReason.trim() || !newDelayTask.trim()) return;

    const updatedReasons = [
      ...aiMemory.repeatedDelayReasons,
      {
        taskTitle: newDelayTask,
        reason: newReason,
        timestamp: new Date().toISOString()
      }
    ];

    const updatedMemory: AiMemory = {
      ...aiMemory,
      repeatedDelayReasons: updatedReasons
    };

    storageService.saveAiMemory(updatedMemory);
    setAiMemory(updatedMemory);
    setNewReason('');
    setNewDelayTask('');
  };

  return (
    <div id="ai-memory-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-full text-xs font-semibold mb-2">
          <FutureLensLogo size={14} showText={false} light={true} />
          <span>Cognitive Behavior Profile</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">AI Behavior Log & Memory</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">Behavior profiling engine analyzing scheduling adjustments, willpower dips, and delay excuses.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: AI Behavioral Insights and mistakes */}
        <div className="lg:col-span-8 space-y-6">
          {/* Behavioral Insights */}
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-500" />
              <span>Predictive Behavioral Insights</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {aiMemory.behaviorInsights.map((insight, idx) => (
                <div key={idx} className="p-4 bg-indigo-50/20 border border-indigo-100/50 rounded-2xl space-y-2 relative">
                  <div className="h-2 w-2 bg-indigo-500 rounded-full absolute top-4 right-4"></div>
                  <h4 className="font-extrabold text-xs text-indigo-950 flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-indigo-500" />
                    Insight #{idx + 1}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                    {insight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Repeated Mistakes */}
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <span>Cognitive Fallacies & Repeated Traps</span>
            </h3>

            <div className="space-y-2.5">
              {aiMemory.repeatedMistakes.map((mistake, idx) => (
                <div key={idx} className="p-4 bg-red-50/20 border border-red-100/30 rounded-2xl text-xs font-semibold text-slate-600 flex items-start gap-3">
                  <span className="bg-red-100 text-red-800 h-5 w-5 rounded-full flex items-center justify-center font-bold text-xxs flex-shrink-0">
                    !
                  </span>
                  <div>
                    <h4 className="font-extrabold text-slate-800">Trap: {mistake}</h4>
                    <p className="text-xxs text-slate-400 mt-0.5">Recurring behavioral correlation matching this fallacy structure has been flagged 3+ times.</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Logged Delay excuses timeline */}
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <Clock className="h-5 w-5 text-slate-400" />
              <span>Delay Excuse Log & Chronology</span>
            </h3>

            {aiMemory.repeatedDelayReasons.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">No excuses logged yet. Maintain willpower alignment!</p>
            ) : (
              <div className="space-y-3">
                {aiMemory.repeatedDelayReasons.map((item, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center text-xs">
                    <div>
                      <span className="text-xxs font-extrabold text-slate-400">Task: "{item.taskTitle}"</span>
                      <p className="font-bold text-slate-700 mt-0.5">Reason: {item.reason}</p>
                    </div>
                    <span className="text-xxs text-slate-400 font-semibold">{new Date(item.timestamp).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Register excuse form */}
        <div className="lg:col-span-4 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
          <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-500" />
            <span>Document a Delay</span>
          </h3>
          <p className="text-xxs text-slate-500 font-semibold leading-relaxed">
            Did you delay a task today? Be radically honest with yourself. Log the friction reason so the FutureLens AI algorithm can adjust schedule predictions and prevent future traps.
          </p>

          <form onSubmit={handleAddReason} className="space-y-4">
            <div>
              <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Delayed Task</label>
              <input
                type="text"
                required
                placeholder="e.g. Finish Systems Lab"
                value={newDelayTask}
                onChange={(e) => setNewDelayTask(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Excuses / Friction Points</label>
              <textarea
                required
                placeholder="e.g. I felt tired after lunch and decided to watch YouTube instead of opening the terminal."
                rows={4}
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 transition-all outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Log Friction excuses</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
