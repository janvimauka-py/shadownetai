import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  Wifi, 
  WifiOff, 
  HelpCircle, 
  ShieldAlert, 
  Languages, 
  FileText,
  Volume2
} from 'lucide-react';
import { GeminiService, AIResponse } from '../../services/geminiService';
import { useMesh } from '../../context/MeshContext';

export const AIAssistantView: React.FC = () => {
  const { isOnline } = useMesh();
  const [prompt, setPrompt] = useState('');
  const [chatLog, setChatLog] = useState<{
    role: 'user' | 'assistant';
    text: string;
    isOffline?: boolean;
    modelUsed?: string;
  }[]>([
    {
      role: 'assistant',
      text: `Hello, I am **SHADOW AI**, your emergency triage and disaster response intelligence companion.\n\nI operate seamlessly both online (via Google Gemini 1.5 Flash) and in zero-connectivity environments via our embedded deterministic triage protocol.\n\nHow can I guide your safety or assist rescue operations?`,
      isOffline: !isOnline,
      modelUsed: isOnline ? 'Google Gemini 1.5 Flash' : 'Shadow Offline Emergency Triage Engine'
    }
  ]);
  const [loading, setLoading] = useState(false);

  const suggestedPrompts = [
    'What are the latest official alerts in Rajasthan?',
    'Are there any current flood warnings in Assam?',
    'Show available weather warnings for Maharashtra.',
    'Which areas have reported landslide risks?',
    'Show the source of this alert and when it was updated.'
  ];

  const handleAsk = async (userQuestion?: string) => {
    const q = userQuestion || prompt;
    if (!q.trim()) return;

    setPrompt('');
    setChatLog((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);

    try {
      const resp = await GeminiService.askEmergencyAssistant(q);
      setChatLog((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: resp.text,
          isOffline: resp.isOffline,
          modelUsed: resp.modelUsed
        }
      ]);
    } catch {
      setChatLog((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Emergency triage engine was unable to parse question. Please verify input.',
          isOffline: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/[#*`]/g, ''));
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-5xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF0F6] text-[#34465D] text-xs font-bold mb-1 border border-[#62BFCB]/40">
            <Sparkles className="w-3.5 h-3.5 text-[#62BFCB]" />
            <span>AI EMERGENCY INTELLIGENCE</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Shadow AI – Emergency Assistant
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Triage advice, multilingual announcement translation, and disaster guidance powered by Gemini with offline fallback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
              isOnline
                ? 'bg-[#E8F5E9] text-[#239B62] border border-[#239B62]/30'
                : 'bg-[#FFF8E1] text-[#D99A32] border border-[#D99A32]/30'
            }`}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{isOnline ? 'Online Gemini Active' : 'Offline Triage Engine'}</span>
          </div>
        </div>
      </div>

      {/* Main Chat Conversation Container */}
      <div className="flex-1 bg-white rounded-3xl border border-[#E5E9ED] shadow-sm flex flex-col overflow-hidden min-h-[480px]">
        {/* Messages list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {chatLog.map((chat, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${chat.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[80%] p-4 rounded-2xl text-xs space-y-2 leading-relaxed ${
                  chat.role === 'user'
                    ? 'bg-[#34465D] text-white rounded-br-none shadow-sm'
                    : 'bg-[#F4F5F3] text-[#34465D] rounded-bl-none border border-[#E5E9ED]'
                }`}
              >
                <div className="whitespace-pre-wrap">{chat.text}</div>

                {chat.role === 'assistant' && (
                  <div className="pt-2 border-t border-[#D3DAE2] flex items-center justify-between text-[10px] text-[#6686A8]">
                    <span>{chat.modelUsed || 'Shadow AI Protocol'}</span>
                    <button
                      onClick={() => handleSpeak(chat.text)}
                      className="hover:text-[#34465D] flex items-center gap-1"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Speak</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="p-4 bg-[#F4F5F3] rounded-2xl max-w-sm rounded-bl-none text-xs text-[#6686A8] animate-pulse">
              Synthesizing emergency protocol...
            </div>
          )}
        </div>

        {/* Suggested Prompt Chips */}
        <div className="px-6 py-2 border-t border-[#E5E9ED] flex items-center gap-1.5 overflow-x-auto text-[11px] bg-[#F4F5F3]/50">
          <span className="font-bold text-[#6686A8] shrink-0">Prompts:</span>
          {suggestedPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(p)}
              className="whitespace-nowrap px-3 py-1 rounded-full bg-white hover:bg-[#EAF0F6] border border-[#E5E9ED] text-[#34465D] transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 border-t border-[#E5E9ED] bg-white flex items-center gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            placeholder="Ask emergency triage, first aid instructions, translation..."
            className="flex-1 p-3 rounded-xl border border-[#E5E9ED] text-xs focus:outline-none focus:border-[#62BFCB]"
          />
          <button
            onClick={() => handleAsk()}
            disabled={!prompt.trim() || loading}
            className="px-5 py-3 rounded-xl bg-[#34465D] text-white font-bold text-xs hover:bg-[#233142] disabled:opacity-40 flex items-center gap-2 transition-all shadow-sm"
          >
            <Send className="w-4 h-4 text-[#62BFCB]" />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};
