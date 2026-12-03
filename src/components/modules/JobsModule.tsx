import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, GripVertical, Plus, X, AlertCircle } from 'lucide-react';
import { CAREER_PATHS } from '../../data/careerData';
import {
  CareerState,
  JobApplication,
  KanbanStage,
  ModuleId,
} from '../../types/career';
import { computeEffectiveSkills, computeJobReadiness } from '../../utils/careerEngine';

interface JobsModuleProps {
  state: CareerState;
  onMoveJobStage: (jobId: string, stage: KanbanStage) => void;
  onAddJob: (job: JobApplication) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

const STAGES: KanbanStage[] = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export const JobsModule: React.FC<JobsModuleProps> = ({
  state,
  onMoveJobStage,
  onAddJob,
  onNavigate,
}) => {
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<KanbanStage | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(
    state.jobs[0]?.id ?? null
  );
  const [showAddForm, setShowAddForm] = useState(false);

  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newLocation, setNewLocation] = useState('Remote');
  const [newComp, setNewComp] = useState('$3,500 / mo');
  const [newSkillsInput, setNewSkillsInput] = useState('');

  const activePath = CAREER_PATHS[state.activePathId];
  const effectiveSkills = useMemo(
    () => computeEffectiveSkills(activePath, state.resourceStatuses),
    [activePath, state.resourceStatuses]
  );

