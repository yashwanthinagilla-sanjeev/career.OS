/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { Bot, Menu } from 'lucide-react';
import { INITIAL_STATE } from './data/careerData';
import {
  AgentMessage,
  CareerPathId,
  CareerState,
  IdentityProfile,
  JobApplication,
  KanbanStage,
  ModuleId,
  PortfolioProject,
  ProjectStatus,
  QuizProfile,
  ResourceStatus,
} from './types/career';
import { computeReadinessScore } from './utils/careerEngine';
import { MODULE_NAV, Sidebar } from './components/Sidebar';
import { AgentDrawer } from './components/AgentDrawer';
import { DiscoverModule } from './components/modules/DiscoverModule';
import { RoadmapModule } from './components/modules/RoadmapModule';
import { LearnModule } from './components/modules/LearnModule';
import { BuildModule } from './components/modules/BuildModule';
import { OpportunitiesModule } from './components/modules/OpportunitiesModule';
import { IdentityModule } from './components/modules/IdentityModule';
import { JobsModule } from './components/modules/JobsModule';
import { AgentModule } from './components/modules/AgentModule';

export default function App() {
  const [state, setState] = useState<CareerState>(INITIAL_STATE);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [agentDrawerOpen, setAgentDrawerOpen] = useState(false);

  const readiness = useMemo(() => computeReadinessScore(state), [state]);
  const activeMeta =
    MODULE_NAV.find((m) => m.id === state.activeModule) ?? MODULE_NAV[0];

  const handleSelectModule = (moduleId: ModuleId) => {
    setState((prev) => ({ ...prev, activeModule: moduleId }));
  };

  const handleUpdateQuiz = (quiz: QuizProfile) => {
    setState((prev) => ({ ...prev, quiz }));
  };

  const handleSelectPath = (activePathId: CareerPathId) => {
    setState((prev) => ({ ...prev, activePathId }));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      completedMilestones: {
        ...prev.completedMilestones,
        [milestoneId]: !prev.completedMilestones[milestoneId],
      },
    }));
  };

  const handleSetResourceStatus = (resourceId: string, status: ResourceStatus) => {
    setState((prev) => ({
      ...prev,
      resourceStatuses: {
        ...prev.resourceStatuses,
        [resourceId]: status,
      },
    }));
  };

  const handleAddProject = (project: PortfolioProject) => {
    setState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
    }));
  };

  const handleUpdateProjectStatus = (projectId: string, status: ProjectStatus) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, status } : p)),
    }));
  };

  const handleDeleteProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
  };

  const handleToggleOpportunityAction = (
    oppId: string,
    action: 'saved' | 'remind' | 'registered'
  ) => {
    setState((prev) => {
      const current = prev.opportunityActions[oppId] ?? {};
      return {
        ...prev,
        opportunityActions: {
          ...prev.opportunityActions,
          [oppId]: {
            ...current,
            [action]: !current[action],
          },
        },
      };
    });
  };

  const handleUpdateIdentity = (identity: IdentityProfile) => {
    setState((prev) => ({ ...prev, identity }));
  };

  const handleMoveJobStage = (jobId: string, stage: KanbanStage) => {
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, stage } : j)),
    }));
  };

  const handleAddJob = (job: JobApplication) => {
    setState((prev) => ({
      ...prev,
      jobs: [job, ...prev.jobs],
    }));
  };

  const handleAddAgentMessages = (msgs: AgentMessage[]) => {
    setState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, ...msgs],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar
        activeModule={state.activeModule}
        activePathId={state.activePathId}
        readiness={readiness}
        studentName={state.identity.fullName}
        onSelectModule={handleSelectModule}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open module navigation"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 whitespace-nowrap hidden sm:inline">
                CareerOS
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-slate-900 truncate whitespace-nowrap">
                {activeMeta.label}
              </span>
              <span className="text-slate-300 hidden md:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-slate-500 truncate hidden md:inline">
                {activeMeta.question}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAgentDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Bot className="w-3.5 h-3.5" />
            Ask Career Agent
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-[1280px] w-full mx-auto">
          {state.activeModule === 'discover' && (
            <DiscoverModule
              quiz={state.quiz}
              activePathId={state.activePathId}
              onUpdateQuiz={handleUpdateQuiz}
              onSelectPath={handleSelectPath}
              onNavigate={handleSelectModule}
            />
          )}

          {state.activeModule === 'roadmap' && (
            <RoadmapModule
              activePathId={state.activePathId}
              completedMilestones={state.completedMilestones}
              readiness={readiness}
              onToggleMilestone={handleToggleMilestone}
              onNavigate={handleSelectModule}
            />
          )}

          {state.activeModule === 'learn' && (
            <LearnModule
              activePathId={state.activePathId}
              resourceStatuses={state.resourceStatuses}
              onSetResourceStatus={handleSetResourceStatus}
              onNavigate={handleSelectModule}
            />
          )}

          {state.activeModule === 'build' && (
            <BuildModule
              activePathId={state.activePathId}
              projects={state.projects}
              onAddProject={handleAddProject}
              onUpdateProjectStatus={handleUpdateProjectStatus}
              onDeleteProject={handleDeleteProject}
              onNavigate={handleSelectModule}
            />
          )}

          {state.activeModule === 'opportunities' && (
            <OpportunitiesModule
              activePathId={state.activePathId}
              resourceStatuses={state.resourceStatuses}
              opportunityActions={state.opportunityActions}
              onToggleOpportunityAction={handleToggleOpportunityAction}
            />
          )}

          {state.activeModule === 'identity' && (
            <IdentityModule
              activePathId={state.activePathId}
              identity={state.identity}
              projects={state.projects}
              resourceStatuses={state.resourceStatuses}
              onUpdateIdentity={handleUpdateIdentity}
              onNavigate={handleSelectModule}
            />
          )}

          {state.activeModule === 'jobs' && (
            <JobsModule
              state={state}
              onMoveJobStage={handleMoveJobStage}
              onAddJob={handleAddJob}
              onNavigate={handleSelectModule}
            />
          )}

          {state.activeModule === 'agent' && (
            <AgentModule
              state={state}
              messages={state.agentMessages}
              onAddMessages={handleAddAgentMessages}
              onNavigate={handleSelectModule}
            />
          )}
        </main>
      </div>

      <AgentDrawer
        open={agentDrawerOpen}
        onClose={() => setAgentDrawerOpen(false)}
        state={state}
        messages={state.agentMessages}
        onAddMessages={handleAddAgentMessages}
        onNavigate={handleSelectModule}
      />
    </div>
  );
}
