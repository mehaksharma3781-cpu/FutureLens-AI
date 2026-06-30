import { FuturePrediction, RecoveryPlan, ScheduleBlock, Task, Goal, AppLanguage } from '../types';

const metaEnv = (import.meta as any).env || {};
const API_KEY = metaEnv.VITE_GEMINI_API_KEY;

export const isGeminiConfigured = !!(
  API_KEY && 
  API_KEY !== 'MY_GEMINI_API_KEY' && 
  API_KEY.trim() !== ''
);

// Unified helper to proxy request to our secure full-stack backend
async function callServerApi(endpoint: string, body: any): Promise<any> {
  const response = await fetch(`/api/gemini/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.error || `HTTP error ${response.status}`);
  }

  return await response.json();
}

// --- MAIN SERVICE EXPORTS ---

export const geminiService = {
  isConfigured(): boolean {
    return isGeminiConfigured;
  },

  /**
   * 1. Get AI Suggestions for a Task
   */
  async getTaskSuggestions(taskTitle: string, description: string, deadline: string, difficulty: string): Promise<{
    aiPriority: 'High' | 'Medium' | 'Low';
    aiEstimatedHours: number;
    aiBestStartTime: string;
    aiIdealFocusSession: string;
  }> {
    try {
      const parsed = await callServerApi('task-suggestions', { taskTitle, description, deadline, difficulty });
      return {
        aiPriority: parsed.aiPriority || 'Medium',
        aiEstimatedHours: Number(parsed.aiEstimatedHours) || 3,
        aiBestStartTime: parsed.aiBestStartTime || '10:00 AM',
        aiIdealFocusSession: parsed.aiIdealFocusSession || '50 mins Focus / 10 mins Break'
      };
    } catch (error) {
      console.warn("Proxy task suggestion failed, using high-fidelity local simulator:", error);
    }

    // High fidelity mock fallback
    return new Promise((resolve) => {
      setTimeout(() => {
        const isHard = difficulty === 'Hard' || taskTitle.toLowerCase().includes('design') || taskTitle.toLowerCase().includes('deploy');
        resolve({
          aiPriority: isHard ? 'High' : 'Medium',
          aiEstimatedHours: isHard ? 5 : 2,
          aiBestStartTime: '09:00 AM',
          aiIdealFocusSession: isHard ? '90 mins Focus / 15 mins Break' : '45 mins Focus / 15 mins Break'
        });
      }, 800);
    });
  },

  /**
   * 2. FutureLens AI Hero Prediction (Simulate Futures)
   */
  async predictFutures(question: string, tasks: Task[]): Promise<FuturePrediction> {
    const taskSummary = tasks.map(t => `- ${t.title} (Deadline: ${t.deadline}, Priority: ${t.priority}, Status: ${t.status})`).join('\n');

    try {
      const parsed = await callServerApi('predict-futures', { question, taskSummary });
      return {
        id: 'pred_' + Math.random().toString(36).substring(2, 9),
        userId: 'user',
        question,
        createdAt: new Date().toISOString(),
        scenarios: {
          focus: { ...parsed.focus, title: 'Focus Future' },
          balanced: { ...parsed.balanced, title: 'Balanced Future' },
          delayed: { ...parsed.delayed, title: 'Delayed Future' }
        }
      };
    } catch (error) {
      console.warn("Proxy future prediction failed, using high-fidelity local simulator:", error);
    }

    // High fidelity simulator fallback
    return new Promise((resolve) => {
      setTimeout(() => {
        const isDelaying = question.toLowerCase().includes('delay') || question.toLowerCase().includes('procrastinate') || question.toLowerCase().includes('tomorrow') || question.toLowerCase().includes('later');
        
        const focusProb = isDelaying ? 95 : 88;
        const balancedProb = isDelaying ? 75 : 82;
        const delayedProb = isDelaying ? 25 : 40;

        resolve({
          id: 'pred_' + Math.random().toString(36).substring(2, 9),
          userId: 'demo-user',
          question,
          createdAt: new Date().toISOString(),
          scenarios: {
            focus: {
              title: 'Focus Future',
              successProbability: focusProb,
              stressLevel: 'Low',
              sleepImpact: '7.5 hours (Restorative)',
              energyImpact: 'Sustained & Optimal',
              deadlineRisk: 'Low',
              remainingWork: '0 hours remaining',
              expectedCompletion: 'Today, 8:00 PM',
              aiRecommendation: 'Recommended Action. Accelerate execution. Overcoming the initial resistance will save 4.5 hours of stress tomorrow.',
              reasoning: `Tackling your task immediately breaks the friction loop. By committing to immediate action, your momentum increases.`,
              confidenceScore: 92,
              factorsConsidered: [
                "Current task complexity and estimated effort",
                "Peak willpower hours and cognitive load",
                "Potential sleep preservation",
                "Action-momentum loop acceleration"
              ],
              risks: [
                "Initial high psychological friction (first 5 minutes)",
                "Reduced evening leisure/social time today"
              ],
              benefits: [
                "Complete relief and psychological safety tomorrow",
                "Full 7-8 hours of highly restorative deep sleep",
                "Elimination of cumulative anxiety debt"
              ],
              tradeOffs: [
                "Trading short-term gratification tonight for long-term goal stability and high energy tomorrow"
              ]
            },
            balanced: {
              title: 'Balanced Future',
              successProbability: balancedProb,
              stressLevel: 'Medium',
              sleepImpact: '6.5 hours (Moderate)',
              energyImpact: 'Stable',
              deadlineRisk: 'Medium',
              remainingWork: '1.5 hours remaining',
              expectedCompletion: 'Tomorrow, 11:00 AM',
              aiRecommendation: 'Viable secondary plan. Complete 75% of work today, leaving only non-complex final polishing for tomorrow.',
              reasoning: 'Spreads out the cognitive load, but introduces slight coordination risks and leaves zero margins for error tomorrow.',
              confidenceScore: 85,
              factorsConsidered: [
                "Segmental task delegation and progressive milestones",
                "Intermediate recovery cycles",
                "Marginal window of safety for tomorrow"
              ],
              risks: [
                "Loss of momentum during overnight transition",
                "Zero tolerance for unexpected interruptions tomorrow morning",
                "Slightly lingering cognitive pressure overnight"
              ],
              benefits: [
                "Moderated workload prevents early burnout",
                "Allows for evening decompression and standard rest",
                "Enables a secondary review with a fresh mind tomorrow"
              ],
              tradeOffs: [
                "Trading immediate task resolution for standard cognitive distribution, introducing minor coordination risk"
              ]
            },
            delayed: {
              title: 'Delayed Future',
              successProbability: delayedProb,
              stressLevel: 'High',
              sleepImpact: '4.5 hours (Compromised)',
              energyImpact: 'Extremely Low / Fatigued',
              deadlineRisk: 'Critical',
              remainingWork: '5+ hours remaining',
              expectedCompletion: 'Day after tomorrow, 4:00 AM',
              aiRecommendation: 'STRICTLY AVOID. Delaying triggers an anxiety-debt cycle. Storing this work up causes a 2.5x stress multiplier.',
              reasoning: `Choosing to delay creates temporary relief but increases total cognitive load. You will experience stress fatigue.`,
              confidenceScore: 96,
              factorsConsidered: [
                "Avoidance cue activation and instant gratification trigger",
                "Anxiety compounding rate",
                "Sleep deprivation metrics under peak stress"
              ],
              risks: [
                "Extremely high risk of missed or compromised deadlines",
                "Severe stress fatigue leading to decision paralysis",
                "Compromised sleep hygiene resulting in low cognitive function"
              ],
              benefits: [
                "Immediate, brief relief of task-related stress",
                "Unrestricted leisure hours tonight"
              ],
              tradeOffs: [
                "Trading a few hours of guilt-ridden relaxation tonight for acute stress, sleep deprivation, and compromised output tomorrow"
              ]
            }
          }
        });
      }, 1000);
    });
  },

  /**
   * 3. AI Smart Schedule Generator
   */
  async generateSmartSchedule(tasks: Task[]): Promise<ScheduleBlock[]> {
    const taskSummary = tasks.map(t => `${t.title} (${t.priority} priority, status: ${t.status})`).join('\n');

    try {
      const parsed = await callServerApi('generate-smart-schedule', { taskSummary });
      return parsed.map((block: any, idx: number) => ({
        id: 'sch_' + idx + '_' + Math.random().toString(36).substring(2, 5),
        userId: 'user',
        date: new Date().toISOString().split('T')[0],
        time: block.time,
        title: block.title,
        type: block.type || 'Focus',
        priority: block.priority || 'Medium',
        isConflict: !!block.isConflict
      }));
    } catch (error) {
      console.warn("Proxy schedule failed, using high-fidelity local simulator:", error);
    }

    // Default simulator fallback
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: 's1',
            userId: 'demo-user',
            date: new Date().toISOString().split('T')[0],
            time: '08:30 - 09:00',
            title: 'Daily Startup & Willpower Loading',
            type: 'Routine',
            priority: 'Medium',
            isConflict: false
          },
          {
            id: 's2',
            userId: 'demo-user',
            date: new Date().toISOString().split('T')[0],
            time: '09:00 - 11:30',
            title: `Deep Work Session: ${tasks[0]?.title || 'Core Project Architecture'}`,
            type: 'Focus',
            associatedTaskId: tasks[0]?.id,
            priority: 'High',
            isConflict: false
          },
          {
            id: 's3',
            userId: 'demo-user',
            date: new Date().toISOString().split('T')[0],
            time: '11:30 - 12:00',
            title: 'Mindful Break (Rest and Hydrate)',
            type: 'Break',
            priority: 'Low',
            isConflict: false
          },
          {
            id: 's4',
            userId: 'demo-user',
            date: new Date().toISOString().split('T')[0],
            time: '12:00 - 13:30',
            title: `Focused Action: ${tasks[1]?.title || 'Deploy Beta Version'}`,
            type: 'Focus',
            associatedTaskId: tasks[1]?.id,
            priority: 'Medium',
            isConflict: false
          },
          {
            id: 's5',
            userId: 'demo-user',
            date: new Date().toISOString().split('T')[0],
            time: '15:00 - 16:30',
            title: 'Schedule Conflict Overlap (AI Warning: Reschedule recommended)',
            type: 'Deadline',
            priority: 'High',
            isConflict: true
          }
        ]);
      }, 1000);
    });
  },

  /**
   * 4. AI Recovery Planner
   */
  async generateRecoveryPlan(overdueTasks: Task[]): Promise<RecoveryPlan> {
    const taskList = overdueTasks.map(t => `- ${t.title} (Deadline: ${t.deadline}, Priority: ${t.priority})`).join('\n');

    try {
      const parsed = await callServerApi('generate-recovery-plan', { taskList });
      return {
        id: 'rec_' + Math.random().toString(36).substring(2, 9),
        userId: 'user',
        createdAt: new Date().toISOString(),
        riskLevel: parsed.riskLevel || 'High',
        missedTasksCount: overdueTasks.length,
        recoveryTimeline: parsed.recoveryTimeline || '48 Hours',
        recoveryStrategy: parsed.recoveryStrategy || 'Task triage & Time Offsetting',
        beforeSuccessProb: parsed.beforeSuccessProb || 40,
        afterSuccessProb: parsed.afterSuccessProb || 85,
        emergencyPlan: parsed.emergencyPlan || 'Triage immediate items and push back non-critical work.',
        actionChecklist: (parsed.actionChecklist || []).map((item: any, index: number) => ({
          id: `rc_${index}`,
          text: item.text,
          completed: false
         }))
      };
    } catch (error) {
      console.warn("Proxy recovery planner failed, using high-fidelity local simulator:", error);
    }

    // Default simulator fallback
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: 'rec_' + Math.random().toString(36).substring(2, 9),
          userId: 'demo-user',
          createdAt: new Date().toISOString(),
          riskLevel: 'High',
          missedTasksCount: overdueTasks.length || 1,
          recoveryTimeline: '36 Hours',
          recoveryStrategy: 'Willpower Consolidation & Selective Delaying',
          beforeSuccessProb: 38,
          afterSuccessProb: 82,
          emergencyPlan: `Tackle "${overdueTasks[0]?.title || 'Review machine learning ethics'}" tomorrow morning before 10 AM. Reschedule low-priority items like administrative follow-ups to tomorrow evening. Lock focus blocks using Pomodoro cycles.`,
          actionChecklist: [
            { id: 'rc1', text: `Break down "${overdueTasks[0]?.title || 'Ethics Review'}" into 3 simple 20-minute action sections`, completed: false },
            { id: 'rc2', text: 'Reschedule flexible minor meetings or pitch reviews to Friday', completed: false },
            { id: 'rc3', text: 'Enable Do-Not-Disturb on all devices from 08:30 to 11:30 tomorrow', completed: false },
            { id: 'rc4', text: 'Walk for 10 minutes between focus cycles to recharge mental state', completed: false }
          ]
        });
      }, 1000);
    });
  },

  /**
   * 5. AI Assistant Chat
   */
  async askAssistant(question: string, context: { tasks: Task[]; goals: Goal[]; lang: AppLanguage }): Promise<string> {
    const taskList = context.tasks.map(t => `- ${t.title} (${t.status}, Deadline: ${t.deadline})`).join('\n');
    const goalList = context.goals.map(g => `- ${g.title} (${g.type}, Progress: ${g.progress}%)`).join('\n');

    try {
      const parsed = await callServerApi('ask-assistant', { question, taskList, goalList, lang: context.lang });
      return parsed.text || 'No response generated.';
    } catch (error) {
      console.warn("Proxy chat assistant failed, utilizing high-fidelity local simulator:", error);
    }

    // Simulate fallback response based on keywords
    return new Promise((resolve) => {
      setTimeout(() => {
        const q = question.toLowerCase();
        let response = "";

        if (q.includes('procrastinate') || q.includes('lazy') || q.includes('delay') || q.includes('later')) {
          response = `As your FutureLens executive assistant, I must advise you that **procrastination is a temporal credit card—the bill always comes due.**\n\nLooking at your active tasks, if you delay **"${context.tasks[0]?.title || 'your core work'}"**, our timeline engine predicts:\n- **Success probability** drops from **94% to 35%**.\n- **Deadline Risk** escalates to **Critical**.\n- You will lose **3 hours of vital sleep** tomorrow night due to a late-night rush.\n\nMy recommendation in **${context.lang}**: Do a **5-Minute Willpower Warmup** right now. Open your document, set a timer for 5 minutes, and tell yourself you can stop when the timer ends. 90% of the time, this breaks the friction barrier. Let's do it!`;
        } else if (q.includes('schedule') || q.includes('time') || q.includes('organize')) {
          response = `I have analyzed your tasks and generated an optimized scheduling strategy.\n\nYour prime willpower window is **08:30 AM - 11:30 AM**. I recommend blocking this time to tackle:\n1. **"${context.tasks[0]?.title || 'your main task'}"** (High priority).\n\nKeep administrative followups and study readings for after lunch when cognitive speed naturally drops by 15-20%. Shall we lock this schedule into your planner?`;
        } else if (q.includes('stress') || q.includes('anxious') || q.includes('tired') || q.includes('overwhelmed')) {
          response = `It sounds like you are carrying heavy cognitive load. Let's practice **Tactical Triage**.\n\nWhen overwhelmed, your brain struggles with decision fatigue. Here is our 3-step decompression plan:\n1. **Declare a Deferral**: Let's identify one low-priority task and push it to Friday. This instantly creates breathing room.\n2. **Deconstruct**: Let's break down **"${context.tasks[0]?.title || 'your hardest task'}"** into just three tiny checklists.\n3. **The 25-Minute Rule**: Commit to just one single, uninterrupted Pomodoro block.\n\nWould you like me to help you pick which task to defer right now?`;
        } else {
          response = `Hello! I am your FutureLens AI companion, analyzing your workflow in **${context.lang}**.\n\nLooking at your workspace, you currently have **${context.tasks.filter(t => t.status !== 'Completed').length} active tasks** and **${context.goals.length} high-level goals**.\n\nHow can I help you improve your decisions today? We can:\n1. Simulate a decision (e.g., "What if I take a break now?")\n2. Optimize your calendar schedule\n3. Establish a task recovery plan\n4. Track your habits and streak patterns`;
        }

        resolve(response);
      }, 1000);
    });
  }
};
