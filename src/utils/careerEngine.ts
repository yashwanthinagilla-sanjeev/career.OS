import { CAREER_PATHS } from '../data/careerData';
import {
  AgentMessage,
  CareerPathConfig,
  CareerPathId,
  CareerRecommendation,
  CareerState,
  EffectiveSkill,
  IdentityProfile,
  JobApplication,
  OpportunityItem,
  QuizProfile,
  ReadinessBreakdown,
  ResourceStatus,
} from '../types/career';

export function scoreCareerPaths(quiz: QuizProfile): CareerRecommendation[] {
  const allPaths = Object.values(CAREER_PATHS);

  const scored = allPaths.map((path) => {
    let score = 48; // base alignment
    const matchedReasons: string[] = [];

    const interestHits = quiz.interests.filter((i) => path.interestSignals.includes(i));
    score += interestHits.length * 12;
    if (interestHits.length > 0) {
      matchedReasons.push(interestHits[0].toLowerCase());
    }

    const strengthHits = quiz.strengths.filter((s) => path.strengthSignals.includes(s));
    score += strengthHits.length * 10;
    if (strengthHits.length > 0) {
      matchedReasons.push(strengthHits[0].toLowerCase());
    }

    const subjectHits = quiz.favoriteSubjects.filter((sub) =>
      path.subjectSignals.includes(sub)
    );
    score += subjectHits.length * 7;

    if (path.workStyleSignals.includes(quiz.workStyle)) {
      score += 12;
      matchedReasons.push(`your preference for ${quiz.workStyle.toLowerCase()}`);
    }

    if (path.branchSignals.includes(quiz.branch)) {
      score += 5;
    }

    const clamped = Math.min(97, Math.max(54, score));

    const reason =
      matchedReasons.length >= 2
        ? `Strong alignment with ${matchedReasons[0]} and ${matchedReasons[1]}.`
        : matchedReasons.length === 1
          ? `Directly leverages your interest in ${matchedReasons[0]}.`
          : `Fits your ${quiz.branch} background and ${quiz.year} internship window.`;

    return {
      pathId: path.id,
      title: path.title,
      matchPercent: clamped,
      reason,
    };
  });

  return scored.sort((a, b) => b.matchPercent - a.matchPercent).slice(0, 3);
}

export function computeEffectiveSkills(
  path: CareerPathConfig,
  resourceStatuses: Record<string, ResourceStatus>
): EffectiveSkill[] {
  return path.skills.map((skill) => {
    const linkedResources = path.resources.filter((r) => r.skillId === skill.id);
    let boost = 0;
    for (const res of linkedResources) {
      const status = resourceStatuses[res.id] ?? 'idle';
      if (status === 'learning') boost += 0.4;
      if (status === 'completed') boost += 1.25;
    }
    const currentLevel = Number(Math.min(5, skill.baselineLevel + boost).toFixed(1));
    const gap = Number(Math.max(0, skill.targetLevel - currentLevel).toFixed(1));
    return {
      ...skill,
      currentLevel,
      gap,
    };
  });
}

export function computeIdentityCompleteness(
  identity: IdentityProfile,
  shippedProjectsCount: number
): { percent: number; missingFields: string[] } {
  const checks: { label: string; ok: boolean; weight: number }[] = [
    { label: 'Full Name & College', ok: identity.fullName.trim().length > 2 && identity.college.trim().length > 2, weight: 15 },
    { label: 'Targeted Headline', ok: identity.headline.trim().length >= 35, weight: 20 },
    { label: 'Impact-Focused Summary', ok: identity.summary.trim().length >= 90, weight: 25 },
    { label: 'GitHub Profile Link', ok: identity.githubUrl.trim().startsWith('http'), weight: 15 },
    { label: 'Portfolio / Website URL', ok: identity.portfolioUrl.trim().startsWith('http'), weight: 10 },
    { label: 'LinkedIn Profile Link', ok: identity.linkedinUrl.trim().startsWith('http'), weight: 10 },
    { label: 'At least 1 Shipped Project', ok: shippedProjectsCount >= 1, weight: 5 },
  ];

  const percent = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);
  const missingFields = checks.filter((c) => !c.ok).map((c) => c.label);
  return { percent, missingFields };
}

