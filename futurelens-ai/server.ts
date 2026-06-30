import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize secure server-side Gemini client
const API_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
const isGeminiConfigured = !!(API_KEY && API_KEY.trim() !== '' && API_KEY !== 'MY_GEMINI_API_KEY');

let ai: GoogleGenAI | null = null;
if (isGeminiConfigured) {
  ai = new GoogleGenAI({
    apiKey: API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Check configuration endpoint
app.get('/api/config', (req, res) => {
  res.json({
    isGeminiConfigured,
    isFirebaseConfigured: !!(process.env.VITE_FIREBASE_API_KEY && process.env.VITE_FIREBASE_API_KEY.trim() !== '')
  });
});

// 1. Task Suggestions API
app.post('/api/gemini/task-suggestions', async (req, res) => {
  if (!ai) {
    return res.status(400).json({ error: 'Gemini API key is not configured.' });
  }

  const { taskTitle, description, deadline, difficulty } = req.body;
  const systemPrompt = `You are the AI Decision Engine of FutureLens AI. Return a JSON object with priority, estimated hours, best start time, and focus session.
Format:
{
  "aiPriority": "High" | "Medium" | "Low",
  "aiEstimatedHours": number,
  "aiBestStartTime": "string (e.g. 09:30 AM)",
  "aiIdealFocusSession": "string (e.g. 50m Focus / 10m Break)"
}`;
  const prompt = `Task: "${taskTitle}"
Description: "${description}"
Deadline: "${deadline}"
Current difficulty: "${difficulty}"`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from model');
    }
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error('Server task-suggestions error:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate suggestions' });
  }
});

// 2. Predict Futures API
app.post('/api/gemini/predict-futures', async (req, res) => {
  if (!ai) {
    return res.status(400).json({ error: 'Gemini API key is not configured.' });
  }

  const { question, taskSummary } = req.body;
  const systemPrompt = `You are FutureLens AI, an advanced cognitive simulation engine. Simulate three alternative futures based on the user's question: Focus, Balanced, and Delayed.
Return a strict JSON object matching this schema:
{
  "focus": {
    "successProbability": number (0-100),
    "stressLevel": "Low" | "Medium" | "High",
    "sleepImpact": "string",
    "energyImpact": "string",
    "deadlineRisk": "Low" | "Medium" | "High" | "Critical",
    "remainingWork": "string",
    "expectedCompletion": "string",
    "aiRecommendation": "string",
    "reasoning": "string",
    "confidenceScore": number (0-100),
    "factorsConsidered": ["string", "string", ...],
    "risks": ["string", "string", ...],
    "benefits": ["string", "string", ...],
    "tradeOffs": ["string", "string", ...]
  },
  "balanced": {
    "successProbability": number (0-100),
    "stressLevel": "Low" | "Medium" | "High",
    "sleepImpact": "string",
    "energyImpact": "string",
    "deadlineRisk": "Low" | "Medium" | "High" | "Critical",
    "remainingWork": "string",
    "expectedCompletion": "string",
    "aiRecommendation": "string",
    "reasoning": "string",
    "confidenceScore": number (0-100),
    "factorsConsidered": ["string", "string", ...],
    "risks": ["string", "string", ...],
    "benefits": ["string", "string", ...],
    "tradeOffs": ["string", "string", ...]
  },
  "delayed": {
    "successProbability": number (0-100),
    "stressLevel": "Low" | "Medium" | "High",
    "sleepImpact": "string",
    "energyImpact": "string",
    "deadlineRisk": "Low" | "Medium" | "High" | "Critical",
    "remainingWork": "string",
    "expectedCompletion": "string",
    "aiRecommendation": "string",
    "reasoning": "string",
    "confidenceScore": number (0-100),
    "factorsConsidered": ["string", "string", ...],
    "risks": ["string", "string", ...],
    "benefits": ["string", "string", ...],
    "tradeOffs": ["string", "string", ...]
  }
}`;
  const prompt = `User's Decision Question: "${question}"
User's Current Tasks:\n${taskSummary}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from model');
    }
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error('Server predict-futures error:', error);
    res.status(500).json({ error: error?.message || 'Failed to simulate futures' });
  }
});

// 3. Generate Smart Schedule API
app.post('/api/gemini/generate-smart-schedule', async (req, res) => {
  if (!ai) {
    return res.status(400).json({ error: 'Gemini API key is not configured.' });
  }

  const { taskSummary } = req.body;
  const systemPrompt = `You are a scheduling intelligence assistant.
Return a JSON array of schedule blocks. Format:
[
  {
    "time": "HH:MM - HH:MM",
    "title": "string",
    "type": "Focus" | "Break" | "Deadline" | "Routine",
    "priority": "High" | "Medium" | "Low",
    "isConflict": boolean
  }
]`;
  const prompt = `Create a daily schedule incorporating these tasks:\n${taskSummary}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from model');
    }
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error('Server generate-smart-schedule error:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate schedule' });
  }
});

// 4. Generate Recovery Plan API
app.post('/api/gemini/generate-recovery-plan', async (req, res) => {
  if (!ai) {
    return res.status(400).json({ error: 'Gemini API key is not configured.' });
  }

  const { taskList } = req.body;
  const systemPrompt = `You are an AI Recovery Specialist. Analyze behind/overdue tasks.
Return a strict JSON:
{
  "riskLevel": "Low" | "Medium" | "High" | "Critical",
  "recoveryTimeline": "string",
  "recoveryStrategy": "string",
  "beforeSuccessProb": number,
  "afterSuccessProb": number,
  "emergencyPlan": "string",
  "actionChecklist": [
    { "text": "string" }
  ]
}`;
  const prompt = `Overdue/Risk Tasks:\n${taskList}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from model');
    }
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error('Server generate-recovery-plan error:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate recovery plan' });
  }
});

// 5. Ask Assistant API
app.post('/api/gemini/ask-assistant', async (req, res) => {
  if (!ai) {
    return res.status(400).json({ error: 'Gemini API key is not configured.' });
  }

  const { question, taskList, goalList, lang } = req.body;
  const systemPrompt = `You are FutureLens AI, an advanced executive AI coach.
Language: Adapt to user language preference: ${lang}.
Context:
Active Tasks:\n${taskList}
Goals:\n${goalList}

Provide an actionable, highly motivating response. Focus on decision intelligence and protecting the user's deadlines.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: question,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    const text = response.text;
    res.json({ text: text || 'No response generated.' });
  } catch (error: any) {
    console.error('Server ask-assistant error:', error);
    res.status(500).json({ error: error?.message || 'Failed to consult assistant' });
  }
});

// Serve frontend with Vite middleware in development or statically in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
