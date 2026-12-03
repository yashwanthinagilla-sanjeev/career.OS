import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CAREER_PATHS } from '../../data/careerData';
import { CareerPathId, Horizon, ModuleId, ReadinessBreakdown } from '../../types/career';

interface RoadmapModuleProps {
  activePathId: CareerPathId;
  completedMilestones: Record<string, boolean>;
  readiness: ReadinessBreakdown;
  onToggleMilestone: (milestoneId: string) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

const HORIZONS: Horizon[] = ['30 Days', '6 Months', '1 Year'];

export const RoadmapModule: React.FC<RoadmapModuleProps> = ({
  activePathId,
  completedMilestones,
  readiness,
  onToggleMilestone,
  onNavigate,
}) => {
  const [selectedHorizon, setSelectedHorizon] = useState<Horizon | 'All'>('All');
  const path = CAREER_PATHS[activePathId];

  const totalCount = path.milestones.length;
  const completedCount = path.milestones.filter((m) => completedMilestones[m.id]).length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const visibleHorizons =
    selectedHorizon === 'All' ? HORIZONS : HORIZONS.filter((h) => h === selectedHorizon);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700">02. Execution Timeline</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            What&apos;s next for {path.shortTitle}?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Check off milestones across 30 days, 6 months, and 1 year. Every completed step
            updates your Career Readiness Score and unlocks momentum for job applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('learn')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Analyze Skill Gaps
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Summary Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Roadmap Completion
              </h2>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {completedCount}/{totalCount} milestones · {completionPct}%
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Roadmap contributes {readiness.roadmapScore} of 30 points toward your overall{' '}
              <span className="font-mono font-medium text-slate-800 tabular-nums">
                {readiness.total}%
              </span>{' '}
              Career Readiness Score.
            </p>
          </div>

          <div className="flex flex-wrap md:justify-end gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', ...HORIZONS] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setSelectedHorizon(h)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  selectedHorizon === h
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Horizons */}
      <div className="space-y-6">
        {visibleHorizons.map((horizon, hIndex) => {
          const items = path.milestones.filter((m) => m.horizon === horizon);
          const doneInHorizon = items.filter((m) => completedMilestones[m.id]).length;
          const horizonPct = Math.round((doneInHorizon / items.length) * 100);

          return (
            <section
              key={horizon}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">Phase 0{hIndex + 1}</p>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {horizon} Horizon
                  </h3>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
                  <span>
                    {doneInHorizon}/{items.length} complete
                  </span>
                  <span>{horizonPct}%</span>
                </div>
              </div>

              <div className="divide-y divide-slate-200">
                {items.map((milestone) => {
                  const checked = Boolean(completedMilestones[milestone.id]);
                  return (
                    <div
                      key={milestone.id}
                      className={`px-6 py-4 flex items-start gap-4 transition-colors ${
                        checked ? 'bg-slate-50/50' : 'bg-white hover:bg-slate-50/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleMilestone(milestone.id)}
                        aria-pressed={checked}
                        aria-label={`Mark ${milestone.title} as ${checked ? 'incomplete' : 'complete'}`}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          checked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300 hover:border-blue-600'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4
                            className={`text-sm font-semibold ${
                              checked ? 'line-through text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {milestone.title}
                          </h4>
                          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                            ~{milestone.estimatedHours}h
                            {milestone.linkedSkill ? ` · ${milestone.linkedSkill}` : ''}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{milestone.outcome}</p>
                        <div className="mt-2 flex items-center gap-4 text-xs">
                          <span
                            className={
                              checked ? 'text-emerald-700 font-medium' : 'text-slate-500'
                            }
                          >
                            {checked ? 'Completed' : 'Pending'}
                          </span>
                          {milestone.linkedSkill && !checked && (
                            <button
                              type="button"
                              onClick={() => onNavigate('learn')}
                              className="text-blue-700 hover:text-blue-900 font-medium"
                            >
                              Study {milestone.linkedSkill}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