export function computeReadinessScore(state: CareerState): ReadinessBreakdown {
  const path = CAREER_PATHS[state.activePathId];
  const totalMilestones = path.milestones.length;
  const doneMilestones = path.milestones.filter((m) => state.completedMilestones[m.id]).length;
  const roadmapRatio = totalMilestones > 0 ? doneMilestones / totalMilestones : 0;

  const effectiveSkills = computeEffectiveSkills(path, state.resourceStatuses);
  const totalTarget = effectiveSkills.reduce((acc, s) => acc + s.targetLevel, 0);
  const totalCovered = effectiveSkills.reduce(
    (acc, s) => acc + Math.min(s.currentLevel, s.targetLevel),
    0
  );
  const skillsRatio = totalTarget > 0 ? totalCovered / totalTarget : 0;

  const pathProjects = state.projects.filter(
    (p) => p.pathId === state.activePathId || state.projects.length > 0
  );
  const shippedCount = pathProjects.filter((p) => p.status === 'Shipped').length;
  const inProgressCount = pathProjects.filter((p) => p.status === 'In Progress').length;
  const projectPoints = Math.min(1, (shippedCount * 0.45 + inProgressCount * 0.2) / 1.0);

  const identityInfo = computeIdentityCompleteness(state.identity, shippedCount);
  const identityRatio = identityInfo.percent / 100;

  const roadmapScore = Math.round(roadmapRatio * 30);
  const skillsScore = Math.round(skillsRatio * 30);
  const projectsScore = Math.round(projectPoints * 20);
  const identityScore = Math.round(identityRatio * 20);

  return {
    total: Math.min(100, roadmapScore + skillsScore + projectsScore + identityScore),
    roadmapScore,
    skillsScore,
    projectsScore,
    identityScore,
  };
}

export interface RankedOpportunity extends OpportunityItem {
  relevanceScore: number;
  closesGapSkills: string[];
}

