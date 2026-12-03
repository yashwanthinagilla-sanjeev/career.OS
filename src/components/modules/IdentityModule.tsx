import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink, Sparkles } from 'lucide-react';
import { CAREER_PATHS } from '../../data/careerData';
import {
  CareerPathId,
  IdentityProfile,
  ModuleId,
  PortfolioProject,
  ResourceStatus,
} from '../../types/career';
import {
  computeEffectiveSkills,
  computeIdentityCompleteness,
} from '../../utils/careerEngine';

interface IdentityModuleProps {
  activePathId: CareerPathId;
  identity: IdentityProfile;
  projects: PortfolioProject[];
  resourceStatuses: Record<string, ResourceStatus>;
  onUpdateIdentity: (updated: IdentityProfile) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

export const IdentityModule: React.FC<IdentityModuleProps> = ({
  activePathId,
  identity,
  projects,
  resourceStatuses,
  onUpdateIdentity,
  onNavigate,
}) => {
  const [copied, setCopied] = useState(false);

  const path = CAREER_PATHS[activePathId];
  const shippedProjects = projects.filter((p) => p.status === 'Shipped');
  const completeness = computeIdentityCompleteness(identity, shippedProjects.length);

  const effectiveSkills = useMemo(
    () => computeEffectiveSkills(path, resourceStatuses),
    [path, resourceStatuses]
  );

  const topSkills = useMemo(
    () => [...effectiveSkills].sort((a, b) => b.currentLevel - a.currentLevel).slice(0, 4),
    [effectiveSkills]
  );

  const generateTailoredSummary = () => {
    const projectMention =
      shippedProjects.length > 0
        ? ` Recently shipped "${shippedProjects[0].title}" (${shippedProjects[0].techStack
            .slice(0, 3)
            .join(', ')}).`
        : '';
    const skillMention = topSkills.map((s) => s.name).slice(0, 3).join(', ');
    onUpdateIdentity({
      ...identity,
      summary: `${path.summaryTemplate} Core strengths include ${skillMention}.${projectMention}`,
    });
  };

  const handleCopyBrandBio = () => {
    const bioText = `${identity.fullName} — ${identity.headline}\n${identity.college} · ${identity.branchYear}\n\n${identity.summary}\n\nGitHub: ${identity.githubUrl}\nPortfolio: ${identity.portfolioUrl}\nLinkedIn: ${identity.linkedinUrl}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(bioText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700">06. Professional Identity</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            How do I present myself?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Build a recruiter-ready narrative backed by your live skills and shipped projects.
            Profile completeness directly affects your Career Readiness and internship readiness.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('jobs')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Check Job Readiness
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Completeness Meter */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Profile Completeness Meter
          </h2>
          <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
            {completeness.percent}% complete
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${completeness.percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {completeness.missingFields.length === 0
            ? 'All identity checkpoints verified for internship applications.'
            : `Missing to reach 100%: ${completeness.missingFields.join(' · ')}`}
        </p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Profile Editor + AI Suggestions */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="id-name"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Full Name
              </label>
              <input
                id="id-name"
                type="text"
                value={identity.fullName}
                onChange={(e) => onUpdateIdentity({ ...identity, fullName: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="id-college"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                University / College
              </label>
              <input
                id="id-college"
                type="text"
                value={identity.college}
                onChange={(e) => onUpdateIdentity({ ...identity, college: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="id-branch"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Degree & Year
              </label>
              <input
                id="id-branch"
                type="text"
                value={identity.branchYear}
                onChange={(e) => onUpdateIdentity({ ...identity, branchYear: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="id-location"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Location / Availability
              </label>
              <input
                id="id-location"
                type="text"
                value={identity.location}
                onChange={(e) => onUpdateIdentity({ ...identity, location: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Headline + Suggestions */}
          <div className="pt-2 border-t border-slate-200">
            <label
              htmlFor="id-headline"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              LinkedIn & Portfolio Headline
            </label>
            <input
              id="id-headline"
              type="text"
              value={identity.headline}
              onChange={(e) => onUpdateIdentity({ ...identity, headline: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <p className="mt-2.5 text-xs font-medium text-slate-600">
              Suggested headlines for {path.shortTitle} (click to apply):
            </p>
            <div className="mt-2 space-y-2">
              {path.headlineSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onUpdateIdentity({ ...identity, headline: suggestion })}
                  className="w-full text-left px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 hover:border-blue-400 hover:bg-blue-50/40 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Summary + Generator */}
          <div className="pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="id-summary" className="text-xs font-medium text-slate-700">
                Resume & Bio Summary
              </label>
              <button
                type="button"
                onClick={generateTailoredSummary}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Draft from CareerOS Profile
              </button>
            </div>
            <textarea
              id="id-summary"
              rows={4}
              value={identity.summary}
              onChange={(e) => onUpdateIdentity({ ...identity, summary: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Tip: Mention a shipped deliverable and specific technologies instead of generic
              adjectives.
            </p>
          </div>

          {/* Social & Proof Links */}
          <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="id-github"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                GitHub URL
              </label>
              <input
                id="id-github"
                type="url"
                value={identity.githubUrl}
                onChange={(e) => onUpdateIdentity({ ...identity, githubUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="id-portfolio"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Portfolio URL
              </label>
              <input
                id="id-portfolio"
                type="url"
                value={identity.portfolioUrl}
                onChange={(e) =>
                  onUpdateIdentity({ ...identity, portfolioUrl: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="id-linkedin"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                LinkedIn URL
              </label>
              <input
                id="id-linkedin"
                type="url"
                value={identity.linkedinUrl}
                onChange={(e) => onUpdateIdentity({ ...identity, linkedinUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </section>

        {/* Right: Live Personal Brand Card Preview */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Live Personal Brand Card
              </h2>
              <p className="text-xs text-slate-500">Auto-synced with skills & projects</p>
            </div>
            <button
              type="button"
              onClick={handleCopyBrandBio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 hover:border-slate-300 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Bio
                </>
              )}
            </button>
          </div>

          <div className="p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                <img
                  src="/src/assets/images/avatar_student_profile_1796308799014.jpg"
                  alt={identity.fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold text-slate-900 truncate">
                  {identity.fullName || 'Student Name'}
                </h3>
                <p className="text-xs text-slate-600">
                  {identity.college} · {identity.branchYear}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{identity.location}</p>
              </div>
            </div>

            <p className="text-sm font-medium text-slate-900 leading-snug">
              {identity.headline}
            </p>

            <p className="text-sm text-slate-600 leading-relaxed">{identity.summary}</p>

            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs font-medium text-slate-500">Verified Focus Areas</p>
              <p className="mt-1 text-xs text-slate-800">
                {topSkills.map((s) => `${s.name} (${s.currentLevel}/5)`).join(' · ')}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs font-medium text-slate-500">
                Featured Proof ({shippedProjects.length} Shipped)
              </p>
              {shippedProjects.length === 0 ? (
                <p className="mt-1 text-xs text-slate-500">
                  Ship a project in Build & Showcase to feature it here.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {shippedProjects.slice(0, 3).map((proj) => (
                    <li key={proj.id} className="text-xs">
                      <span className="font-semibold text-slate-900">{proj.title}</span>
                      <span className="text-slate-500"> — {proj.techStack.join(', ')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-medium text-blue-700">
              {identity.githubUrl && (
                <a
                  href={identity.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {identity.portfolioUrl && (
                <a
                  href={identity.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  Portfolio <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {identity.linkedinUrl && (
                <a
                  href={identity.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
