import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task, Goal, Habit, FuturePrediction, RecoveryPlan, AiMemory, ScheduleBlock, AppLanguage } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { taskService } from '../services/taskService';
import { geminiService, isGeminiConfigured } from '../services/geminiService';
import { isFirebaseConfigured } from '../services/firebase';

interface AppContextType {
  currentUser: any;
  setCurrentUser: React.Dispatch<React.SetStateAction<any>>;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
  habits: Habit[];
  setHabits: React.Dispatch<React.SetStateAction<Habit[]>>;
  predictions: FuturePrediction[];
  setPredictions: React.Dispatch<React.SetStateAction<FuturePrediction[]>>;
  recoveryPlans: RecoveryPlan[];
  setRecoveryPlans: React.Dispatch<React.SetStateAction<RecoveryPlan[]>>;
  schedules: ScheduleBlock[];
  setSchedules: React.Dispatch<React.SetStateAction<ScheduleBlock[]>>;
  aiMemory: AiMemory;
  setAiMemory: React.Dispatch<React.SetStateAction<AiMemory>>;
  isFirebaseConnected: boolean;
  isGeminiConnected: boolean;
  refreshUserData: (userId: string) => Promise<void>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [language, setLanguageState] = useState<AppLanguage>('English');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [predictions, setPredictions] = useState<FuturePrediction[]>([]);
  const [recoveryPlans, setRecoveryPlans] = useState<RecoveryPlan[]>([]);
  const [schedules, setSchedules] = useState<ScheduleBlock[]>([]);
  const [aiMemory, setAiMemory] = useState<AiMemory>(storageService.getAiMemory());
  const [loading, setLoading] = useState(false);

  // Connection states
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(isFirebaseConfigured);
  const [isGeminiConnected, setIsGeminiConnected] = useState(isGeminiConfigured);

  // Sync language with localStorage
  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    storageService.saveLanguage(lang);
    if (currentUser) {
      const updatedUser = { ...currentUser, language: lang };
      setCurrentUser(updatedUser);
      storageService.saveUser(updatedUser);
    }
  };

  // Load initial settings
  useEffect(() => {
    const savedLang = storageService.getLanguage();
    setLanguageState(savedLang);

    // Query actual server configuration status
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.isGeminiConfigured !== undefined) {
          setIsGeminiConnected(data.isGeminiConfigured);
        }
        if (data.isFirebaseConfigured !== undefined) {
          setIsFirebaseConnected(data.isFirebaseConfigured);
        }
      })
      .catch(err => {
        console.warn("Failed to retrieve server configuration status:", err);
      });

    // Subscribe to auth changes
    const unsubscribe = authService.subscribeToAuthChanges((user) => {
      setCurrentUser(user);
      if (user) {
        refreshUserData(user.uid);
      } else {
        // Clear active session states
        setTasks([]);
        setGoals([]);
        setHabits([]);
        setPredictions([]);
        setRecoveryPlans([]);
        setSchedules([]);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const refreshUserData = async (userId: string) => {
    setLoading(true);
    try {
      // Load Tasks
      const fetchedTasks = await taskService.getTasks(userId);
      setTasks(fetchedTasks);

      // Load Goals
      const loadedGoals = await storageService.loadGoals(userId);
      setGoals(loadedGoals);

      // Load Habits
      const loadedHabits = await storageService.loadHabits(userId);
      setHabits(loadedHabits);

      // Load Predictions
      const loadedPredictions = await storageService.loadPredictions(userId);
      setPredictions(loadedPredictions);

      // Load Recovery Plans
      const loadedRecovery = await storageService.loadRecoveryPlans(userId);
      setRecoveryPlans(loadedRecovery);

      // Load Schedules
      const loadedSchedules = await storageService.loadSchedules(userId);
      setSchedules(loadedSchedules);

      // Load AI Memory
      const loadedMemory = await storageService.loadAiMemory(userId);
      setAiMemory(loadedMemory);

    } catch (error) {
      console.error("Failed to refresh user data context:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        language,
        setLanguage,
        tasks,
        setTasks,
        goals,
        setGoals,
        habits,
        setHabits,
        predictions,
        setPredictions,
        recoveryPlans,
        setRecoveryPlans,
        schedules,
        setSchedules,
        aiMemory,
        setAiMemory,
        isFirebaseConnected,
        isGeminiConnected,
        refreshUserData,
        loading,
        setLoading
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
