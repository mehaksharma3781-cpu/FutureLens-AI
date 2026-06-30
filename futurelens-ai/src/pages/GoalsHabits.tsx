import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { storageService } from '../services/storageService';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  Target, 
  Flame, 
  Plus, 
  CheckCircle2, 
  Award, 
  Compass, 
  TrendingUp, 
  Activity, 
  Trash2 
} from 'lucide-react';
import { Goal, Habit } from '../types';

export const GoalsHabits: React.FC = () => {
  const { goals, setGoals, habits, setHabits } = useApp();

  // Create Goal State
  const [goalTitle, setGoalTitle] = useState('');
  const [goalType, setGoalType] = useState<'Academic' | 'Career' | 'Personal'>('Academic');
  const [goalProgress, setGoalProgress] = useState(50);

  // Create Habit State
  const [habitTitle, setHabitTitle] = useState('');
  const [habitFrequency, setHabitFrequency] = useState<'Daily' | 'Weekly'>('Daily');

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    const newGoal: Goal = {
      id: 'g_' + Math.random().toString(36).substring(2, 9),
      userId: 'demo-user',
      title: goalTitle,
      type: goalType,
      progress: goalProgress,
      status: goalProgress === 100 ? 'Achieved' : 'In Progress',
      createdAt: new Date().toISOString()
    };

    const updated = [...goals, newGoal];
    storageService.saveGoals(updated);
    setGoals(updated);
    setGoalTitle('');
    setGoalProgress(50);
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;

    const newHabit: Habit = {
      id: 'h_' + Math.random().toString(36).substring(2, 9),
      userId: 'demo-user',
      title: habitTitle,
      frequency: habitFrequency,
      streak: 0,
      completedToday: false,
      createdAt: new Date().toISOString()
    };

    const updated = [...habits, newHabit];
    storageService.saveHabits(updated);
    setHabits(updated);
    setHabitTitle('');
  };

  const handleToggleHabit = (habitId: string) => {
    const updated = habits.map(h => {
      if (h.id === habitId) {
        const nextCompleted = !h.completedToday;
        return {
          ...h,
          completedToday: nextCompleted,
          streak: nextCompleted ? h.streak + 1 : Math.max(0, h.streak - 1)
        };
      }
      return h;
    });
    storageService.saveHabits(updated);
    setHabits(updated);
  };

  const handleDeleteGoal = (id: string) => {
    const updated = goals.filter(g => g.id !== id);
    storageService.saveGoals(updated);
    setGoals(updated);
  };

  const handleDeleteHabit = (id: string) => {
    const updated = habits.filter(h => h.id !== id);
    storageService.saveHabits(updated);
    setHabits(updated);
  };

  return (
    <div id="goals-habits-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-full text-xs font-semibold mb-2">
          <FutureLensLogo size={14} showText={false} light={true} />
          <span>Long-Term Alignment</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Goals & compounding Habits</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">Bind tactical daily behaviors to your high-level long-term vision board metrics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Hand: High-Level Goals */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-500" />
              <span>Core Goal Alignment</span>
            </h3>

            {/* Quick add Goal form */}
            <form onSubmit={handleCreateGoal} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3.5">
              <div className="text-xs font-extrabold text-slate-700">Add Core Goal Target</div>
              <input
                type="text"
                required
                placeholder="Enter your goal"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-bold text-slate-800 outline-none transition-all"
              />
              <div className="grid grid-cols-2 gap-3 items-center">
                <select
                  value={goalType}
                  onChange={(e) => setGoalType(e.target.value as any)}
                  className="px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none"
                >
                  <option>Academic</option>
                  <option>Career</option>
                  <option>Personal</option>
                </select>

                <div className="flex items-center gap-2">
                  <span className="text-xxs font-extrabold text-slate-400">Prog:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={goalProgress}
                    onChange={(e) => setGoalProgress(Number(e.target.value))}
                    className="w-full px-2 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-1"
              >
                <Plus className="h-4 w-4" />
                <span>Establish Goal</span>
              </button>
            </form>

            {/* Goal Lists */}
            <div className="space-y-4">
              {goals.map((goalItem) => (
                <div key={goalItem.id} className="p-4 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-2xl transition-all relative group">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xxs font-black text-indigo-600 uppercase tracking-widest">{goalItem.type}</span>
                      <h4 className="font-extrabold text-slate-800 text-xs mt-1">{goalItem.title}</h4>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteGoal(goalItem.id)}
                      className="p-1 text-slate-300 hover:text-red-500 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 mt-4">
                    <div className="h-2 bg-slate-200/60 rounded-full flex-1 overflow-hidden">
                      <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${goalItem.progress}%` }}></div>
                    </div>
                    <span className="text-xxs font-black text-slate-700">{goalItem.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Hand: Compounding Habits */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-500" />
              <span>Compounding Streaks</span>
            </h3>

            {/* Quick add Habit form */}
            <form onSubmit={handleCreateHabit} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Enter your goal"
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
                className="flex-1 px-3 py-2.5 bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-bold text-slate-800 outline-none transition-all"
              />
              <div className="flex gap-2">
                <select
                  value={habitFrequency}
                  onChange={(e) => setHabitFrequency(e.target.value as any)}
                  className="px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none"
                >
                  <option>Daily</option>
                  <option>Weekly</option>
                </select>
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-4 rounded-xl flex items-center justify-center gap-1 text-xs whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Habit</span>
                </button>
              </div>
            </form>

            {/* Habit list items */}
            <div className="space-y-3">
              {habits.map((habitItem) => (
                <div 
                  key={habitItem.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between group
                    ${habitItem.completedToday 
                      ? 'border-emerald-200 bg-emerald-50/20' 
                      : 'border-slate-100 bg-slate-50/20 hover:border-slate-200'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleHabit(habitItem.id)}
                      className={`p-1.5 rounded-xl transition-all focus:outline-none
                        ${habitItem.completedToday 
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/15' 
                          : 'bg-white border border-slate-200 text-transparent hover:border-indigo-500'
                        }
                      `}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>

                    <div>
                      <h4 className={`text-xs font-bold ${habitItem.completedToday ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {habitItem.title}
                      </h4>
                      <span className="text-xxs font-extrabold text-slate-400 mt-0.5 block">{habitItem.frequency} Cycle</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-100/60 px-2.5 py-1 rounded-full text-xxs font-black shadow-inner">
                      <Flame className="h-3.5 w-3.5 text-amber-500" />
                      <span>{habitItem.streak} Days</span>
                    </div>

                    <button
                      onClick={() => handleDeleteHabit(habitItem.id)}
                      className="p-1 text-slate-300 hover:text-red-500 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
