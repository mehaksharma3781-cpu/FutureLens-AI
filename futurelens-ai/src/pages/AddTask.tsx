import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { taskService } from '../services/taskService';
import { geminiService } from '../services/geminiService';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  Sparkles, 
  Trash2, 
  Edit, 
  Clock, 
  Check, 
  AlertCircle, 
  Loader2, 
  Plus, 
  TrendingUp, 
  BookOpen, 
  Briefcase, 
  User 
} from 'lucide-react';
import { Task } from '../types';

export const AddTask: React.FC = () => {
  const { tasks, setTasks, currentUser } = useApp();

  // Task form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState(new Date().toISOString().split('T')[0]);
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [category, setCategory] = useState('Studies');
  const [goal, setGoal] = useState('');
  const [status, setStatus] = useState<'Todo' | 'In Progress' | 'Completed'>('Todo');
  const [progress, setProgress] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);

  // AI Suggestions states
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiPriority, setAiPriority] = useState<'High' | 'Medium' | 'Low' | null>(null);
  const [aiEstimatedHours, setAiEstimatedHours] = useState<number | null>(null);
  const [aiBestStartTime, setAiBestStartTime] = useState<string | null>(null);
  const [aiIdealFocusSession, setAiIdealFocusSession] = useState<string | null>(null);

  // Active filter tab
  const [activeTab, setActiveTab] = useState<'All' | 'Studies' | 'Work' | 'Personal'>('All');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setDeadline(new Date().toISOString().split('T')[0]);
    setEstimatedHours(2);
    setPriority('Medium');
    setDifficulty('Medium');
    setCategory('Studies');
    setGoal('');
    setStatus('Todo');
    setProgress(0);
    setAiPriority(null);
    setAiEstimatedHours(null);
    setAiBestStartTime(null);
    setAiIdealFocusSession(null);
  };

  const handleGetAiSuggestions = async () => {
    if (!title.trim()) {
      setFormError("Please enter a task title first to let the AI analyze it.");
      setTimeout(() => setFormError(null), 5000);
      return;
    }
    setFormError(null);
    setIsAiLoading(true);
    try {
      const suggestions = await geminiService.getTaskSuggestions(title, description, deadline, difficulty);
      
      setAiPriority(suggestions.aiPriority);
      setAiEstimatedHours(suggestions.aiEstimatedHours);
      setAiBestStartTime(suggestions.aiBestStartTime);
      setAiIdealFocusSession(suggestions.aiIdealFocusSession);

      // Auto populate form
      setPriority(suggestions.aiPriority);
      setEstimatedHours(suggestions.aiEstimatedHours);
    } catch (err) {
      console.error("Failed to fetch suggestions from Gemini:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: string } = {
      id: editingId || undefined,
      userId: currentUser?.uid || 'demo-user',
      title,
      description,
      deadline,
      estimatedHours,
      priority,
      difficulty,
      category,
      goal: goal || undefined,
      status,
      progress: status === 'Completed' ? 100 : progress,
      // Pass stored suggestions if available
      aiPriority: aiPriority || undefined,
      aiEstimatedHours: aiEstimatedHours || undefined,
      aiBestStartTime: aiBestStartTime || undefined,
      aiIdealFocusSession: aiIdealFocusSession || undefined
    };

    if (editingId) {
      const existing = tasks.find(t => t.id === editingId);
      if (existing) taskData.createdAt = existing.createdAt;
    }

    try {
      const savedTask = await taskService.saveTask(taskData);
      if (editingId) {
        setTasks(prev => prev.map(t => t.id === editingId ? savedTask : t));
      } else {
        setTasks(prev => [...prev, savedTask]);
      }
      resetForm();
    } catch (error) {
      console.error("Failed to save task:", error);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setDeadline(task.deadline);
    setEstimatedHours(task.estimatedHours);
    setPriority(task.priority);
    setDifficulty(task.difficulty);
    setCategory(task.category);
    setGoal(task.goal || '');
    setStatus(task.status);
    setProgress(task.progress);
    setAiPriority(task.aiPriority || null);
    setAiEstimatedHours(task.aiEstimatedHours || null);
    setAiBestStartTime(task.aiBestStartTime || null);
    setAiIdealFocusSession(task.aiIdealFocusSession || null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this task? This cannot be undone.")) return;
    try {
      await taskService.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
      if (editingId === id) resetForm();
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  const handleStatusToggle = async (task: Task) => {
    const nextStatus = task.status === 'Completed' ? 'Todo' : 'Completed';
    const updated: Task = {
      ...task,
      status: nextStatus as any,
      progress: nextStatus === 'Completed' ? 100 : 0
    };
    try {
      await taskService.saveTask(updated);
      setTasks(prev => prev.map(t => t.id === task.id ? updated : t));
    } catch (err) {
      console.error("Failed to quick toggle task status:", err);
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (activeTab === 'All') return true;
    return t.category === activeTab;
  });

  return (
    <div id="add-task-page" className="p-6 md:p-8 space-y-8 bg-slate-50/50 min-h-screen">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-full text-xs font-semibold mb-2">
          <FutureLensLogo size={14} showText={false} light={true} />
          <span>Commitment Ledger</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Task Manager</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">Add, update, or analyze your obligations to keep your future timeline secure.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Create / Edit Form */}
        <div className="lg:col-span-5 bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm">
          <h3 className="text-lg font-extrabold text-slate-800 tracking-tight mb-6">
            {editingId ? 'Modify Plan Entry' : 'Log New Commitment'}
          </h3>

          <form onSubmit={handleSave} className="space-y-4">
            {formError && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-rose-500 rounded-full animate-ping"></span>
                <span>{formError}</span>
              </div>
            )}
            <div>
              <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Task Title</label>
              <input
                type="text"
                required
                placeholder="Enter task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-semibold text-slate-800 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
              <textarea
                placeholder="Describe your task"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs font-semibold text-slate-800 outline-none transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                >
                  <option>Studies</option>
                  <option>Work</option>
                  <option>Personal</option>
                </select>
              </div>

              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Deadline</label>
                <input
                  type="date"
                  required
                  placeholder="Choose a deadline"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Estimated Hours</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Goal Reference</label>
                <input
                  type="text"
                  placeholder="Enter your goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>

              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
            </div>

            {editingId && (
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div>
                  <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  >
                    <option>Todo</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Progress ({progress}%)</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={progress}
                    disabled={status === 'Completed'}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full mt-3.5 accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* AI Suggestion Buttons and Results */}
            <div className="border-t border-slate-100 pt-4 space-y-4">
              <button
                type="button"
                onClick={handleGetAiSuggestions}
                disabled={isAiLoading}
                className="w-full py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-extrabold rounded-2xl border border-indigo-100 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                {isAiLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                ) : (
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                )}
                <span>{isAiLoading ? 'Analyzing Workspace...' : 'Get AI Suggestions'}</span>
              </button>

              {/* AI Suggestion Result Box */}
              {(aiPriority || aiBestStartTime) && (
                <div className="bg-gradient-to-br from-indigo-50/70 to-cyan-50/70 border border-indigo-100 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                    <span>FutureLens AI Recommendations</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-xxs font-semibold text-slate-600">
                    <div>
                      <span className="block text-slate-400">AI Task Priority</span>
                      <strong className="text-slate-800 text-xs">{aiPriority}</strong>
                    </div>
                    <div>
                      <span className="block text-slate-400">Predicted Hours</span>
                      <strong className="text-slate-800 text-xs">{aiEstimatedHours} Hours</strong>
                    </div>
                    <div>
                      <span className="block text-slate-400">Best Start Time</span>
                      <strong className="text-slate-800 text-xs">{aiBestStartTime}</strong>
                    </div>
                    <div>
                      <span className="block text-slate-400">Ideal Focus Cycle</span>
                      <strong className="text-slate-800 text-xs">{aiIdealFocusSession}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action Row */}
            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
              <button
                type="submit"
                className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/15 transition-all text-sm flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4.5 w-4.5" />
                <span>{editingId ? 'Update Action' : 'Add to Timeline'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl text-sm transition-all"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Side: Task Lists & Filtering */}
        <div className="lg:col-span-7 space-y-6">
          {/* Tabs */}
          <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-1">
            {(['All', 'Studies', 'Work', 'Personal'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                  activeTab === tab 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* List display */}
          <div className="space-y-4">
            {filteredTasks.length === 0 ? (
              <div className="bg-white border border-slate-100 p-12 rounded-3xl text-center space-y-3">
                <AlertCircle className="h-8 w-8 text-slate-300 mx-auto" />
                <h4 className="text-slate-700 font-bold text-sm">No tasks under this category</h4>
                <p className="text-slate-400 text-xs">Enter task parameters on the left to schedule a new commitment.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div 
                  key={task.id}
                  className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between"
                >
                  {/* High priority accent line */}
                  <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                    task.priority === 'High' 
                      ? 'bg-red-500' 
                      : task.priority === 'Medium' 
                        ? 'bg-amber-400' 
                        : 'bg-indigo-300'
                  }`}></div>

                  <div className="pl-3.5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm tracking-tight">{task.title}</h4>
                        <p className="text-slate-400 text-xs font-medium mt-1 leading-relaxed">{task.description}</p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button 
                          onClick={() => handleEdit(task)}
                          title="Edit Task"
                          className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition-all"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(task.id)}
                          title="Delete Task"
                          className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Metadata indicators */}
                    <div className="flex flex-wrap items-center gap-3 mt-4 text-xxs font-bold text-slate-500 border-t border-slate-50 pt-4">
                      <span className="bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-indigo-600 uppercase tracking-wider">
                        {task.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        Due {task.deadline}
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                        Est: {task.estimatedHours}h
                      </span>
                      <span className="flex items-center gap-1">
                        Difficulty: <strong className="text-slate-700">{task.difficulty}</strong>
                      </span>
                      {task.goal && (
                        <span className="bg-cyan-50 text-cyan-700 px-2 py-0.5 rounded uppercase tracking-wider">
                          Goal: {task.goal}
                        </span>
                      )}
                    </div>

                    {/* Task Progress Bar & Action button */}
                    <div className="flex items-center justify-between gap-6 mt-4 pt-3.5 border-t border-slate-50">
                      <div className="flex-1 flex items-center gap-3">
                        <div className="h-2 bg-slate-100 rounded-full flex-1 overflow-hidden">
                          <div 
                            className="h-full bg-indigo-600 rounded-full transition-all"
                            style={{ width: `${task.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-xxs font-black text-slate-800">{task.progress}%</span>
                      </div>

                      <button
                        onClick={() => handleStatusToggle(task)}
                        className={`px-3 py-1.5 rounded-xl text-xxs font-black transition-all flex items-center gap-1
                          ${task.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }
                        `}
                      >
                        {task.status === 'Completed' && <Check className="h-3 w-3" />}
                        <span>{task.status === 'Completed' ? 'Completed' : 'Complete'}</span>
                      </button>
                    </div>

                    {/* Show saved AI advice badge */}
                    {task.aiIdealFocusSession && (
                      <div className="mt-3.5 bg-gradient-to-r from-indigo-50/50 to-cyan-50/50 rounded-xl p-3 border border-indigo-100/30 text-xxs text-slate-500 leading-relaxed font-semibold flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-indigo-500 flex-shrink-0" />
                        <span>AI Suggestion: Start at <strong>{task.aiBestStartTime}</strong> using <strong>{task.aiIdealFocusSession}</strong> focus blocks.</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
