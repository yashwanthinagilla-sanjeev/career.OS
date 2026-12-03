import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Send, X } from 'lucide-react';
import { CAREER_PATHS, OPPORTUNITIES_CATALOG } from '../data/careerData';
import { AgentMessage, CareerState, ModuleId } from '../types/career';
import {
  answerCareerAgentQuery,
  computeEffectiveSkills,
  computeReadinessScore,
  generateAgentBriefing,
} from '../utils/careerEngine';

interface AgentDrawerProps {
  open: boolean;
  onClose: () => void;
  state: CareerState;
  messages: AgentMessage[];
  onAddMessages: (msgs: AgentMessage[]) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

const QUICK_PROMPTS = [
  'What should I focus on this week?',
  'Which project should I build next?',
  'Check my interview & job readiness',
  'How can I improve my LinkedIn profile?',
];

export const AgentDrawer: React.FC<AgentDrawerProps> = ({
  open,
  onClose,
  state,
  messages,
  onAddMessages,
  onNavigate,
}) => {
  const [input, setInput] = useState('');

  const briefing = useMemo(() => generateAgentBriefing(state), [state]);
  const readiness = useMemo(() => computeReadinessScore(state), [state]);
  const activePath = CAREER_PATHS[state.activePathId];
  const skills = useMemo(
    () => computeEffectiveSkills(activePath, state.resourceStatuses),
    [activePath, state.resourceStatuses]
  );
  const topGap = useMemo(() => [...skills].sort((a, b) => b.gap - a.gap)[0], [skills]);

  if (!open) return null;

  const allMessages = messages.length > 0 ? messages : [briefing];

  const handleAsk = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: 'Now',
    };
    const reply = answerCareerAgentQuery(trimmed, state, OPPORTUNITIES_CATALOG);
    onAddMessages([userMsg, reply]);
    setInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/30 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Career Agent Assistant"
        className="relative z-10 w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Career Agent
            </h2>
            <p className="text-xs text-slate-500">
              Connected to {activePath.shortTitle} · {readiness.total}% ready
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Career Agent"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 flex items-center justify-between gap-2">
          <span>
            Top gap: <strong className="font-medium text-slate-900">{topGap?.name}</strong>
          </span>
          <span className="font-mono tabular-nums text-slate-700">
            {topGap?.currentLevel}/{topGap?.targetLevel}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {allMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {msg.text}
                {msg.actionLinks && msg.actionLinks.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap gap-3">
                    {msg.actionLinks.map((link) => (
                      <button
                        key={link.label}
                        type="button"
                        onClick={() => {
                          onNavigate(link.targetModule);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 underline underline-offset-2 whitespace-nowrap shrink-0"
                      >
                        {link.label}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="mt-1 text-[11px] text-slate-400">{msg.timestamp}</span>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50/70">
          <p className="text-[11px] font-medium text-slate-500 mb-2">Quick questions</p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleAsk(prompt)}
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors text-left"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your roadmap, gaps, or jobs..."
              className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="px-3.5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
};