export function rankOpportunities(
  opportunities: OpportunityItem[],
  effectiveSkills: EffectiveSkill[],
  activePathId: CareerPathId
): RankedOpportunity[] {
  const gapMap = new Map(effectiveSkills.map((s) => [s.name, s.gap]));

  return opportunities
    .map((opp) => {
      const closesGapSkills = opp.targetSkills.filter((skillName) => {
        const g = gapMap.get(skillName);
        return g !== undefined && g > 0.2;
      });

      let score = opp.relevantPaths.includes(activePathId) ? 58 : 34;
      for (const skillName of opp.targetSkills) {
        const g = gapMap.get(skillName);
        if (g !== undefined) {
          score += Math.round(g * 11 + 6);
        }
      }

      return {
        ...opp,
        relevanceScore: Math.min(98, score),
        closesGapSkills,
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
}

export interface JobReadinessReport {
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  shippedProjectsCount: number;
  identityPercent: number;
  checklist: { label: string; passed: boolean; actionText?: string; targetModule?: CareerState['activeModule'] }[];
}

export function computeJobReadiness(
  job: JobApplication,
  effectiveSkills: EffectiveSkill[],
  state: CareerState
): JobReadinessReport {
  const skillMap = new Map(effectiveSkills.map((s) => [s.name, s]));
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const req of job.requiredSkills) {
    const found = skillMap.get(req);
    if (found && found.currentLevel >= found.targetLevel - 0.8) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }

  const skillRatio =
    job.requiredSkills.length > 0 ? matchedSkills.length / job.requiredSkills.length : 0.7;

  const shippedProjectsCount = state.projects.filter((p) => p.status === 'Shipped').length;
  const projectRatio = Math.min(1, shippedProjectsCount / job.recommendedProjectsCount);
  const identityInfo = computeIdentityCompleteness(state.identity, shippedProjectsCount);
  const identityRatio = identityInfo.percent / 100;
  const pathBonus = job.relevantPaths.includes(state.activePathId) ? 0.12 : 0;

  const raw = Math.round((skillRatio * 0.52 + projectRatio * 0.22 + identityRatio * 0.14 + pathBonus) * 100);
  const matchPercent = Math.min(98, Math.max(28, raw));

  const checklist: JobReadinessReport['checklist'] = [
    {
      label: `Core skill coverage (${matchedSkills.length}/${job.requiredSkills.length} target skills ready)`,
      passed: missingSkills.length === 0,
      actionText: missingSkills.length > 0 ? `Close ${missingSkills[0]} gap` : undefined,
      targetModule: 'learn',
    },
    {
      label: `Portfolio proof (${shippedProjectsCount}/${job.recommendedProjectsCount} shipped projects)`,
      passed: shippedProjectsCount >= job.recommendedProjectsCount,
      actionText: shippedProjectsCount < job.recommendedProjectsCount ? 'Ship a portfolio project' : undefined,
      targetModule: 'build',
    },
    {
      label: `Professional Identity completeness (${identityInfo.percent}%)`,
      passed: identityInfo.percent >= 80,
      actionText: identityInfo.percent < 80 ? 'Complete profile links & summary' : undefined,
      targetModule: 'identity',
    },
  ];

  return {
    matchPercent,
    matchedSkills,
    missingSkills,
    shippedProjectsCount,
    identityPercent: identityInfo.percent,
    checklist,
  };
}

export function generateAgentBriefing(state: CareerState): AgentMessage {
  const path = CAREER_PATHS[state.activePathId];
  const readiness = computeReadinessScore(state);
  const skills = computeEffectiveSkills(path, state.resourceStatuses);
  const topGap = [...skills].sort((a, b) => b.gap - a.gap)[0];
  const nextMilestone = path.milestones.find((m) => !state.completedMilestones[m.id]);
  const topOpportunity = rankOpportunities(
    [], // handled when passed, fallback below
    skills,
    state.activePathId
  );
  void topOpportunity;

  const interviewJobs = state.jobs.filter((j) => j.stage === 'Interview');
  const shippedCount = state.projects.filter((p) => p.status === 'Shipped').length;

  const parts: string[] = [];
  parts.push(
    `Your active target is ${path.title} with a ${readiness.total}% Career Readiness Score.`
  );

  if (topGap && topGap.gap > 0) {
    parts.push(
      `Biggest leverage right now: close your ${topGap.name} gap (${topGap.currentLevel}/${topGap.targetLevel}) in Learn & Upskill.`
    );
  }
  if (nextMilestone) {
    parts.push(`Next roadmap milestone: "${nextMilestone.title}" (${nextMilestone.horizon}).`);
  }
  if (interviewJobs.length > 0) {
    parts.push(
      `You have an active interview with ${interviewJobs[0].company} — review your application readiness checklist before the call.`
    );
  } else if (shippedCount < 2) {
    parts.push(
      `Ship 1 more portfolio project in Build & Showcase to lift your internship match rate above 80%.`
    );
  }

  return {
    id: 'agent-briefing-init',
    sender: 'agent',
    timestamp: 'Live Context',
    text: parts.join(' '),
    actionLinks: [
      { label: 'Open Top Skill Gap', targetModule: 'learn' },
      { label: 'View Next Milestone', targetModule: 'roadmap' },
      { label: 'Check Job Readiness', targetModule: 'jobs' },
    ],
  };
}

export function answerCareerAgentQuery(
  query: string,
  state: CareerState,
  opportunities: OpportunityItem[]
): AgentMessage {
  const q = query.toLowerCase();
  const path = CAREER_PATHS[state.activePathId];
  const readiness = computeReadinessScore(state);
  const skills = computeEffectiveSkills(path, state.resourceStatuses);
  const sortedGaps = [...skills].sort((a, b) => b.gap - a.gap);
  const topGap = sortedGaps[0];
  const nextMilestone = path.milestones.find((m) => !state.completedMilestones[m.id]);
  const rankedOpps = rankOpportunities(opportunities, skills, state.activePathId);
  const topOpp = rankedOpps[0];
  const shippedProjects = state.projects.filter((p) => p.status === 'Shipped');
  const identityInfo = computeIdentityCompleteness(state.identity, shippedProjects.length);

  let text = '';
  let actionLinks: AgentMessage['actionLinks'] = [];

  if (q.includes('today') || q.includes('week') || q.includes('plan') || q.includes('priority')) {
    text = `Here is your focused 3-step plan for ${path.title} (${readiness.total}% ready):\n1. Complete "${nextMilestone?.title ?? 'your final milestone'}" in Roadmap.\n2. Finish a resource for ${topGap.name} (currently ${topGap.currentLevel}/${topGap.targetLevel}) to shrink your largest skill gap.\n3. Register for "${topOpp.title}" (${topOpp.relevanceScore}% gap match) to apply that skill in public.`;
    actionLinks = [
      { label: 'Go to Roadmap', targetModule: 'roadmap' },
      { label: 'Close Skill Gap', targetModule: 'learn' },
      { label: 'View Opportunity', targetModule: 'opportunities' },
    ];
  } else if (q.includes('project') || q.includes('portfolio') || q.includes('build')) {
    const suggested = path.projectIdeas.find(
      (idea) => !state.projects.some((p) => p.title.toLowerCase() === idea.title.toLowerCase())
    ) ?? path.projectIdeas[1];
    text = `You currently have ${shippedProjects.length} shipped project(s). To directly target your ${topGap.name} gap, build "${suggested.title}" (${suggested.difficulty}) using ${suggested.techStack.join(', ')}. Shipping it will boost both your Portfolio Proof and your Internships readiness score.`;
    actionLinks = [
      { label: 'Open Build & Showcase', targetModule: 'build' },
      { label: 'Update Brand Card', targetModule: 'identity' },
    ];
  } else if (q.includes('interview') || q.includes('job') || q.includes('apply') || q.includes('intern')) {
    const activeJob =
      state.jobs.find((j) => j.stage === 'Interview') ??
      state.jobs.find((j) => j.stage === 'Applied') ??
      state.jobs[0];
    const report = computeJobReadiness(activeJob, skills, state);
    text = `For ${activeJob.role} at ${activeJob.company} (${activeJob.stage}), your live readiness match is ${report.matchPercent}%. ${
      report.missingSkills.length > 0
        ? `Key skills to strengthen before your screen: ${report.missingSkills.join(', ')}.`
        : 'All core required skills are covered — focus on articulating your shipped project architecture.'
    }`;
    actionLinks = [
      { label: 'Inspect Job Readiness', targetModule: 'jobs' },
      { label: 'Practice Missing Skill', targetModule: 'learn' },
    ];
  } else if (q.includes('resume') || q.includes('linkedin') || q.includes('headline') || q.includes('profile')) {
    text = `Your Professional Identity is ${identityInfo.percent}% complete. ${
      identityInfo.missingFields.length > 0
        ? `Still needed: ${identityInfo.missingFields.join(', ')}.`
        : 'All profile links are verified.'
    } Lead your LinkedIn headline with "${path.shortTitle}" plus your top shipped project (${
      shippedProjects[0]?.title ?? 'your next build'
    }) and measurable outcomes.`;
    actionLinks = [{ label: 'Edit Professional Identity', targetModule: 'identity' }];
  } else if (q.includes('opportunity') || q.includes('hackathon') || q.includes('event')) {
    text = `Ranked #1 for your current skill gaps is "${topOpp.title}" by ${topOpp.organizer} (${topOpp.relevanceScore}% match, deadline ${topOpp.deadline}). It directly reinforces ${
      topOpp.closesGapSkills.length > 0 ? topOpp.closesGapSkills.join(' & ') : topOpp.targetSkills[0]
    }.`;
    actionLinks = [{ label: 'Browse Ranked Opportunities', targetModule: 'opportunities' }];
  } else {
    text = `Looking across your CareerOS state for ${path.title}: Readiness is ${readiness.total}% (Roadmap ${readiness.roadmapScore}/30, Skills ${readiness.skillsScore}/30, Projects ${readiness.projectsScore}/20, Identity ${readiness.identityScore}/20). Your fastest score boost comes from closing ${topGap.name} and shipping a project tied to it.`;
    actionLinks = [
      { label: 'Learn & Upskill', targetModule: 'learn' },
      { label: 'Build & Showcase', targetModule: 'build' },
      { label: 'Jobs Tracker', targetModule: 'jobs' },
    ];
  }

  return {
    id: `agent-${Date.now()}`,
    sender: 'agent',
    timestamp: 'Just now',
    text,
    actionLinks,
  };
}
