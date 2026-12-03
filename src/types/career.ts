export type ModuleId =
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'opportunities'
  | 'identity'
  | 'jobs'
  | 'agent';

export type CareerPathId =
  | 'fullstack'
  | 'ai_ml'
  | 'data_eng'
  | 'product_design'
  | 'cloud_devops'
  | 'product_mgmt';

export type Horizon = '30 Days' | '6 Months' | '1 Year';

export type ResourceType = 'Course' | 'YouTube' | 'Docs';
export type ResourceStatus = 'idle' | 'learning' | 'completed';

export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type ProjectStatus = 'Planned' | 'In Progress' | 'Shipped';

export type OpportunityType =
  | 'Hackathon'
  | 'Competition'
  | 'Webinar'
  | 'Workshop'
  | 'Open Source';

export type KanbanStage = 'Saved' | 'Applied' | 'Interview' | 'Offer' | 'Rejected';

export interface QuizProfile {
  interests: string[];
  strengths: string[];
  branch: string;
  year: string;
  favoriteSubjects: string[];
  workStyle: string;
  completed: boolean;
}

export interface CareerRecommendation {
  pathId: CareerPathId;
  title: string;
  matchPercent: number;
  reason: string;
}

export interface RoadmapMilestone {
  id: string;
  horizon: Horizon;
  title: string;
  outcome: string;
  estimatedHours: number;
  linkedSkill?: string;
}

export interface SkillDefinition {
  id: string;
  name: string;
  category: string;
  baselineLevel: number; // 1 - 5
  targetLevel: number; // 1 - 5
}

export interface LearningResource {
  id: string;
  skillId: string;
  title: string;
  provider: string;
  type: ResourceType;
  duration: string;
  url: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  difficulty: ProjectDifficulty;
  summary: string;
  techStack: string[];
  addressesSkills: string[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  link: string;
  status: ProjectStatus;
  difficulty: ProjectDifficulty;
  pathId: CareerPathId;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  type: OpportunityType;
  deadline: string;
  format: string;
  description: string;
  targetSkills: string[];
  relevantPaths: CareerPathId[];
  prizeOrBenefit: string;
}

export interface IdentityProfile {
  fullName: string;
  college: string;
  branchYear: string;
  location: string;
  headline: string;
  summary: string;
  githubUrl: string;
  portfolioUrl: string;
  linkedinUrl: string;
}

export interface JobApplication {
  id: string;
  role: string;
  company: string;
  location: string;
  compensation: string;
  type: 'Internship' | 'Full-Time';
  stage: KanbanStage;
  deadline: string;
  requiredSkills: string[];
  recommendedProjectsCount: number;
  relevantPaths: CareerPathId[];
}

export interface CareerPathConfig {
  id: CareerPathId;
  title: string;
  shortTitle: string;
  tagline: string;
  avgInternshipStipend: string;
  targetRoleExample: string;
  interestSignals: string[];
  strengthSignals: string[];
  subjectSignals: string[];
  workStyleSignals: string[];
  branchSignals: string[];
  milestones: RoadmapMilestone[];
  skills: SkillDefinition[];
  resources: LearningResource[];
  projectIdeas: ProjectIdea[];
  headlineSuggestions: string[];
  summaryTemplate: string;
}

export interface AgentActionLink {
  label: string;
  targetModule: ModuleId;
}

export interface AgentMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  timestamp: string;
  actionLinks?: AgentActionLink[];
}

export interface EffectiveSkill extends SkillDefinition {
  currentLevel: number;
  gap: number;
}

export interface ReadinessBreakdown {
  total: number;
  roadmapScore: number;
  skillsScore: number;
  projectsScore: number;
  identityScore: number;
}

export interface CareerState {
  activeModule: ModuleId;
  quiz: QuizProfile;
  activePathId: CareerPathId;
  completedMilestones: Record<string, boolean>;
  resourceStatuses: Record<string, ResourceStatus>;
  projects: PortfolioProject[];
  opportunityActions: Record<
    string,
    { saved?: boolean; remind?: boolean; registered?: boolean }
  >;
  identity: IdentityProfile;
  jobs: JobApplication[];
  agentMessages: AgentMessage[];
}
