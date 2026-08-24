import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, User } from 'lucide-react';
import { api } from '../../services/api';

const DEFAULT_CHIPS = [
  "Which areas are most vulnerable?",
  "Why is Zone 2 high risk?",
  "What are the main risk drivers?",
  "Which three zones should we prioritize?",
  "What intervention should we consider?"
];

export default function ClimateCopilot({
  isOpen,
  onClose,
  jobId,
  zonesContext,
  selectedZoneId,
  onHighlightZones
}) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your AI Climate Decision Copilot. Ask me to explain thermal hotspots, rank critical sub-zones, or synthesize FortyGuard satellite & ground measurements for municipal policy decisions.'
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (queryText) => {
    const q = queryText || inputQuery;
    if (!q.trim() || loading) return;

    const userMsg = { role: 'user', content: q };
    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const res = await api.copilotChat({
        query: q,
        conversation_history: messages.map(m => ({ role: m.role, content: m.content })),
        job_id: jobId,
        selected_zone_id: selectedZoneId,
        zones_context: zonesContext
      });

      const assistantMsg = {
        role: 'assistant',
        content: res.answer,
        suggested_followups: res.suggested_followups
      };

      setMessages(prev => [...prev, assistantMsg]);

      if (res.highlighted_zone_ids?.length > 0 && onHighlightZones) {
        onHighlightZones(res.highlighted_zone_ids);
      }
    } catch (e) {
      console.error("Copilot error:", e);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "I encountered an error connecting to FortyGuard intelligence services. Please try again." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[420px] z-50 bg-white border-l border-slate-200 shadow-2xl flex flex-col transition-all duration-300">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 font-heading">
              AI Climate Copilot
            </h3>
            <p className="text-[10px] text-slate-500 font-medium">Map-Grounded Decision Assistant</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Suggestion Chips */}
      <div className="p-3 bg-slate-50/60 border-b border-slate-200 flex flex-wrap gap-1.5 text-[11px]">
        {DEFAULT_CHIPS.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            className="bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 px-2.5 py-1 rounded-full shadow-2xs font-medium transition-all"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs bg-slate-50/30">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}
            <div
              className={`max-w-[85%] p-3.5 rounded-2xl border ${
                m.role === 'user'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm font-medium'
                  : 'bg-white text-slate-800 border-slate-200 shadow-sm'
              }`}
            >
              <div className="leading-relaxed whitespace-pre-line text-[11px]">{m.content}</div>

              {/* Suggested Followups */}
              {m.suggested_followups?.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-100 space-y-1">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Followup Questions:</div>
                  {m.suggested_followups.map((f, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(f)}
                      className="block w-full text-left text-[11px] text-emerald-700 hover:underline py-0.5 font-medium"
                    >
                      • {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {m.role === 'user' && (
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-2 items-center text-slate-500 text-xs py-2">
            <Bot className="w-4 h-4 text-emerald-600 animate-spin" />
            <span>Analyzing FortyGuard climate data...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3 border-t border-slate-200 bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask AI Copilot about heat risk..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-medium"
          />
          <button
            type="submit"
            disabled={loading || !inputQuery.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white p-2 rounded-lg transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