  const readinessMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeJobReadiness>>();
    for (const job of state.jobs) {
      map.set(job.id, computeJobReadiness(job, effectiveSkills, state));
    }
    return map;
  }, [state, effectiveSkills]);

  const selectedJob = state.jobs.find((j) => j.id === selectedJobId) ?? null;
  const selectedReport = selectedJob ? readinessMap.get(selectedJob.id) ?? null : null;

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.trim() || !newCompany.trim()) return;

    const reqSkills = newSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created: JobApplication = {
      id: `job-${Date.now()}`,
      role: newRole.trim(),
      company: newCompany.trim(),
      location: newLocation.trim() || 'Remote',
      compensation: newComp.trim() || 'Competitive',
      type: 'Internship',
      stage: 'Saved',
      deadline: 'Jan 30, 2027',
      requiredSkills:
        reqSkills.length > 0
          ? reqSkills
          : activePath.skills.slice(0, 3).map((s) => s.name),
      recommendedProjectsCount: 2,
      relevantPaths: [state.activePathId],
    };

    onAddJob(created);
    setSelectedJobId(created.id);
    setNewRole('');
    setNewCompany('');
    setNewSkillsInput('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700">07. Application Pipeline</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            How do I get selected?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Drag and drop roles across stages or run the Application Readiness Checker to see how
            your current skills, portfolio projects, and identity stack up before you submit.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Form' : 'Track New Role'}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateJob}
          className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div>
            <label htmlFor="job-role" className="block text-xs font-medium text-slate-700 mb-1">
              Role Title
            </label>
            <input
              id="job-role"
              type="text"
              required
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              placeholder="e.g., SWE Intern"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="job-company" className="block text-xs font-medium text-slate-700 mb-1">
              Company
            </label>
            <input
              id="job-company"
              type="text"
              required
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="e.g., Stripe"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="job-loc" className="block text-xs font-medium text-slate-700 mb-1">
              Location
            </label>
            <input
              id="job-loc"
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="job-skills" className="block text-xs font-medium text-slate-700 mb-1">
              Required Skills (optional)
            </label>
            <input
              id="job-skills"
              type="text"
              value={newSkillsInput}
              onChange={(e) => setNewSkillsInput(e.target.value)}
              placeholder={activePath.skills
                .slice(0, 2)
                .map((s) => s.name)
                .join(', ')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            Add to Saved
          </button>
        </form>
      )}

      {/* Application Readiness Checker Panel */}
      {selectedJob && selectedReport && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs text-slate-500">
                Application Readiness Checker · {selectedJob.company} · {selectedJob.stage}
              </p>
              <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-900">
                {selectedJob.role}
              </h2>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-left lg:text-right">
                <p className="text-xs text-slate-500">Live Profile Match</p>
                <p
                  className={`font-mono text-2xl font-bold tabular-nums ${
                    selectedReport.matchPercent >= 75
                      ? 'text-emerald-700'
                      : selectedReport.matchPercent >= 55
                        ? 'text-amber-700'
                        : 'text-rose-700'
                  }`}
                >
                  {selectedReport.matchPercent}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobId(null)}
                aria-label="Close readiness checker"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-medium text-slate-700">Role Skill Alignment</p>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-emerald-700 font-medium">Matched: </span>
                  <span className="text-slate-700">
                    {selectedReport.matchedSkills.length > 0
                      ? selectedReport.matchedSkills.join(' · ')
                      : 'None at target level yet'}
                  </span>
                </div>
                <div>
                  <span className="text-amber-700 font-medium">Needs Strengthening: </span>
                  <span className="text-slate-700">
                    {selectedReport.missingSkills.length > 0
                      ? selectedReport.missingSkills.join(' · ')
                      : 'All listed role skills covered'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 pt-1">
                {selectedJob.location} · {selectedJob.compensation} · Apply by {selectedJob.deadline}
              </p>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <p className="text-xs font-medium text-slate-700">Pre-Submission Checklist</p>
              {selectedReport.checklist.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-none text-xs"
                >
                  <div className="flex items-center gap-2 text-slate-800">
                    {item.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <span>{item.label}</span>
                  </div>
                  {item.actionText && item.targetModule && (
                    <button
                      type="button"
                      onClick={() => onNavigate(item.targetModule!)}
                      className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
                    >
                      {item.actionText}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5-Column Kanban Board */}
      <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 min-w-[960px] xl:min-w-0 items-start">
          {STAGES.map((stage) => {
            const columnJobs = state.jobs.filter((j) => j.stage === stage);
            const isDropTarget = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const jobId = e.dataTransfer.getData('text/plain') || draggedJobId;
                  if (jobId) {
                    onMoveJobStage(jobId, stage);
                  }
                  setDraggedJobId(null);
                  setDragOverStage(null);
                }}
                className={`rounded-xl border transition-colors min-h-[340px] flex flex-col ${
                  isDropTarget
                    ? 'bg-blue-50/70 border-blue-400'
                    : 'bg-slate-100/70 border-slate-200'
                }`}
              >
                <div className="px-3.5 py-3 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-display text-xs font-semibold text-slate-900">
                    {stage}
                  </h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {columnJobs.length}
                  </span>
                </div>

                <div className="p-2.5 space-y-2.5 flex-1">
                  {columnJobs.length === 0 ? (
                    <div className="py-8 px-3 text-center text-xs text-slate-400">
                      Drag a role here
                    </div>
                  ) : (
                    columnJobs.map((job) => {
                      const report = readinessMap.get(job.id);
                      const match = report?.matchPercent ?? 50;
                      const isSelected = selectedJobId === job.id;

                      return (
                        <div
                          key={job.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggedJobId(job.id);
                            e.dataTransfer.setData('text/plain', job.id);
                          }}
                          onDragEnd={() => {
                            setDraggedJobId(null);
                            setDragOverStage(null);
                          }}
                          className={`bg-white border rounded-lg p-3.5 space-y-2.5 cursor-grab active:cursor-grabbing transition-colors ${
                            isSelected
                              ? 'border-blue-600 ring-1 ring-blue-600/20'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-slate-500 truncate">
                                {job.company}
                              </p>
                              <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                                {job.role}
                              </h4>
                            </div>
                            <GripVertical className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                          </div>

                          <p className="text-[11px] text-slate-500">
                            {job.location} · {job.compensation}
                          </p>

                          <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                            <span
                              className={`font-mono font-semibold tabular-nums ${
                                match >= 75
                                  ? 'text-emerald-700'
                                  : match >= 55
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                              }`}
                            >
                              {match}% match
                            </span>

                            <button
                              type="button"
                              onClick={() => setSelectedJobId(job.id)}
                              className="text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
                            >
                              Check Readiness
                            </button>
                          </div>

                          <div>
                            <label htmlFor={`stage-${job.id}`} className="sr-only">
                              Move {job.role} stage
                            </label>
                            <select
                              id={`stage-${job.id}`}
                              value={job.stage}
                              onChange={(e) =>
                                onMoveJobStage(job.id, e.target.value as KanbanStage)
                              }
                              className="w-full px-2 py-1 text-[11px] bg-slate-50 border border-slate-200 rounded text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
                            >
                              {STAGES.map((st) => (
                                <option key={st} value={st}>
                                  Stage: {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
