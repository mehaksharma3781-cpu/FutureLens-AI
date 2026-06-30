import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { geminiService } from '../services/geminiService';
import { translations } from '../utils/translations';
import { FutureLensLogo } from '../components/FutureLensLogo';
import { 
  Sparkles, 
  Send, 
  Mic, 
  MicOff, 
  RefreshCw, 
  User, 
  Bot, 
  Info, 
  Clock, 
  CheckCircle 
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AiAssistant: React.FC = () => {
  const { tasks, goals, language } = useApp();
  const t = translations[language] || translations.English;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with a localized greeting
  useEffect(() => {
    const greetingMsg = language === 'Hindi' 
      ? `नमस्ते! मैं आपका फ्यूचरलेंस एआई सहायक हूँ। आपके पास अभी ${tasks.filter(t => t.status !== 'Completed').length} सक्रिय कार्य हैं। आज आप कौन सा निर्णय लेना चाहते हैं?`
      : language === 'Hinglish'
        ? `Hello! Main aapka FutureLens AI assistant hoon. Aapke pass abhi ${tasks.filter(t => t.status !== 'Completed').length} active tasks hain. Aaj aap kya decision lena chahte hain?`
        : `Hello! I am your FutureLens executive AI companion. I have reviewed your ${tasks.filter(t => t.status !== 'Completed').length} active commitments and goals. What temporal planning decision are you contemplating today?`;

    setMessages([
      {
        id: 'welcome',
        sender: 'assistant',
        text: greetingMsg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [language]);

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: 'msg_' + Math.random().toString(36).substring(2, 9),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const responseText = await geminiService.askAssistant(query, { tasks, goals, lang: language });
      
      const assistantMsg: ChatMessage = {
        id: 'msg_' + Math.random().toString(36).substring(2, 9),
        sender: 'assistant',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error("AI assistant failed to formulate response:", err);
    } finally {
      setLoading(false);
    }
  };

  // Simulated Voice dictation trigger
  const handleVoiceTrigger = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    setIsListening(true);
    
    // Simulate speech-to-text conversion after 2.5 seconds
    setTimeout(() => {
      if (isListening) return; // Guard
      const speechMockPrompt = "How do I avoid procrastinating on my highest priority tasks today?";
      setInput(speechMockPrompt);
      setIsListening(false);
    }, 2500);
  };

  return (
    <div id="ai-assistant-page" className="p-6 md:p-8 space-y-6 bg-slate-50/50 min-h-screen flex flex-col justify-between">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-full text-xs font-semibold mb-2">
          <FutureLensLogo size={14} showText={false} light={true} />
          <span>Executive Coaching Companion</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">AI Executive Coach & Planner</h2>
        <p className="text-slate-500 font-medium text-sm mt-1">Converse with FutureLens AI using your active scheduling calendars and compounding habits as core intelligence context.</p>
      </div>

      {/* Main Chat Box */}
      <div className="flex-1 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col overflow-hidden min-h-[400px]">
        {/* Connection Context Indicators */}
        <div className="bg-slate-50 border-b border-slate-100 px-6 py-3 flex items-center justify-between text-xxs font-extrabold text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Context feed: <strong>{tasks.length} tasks, {goals.length} goals synchronized</strong></span>
          </div>
          <span className="text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
            Real-time Feed
          </span>
        </div>

        {/* Chat Thread */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div 
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 border shadow-inner
                  ${isUser 
                    ? 'bg-indigo-50 border-indigo-100 text-indigo-700' 
                    : 'bg-slate-900 border-slate-800 text-cyan-400'
                  }
                `}>
                  {isUser ? <User className="h-4.5 w-4.5" /> : <FutureLensLogo size={20} showText={false} />}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl border ${
                  isUser 
                    ? 'bg-indigo-600 text-white border-indigo-500 rounded-tr-none shadow-md shadow-indigo-600/10' 
                    : 'bg-slate-50 text-slate-800 border-slate-100 rounded-tl-none leading-relaxed font-medium'
                }`}>
                  <div className={`text-xs md:text-sm whitespace-pre-wrap font-semibold`}>
                    {msg.text}
                  </div>
                  <span className={`text-[9px] font-bold block mt-1.5 text-right ${isUser ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Assistant Loading bubble */}
          {loading && (
            <div className="flex gap-3 mr-auto max-w-[85%]">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center bg-slate-900 text-cyan-400 border border-slate-800 shadow-inner flex-shrink-0">
                <Bot className="h-4.5 w-4.5 text-indigo-400 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 text-slate-400 border border-slate-100 rounded-tl-none text-xs font-semibold flex items-center gap-2">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                <span>AI Assistant is analyzing active timelines...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Action input box */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex gap-3 relative">
            <button
              onClick={handleVoiceTrigger}
              className={`p-3.5 rounded-2xl border transition-all flex-shrink-0 relative group
                ${isListening 
                  ? 'bg-red-500 border-red-400 text-white animate-pulse' 
                  : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-500'
                }
              `}
              title="Click to dictate (Simulated Voice)"
            >
              {isListening ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
              {isListening && (
                <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xxs font-black px-2.5 py-1 rounded-md uppercase tracking-wider shadow-md">
                  Listening...
                </span>
              )}
            </button>

            <input
              type="text"
              placeholder={isListening ? "Simulating voice dictation input..." : "Ask FutureLens AI anything..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={loading || isListening}
              className="flex-1 px-4 py-3.5 bg-white border border-slate-200 hover:border-slate-300 focus:border-indigo-500 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 shadow-inner outline-none transition-all"
            />

            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim() || isListening}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-extrabold px-6 rounded-2xl shadow-xl shadow-indigo-600/10 transition-all flex items-center justify-center gap-1.5"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
