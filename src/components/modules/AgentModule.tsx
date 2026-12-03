import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import { CAREER_PATHS, OPPORTUNITIES_CATALOG } from '../../data/careerData';
import { AgentMessage, CareerState, ModuleId } from '../../types/career';
import {
  answerCareerAgentQuery,
  computeEffectiveSkills,
  computeIdentityCompleteness,
  computeReadinessScore,
  generateAgentBriefing,
  rankOpportunities,
} from '../../utils/careerEngine';

interface AgentModuleProps {
  state: CareerState;
  messages: AgentMessage[];
  onAddMessages: (msgs: AgentMessage[]) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

export const AgentModule: React.FC<AgentModuleProps> = ({
  state,
  messages,
  onAddMessages,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [showAnswerGuide, setShowAnswerGuide] = useState(false);

  const path = CAREER_PATHS[state.activePathId];
  const readiness = useMemo(() => computeReadinessScore(state), [state]);
  const skills = useMemo(
    () => computeEffectiveSkills(path, state.resourceStatuses),
    [path, state.resourceStatuses]
  );
  const topGap = useMemo(() => [...skills].sort((a, b) => b.gap - a.gap)[0], [skills]);
  const nextMilestone = path.milestones.find((m) => !state.completedMilestones[m.id]);
  const doneMilestones = path.milestones.filter((m) => state.completedMilestones[m.id]).length;
  const shippedProjects = state.projects.filter((p) => p.status === 'Shipped');
  const identityInfo = computeIdentityCompleteness(
    state.identity,
    shippedProjects.length
  );
  const topOpp = useMemo(
    () => rankOpportunities(OPPORTUNITIES_CATALOG, skills, state.activePathId)[0],
    [skills, state.activePathId]
  );

  const briefing = useMemo(() => generateAgentBriefing(state), [state]);
  const chatHistory = messages.length > 0 ? messages : [briefing];

  const handleSend = (promptText: string) => {
    const trimmed = promptText.trim();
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

  const mockPrompt =
    shippedProjects.length > 0
      ? `Walk me through the hardest technical or product tradeoff in "${shippedProjects[0].title}" and how it prepares you for a ${path.targetRoleExample} role.`
      : `How would you design and validate a starter ${path.shortTitle} project from scratch in 2 weeks?`;

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-blue-700">08. Central Career Agent</p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          What should I do today?
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          Your connected Career Agent synthesizes live signals from Discovery, Roadmap, Skills,
          Projects, Opportunities, Identity, and Applications into concrete daily priorities.
        </p>
      </div>

      {/* 4-Column Ecosystem Pulse */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Career Readiness</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {readiness.total}%
          </p>
          <p className="mt-1 text-xs text-slate-500">{path.shortTitle}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Roadmap Progress</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {doneMilestones}/{path.milestones.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Milestones checked</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Portfolio & Brand</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {shippedProjects.length} shipped
          </p>
          <p className="mt-1 text-xs text-slate-500">Identity {identityInfo.percent}% complete</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Active Pipeline</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {state.jobs.filter((j) => j.stage === 'Applied' || j.stage === 'Interview').length}{' '}
            active
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {state.jobs.filter((j) => j.stage === 'Interview').length} in Interview stage
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Weekly Action Briefing + Interview Prep */}
        <div className="xl:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            <div className="p-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Top 3 Priorities This Week
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ranked by impact on your readiness score and applications.
              </p>
            </div>

            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">01 · Skill Gap</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  Raise {topGap.name} ({topGap.currentLevel}/{topGap.targetLevel})
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Complete one linked resource to shrink your largest skill gap.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 shrink-0"
              >
                Open <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">02 · Next Milestone</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {nextMilestone ? nextMilestone.title : 'All milestones completed'}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {nextMilestone
                    ? `${nextMilestone.horizon} · ~${nextMilestone.estimatedHours}h`
                    : 'Review your job pipeline'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 shrink-0"
              >
                Open <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">03 · Best-Matched Event</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {topOpp.title}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {topOpp.relevanceScore}% gap match · {topOpp.type} · Due {topOpp.deadline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 shrink-0"
              >
                Open <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Role-Tailored Mock Interview Prompt
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{mockPrompt}</p>
            <button
              type="button"
              onClick={() => setShowAnswerGuide((v) => !v)}
              className="px-3.5 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors"
            >
              {showAnswerGuide ? 'Hide Structure Guide' : 'Show Answer Structure'}
            </button>
            {showAnswerGuide && (
              <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1.5 leading-relaxed">
                <p>
                  <strong className="text-slate-900">1. Context (20s):</strong> State the user
                  problem and constraint clearly.
                </p>
                <p>
                  <strong className="text-slate-900">2. Architecture Tradeoff (60s):</strong>{' '}
                  Explain two options you compared and why you picked your approach.
                </p>
                <p>
                  <strong className="text-slate-900">3. Measurable Outcome (30s):</strong> Share
                  latency, reliability, test coverage, or user feedback results.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right: Interactive Career Agent Thread */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[500px]">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Interactive Career Agent
              </h2>
              <p className="text-xs text-slate-500">
                Ask for weekly planning, project guidance, profile critique, or interview prep.
              </p>
            </div>
          </div>

          <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[420px]">
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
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
                          onClick={() => onNavigate(link.targetModule)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 underline underline-offset-2"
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

          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                'Plan my week',
                'Recommend next project',
                'Audit my LinkedIn & bio',
                'Check internship readiness',
              ].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => handleSend(quick)}
                  className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 hover:border-blue-400 hover:text-blue-700 transition-colors"
                >
                  {quick}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Career Agent anything about your progress..."
                className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                Ask
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};
