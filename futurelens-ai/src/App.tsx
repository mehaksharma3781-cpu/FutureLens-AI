import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { FutureLensLogo } from './components/FutureLensLogo';

// Page Imports
import { LanguageSelection } from './pages/LanguageSelection';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { AddTask } from './pages/AddTask';
import { FutureLensAi } from './pages/FutureLensAi';
import { SmartSchedule } from './pages/SmartSchedule';
import { RecoveryPlanner } from './pages/RecoveryPlanner';
import { GoalsHabits } from './pages/GoalsHabits';
import { AiMemoryView } from './pages/AiMemory';
import { AiAssistant } from './pages/AiAssistant';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] text-slate-100 flex items-center justify-center font-bold">
        <div className="text-center space-y-6 flex flex-col items-center">
          <FutureLensLogo size={60} showText={true} light={false} />
          <div className="space-y-2 mt-4">
            <div className="h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-400 font-medium">Synthesizing Parallel Realities...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Full layout for authenticated users
const DashboardLayout: React.FC = () => {
  const { isFirebaseConnected, isGeminiConnected } = useApp();

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans">
      {/* Sidebar (Navigation) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar (Top Header) */}
        <Navbar />

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="tasks" element={<AddTask />} />
            <Route path="future-timeline" element={<FutureLensAi />} />
            <Route path="schedule" element={<SmartSchedule />} />
            <Route path="recovery" element={<RecoveryPlanner />} />
            <Route path="goals" element={<GoalsHabits />} />
            <Route path="memory" element={<AiMemoryView />} />
            <Route path="assistant" element={<AiAssistant />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </main>

        {/* Status Bar */}
        <footer className="h-10 bg-slate-100 border-t border-slate-200 flex items-center justify-between px-8 text-[10px] font-medium text-slate-500 flex-shrink-0">
          <div className="flex gap-6">
            <span>Sync: <span className="text-slate-800 font-semibold">{isFirebaseConnected ? 'Firestore Ready' : 'Local Storage'}</span></span>
            <span>AI Engine: <span className="text-slate-800 uppercase font-semibold">{isGeminiConnected ? 'Gemini 2.5 Flash' : 'AI Simulator Mode'}</span></span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></div>
            <span>Live Memory Active</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Language Choice */}
          <Route path="/" element={<LanguageSelection />} />
          <Route path="/language" element={<LanguageSelection />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Private Workspace Views */}
          <Route 
            path="/*" 
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
