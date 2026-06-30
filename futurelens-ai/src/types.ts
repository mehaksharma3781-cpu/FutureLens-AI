/**
 * FutureLens AI - Type Definitions
 */

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  language: string;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  deadline: string;
  estimatedHours: number;
  priority: 'High' | 'Medium' | 'Low';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  goal?: string;
  status: 'Todo' | 'In Progress' | 'Completed';
  progress: number; // 0 to 100
  createdAt: string;
  updatedAt: string;
  
  // AI Suggestions
  aiPriority?: 'High' | 'Medium' | 'Low';
  aiEstimatedHours?: number;
  aiBestStartTime?: string;
  aiIdealFocusSession?: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  type: string; // Academic, Career, Personal, etc.
  targetDate?: string;
  progress: number; // 0 to 100
  category?: string;
  createdAt: string;
  status?: string;
}

export interface Habit {
  id: string;
  userId: string;
  title: string;
  frequency: string;
  streak: number;
  completedDays?: string[]; // YYYY-MM-DD format
  completedToday?: boolean;
  createdAt: string;
}

export interface ScenarioDetails {
  title: string;
  successProbability: number;
  stressLevel: 'Low' | 'Medium' | 'High';
  sleepImpact: string;
  energyImpact: string;
  deadlineRisk: 'Low' | 'Medium' | 'High' | 'Critical';
  remainingWork: string;
  expectedCompletion: string;
  aiRecommendation: string;
  reasoning: string;
  confidenceScore: number;
  factorsConsidered?: string[];
  risks?: string[];
  benefits?: string[];
  tradeOffs?: string[];
}

export interface FuturePrediction {
  id: string;
  userId: string;
  question: string;
  createdAt: string;
  scenarios: {
    focus: ScenarioDetails;
    balanced: ScenarioDetails;
    delayed: ScenarioDetails;
  };
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface RecoveryPlan {
  id: string;
  userId: string;
  createdAt: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  missedTasksCount: number;
  recoveryTimeline: string;
  recoveryStrategy: string;
  beforeSuccessProb: number;
  afterSuccessProb: number;
  emergencyPlan: string;
  actionChecklist: ChecklistItem[];
}

export interface AiMemory {
  id: string;
  userId: string;
  behaviorInsights: string[];
  mostProductiveTime: string;
  repeatedMistakes: string[];
  commonDelayReason: string;
  mostCompletedCategory: string;
  weeklyImprovement: number; // percentage
  monthlyImprovement: number; // percentage
  repeatedDelayReasons: Array<{
    taskTitle: string;
    reason: string;
    timestamp: string;
  }>;
}

export interface ScheduleBlock {
  id: string;
  userId: string;
  date: string;
  time: string;
  title: string;
  type: 'Focus' | 'Break' | 'Deadline' | 'Routine';
  associatedTaskId?: string;
  priority: 'High' | 'Medium' | 'Low';
  isConflict: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export type AppLanguage = 
  | 'English'
  | 'Hindi'
  | 'Hinglish'
  | 'Spanish'
  | 'French'
  | 'German'
  | 'Arabic'
  | 'Tamil'
  | 'Telugu'
  | 'Bengali'
  | 'Marathi';
