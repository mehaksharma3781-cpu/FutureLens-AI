import { Task, Goal, Habit, FuturePrediction, RecoveryPlan, AiMemory, ScheduleBlock, AppLanguage } from '../types';
import { db, auth, isFirebaseConfigured } from './firebase';
import { collection, doc, deleteDoc, getDocs, getDoc, setDoc, query, where } from 'firebase/firestore';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const KEYS = {
  TASKS: 'futurelens_tasks',
  GOALS: 'futurelens_goals',
  HABITS: 'futurelens_habits',
  PREDICTIONS: 'futurelens_predictions',
  RECOVERY_PLANS: 'futurelens_recovery_plans',
  AI_MEMORY: 'futurelens_ai_memory',
  SCHEDULES: 'futurelens_schedules',
  LANGUAGE: 'futurelens_language',
  USER: 'futurelens_user'
};

// --- INITIAL SAMPLE DATA ---

const sampleTasks: Task[] = [
  {
    id: 't1',
    userId: 'demo-user',
    title: 'Complete FutureLens System Architecture Design',
    description: 'Document the end-to-end data pipelines, AI models orchestration, and Firestore indexes.',
    deadline: '2026-07-02',
    estimatedHours: 6,
    priority: 'High',
    difficulty: 'Hard',
    category: 'Studies',
    goal: 'Pass Advanced Software Engineering',
    status: 'In Progress',
    progress: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiPriority: 'High',
    aiEstimatedHours: 5.5,
    aiBestStartTime: '09:00 AM',
    aiIdealFocusSession: '90 mins Focus / 15 mins Break'
  },
  {
    id: 't2',
    userId: 'demo-user',
    title: 'Deploy Production Database and Verify Security Rules',
    description: 'Apply security rules, prevent shadow updates, and verify auth verified flags.',
    deadline: '2026-07-03',
    estimatedHours: 3,
    priority: 'High',
    difficulty: 'Medium',
    category: 'Work',
    goal: 'Launch beta version',
    status: 'Todo',
    progress: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiPriority: 'High',
    aiEstimatedHours: 2.5,
    aiBestStartTime: '11:00 AM',
    aiIdealFocusSession: '60 mins Focus / 10 mins Break'
  },
  {
    id: 't3',
    userId: 'demo-user',
    title: 'Design and Run Usability Testing Session',
    description: 'Conduct 5 user feedback sessions to evaluate the Future Timeline UX/UI clarity.',
    deadline: '2026-07-05',
    estimatedHours: 8,
    priority: 'Medium',
    difficulty: 'Hard',
    category: 'Work',
    goal: 'Launch beta version',
    status: 'Todo',
    progress: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 't4',
    userId: 'demo-user',
    title: 'Review Machine Learning Ethics Checklist',
    description: 'Read the Google AI Principles and ensure our predictive models prevent bias.',
    deadline: '2026-06-29', // Overdue to trigger recovery planner!
    estimatedHours: 4,
    priority: 'High',
    difficulty: 'Medium',
    category: 'Studies',
    status: 'Todo',
    progress: 10,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 't5',
    userId: 'demo-user',
    title: 'Practice Pitch Presentation',
    description: 'Record a 5-minute presentation focusing on the Hero USP feature of FutureLens.',
    deadline: '2026-07-01',
    estimatedHours: 2,
    priority: 'Low',
    difficulty: 'Easy',
    category: 'Personal',
    status: 'Completed',
    progress: 100,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const sampleGoals: Goal[] = [
  {
    id: 'g1',
    userId: 'demo-user',
    title: 'Launch Beta version of my startup',
    type: 'Monthly',
    targetDate: '2026-07-31',
    progress: 60,
    category: 'Work',
    createdAt: new Date().toISOString()
  },
  {
    id: 'g2',
    userId: 'demo-user',
    title: 'Pass Advanced Software Engineering Course',
    type: 'Weekly',
    targetDate: '2026-07-05',
    progress: 75,
    category: 'Studies',
    createdAt: new Date().toISOString()
  },
  {
    id: 'g3',
    userId: 'demo-user',
    title: 'Read 2 Deep-Tech Papers Weekly',
    type: 'Daily',
    targetDate: '2026-06-30',
    progress: 50,
    category: 'Studies',
    createdAt: new Date().toISOString()
  }
];

const sampleHabits: Habit[] = [
  {
    id: 'h1',
    userId: 'demo-user',
    title: 'Deep Work Session (90 Mins)',
    frequency: 'Daily',
    streak: 5,
    completedDays: ['2026-06-25', '2026-06-26', '2026-06-27', '2026-06-28', '2026-06-29'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'h2',
    userId: 'demo-user',
    title: 'No Social Media before 12 PM',
    frequency: 'Daily',
    streak: 12,
    completedDays: ['2026-06-28', '2026-06-29'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'h3',
    userId: 'demo-user',
    title: 'Daily Evening Self-Reflection',
    frequency: 'Daily',
    streak: 0,
    completedDays: [],
    createdAt: new Date().toISOString()
  }
];

const samplePredictions: FuturePrediction[] = [
  {
    id: 'p1',
    userId: 'demo-user',
    question: 'What if I delay my hackathon work today?',
    createdAt: new Date().toISOString(),
    scenarios: {
      focus: {
        title: 'Focus Future',
        successProbability: 94,
        stressLevel: 'Low',
        sleepImpact: '7.5 hours (Deep/Restorative)',
        energyImpact: 'High & Sustained',
        deadlineRisk: 'Low',
        remainingWork: '0 hours remaining',
        expectedCompletion: 'Tonight, 9:00 PM',
        aiRecommendation: 'Execute immediately. Your brain activity peak is predicted between 2:00 PM and 5:00 PM today. Securing this block protects your weekend.',
        reasoning: 'Completing the hackathon design today unlocks active feedback channels from judges early. This triggers a compounding advantage loop.',
        confidenceScore: 92
      },
      balanced: {
        title: 'Balanced Future',
        successProbability: 78,
        stressLevel: 'Medium',
        sleepImpact: '6.5 hours (Standard)',
        energyImpact: 'Moderate',
        deadlineRisk: 'Medium',
        remainingWork: '2 hours remaining',
        expectedCompletion: 'Tomorrow, 12:00 PM',
        aiRecommendation: 'Acceptable secondary path. Dedicate 2 hours of moderate focus now, and finish the remaining 2 hours tomorrow morning.',
        reasoning: 'Reduces burnout chances today, but compresses tomorrow\'s schedule and leaves minimal room for unexpected bug fixes.',
        confidenceScore: 85
      },
      delayed: {
        title: 'Delayed Future',
        successProbability: 35,
        stressLevel: 'High',
        sleepImpact: '4.0 hours (Compromised)',
        energyImpact: 'Crashed/Exhausted',
        deadlineRisk: 'Critical',
        remainingWork: '6 hours remaining',
        expectedCompletion: 'Day after tomorrow, 3:00 AM (Rush)',
        aiRecommendation: 'STRICTLY AVOID. Delaying today triggers a cascading delay where studies, sleep, and performance all deteriorate simultaneously.',
        reasoning: 'Delaying creates a stress-debt. Tomorrow, you will experience anxiety which degrades your focus speed by 35%, leading to sleep deprivation.',
        confidenceScore: 95
      }
    }
  }
];

const sampleRecoveryPlans: RecoveryPlan[] = [
  {
    id: 'r1',
    userId: 'demo-user',
    createdAt: new Date().toISOString(),
    riskLevel: 'High',
    missedTasksCount: 1,
    recoveryTimeline: '48 Hours',
    recoveryStrategy: 'Temporal Offsetting & Task Deconstruction',
    beforeSuccessProb: 45,
    afterSuccessProb: 88,
    emergencyPlan: 'Defer "Practice Pitch Presentation" (Low priority) and "Design Session" (Flexible deadline) to create a clean, uninterrupted 4-hour slot tomorrow morning. Tackle the overdue ML Ethics Checklist first thing when willpower is at 100%.',
    actionChecklist: [
      { id: 'rc1', text: 'Reschedule Practice Pitch Presentation to Thursday', completed: true },
      { id: 'rc2', text: 'Lock focus calendar tomorrow from 8:00 AM to 12:00 PM', completed: false },
      { id: 'rc3', text: 'Break down ML Ethics Checklist into 3 distinct sections (1. AI principles, 2. Bias guardrails, 3. Summary report)', completed: false },
      { id: 'rc4', text: 'Engage 25-minute Pomodoro timers with zero notifications enabled', completed: false }
    ]
  }
];

const sampleAiMemory: AiMemory = {
  id: 'm1',
  userId: 'demo-user',
  behaviorInsights: [
    'You are 40% more likely to delay tasks assigned with "Hard" difficulty on Tuesdays.',
    'Your focus periods are longest and most efficient between 8:30 AM and 11:00 AM.',
    'You have a repeated pattern of postponing "Studies" tasks when "Work" deadlines are within 3 days.',
    'Completing a short, easy task first increases your total daily output by 25% (Willpower Warmup Effect).'
  ],
  mostProductiveTime: 'Morning (08:30 AM - 11:30 AM)',
  repeatedMistakes: [
    'Overestimating afternoon focus capacity (planning hard work for 3:00 PM)',
    'Allowing non-essential communications to split your morning deep-work blocks.'
  ],
  commonDelayReason: 'Task perfectionism (fear of starting hard design tasks without absolute clarity)',
  mostCompletedCategory: 'Work',
  weeklyImprovement: 14,
  monthlyImprovement: 32,
  repeatedDelayReasons: []
};

const sampleSchedules: ScheduleBlock[] = [
  {
    id: 's1',
    userId: 'demo-user',
    date: '2026-06-30',
    time: '08:30 - 09:00',
    title: 'Daily Setup & Willpower Planning',
    type: 'Routine',
    priority: 'Medium',
    isConflict: false
  },
  {
    id: 's2',
    userId: 'demo-user',
    date: '2026-06-30',
    time: '09:00 - 10:30',
    title: 'Deep Work: FutureLens System Architecture Design',
    type: 'Focus',
    associatedTaskId: 't1',
    priority: 'High',
    isConflict: false
  },
  {
    id: 's3',
    userId: 'demo-user',
    date: '2026-06-30',
    time: '10:30 - 11:00',
    title: 'Recharge Break & Mindful Walking',
    type: 'Break',
    priority: 'Low',
    isConflict: false
  },
  {
    id: 's4',
    userId: 'demo-user',
    date: '2026-06-30',
    time: '11:00 - 12:00',
    title: 'Deploy Production Database & Security verification',
    type: 'Focus',
    associatedTaskId: 't2',
    priority: 'High',
    isConflict: false
  },
  {
    id: 's5',
    userId: 'demo-user',
    date: '2026-06-30',
    time: '12:00 - 13:00',
    title: 'Routine Catch-up (Emails & Administrative Tasks)',
    type: 'Routine',
    priority: 'Low',
    isConflict: false
  },
  {
    id: 's6',
    userId: 'demo-user',
    date: '2026-06-30',
    time: '14:00 - 15:30',
    title: 'CONFLICT DETECTED: Double-booked Pitch prep & Study Review',
    type: 'Deadline',
    priority: 'High',
    isConflict: true
  }
];

// --- STORAGE INTERFACES ---

export const storageService = {
  // Common generic storage helpers
  get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error(`Error reading key ${key} from localStorage`, e);
      return defaultValue;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error writing key ${key} to localStorage`, e);
    }
  },

  // Background Firestore Sync Helper
  async syncCollection<T extends { id: string; userId: string }>(
    collectionName: string,
    currentItems: T[],
    userId: string
  ) {
    if (!isFirebaseConfigured || !db) return;
    try {
      // 1. Write current items to Firestore
      for (const item of currentItems) {
        const docRef = doc(db, collectionName, item.id);
        await setDoc(docRef, { ...item, userId }, { merge: true });
      }
      // 2. Find and delete removed items
      const q = query(collection(db, collectionName), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      const currentIds = new Set(currentItems.map(item => item.id));
      for (const docSnap of querySnapshot.docs) {
        if (!currentIds.has(docSnap.id)) {
          await deleteDoc(doc(db, collectionName, docSnap.id));
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, collectionName);
    }
  },

  // Type-Safe Generic Collection Loader
  async loadCollectionGeneric<T extends { id: string; userId: string }>(
    collectionName: string,
    localKey: string,
    sampleData: T[],
    idPrefix: string,
    userId: string
  ): Promise<T[]> {
    if (isFirebaseConfigured && db && auth?.currentUser && auth.currentUser.uid === userId) {
      try {
        const q = query(collection(db, collectionName), where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        const items: T[] = [];
        querySnapshot.forEach((docSnap) => {
          items.push({ id: docSnap.id, ...docSnap.data() } as T);
        });
        
        if (items.length > 0) {
          storageService.set<T[]>(localKey, items);
          return items;
        } else {
          // Seed new user with random IDs
          const seeded = sampleData.map(item => ({
            ...item,
            userId,
            id: idPrefix + '_' + Math.random().toString(36).substring(2, 9)
          }));
          await storageService.syncCollection(collectionName, seeded, userId);
          storageService.set<T[]>(localKey, seeded);
          return seeded;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, collectionName);
      }
    }
    return storageService.get<T[]>(localKey, sampleData);
  },

  // Tasks
  getTasks(): Task[] {
    return storageService.get<Task[]>(KEYS.TASKS, sampleTasks);
  },

  saveTasks(tasks: Task[]): void {
    storageService.set<Task[]>(KEYS.TASKS, tasks);
  },

  // Goals
  getGoals(): Goal[] {
    return storageService.get<Goal[]>(KEYS.GOALS, sampleGoals);
  },

  saveGoals(goals: Goal[]): void {
    storageService.set<Goal[]>(KEYS.GOALS, goals);
    const userId = auth?.currentUser?.uid;
    if (userId) {
      storageService.syncCollection('goals', goals, userId);
    }
  },

  async loadGoals(userId: string): Promise<Goal[]> {
    return storageService.loadCollectionGeneric<Goal>('goals', KEYS.GOALS, sampleGoals, 'g', userId);
  },

  // Habits
  getHabits(): Habit[] {
    return storageService.get<Habit[]>(KEYS.HABITS, sampleHabits);
  },

  saveHabits(habits: Habit[]): void {
    storageService.set<Habit[]>(KEYS.HABITS, habits);
    const userId = auth?.currentUser?.uid;
    if (userId) {
      storageService.syncCollection('habits', habits, userId);
    }
  },

  async loadHabits(userId: string): Promise<Habit[]> {
    return storageService.loadCollectionGeneric<Habit>('habits', KEYS.HABITS, sampleHabits, 'h', userId);
  },

  // Predictions
  getPredictions(): FuturePrediction[] {
    return storageService.get<FuturePrediction[]>(KEYS.PREDICTIONS, samplePredictions);
  },

  savePredictions(predictions: FuturePrediction[]): void {
    storageService.set<FuturePrediction[]>(KEYS.PREDICTIONS, predictions);
    const userId = auth?.currentUser?.uid;
    if (userId) {
      storageService.syncCollection('predictions', predictions, userId);
    }
  },

  savePrediction(prediction: FuturePrediction): FuturePrediction[] {
    const userId = auth?.currentUser?.uid || 'demo-user';
    const finalPrediction = { ...prediction, userId };
    const list = storageService.getPredictions();
    const updated = [finalPrediction, ...list];
    storageService.savePredictions(updated);
    return updated;
  },

  async loadPredictions(userId: string): Promise<FuturePrediction[]> {
    return storageService.loadCollectionGeneric<FuturePrediction>('predictions', KEYS.PREDICTIONS, samplePredictions, 'p', userId);
  },

  // Recovery Plans
  getRecoveryPlans(): RecoveryPlan[] {
    return storageService.get<RecoveryPlan[]>(KEYS.RECOVERY_PLANS, sampleRecoveryPlans);
  },

  saveRecoveryPlans(plans: RecoveryPlan[]): void {
    storageService.set<RecoveryPlan[]>(KEYS.RECOVERY_PLANS, plans);
    const userId = auth?.currentUser?.uid;
    if (userId) {
      storageService.syncCollection('recoveryPlans', plans, userId);
    }
  },

  saveRecoveryPlan(plan: RecoveryPlan): RecoveryPlan[] {
    const userId = auth?.currentUser?.uid || 'demo-user';
    const finalPlan = { ...plan, userId };
    const list = storageService.getRecoveryPlans();
    const updated = [finalPlan, ...list];
    storageService.saveRecoveryPlans(updated);
    return updated;
  },

  async loadRecoveryPlans(userId: string): Promise<RecoveryPlan[]> {
    return storageService.loadCollectionGeneric<RecoveryPlan>('recoveryPlans', KEYS.RECOVERY_PLANS, sampleRecoveryPlans, 'r', userId);
  },

  // AI Memory
  getAiMemory(): AiMemory {
    return storageService.get<AiMemory>(KEYS.AI_MEMORY, sampleAiMemory);
  },

  saveAiMemory(memory: AiMemory): void {
    storageService.set<AiMemory>(KEYS.AI_MEMORY, memory);
    const userId = auth?.currentUser?.uid;
    if (userId) {
      const docRef = doc(db, 'aiMemories', userId);
      setDoc(docRef, { ...memory, userId }, { merge: true }).catch(error => {
        handleFirestoreError(error, OperationType.WRITE, `aiMemories/${userId}`);
      });
    }
  },

  async loadAiMemory(userId: string): Promise<AiMemory> {
    if (isFirebaseConfigured && db && auth?.currentUser && auth.currentUser.uid === userId) {
      try {
        const docRef = doc(db, 'aiMemories', userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const memory = { id: docSnap.id, ...docSnap.data() } as AiMemory;
          storageService.set<AiMemory>(KEYS.AI_MEMORY, memory);
          return memory;
        } else {
          const seeded = { ...sampleAiMemory, userId, id: 'm_' + userId };
          await setDoc(docRef, seeded);
          storageService.set<AiMemory>(KEYS.AI_MEMORY, seeded);
          return seeded;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `aiMemories/${userId}`);
      }
    }
    return storageService.getAiMemory();
  },

  // Schedules
  getSchedules(): ScheduleBlock[] {
    return storageService.get<ScheduleBlock[]>(KEYS.SCHEDULES, sampleSchedules);
  },

  saveSchedules(schedules: ScheduleBlock[]): void {
    storageService.set<ScheduleBlock[]>(KEYS.SCHEDULES, schedules);
    const userId = auth?.currentUser?.uid;
    if (userId) {
      storageService.syncCollection('schedules', schedules, userId);
    }
  },

  async loadSchedules(userId: string): Promise<ScheduleBlock[]> {
    return storageService.loadCollectionGeneric<ScheduleBlock>('schedules', KEYS.SCHEDULES, sampleSchedules, 's', userId);
  },

  // Language
  getLanguage(): AppLanguage {
    return storageService.get<AppLanguage>(KEYS.LANGUAGE, 'English');
  },

  saveLanguage(lang: AppLanguage): void {
    storageService.set<AppLanguage>(KEYS.LANGUAGE, lang);
  },

  // Demo User
  getUser(): { email: string; displayName: string; language: AppLanguage } | null {
    return storageService.get<{ email: string; displayName: string; language: AppLanguage } | null>(KEYS.USER, {
      email: 'user@futurelens.ai',
      displayName: 'Welcome',
      language: 'English'
    });
  },

  saveUser(user: { email: string; displayName: string; language: AppLanguage } | null): void {
    storageService.set(KEYS.USER, user);
  },

  // Clear All
  clearAll(): void {
    localStorage.removeItem(KEYS.TASKS);
    localStorage.removeItem(KEYS.GOALS);
    localStorage.removeItem(KEYS.HABITS);
    localStorage.removeItem(KEYS.PREDICTIONS);
    localStorage.removeItem(KEYS.RECOVERY_PLANS);
    localStorage.removeItem(KEYS.AI_MEMORY);
    localStorage.removeItem(KEYS.SCHEDULES);
    localStorage.removeItem(KEYS.USER);
  }
};
