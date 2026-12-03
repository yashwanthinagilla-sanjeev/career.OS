import React, { useMemo, useState } from 'react';
import { Bell, Bookmark, CheckCircle2 } from 'lucide-react';
import { CAREER_PATHS, OPPORTUNITIES_CATALOG } from '../../data/careerData';
import {
  CareerPathId,
  OpportunityType,
  ResourceStatus,
} from '../../types/career';
import { computeEffectiveSkills, rankOpportunities } from '../../utils/careerEngine';

interface OpportunitiesModuleProps {
  activePathId: CareerPathId;
  resourceStatuses: Record<string, ResourceStatus>;
  opportunityActions: Record<
    string,
    { saved?: boolean; remind?: boolean; registered?: boolean }
  >;
  onToggleOpportunityAction: (
    oppId: string,
    action: 'saved' | 'remind' | 'registered'
  ) => void;
}

const TYPES: ('All' | OpportunityType)[] = [
  'All',
  'Hackathon',
  'Competition',
  'Workshop',
  'Webinar',
  'Open Source',
];

export const OpportunitiesModule: React.FC<OpportunitiesModuleProps> = ({
  activePathId,
  resourceStatuses,
  opportunityActions,
  onToggleOpportunityAction,
}) => {
  const [typeFilter, setTypeFilter] = useState<'All' | OpportunityType>('All');
  const [relevanceFilter, setRelevanceFilter] = useState<'all' | 'high' | 'saved'>('all');

  const path = CAREER_PATHS[activePathId];
  const effectiveSkills = useMemo(
    () => computeEffectiveSkills(path, resourceStatuses),
    [path, resourceStatuses]
  );

  const ranked = useMemo(
    () => rankOpportunities(OPPORTUNITIES_CATALOG, effectiveSkills, activePathId),
    [effectiveSkills, activePathId]
  );

  const filtered = ranked.filter((item) => {
    const typeOk = typeFilter === 'All' || item.type === typeFilter;
    const actions = opportunityActions[item.id] ?? {};
    const relOk =
      relevanceFilter === 'all'
        ? true
        : relevanceFilter === 'high'
          ? item.relevanceScore >= 75
          : Boolean(actions.saved || actions.registered || actions.remind);
    return typeOk && relOk;
  });

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-blue-700">05. Curated Participation Feed</p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Where can I participate?
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          Every hackathon, competition, workshop, and open-source sprint is dynamically ranked by
          how directly it closes your active skill gaps for {path.shortTitle}.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                typeFilter === type
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto">
          {(
            [
              { id: 'all', label: 'All Ranked' },
              { id: 'high', label: 'High Gap Match (75%+)' },
              { id: 'saved', label: 'Saved & Registered' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setRelevanceFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                relevanceFilter === f.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ranked Feed */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-900">
              No opportunities match your current filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Reset the type or relevance filter to view all ranked opportunities.
            </p>
            <button
              type="button"
              onClick={() => {
                setTypeFilter('All');
                setRelevanceFilter('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filtered.map((opp, idx) => {
            const state = opportunityActions[opp.id] ?? {};
            return (
              <div
                key={opp.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono text-slate-400 tabular-nums">#{idx + 1}</span>
                    <span>·</span>
                    <span className="font-medium text-slate-700">{opp.type}</span>
                    <span>·</span>
                    <span>{opp.organizer}</span>
                    <span>·</span>
                    <span>Deadline {opp.deadline}</span>
                    <span>·</span>
                    <span>{opp.format}</span>
                  </div>

                  <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                    {opp.title}
                  </h2>

                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {opp.description}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-mono font-semibold text-blue-700 tabular-nums">
                      {opp.relevanceScore}% gap match
                    </span>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-600">
                      {opp.closesGapSkills.length > 0
                        ? `Closes gaps in ${opp.closesGapSkills.join(', ')}`
                        : `Reinforces ${opp.targetSkills.slice(0, 2).join(', ')}`}
                    </span>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-500">{opp.prizeOrBenefit}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleOpportunityAction(opp.id, 'registered')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      state.registered
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {state.registered ? 'Registered' : 'Register'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleOpportunityAction(opp.id, 'remind')}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      state.remind
                        ? 'bg-amber-50 border-amber-400 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    {state.remind ? 'Reminder On' : 'Remind me'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleOpportunityAction(opp.id, 'saved')}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      state.saved
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {state.saved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
