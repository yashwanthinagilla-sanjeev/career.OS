import React, { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { CAREER_PATHS } from '../../data/careerData';
import {
  CareerPathId,
  EffectiveSkill,
  ModuleId,
  ResourceStatus,
  ResourceType,
} from '../../types/career';
import { computeEffectiveSkills } from '../../utils/careerEngine';

interface LearnModuleProps {
  activePathId: CareerPathId;
  resourceStatuses: Record<string, ResourceStatus>;
  onSetResourceStatus: (resourceId: string, status: ResourceStatus) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

const SkillRadarChart: React.FC<{ skills: EffectiveSkill[] }> = ({ skills }) => {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 112;
  const levels = [1, 2, 3, 4, 5];

  const polarToCartesian = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / skills.length - Math.PI / 2;
    const r = (value / 5) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const buildPolygon = (values: number[]) =>
    values
      .map((val, idx) => {
        const pt = polarToCartesian(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const targetPoints = buildPolygon(skills.map((s) => s.targetLevel));
  const currentPoints = buildPolygon(skills.map((s) => s.currentLevel));

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[340px] h-auto"
        role="img"
        aria-label="Skill gap radar chart comparing current levels against target role requirements"
      >
        {levels.map((lvl) => {
          const pts = buildPolygon(skills.map(() => lvl));
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {skills.map((skill, i) => {
          const outer = polarToCartesian(i, 5);
          const labelPt = polarToCartesian(i, 5.75);
          const anchor =
            Math.abs(labelPt.x - cx) < 12
              ? 'middle'
              : labelPt.x > cx
                ? 'start'
                : 'end';

          return (
            <g key={skill.id}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={anchor}
                dominantBaseline="middle"
                className="fill-slate-600 text-[10px] font-medium"
              >
                {skill.name.length > 18 ? `${skill.name.slice(0, 17)}…` : skill.name}
              </text>
            </g>
          );
        })}

        <polygon
          points={targetPoints}
          fill="rgba(148, 163, 184, 0.16)"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        <polygon
          points={currentPoints}
          fill="rgba(37, 99, 235, 0.18)"
          stroke="#2563EB"
          strokeWidth="2"
        />

        {skills.map((skill, i) => {
          const pt = polarToCartesian(i, skill.currentLevel);
          return (
            <circle
              key={`dot-${skill.id}`}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="#2563EB"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>

      <div className="mt-3 flex items-center gap-6 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-0.5 bg-blue-600 inline-block" />
          Current Level
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
          Role Target
        </span>
      </div>
    </div>
  );
};

export const LearnModule: React.FC<LearnModuleProps> = ({
  activePathId,
  resourceStatuses,
  onSetResourceStatus,
  onNavigate,
}) => {
  const [typeFilter, setTypeFilter] = useState<'All' | ResourceType>('All');
  const [selectedSkillId, setSelectedSkillId] = useState<string>('all');

  const path = CAREER_PATHS[activePathId];
  const effectiveSkills = useMemo(
    () => computeEffectiveSkills(path, resourceStatuses),
    [path, resourceStatuses]
  );

  const sortedByGap = useMemo(
    () => [...effectiveSkills].sort((a, b) => b.gap - a.gap),
    [effectiveSkills]
  );

  const filteredResources = path.resources.filter((res) => {
    const typeMatch = typeFilter === 'All' || res.type === typeFilter;
    const skillMatch = selectedSkillId === 'all' || res.skillId === selectedSkillId;
    return typeMatch && skillMatch;
  });

  const skillById = new Map(effectiveSkills.map((s) => [s.id, s]));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700">03. Skill-Gap Analyzer</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            What should I learn next?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Compare your current proficiency against {path.title} benchmarks. Marking resources as
            learning or completed raises your live skill curve, boosts job match %, and re-ranks
            opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('build')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Apply in Projects
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Radar + Skill Gap Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Current vs. Target Skill Radar
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Scale 1.0 (Foundational) to 5.0 (Production Ready)
            </p>
          </div>
          <div className="my-4">
            <SkillRadarChart skills={effectiveSkills} />
          </div>
          <p className="text-xs text-slate-500 border-t border-slate-200 pt-3">
            Priority focus:{' '}
            <span className="font-medium text-slate-900">{sortedByGap[0]?.name}</span> (gap of{' '}
            <span className="font-mono tabular-nums">{sortedByGap[0]?.gap}</span> levels)
          </p>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Skill Gap Breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any skill row to filter recommended resources below.
              </p>
            </div>
            {selectedSkillId !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedSkillId('all')}
                className="text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
              >
                Show all skills
              </button>
            )}
          </div>

          {sortedByGap.map((skill) => {
            const currentPct = (skill.currentLevel / 5) * 100;
            const targetPct = (skill.targetLevel / 5) * 100;
            const isSelected = selectedSkillId === skill.id;
            const isClosed = skill.gap <= 0.1;

            return (
              <button
                key={skill.id}
                type="button"
                onClick={() =>
                  setSelectedSkillId(isSelected ? 'all' : skill.id)
                }
                className={`w-full px-6 py-4 text-left transition-colors ${
                  isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-slate-900">{skill.name}</span>
                    <span className="ml-2 text-xs text-slate-500">· {skill.category}</span>
                  </div>
                  <div className="font-mono text-xs tabular-nums shrink-0">
                    <span className="font-semibold text-slate-900">{skill.currentLevel}</span>
                    <span className="text-slate-400"> / {skill.targetLevel}</span>
                    <span
                      className={`ml-3 font-medium ${
                        isClosed ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {isClosed ? 'Target met' : `-${skill.gap} gap`}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 relative h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                    style={{ width: `${currentPct}%` }}
                  />
                  <div
                    title={`Target: ${skill.targetLevel}`}
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-800"
                    style={{ left: `${targetPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </section>
      </div>

      {/* Learning Resources Feed */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recommended Learning Resources
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Curated courses, YouTube walkthroughs, and official docs mapped directly to your gaps.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Course', 'YouTube', 'Docs'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredResources.map((res) => {
            const status = resourceStatuses[res.id] ?? 'idle';
            const skill = skillById.get(res.skillId);

            return (
              <div
                key={res.id}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    {res.type} · {res.provider} · {res.duration}
                    {skill ? ` · Closes ${skill.name}` : ''}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{res.title}</h3>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${res.title}`}
                      className="text-slate-400 hover:text-blue-600 shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start md:self-auto">
                  {(
                    [
                      { key: 'idle', label: 'Not Started' },
                      { key: 'learning', label: 'Learning' },
                      { key: 'completed', label: 'Completed' },
                    ] as const
                  ).map((opt) => {
                    const active = status === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => onSetResourceStatus(res.id, opt.key)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          active
                            ? opt.key === 'completed'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : opt.key === 'learning'
                                ? 'bg-amber-600 text-white shadow-sm'
                                : 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
