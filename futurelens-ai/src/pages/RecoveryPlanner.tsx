import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { geminiService } from '../services/geminiService';
import { storageService } from '../services/storageService';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  Sparkles, 
  ShieldAlert, 
  TrendingUp, 
  CheckSquare, 
  Loader2, 
  AlertOctagon, 
  Zap, 
  Clock, 
  Check, 
  ArrowRight 
} from 'lucide-react';
import { RecoveryPlan, Task } from '../types';

export const RecoveryPlanner: React.FC = () => {
  const { tasks, recoveryPlans, setRecoveryPlans } = useApp();
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [activePlan, setActivePlan] = useState<RecoveryPlan | null>(recoveryPlans[0] || null);

  // Scan for overdue tasks
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasks = tasks.filter(t => t.status !== 'Completed' && t.deadline < todayStr);

  const handleGeneratePlan = async () => {
    setIsAiLoading(true);
    try {
      // If we don't have overdue tasks, let's pass all active tasks to avoid an empty list
      const targetTasks = overdueTasks.length > 0 ? overdueTasks : tasks.filter(t => t.status !== 'Completed');
      const plan = await geminiService.generateRecoveryPlan(targetTasks);
      
      const updated = storageService.saveRecoveryPlan(plan);
      setRecoveryPlans(updated);
      setActivePlan(plan);
    } catch (err) {
      console.error("Failed to generate AI Recovery Plan:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const toggleChecklistItem = (itemId: string) => {
    if (!activePlan) return;

    const updatedChecklist = activePlan.actionChecklist.map(item => 
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );

    const updatedPlan = {
      ...activePlan,
      actionChecklist: updatedChecklist
    };

    // Save
    const updatedList = recoveryPlans.map(p => p.id === activePlan.id ? updatedPlan : p);
    storageService.saveRecoveryPlans(updatedList);
    setRecoveryPlans(updatedList);
    setActivePlan(updatedPlan);
  };

  return (
    <div id="recovery-planner-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Intro */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-100 text-red-800 rounded-full text-xs font-semibold mb-2 animate-pulse">
            <FutureLensLogo size={14} showText={false} light={true} />
            <span>AI Risk Triage Active</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">AI Deadline Recovery Planner</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">Automated mitigation engine designed to dynamically reschedule and rescue delayed deliverables.</p>
        </div>

        <button
          onClick={handleGeneratePlan}
          disabled={isAiLoading || tasks.length === 0}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-xl shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 text-sm"
        >
          {isAiLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>{isAiLoading ? 'Recalculating Milestones...' : 'Generate AI Recovery Plan'}</span>
        </button>
      </div>

      {/* Overdue Alert Banner */}
      {overdueTasks.length > 0 && (
        <div className="bg-red-50 border border-red-100 p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
          <div className="flex gap-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-2xl h-fit">
              <AlertOctagon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-red-950 text-sm tracking-tight">Timeline Alert: Behind Schedule Detected</h3>
              <p className="text-red-700 text-xs font-medium mt-1">
                You have {overdueTasks.length} task(s) past their predicted completion window. These overdue items are accumulating **cognitive interest debt** of ~3.2 hours.
              </p>
              <div className="flex gap-2.5 mt-2 flex-wrap">
                {overdueTasks.map(t => (
                  <span key={t.id} className="bg-red-100/50 border border-red-200 px-2 py-0.5 rounded text-xxs font-extrabold text-red-900">
                    {t.title}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button
            onClick={handleGeneratePlan}
            className="text-xs font-bold bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl transition-all shadow-md shadow-red-600/10 whitespace-nowrap self-end md:self-auto"
          >
            Initiate Mitigation
          </button>
        </div>
      )}

      {/* Plan Dashboard Output */}
      {activePlan ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Plan Overview, Impact percentages */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xxs font-black text-slate-400 uppercase tracking-widest">Active Rescue Plan</span>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight mt-1">Tactical Timeline Plan</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase ${
                  activePlan.riskLevel === 'Critical' 
                    ? 'bg-red-100 text-red-700 border border-red-200' 
                    : activePlan.riskLevel === 'High' 
                      ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                      : 'bg-indigo-100 text-indigo-700'
                }`}>
                  {activePlan.riskLevel} Risk Level
                </span>
              </div>

              {/* Before/After Success Probabilities */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <div>
                  <span className="text-xxs font-extrabold text-slate-400 uppercase tracking-wider block">Timeline Success Prob (Without Plan)</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black text-red-600">{activePlan.beforeSuccessProb}%</span>
                    <span className="text-xxs text-red-500 font-bold">Extremely Compromised</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-red-500" style={{ width: `${activePlan.beforeSuccessProb}%` }}></div>
                  </div>
                </div>

                <div>
                  <span className="text-xxs font-extrabold text-slate-400 uppercase tracking-wider block">Expected Success Prob (With Recovery Plan)</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black text-emerald-600">{activePlan.afterSuccessProb}%</span>
                    <span className="text-xxs text-emerald-500 font-bold">Highly Restored</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${activePlan.afterSuccessProb}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Strategy Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600">
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  <span className="text-xxs font-bold text-slate-400 uppercase block mb-1">Target Mitigation Timeline</span>
                  <strong className="text-slate-800 text-sm">{activePlan.recoveryTimeline}</strong>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  <span className="text-xxs font-bold text-slate-400 uppercase block mb-1">Core Recovery Strategy</span>
                  <strong className="text-slate-800 text-sm truncate block">{activePlan.recoveryStrategy}</strong>
                </div>
              </div>

              {/* AI Emergency Plan instructions */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">AI Tactical Instructions</h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed bg-indigo-50/30 p-5 rounded-2xl border border-indigo-100/40 font-semibold text-slate-700">
                  {activePlan.emergencyPlan}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Checklist */}
          <div className="lg:col-span-5 bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm">
            <h3 className="text-base font-extrabold text-slate-800 tracking-tight mb-4 flex items-center gap-2">
              <CheckSquare className="h-4.5 w-4.5 text-indigo-500" />
              <span>Interactive Action Tasks</span>
            </h3>

            <div className="space-y-3">
              {activePlan.actionChecklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleChecklistItem(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 relative group
                    ${item.completed 
                      ? 'border-emerald-200 bg-emerald-50/20 text-slate-400' 
                      : 'border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-white text-slate-700'
                    }
                  `}
                >
                  <span className={`p-0.5 rounded-full mt-0.5 transition-all
                    ${item.completed 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-white border-2 border-slate-200 text-transparent group-hover:border-indigo-500'
                    }
                  `}>
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  
                  <div className="flex-1">
                    <span className={`text-xs font-bold block ${item.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {item.text}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-center">
              <div className="text-xxs font-black text-indigo-600 uppercase tracking-widest">
                Checklist completion: {Math.round((activePlan.actionChecklist.filter(i => i.completed).length / activePlan.actionChecklist.length) * 100 || 0)}%
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className="bg-white border border-slate-100 p-16 rounded-3xl text-center space-y-4">
          <ShieldAlert className="h-12 w-12 text-slate-300 mx-auto" />
          <h4 className="text-slate-800 font-extrabold text-base">No active recovery plans</h4>
          <p className="text-slate-400 text-xs max-w-sm mx-auto">Your timeline is fully synchronized. If you wish to simulate emergency scenarios, click <strong>"Generate AI Recovery Plan"</strong> above.</p>
        </div>
      )}
    </div>
  );
};
