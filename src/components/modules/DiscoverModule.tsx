import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CAREER_PATHS, QUIZ_OPTIONS } from '../../data/careerData';
import { CareerPathId, ModuleId, QuizProfile } from '../../types/career';
import { scoreCareerPaths } from '../../utils/careerEngine';

interface DiscoverModuleProps {
  quiz: QuizProfile;
  activePathId: CareerPathId;
  onUpdateQuiz: (quiz: QuizProfile) => void;
  onSelectPath: (pathId: CareerPathId) => void;
  onNavigate: (moduleId: ModuleId) => void;
}

export const DiscoverModule: React.FC<DiscoverModuleProps> = ({
  quiz,
  activePathId,
  onUpdateQuiz,
  onSelectPath,
  onNavigate,
}) => {
  const recommendations = scoreCareerPaths(quiz);

  const toggleMulti = (
    field: 'interests' | 'strengths' | 'favoriteSubjects',
    value: string
  ) => {
    const current = quiz[field];
    const exists = current.includes(value);
    const updated = exists
      ? current.length > 1
        ? current.filter((item) => item !== value)
        : current
      : [...current.slice(-2), value]; // keep up to 3 selections focused
    onUpdateQuiz({ ...quiz, [field]: updated, completed: true });
  };

  const handleApplyTopRecommendation = (pathId: CareerPathId) => {
    onSelectPath(pathId);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700">01. Career Discovery</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Where should I start?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Calibrate your background, strengths, and work style. Your chosen career path
            becomes your active goal and dynamically updates your roadmap, skill gaps, projects,
            opportunities, and job matches.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('roadmap')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Continue to Roadmap
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Onboarding Calibration Quiz */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Student Profile & Signal Quiz
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select up to 3 options per group — recommendations update instantaneously.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">6 inputs</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="quiz-branch"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Academic Branch
              </label>
              <select
                id="quiz-branch"
                value={quiz.branch}
                onChange={(e) => onUpdateQuiz({ ...quiz, branch: e.target.value, completed: true })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {QUIZ_OPTIONS.branches.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quiz-year"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Current Year
              </label>
              <select
                id="quiz-year"
                value={quiz.year}
                onChange={(e) => onUpdateQuiz({ ...quiz, year: e.target.value, completed: true })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {QUIZ_OPTIONS.years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">
              Core Interests (select 1–3)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUIZ_OPTIONS.interests.map((item) => {
                const selected = quiz.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleMulti('interests', item)}
                    className={`px-3 py-2.5 text-left text-xs rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-blue-50 border-blue-600 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">
              Natural Strengths (select 1–3)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUIZ_OPTIONS.strengths.map((item) => {
                const selected = quiz.strengths.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleMulti('strengths', item)}
                    className={`px-3 py-2.5 text-left text-xs rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-blue-50 border-blue-600 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">
              Favourite Subjects (select 1–3)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUIZ_OPTIONS.favoriteSubjects.map((item) => {
                const selected = quiz.favoriteSubjects.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleMulti('favoriteSubjects', item)}
                    className={`px-3 py-2.5 text-left text-xs rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-blue-50 border-blue-600 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">Preferred Work Style</p>
            <div className="space-y-2">
              {QUIZ_OPTIONS.workStyles.map((style) => {
                const selected = quiz.workStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onUpdateQuiz({ ...quiz, workStyle: style, completed: true })}
                    className={`w-full px-3.5 py-2.5 text-left text-xs rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-blue-50 border-blue-600 text-blue-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{style}</span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                        selected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                      }`}
                    >
                      {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Top 3 Recommended Career Paths */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          <div className="p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Top 3 Recommended Paths
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose one path to set it as your active goal across all CareerOS modules.
            </p>
          </div>

          {recommendations.map((rec, index) => {
            const config = CAREER_PATHS[rec.pathId];
            const isActive = activePathId === rec.pathId;
            return (
              <div
                key={rec.pathId}
                className={`p-6 transition-colors ${isActive ? 'bg-blue-50/40' : 'bg-white'}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Rank 0{index + 1} · {config.avgInternshipStipend}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                      {rec.title}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xl font-bold text-blue-700 tabular-nums">
                      {rec.matchPercent}%
                    </span>
                    <p className="text-[11px] text-slate-500">match</p>
                  </div>
                </div>

                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{rec.reason}</p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Target entry role: {config.targetRoleExample}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleApplyTopRecommendation(rec.pathId)}
                    className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-300 text-slate-800 hover:border-blue-600 hover:text-blue-700'
                    }`}
                  >
                    {isActive ? 'Active Career Goal' : 'Set as Active Goal'}
                  </button>
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => onNavigate('roadmap')}
                      className="text-xs font-medium text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      View Roadmap
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <div className="p-6 bg-slate-50/70">
            <p className="text-xs font-medium text-slate-700">Explore any path manually</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {Object.values(CAREER_PATHS).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPath(p.id)}
                  className={`px-3 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap ${
                    activePathId === p.id
                      ? 'bg-blue-600 border-blue-600 text-white font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {p.shortTitle}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
