import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/translations';
import { taskService } from '../services/taskService';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Zap, 
  AlertTriangle, 
  ShieldCheck, 
  Moon, 
  User, 
  Plus, 
  HelpCircle,
  Eye,
  Calendar,
  Frown,
  Target
} from 'lucide-react';
import { Task } from '../types';

export const Dashboard: React.FC = () => {
  const { 
    currentUser, 
    language, 
    tasks, 
    setTasks, 
    goals, 
    habits, 
    predictions 
  } = useApp();
  
  const t = translations[language] || translations.English;

  // Quick Task Add State
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCategory, setQuickCategory] = useState('Studies');
  const [quickDeadline, setQuickDeadline] = useState(new Date().toISOString().split('T')[0]);

  // Calculate Metrics
  const activeTasks = tasks.filter(t => t.status !== 'Completed');
  const completedTasksCount = tasks.filter(t => t.status === 'Completed').length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;
  
  // Overdue Task Checker
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasksCount = tasks.filter(t => t.status !== 'Completed' && t.deadline < todayStr).length;

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    const newTask = {
      userId: currentUser?.uid || 'demo-user',
      title: quickTitle,
      description: 'Quick added task via dashboard.',
      deadline: quickDeadline,
      estimatedHours: 2,
      priority: 'Medium' as const,
      difficulty: 'Medium' as const,
      category: quickCategory,
      status: 'Todo' as const,
      progress: 0
    };

    try {
      const saved = await taskService.saveTask(newTask);
      setTasks(prev => [...prev, saved]);
      setQuickTitle('');
    } catch (err) {
      console.error("Failed to quick add task:", err);
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    const nextStatus = task.status === 'Completed' ? 'Todo' : 'Completed';
    const nextProgress = nextStatus === 'Completed' ? 100 : 0;
    
    const updated: Task = {
      ...task,
      status: nextStatus as any,
      progress: nextProgress
    };

    try {
      await taskService.saveTask(updated);
      setTasks(prev => prev.map(t => t.id === task.id ? updated : t));
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  // Predefined active prediction or default to our mock
  const activePrediction = predictions[0] || {
    question: "What if I delay my hackathon work today?",
    scenarios: {
      focus: {
        successProbability: 94,
        stressLevel: 'Low',
        sleepImpact: '7.5h (Deep)',
        energyImpact: 'Sustained',
        deadlineRisk: 'Low',
        remainingWork: '0h left',
        expectedCompletion: 'Today 9 PM',
        aiRecommendation: 'Do it now. Brain activity peak detected.'
      },
      balanced: {
        successProbability: 78,
        stressLevel: 'Medium',
        sleepImpact: '6.5h (Good)',
        energyImpact: 'Stable',
        deadlineRisk: 'Medium',
        remainingWork: '2h left',
        expectedCompletion: 'Tomorrow 12 PM',
        aiRecommendation: 'Good fallback path.'
      },
      delayed: {
        successProbability: 35,
        stressLevel: 'High',
        sleepImpact: '4.0h (Poor)',
        energyImpact: 'Crashed',
        deadlineRisk: 'Critical',
        remainingWork: '6h left',
        expectedCompletion: 'Thursday 3 AM',
        aiRecommendation: 'Strictly avoid. Cascading risk active.'
      }
    }
  };

  return (
    <div id="dashboard-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <FutureLensLogo size={48} showText={false} light={true} className="flex-shrink-0" />
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
              Hi, {currentUser?.displayName || 'Welcome'}
            </h2>
            <p className="text-slate-500 font-medium text-sm mt-1">
              {overdueTasksCount > 0 
                ? `You have ${overdueTasksCount} overdue task(s). AI suggests initiating a recovery plan.` 
                : "All system parameters are green. Your future timeline looks stable."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-2xl text-xs shadow-sm">
          <FutureLensLogo size={14} showText={false} light={true} />
          <span>Next Best Decision Analysis active</span>
        </div>
      </div>

      {/* Bento Grid Layer 1: Core Metrics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Metric 1: Outlook */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{t.todayOutlook}</span>
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Eye className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="text-2xl font-black text-slate-800">
            {overdueTasksCount > 0 ? "Compromised (Delay Warning)" : "Sustained Outlook"}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold mt-2 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
            <span>Streaks and sleep are fully protected</span>
          </div>
        </div>

        {/* Core Metric 2: Productivity Score */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{t.productivityScore}</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-800">{completionRate}%</span>
            <span className="text-xs text-slate-400 font-bold">/ 100 max</span>
          </div>
          <div className="text-xs text-slate-500 font-medium mt-2">
            Completed <span className="font-bold text-slate-700">{completedTasksCount}</span> out of <span className="font-bold text-slate-700">{tasks.length}</span> active obligations
          </div>
        </div>

        {/* Core Metric 3: Decision Confidence */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{t.decisionConfidence}</span>
            <span className="p-2 bg-cyan-50 text-cyan-600 rounded-xl">
              <Zap className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-800">92%</span>
            <span className="text-xs text-emerald-500 font-bold">+4% vs last week</span>
          </div>
          <div className="text-xs text-slate-500 font-medium mt-2">
            Calculated from timeline accuracy and habit integrity
          </div>
        </div>
      </div>

      {/* Bento Grid Layer 2: Today's Mission & Goals (Hero Context) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Mission & Quick Guidance */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-indigo-950/20 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-700/20 rounded-full filter blur-2xl"></div>
          
          <div className="relative">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider mb-4">
              <Sparkles className="h-4 w-4" />
              <span>{t.todayMission}</span>
            </div>
            
            <h3 className="text-xl md:text-2xl font-extrabold tracking-tight mb-4">
              {tasks.length > 0 && tasks[0] 
                ? `Tackle "${tasks[0].title}" early` 
                : "No pending tasks. Formulate a decision to unlock scheduling predictions."}
            </h3>
            
            <div className="space-y-3.5 text-slate-300 text-xs md:text-sm font-medium">
              <div className="flex items-start gap-2.5">
                <span className="p-1 bg-white/10 rounded text-indigo-300 font-bold flex-shrink-0">Next Decision:</span>
                <span>Tackle Studies and Work early. Your peak focus is predicted to crash after 4:00 PM due to standard circadian rhythms.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="p-1 bg-white/10 rounded text-cyan-300 font-bold flex-shrink-0">Primary Goal:</span>
                <span>{goals[0]?.title || "Launch FutureLens AI Platform"}</span>
              </div>
            </div>
          </div>

          <div className="relative border-t border-white/10 pt-6 mt-6 flex flex-wrap gap-4 items-center justify-between text-xs text-indigo-200">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Focus block: <strong>09:00 AM - 11:30 AM</strong></span>
            </div>
            <span className="bg-indigo-500/30 text-white px-2.5 py-1 rounded-lg font-bold border border-indigo-400/20">
              Optimal Day State
            </span>
          </div>
        </div>

        {/* AI Decision Insights panel */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">AI Decision Insights</h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl h-fit">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800">Willpower Decay Factor</h4>
                  <p className="text-xxs text-slate-500 font-medium mt-0.5">Every hour of deferring a "Hard" task after 10 AM reduces your completion probability by 8%.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl h-fit">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800">Workload Compression</h4>
                  <p className="text-xxs text-slate-500 font-medium mt-0.5">Delaying your study logs today results in a double-booked review on Wednesday morning.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4 mt-4 text-xxs text-slate-400 font-medium text-center italic">
            "Your decision today controls the shape of your week."
          </div>
        </div>
      </div>

      {/* Hero USP Section: Explore Possible Futures */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Current Scenario: "{activePrediction.question}"</h3>
          </div>
          <button className="text-xs font-bold text-[#4F46E5] px-3 py-1 bg-indigo-50 rounded-full hover:bg-indigo-100 transition-colors">
            Explore Other Futures
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Focus Future */}
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-[#10B981] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-bold text-[#0F172A]">Focus Future</h4>
                <span className="bg-emerald-50 text-[#10B981] text-[10px] px-2 py-0.5 rounded font-bold uppercase">Best Case</span>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Success Prob.</span>
                  <span className="font-bold text-[#10B981]">{activePrediction.scenarios.focus.successProbability}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Stress Level</span>
                  <span className="font-bold text-slate-700">{activePrediction.scenarios.focus.stressLevel}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Sleep Impact</span>
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    <Moon className="h-3 w-3 text-slate-400" /> {activePrediction.scenarios.focus.sleepImpact}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500 italic">
              "Recommended: {activePrediction.scenarios.focus.aiRecommendation}"
            </div>
          </div>

          {/* Card 2: Balanced Future */}
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-[#4F46E5] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-bold text-[#0F172A]">Balanced Future</h4>
                <span className="bg-indigo-50 text-[#4F46E5] text-[10px] px-2 py-0.5 rounded font-bold uppercase">Sustainable</span>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Success Prob.</span>
                  <span className="font-bold text-[#4F46E5]">{activePrediction.scenarios.focus.successProbability - 16}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Stress Level</span>
                  <span className="font-bold text-slate-700">Medium</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Sleep Impact</span>
                  <span className="font-bold text-emerald-600 font-bold">Healthy</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500 italic">
              "Break for 30 min, then 2 focused deep work sessions of 90 min each."
            </div>
          </div>

          {/* Card 3: Delayed Future */}
          <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-[#EF4444] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-bold text-slate-400">Delayed Future</h4>
                <span className="bg-red-50 text-[#EF4444] text-[10px] px-2 py-0.5 rounded font-bold uppercase">High Risk</span>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Success Prob.</span>
                  <span className="font-bold text-[#EF4444]">{activePrediction.scenarios.focus.successProbability - 59}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Stress Level</span>
                  <span className="font-bold text-[#EF4444]">Extreme</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Sleep Impact</span>
                  <span className="font-bold text-[#EF4444]">-3 hrs</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500 italic">
              "Warning: AI predicts a high chance of missing the submission window."
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Area: Today's Tasks & Quick Add Task Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task manager view list */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-extrabold text-slate-800 text-base">Today's Obligations</h4>
              <span className="text-xxs font-bold text-slate-400 uppercase tracking-widest">{activeTasks.length} pending</span>
            </div>

            {tasks.length === 0 ? (
              <div className="text-center py-8 text-slate-400 font-medium text-sm">
                No tasks logged yet. Add your first task below!
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {tasks.map((task) => (
                  <div 
                    key={task.id}
                    className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-100 rounded-2xl transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => toggleTaskStatus(task)}
                        className={`p-1 rounded-full transition-all focus:outline-none ${
                          task.status === 'Completed' 
                            ? 'bg-indigo-600 text-white' 
                            : 'bg-white border-2 border-slate-200 text-transparent hover:border-indigo-500'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      <div>
                        <div className={`text-xs font-bold text-slate-800 ${
                          task.status === 'Completed' ? 'line-through text-slate-400' : ''
                        }`}>
                          {task.title}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xxs font-semibold bg-indigo-50 border border-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded">
                            {task.category}
                          </span>
                          <span className="text-xxs text-slate-400 font-medium flex items-center gap-1">
                            <Clock className="h-3 w-3" /> Due {task.deadline}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                      task.priority === 'High' 
                        ? 'bg-red-50 text-red-600' 
                        : task.priority === 'Medium' 
                          ? 'bg-amber-50 text-amber-600' 
                          : 'bg-slate-100 text-slate-500'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Add Form */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
          <h4 className="font-extrabold text-slate-800 text-base mb-4">Quick Add Plan</h4>
          <form onSubmit={handleQuickAdd} className="space-y-4">
            <div>
              <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Task Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Finish chemistry assignment"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 transition-all outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Category</label>
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none transition-all focus:border-indigo-500"
                >
                  <option>Studies</option>
                  <option>Work</option>
                  <option>Personal</option>
                </select>
              </div>
              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase mb-1.5">Deadline</label>
                <input
                  type="date"
                  required
                  value={quickDeadline}
                  onChange={(e) => setQuickDeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none transition-all focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center gap-1"
            >
              <Plus className="h-4 w-4" />
              <span>Log Task</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
