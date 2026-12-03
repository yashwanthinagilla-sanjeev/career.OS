import React from 'react';
import {
  Compass,
  Map,
  BookOpen,
  Layers,
  Calendar,
  UserCheck,
  Briefcase,
  Bot,
  X,
} from 'lucide-react';
import { CAREER_PATHS } from '../data/careerData';
import { CareerPathId, ModuleId, ReadinessBreakdown } from '../types/career';

export interface ModuleNavMeta {
  id: ModuleId;
  order: string;
  label: string;
  question: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const MODULE_NAV: ModuleNavMeta[] = [
  {
    id: 'discover',
    order: '01',
    label: 'Discover',
    question: 'Where should I start?',
    icon: Compass,
  },
  {
    id: 'roadmap',
    order: '02',
    label: 'Roadmap',
    question: "What's next?",
    icon: Map,
  },
  {
    id: 'learn',
    order: '03',
    label: 'Learn & Upskill',
    question: 'What should I learn?',
    icon: BookOpen,
  },
  {
    id: 'build',
    order: '04',
    label: 'Build & Showcase',
    question: 'What can I create?',
    icon: Layers,
  },
  {
    id: 'opportunities',
    order: '05',
    label: 'Opportunities',
    question: 'Where can I participate?',
    icon: Calendar,
  },
  {
    id: 'identity',
    order: '06',
    label: 'Professional Identity',
    question: 'How do I present myself?',
    icon: UserCheck,
  },
  {
    id: 'jobs',
    order: '07',
    label: 'Internships & Jobs',
    question: 'How do I get selected?',
    icon: Briefcase,
  },
  {
    id: 'agent',
    order: '08',
    label: 'Career Agent',
    question: 'What should I do today?',
    icon: Bot,
  },
];

interface SidebarProps {
  activeModule: ModuleId;
  activePathId: CareerPathId;
  readiness: ReadinessBreakdown;
  studentName: string;
  onSelectModule: (moduleId: ModuleId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  activePathId,
  readiness,
  studentName,
  onSelectModule,
  mobileOpen,
  onCloseMobile,
}) => {
  const activePath = CAREER_PATHS[activePathId];

  const content = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          CareerOS
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <p className="text-xs text-slate-500">Active Career Goal</p>
        <p className="mt-0.5 font-display text-sm font-semibold text-slate-900 truncate">
          {activePath.shortTitle}
        </p>

        <div className="mt-3">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-slate-600">Readiness Score</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {readiness.total}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${readiness.total}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
            Map {readiness.roadmapScore}/30 · Skills {readiness.skillsScore}/30 · Build{' '}
            {readiness.projectsScore}/20 · Brand {readiness.identityScore}/20
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="CareerOS Modules">
        {MODULE_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectModule(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-blue-600' : 'text-slate-400'
                }`}
              />
              <span className="flex-1 truncate text-sm whitespace-nowrap">{item.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-blue-600' : 'text-slate-400'
                }`}
              >
                {item.order}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-3.5 border-t border-slate-200 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-200 shrink-0 border border-slate-200">
          <img
            src="/src/assets/images/avatar_student_profile_1796308799014.jpg"
            alt={studentName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-900 truncate">{studentName}</p>
          <p className="text-xs text-slate-500 truncate">Student Workspace</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{content}</div>
        </div>
      )}
    </>
  );
};
