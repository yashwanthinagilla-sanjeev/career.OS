import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { CAREER_PATHS } from '../../data/careerData';
import {
  CareerPathId,
  ModuleId,
  PortfolioProject,
  ProjectDifficulty,
  ProjectIdea,
  ProjectStatus,
} from '../../types/career';

interface BuildModuleProps {
  activePathId: CareerPathId;
  projects: PortfolioProject[];
  onAddProject: (project: PortfolioProject) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  onDeleteProject: (projectId: string) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

export const BuildModule: React.FC<BuildModuleProps> = ({
  activePathId,
  projects,
  onAddProject,
  onUpdateProjectStatus,
  onDeleteProject,
  onNavigate,
}) => {
  const path = CAREER_PATHS[activePathId];

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStackInput, setTechStackInput] = useState('');
  const [link, setLink] = useState('');
  const [difficulty, setDifficulty] = useState<ProjectDifficulty>('Intermediate');
  const [status, setStatus] = useState<ProjectStatus>('In Progress');

  const handleAdoptIdea = (idea: ProjectIdea) => {
    const alreadyExists = projects.some(
      (p) => p.title.toLowerCase() === idea.title.toLowerCase()
    );
    if (alreadyExists) return;

    onAddProject({
      id: `proj-${Date.now()}`,
      title: idea.title,
      description: idea.summary,
      techStack: idea.techStack,
      link: 'https://github.com/student-portfolio/project',
      status: 'Planned',
      difficulty: idea.difficulty,
      pathId: activePathId,
    });
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedStack = techStackInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddProject({
      id: `proj-${Date.now()}`,
      title: title.trim(),
      description:
        description.trim() || `Portfolio build aligned to ${path.shortTitle}.`,
      techStack: parsedStack.length > 0 ? parsedStack : ['TypeScript', 'Git'],
      link: link.trim() || 'https://github.com/student-portfolio/new-build',
      status,
      difficulty,
      pathId: activePathId,
    });

    setTitle('');
    setDescription('');
    setTechStackInput('');
    setLink('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700">04. Portfolio Builder</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            What can I create?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Turn your skill gaps into tangible proof. Shipped projects automatically strengthen
            your Personal Brand Card and increase your match score on job applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('identity')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Sync Brand Card
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 3 Matched Project Ideas */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Recommended Project Ideas for {path.shortTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tiered by scope to directly demonstrate your target role skills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {path.projectIdeas.map((idea) => {
            const adopted = projects.some(
              (p) => p.title.toLowerCase() === idea.title.toLowerCase()
            );

            return (
              <div
                key={idea.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {idea.difficulty} · Targets {idea.addressesSkills.join(' & ')}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                    {idea.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{idea.summary}</p>
                  <p className="mt-3 text-xs font-mono text-slate-500">
                    {idea.techStack.join(' · ')}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={adopted}
                    onClick={() => handleAdoptIdea(idea)}
                    className={`w-full px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      adopted
                        ? 'bg-slate-100 text-slate-500 cursor-default'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {adopted ? 'Added to Portfolio' : 'Start This Project'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Portfolio Gallery + Add Project Form */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Mini Portfolio Gallery
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update status to Shipped as soon as your repo and live demo are ready.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {projects.filter((p) => p.status === 'Shipped').length} shipped / {projects.length}{' '}
              total
            </span>
          </div>

          {projects.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-900">No portfolio projects yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Adopt one of the 3 recommended ideas above or log your own build on the right.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {projects.map((proj) => (
                <div key={proj.id} className="p-6 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {proj.difficulty} · {proj.techStack.join(' · ')}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          {proj.title}
                        </h3>
                        {proj.link && (
                          <a
                            href={proj.link}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`View ${proj.title}`}
                            className="text-slate-400 hover:text-blue-600 shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteProject(proj.id)}
                      aria-label={`Remove ${proj.title}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-slate-600">{proj.description}</p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {(['Planned', 'In Progress', 'Shipped'] as const).map((st) => {
                        const active = proj.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => onUpdateProjectStatus(proj.id, st)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                              active
                                ? st === 'Shipped'
                                  ? 'bg-emerald-600 text-white shadow-sm'
                                  : st === 'In Progress'
                                    ? 'bg-amber-600 text-white shadow-sm'
                                    : 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>

                    <span className="text-xs text-slate-500 font-mono truncate max-w-[240px]">
                      {proj.link}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add Custom Project Form */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Add Custom Project
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log coursework, hackathon builds, or side projects into your portfolio.
          </p>

          <form onSubmit={handleCreateCustom} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="proj-title"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Project Title
              </label>
              <input
                id="proj-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Real-Time Attendance & Quiz Sync"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="proj-desc"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Outcome / Summary
              </label>
              <textarea
                id="proj-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What problem does it solve and what measurable result did you achieve?"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="proj-stack"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Tech Stack (comma-separated)
              </label>
              <input
                id="proj-stack"
                type="text"
                value={techStackInput}
                onChange={(e) => setTechStackInput(e.target.value)}
                placeholder="React, TypeScript, Postgres, Docker"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="proj-link"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                GitHub or Live Demo URL
              </label>
              <input
                id="proj-link"
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="proj-diff"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Scope
                </label>
                <select
                  id="proj-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as ProjectDifficulty)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="proj-status"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Status
                </label>
                <select
                  id="proj-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Planned">Planned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Shipped">Shipped</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add to Portfolio
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
