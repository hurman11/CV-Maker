import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Bot, X, Send, MessageSquare, Wand2, Check, XCircle, Loader2,
  ChevronUp, Sparkles, ArrowUp
} from 'lucide-react';
import { chatWithAI, analyzeWithAgent } from '../utils/ai';

export default function AIPanel({ cvContent, sections, onApplySuggestion }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('chat'); // 'chat' | 'agent'
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [appliedSuggestions, setAppliedSuggestions] = useState(new Set());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, suggestions]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen, mode]);

  // Chat mode: send message
  const sendMessage = useCallback(async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    abortRef.current = new AbortController();

    try {
      const response = await chatWithAI(
        messages,
        input.trim(),
        cvContent,
        abortRef.current.signal
      );
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `❌ ${err.message}`,
          error: true,
        }]);
      }
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, cvContent]);

  // Agent mode: analyze CV
  const runAgent = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setSuggestions([]);
    setAppliedSuggestions(new Set());

    abortRef.current = new AbortController();

    try {
      const results = await analyzeWithAgent(cvContent, sections, abortRef.current.signal);
      setSuggestions(results);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setSuggestions([{ id: 'error', title: 'Error', description: err.message, type: 'error' }]);
      }
    } finally {
      setLoading(false);
    }
  }, [loading, cvContent, sections]);

  const handleAccept = (suggestion) => {
    onApplySuggestion(suggestion);
    setAppliedSuggestions(prev => new Set([...prev, suggestion.id]));
  };

  const handleReject = (id) => {
    setAppliedSuggestions(prev => new Set([...prev, id]));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isOpen) {
    return (
      <div className="ai-panel no-print">
        <button
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 rounded-2xl bg-accent hover:bg-accent-dark flex items-center justify-center
            shadow-lg shadow-accent/25 transition-smooth hover:scale-105 animate-pulse-glow"
          title="AI Assistant"
        >
          <Sparkles size={20} className="text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="ai-panel no-print">
      <div className="w-[400px] h-[520px] glass rounded-2xl flex flex-col overflow-hidden shadow-2xl shadow-black/40 animate-slide-up border border-white/5">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Bot size={16} className="text-accent" />
            <span className="text-sm font-semibold text-navy-100">AI Assistant</span>
          </div>
          <div className="flex items-center gap-1">
            {/* Mode toggle */}
            <div className="flex bg-navy-800/80 rounded-lg p-0.5">
              <button
                onClick={() => setMode('chat')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-smooth
                  ${mode === 'chat' ? 'bg-accent/20 text-accent' : 'text-navy-400 hover:text-navy-200'}`}
              >
                <MessageSquare size={11} />
                Chat
              </button>
              <button
                onClick={() => setMode('agent')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-smooth
                  ${mode === 'agent' ? 'bg-accent/20 text-accent' : 'text-navy-400 hover:text-navy-200'}`}
              >
                <Wand2 size={11} />
                Agent
              </button>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 rounded hover:bg-white/5 ml-1">
              <X size={14} className="text-navy-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {mode === 'chat' ? (
            <ChatView
              messages={messages}
              loading={loading}
              messagesEndRef={messagesEndRef}
            />
          ) : (
            <AgentView
              suggestions={suggestions}
              loading={loading}
              appliedSuggestions={appliedSuggestions}
              onAccept={handleAccept}
              onReject={handleReject}
              onRun={runAgent}
              messagesEndRef={messagesEndRef}
            />
          )}
        </div>

        {/* Input */}
        {mode === 'chat' && (
          <div className="px-4 py-3 border-t border-white/5">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about CV writing, formatting, industry tips..."
                rows={1}
                className="flex-1 bg-navy-800/60 border border-white/5 rounded-xl px-3 py-2.5 text-[13px] text-navy-100
                  outline-none resize-none focus:border-accent/30 placeholder:text-navy-500 transition-smooth"
                style={{ minHeight: 40, maxHeight: 100 }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center
                  hover:bg-accent-dark disabled:opacity-30 disabled:cursor-not-allowed transition-smooth flex-shrink-0"
              >
                {loading ? (
                  <Loader2 size={14} className="text-white animate-spin" />
                ) : (
                  <ArrowUp size={14} className="text-white" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatView({ messages, loading, messagesEndRef }) {
  if (messages.length === 0 && !loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <MessageSquare size={28} className="text-navy-600 mb-3" />
        <p className="text-sm text-navy-300 font-medium">Chat with your AI assistant</p>
        <p className="text-[11px] text-navy-500 mt-1 max-w-[280px]">
          Ask for CV writing advice, industry-specific tips, or help improving specific sections.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((msg, i) => (
        <div
          key={i}
          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[85%] px-3 py-2 rounded-xl text-[13px] leading-relaxed
              ${msg.role === 'user'
                ? 'bg-accent/20 text-navy-100 rounded-br-sm'
                : msg.error
                  ? 'bg-red-500/10 text-red-300 rounded-bl-sm'
                  : 'bg-navy-800/60 text-navy-200 rounded-bl-sm'
              }`}
          >
            <div className="whitespace-pre-wrap">{msg.content}</div>
          </div>
        </div>
      ))}
      {loading && (
        <div className="flex justify-start">
          <div className="bg-navy-800/60 text-navy-400 px-3 py-2 rounded-xl rounded-bl-sm">
            <div className="flex items-center gap-2">
              <Loader2 size={13} className="animate-spin" />
              <span className="text-[12px]">Thinking...</span>
            </div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}

function AgentView({ suggestions, loading, appliedSuggestions, onAccept, onReject, onRun, messagesEndRef }) {
  if (suggestions.length === 0 && !loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <Wand2 size={28} className="text-navy-600 mb-3" />
        <p className="text-sm text-navy-300 font-medium">AI Agent Mode</p>
        <p className="text-[11px] text-navy-500 mt-1 mb-4 max-w-[280px]">
          The agent analyzes your CV and suggests targeted edits with before/after previews.
        </p>
        <button onClick={onRun} className="btn-primary">
          <Sparkles size={13} />
          Analyze My CV
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-2 text-navy-400">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-[13px]">Analyzing your CV...</span>
          </div>
        </div>
      )}

      {suggestions.map((s) => {
        if (s.type === 'error') {
          return (
            <div key={s.id} className="bg-red-500/10 text-red-300 px-3 py-2 rounded-lg text-[12px]">
              ❌ {s.description}
            </div>
          );
        }

        const isHandled = appliedSuggestions.has(s.id);

        return (
          <div key={s.id} className={`rounded-xl border overflow-hidden transition-smooth
            ${isHandled ? 'opacity-40 border-white/3' : 'border-white/5'}`}>
            {/* Header */}
            <div className="px-3 py-2 bg-white/2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium uppercase
                    ${s.impact === 'high' ? 'bg-red-500/15 text-red-400'
                      : s.impact === 'medium' ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-blue-500/15 text-blue-400'}`}>
                    {s.impact}
                  </span>
                  <span className="text-[12px] font-medium text-navy-200">{s.title}</span>
                </div>
                <span className="text-[9px] text-navy-500 uppercase">{s.type}</span>
              </div>
              <p className="text-[11px] text-navy-400 mt-1">{s.description}</p>
            </div>

            {/* Diff */}
            {s.before && s.after && (
              <div className="px-3 py-2 space-y-1.5 border-t border-white/3">
                <div className="diff-removed text-[11px] font-mono">{s.before}</div>
                <div className="diff-added text-[11px] font-mono">{s.after}</div>
              </div>
            )}

            {/* Actions */}
            {!isHandled && (
              <div className="flex border-t border-white/3">
                <button
                  onClick={() => onAccept(s)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[12px] text-green-400
                    hover:bg-green-500/10 transition-smooth font-medium"
                >
                  <Check size={13} /> Accept
                </button>
                <div className="w-px bg-white/5" />
                <button
                  onClick={() => onReject(s.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[12px] text-red-400
                    hover:bg-red-500/10 transition-smooth font-medium"
                >
                  <XCircle size={13} /> Reject
                </button>
              </div>
            )}
          </div>
        );
      })}

      {!loading && suggestions.length > 0 && (
        <button onClick={onRun} className="btn-ghost w-full justify-center mt-2">
          <Sparkles size={12} />
          Re-analyze
        </button>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
